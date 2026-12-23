/* =========================================================
   케로왕국  ·  app.js
   5개의 방 + 성 앞 정원(MBTI 16마리 비서봇 단톡방)
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     0. 상수와 기본값
  --------------------------------------------------------- */
  var KEY = 'pastel-desk-v1';
  var APP_VER = '30';
  var FORTUNE_CACHE = 'pastel-desk-fortune-v1';
  var DAY_WORDS = ['일', '월', '화', '수', '목', '금', '토'];

  /* 달력 기록 — 이모지 없이, 아주 작은 칸칸이 컬러피커에서 고른 색으로만 표시해요 */
  var CAL_PALETTE = [
    '#ffe0ea', '#ffd0e0', '#ffc2d4', '#ffb6c1',
    '#ffe6d5', '#ffd8bd', '#ffc9a8', '#f6c9b4',
    '#fff6c9', '#fdf0b0', '#eef2c4', '#e2f4cd',
    '#d9f5e2', '#c6efd8', '#bde9e6', '#c9ecf7',
    '#d6e8fd', '#cfdcfb', '#ded7f8', '#e9dcfa',
    '#f3dcf6', '#f7dced', '#f1e6dc', '#e6e9ef'
  ];
  var CAL_DEFAULT_COLOR = '#ffd0e0';
  /* 예전에 저장해 둔 색 이름 · 종류를 칸칸이 색으로 옮길 때 쓰는 표 */
  var LEGACY_CAL_COLORS = {
    pink: '#ffd9e6', peach: '#ffe2cd', lemon: '#fff1c2',
    mint: '#d5f3e4', sky: '#d8ecfd', lilac: '#e9e0fc'
  };
  var LEGACY_CAL_CATS = {
    important: '#ffc2d4', birthday: '#fff6c9', anniversary: '#e9dcfa', schedule: '#d6e8fd'
  };
  /* 기록 반복주기 */
  var CAL_REPEATS = [
    { value: 'none', label: '반복 없음' },
    { value: 'weekly', label: '매주' },
    { value: 'monthly', label: '매월' },
    { value: 'quarterly', label: '3개월마다' },
    { value: 'yearly', label: '매년' }
  ];

  /* 정원의 16마리 MBTI 비서봇은 mbti-core.js(MbtiCore)에 있습니다. */

  var DEFAULT_TASKS = [
    ['일어나면 바로 환기하고 이불 정리', '창문 열고 10분, 이불은 펴서 말리기'],
    ['공복 체중 체크 후 물 한 잔 + 영양제', '화장실 다녀온 직후, 물은 미지근하게'],
    ['아침 스트레칭 or 마사지 (30분)', '폼롤러로 종아리부터 풀기'],
    ['샤워 후 바디로션 + 헤어에센스 + 기초케어 + 핸드크림', '샤워하는 날엔 몰아서 한 번에'],
    ['운동 1시간 (자전거 + 스쿼트 20개 + L자 다리)', '자전거 40분 + 근력 20분'],
    ['SNS (블로그 + 유튜브 + 인스타 + 틱톡 + 클립)', '블로그 1편을 제일 먼저'],
    ['1일 1외국어 단어 외우기', '5개만 외워도 오늘은 성공'],
    ['공부 / 운전면허시험', '기출 10문제라도 풀기'],
    ['케로베로 산책하기', '짧아도 좋으니 밖으로 한 바퀴']
  ];

  var DEFAULT_ROUTINES = [
    { weekday: 1, title: '멍빨데이', note: '강아지 빨래 돌리는 날', everyOtherWeek: false },
    { weekday: 4, title: '셀프케어데이', note: '몸과 마음 돌보는 날', everyOtherWeek: false },
    { weekday: 5, title: '젤라도그 뿌리기', note: '케로·베로 피부 관리', everyOtherWeek: false },
    { weekday: 6, title: '이불빨래 루틴', note: '2주에 한 번 토요일', everyOtherWeek: true }
  ];

  var DEFAULT_SPECIALS = [
    {
      id: 's1', title: '강아지들 구충제 먹이기', start: '2026-12-10', end: '2026-12-10',
      repeatMonths: 3, note: '케로·베로 구충 챙기기'
    },
    {
      id: 's2', title: '쿠팡체험단', start: '2026-12-08', end: '2026-12-08',
      time: '16:00', alarm: '15:58', note: ''
    },
    {
      id: 's3', title: '12월 무료 국가건강검진 챙기기', start: '2026-12-01', end: '2026-12-31',
      note: '국민건강보험공단 홈페이지에서 대상자 조회 후 가까운 검진기관 예약'
    },
    {
      id: 's-xmas26', title: '🎄 크리스마스', start: '2026-12-25', end: '2026-12-25',
      note: ''
    }
  ];

  /* 새로 기본에 들어간 일정 — 예전 저장본에도 한 번만 합쳐요 */
  var ADDED_SPECIALS = ['s-xmas26'];

  var DEFAULT_QUADS = ['내용', '내용', '내용', '내용'];

  /* 1번 방 맨 위 D-DAY 여섯 칸 — 제목과 목표 날짜만 적어 두는 작은 칸이에요
     · 화면에는 앞쪽 네 칸만 보여 주지만 저장은 여섯 칸 그대로예요 */
  function makeDdays() {
    var out = [];
    for (var i = 0; i < 6; i++) out.push({ id: 'dday' + (i + 1), title: '', date: '' });
    return out;
  }

  /* 3번 방 접이식 메모 칸 — '자주 쓰는 문구' 바로 아래에 붙어요 */
  var DEFAULT_WORK_NOTE_ID = 'wn-ideas';
  function defaultWorkNote(title, id) {
    return { id: id || ('wn-' + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 5)), title: title || '메모 칸', type: 'note', text: '', items: [] };
  }
  function defaultWorkNotes() {
    return [defaultWorkNote('글감 소재', DEFAULT_WORK_NOTE_ID)];
  }

  /* 1번 방 케로베로 수첩 — 여권형 카드에 적는 기본 정보와 약 기록 */
  function defaultPet(pet) {
    return {
      name: pet === 'vero' ? '베로' : (pet === 'peanut' ? '땅콩' : '케로'),
      breed: pet === 'peanut' ? '단모 치와와' : '',
      birth: '', regNo: '', weight: '', size: '', note: '', memo: '',
      deworm: [], heart: []
    };
  }
  function defaultPassport() {
    return { kero: defaultPet('kero'), vero: defaultPet('vero'), peanut: defaultPet('peanut') };
  }

  /* 2번 방 다이어트 존 — 단식 타이머 · 물 8칸 · 체중 기록 */
  function defaultDiet() {
    return { fast: { startAt: 0, preset: 'free', history: {} }, water: {}, weigh: [], goal: 0, last: null };
  }

  /* 2번 방 수면 타이머 — 취침 시작 시각(startAt)과 날짜별 수면 분(days) */
  function defaultSleep() {
    return { startAt: 0, days: {} };
  }

  /* 챌린지 탭 타이머 — 전자시계 알람(alarm) · 5종 타이머 실행(run) · 기록(recs) (2026-12-20)
     · 기록 한 건 = { id, date:'YYYY-MM-DD', start:ms|0, end:ms|0, ms }
     · sleepSnap 은 state.sleep.days 와 마지막으로 맞춘 값이에요 (케톡 서랍에서 고친 것도 따라가게) */
  function defaultTimers() {
    return {
      v: 2,
      alarm: { setMs: 0, remainMs: 0, endsAt: 0, sound: true },
      run: {
        sleep: { startAt: 0, baseMs: 0 }, fast: { startAt: 0, baseMs: 0 },
        exercise: { startAt: 0, baseMs: 0 }, study: { startAt: 0, baseMs: 0 },
        alcohol: { startAt: 0, baseMs: 0 }
      },
      recs: { sleep: [], fast: [], exercise: [], study: [], alcohol: [] },
      sleepSnap: {},
      /* 카드 차례 · 직접 바꾼 이름 · 전자시계 알람 사용 횟수 (2026-12-20) */
      order: ['sleep', 'fast', 'exercise', 'study', 'alcohol'],
      names: {},
      stats: { alarmStarts: 0, alarmFinishes: 0 }
    };
  }

  /* 1번 방 가계부 수첩 — 날짜 · 구분(지출/수입) · 내역 · 금액
     + 이번 달 예산 + 고정지출·구독 목록
     + 연·월 요약 아카이브(보관 기간이 지난 일간 내역을 지울 때 남기는 합계) */
  function defaultLedger() {
    return { items: [], fixed: [], budget: 0, archives: { years: {}, months: {} } };
  }

  /* 4번 방 메모장 — 처음부터 체크리스트 세 개가 들어 있어요 */
  var DEFAULT_MEMOS = [
    {
      id: 'memo-basket', title: '장바구니', type: 'check', text: '',
      items: [
        { id: 'bi1', text: '배변패드', done: false },
        { id: 'bi2', text: '사료', done: false },
        { id: 'bi3', text: '물티슈', done: false }
      ]
    },
    {
      id: 'memo-trip', title: '여행 준비물', type: 'check', text: '',
      items: [
        { id: 'ti1', text: '충전기 · 보조배터리', done: false },
        { id: 'ti2', text: '세면도구', done: false },
        { id: 'ti3', text: '상비약', done: false },
        { id: 'ti4', text: '신분증', done: false }
      ]
    },
    {
      id: 'memo-pick', title: '추천', type: 'check', text: '',
      items: [
        { id: 'pi1', text: '보고 싶은 영화', done: false },
        { id: 'pi2', text: '읽을 책', done: false },
        { id: 'pi3', text: '가보고 싶은 카페', done: false }
      ]
    }
  ];

  /* 정원 단톡방 첫 저장값 */
  function emptyChat() {
    return { messages: [], tally: { yes: 0, hold: 0, no: 0 }, topic: '', round: 0, updated: '' };
  }

  var DEFAULT_PHRASES = [
    '[광고] 이 글은 쇼핑커넥트를 통해 업체로부터 제품을 제공받아 작성했습니다. 다만 사용해 본 그대로 솔직하게 적었습니다.',
    '안녕하세요, 케로와 베로의 하루를 기록하는 케로베로네입니다. 오늘도 들러 주셔서 고맙습니다.'
  ];

  var MORNING_STEPS = [
    ['어스봄 어성초 수분 진정 봄날 토너', '1단계 · 오일 프리 진정·수분 결 정돈 (건조할 땐 데일리바이 미스트 가볍게)'],
    ['디렉소 글루타치온 토닝 솔루션 앰플 또는 뷰 에센스', '2단계 · 화사한 날엔 디렉소, 속건조 당길 땐 뷰 에센스 (택 1)'],
    ['가벼운 수분 크림 1종 (고져스킨 또는 리뉴엣)', '3단계 · 딱 1개만 소량 (T존은 스치듯, 볼 위주로!)'],
    ['선크림', '4단계 · 외출 시 자외선 차단 필수']
  ];

  var NIGHT_STEPS = [
    ['어스봄 어성초 수분 진정 봄날 토너', '1단계 · 아바파하 미스트 쓰는 밤엔 건너뛰기'],
    ['뷰 에센스 또는 베이비셀 스킨핏 앰플', '2단계 · 수분은 뷰 에센스, 탄력 재생은 베이비셀 (1개만)'],
    ['오늘 밤 크림 1종', '3단계 · 아래 선택창에서 하루 딱 1개만 선택 (1회 1크림!)']
  ];

  var CAUTION_STEPS = [
    ['크림은 하루 딱 1종만 바르기', '복합성은 크림을 겹쳐 바르면 모공이 막히고 T존 트러블이 올라와요'],
    ['아바파하 미스트는 주 2~3회 밤에만 토너 대신', 'AHA·BHA·PHA 각질 케어라 어성초 토너·미백 앰플과 같은 날 병행 주의'],
    ['아바파하 쓴 다음 날 아침엔 선크림 필수', '각질 정돈 후엔 자외선에 취약해져요'],
    ['무거운 크림은 목주름 케어용으로 양보', '더마컴비안트 펩타이드, 록키스 스네일은 목까지 듬뿍 발라 소진하기'],
    ['T존과 U존 양 조절하기', '번들거리는 이마·코는 스치듯 바르고, 건조한 볼 위주로 보습하기']
  ];

  var CREAMS = [
    ['고져스킨 피디알엔 아쿠아듀 하이드레이팅 크림', '수분'],
    ['리뉴엣 리클레어 페이스 크림 포 브라이트닝 앤 글로우', '수분·톤업'],
    ['리쥬베닐 리페어 피디알엔티엑스 플러스 1500 크림', '미백'],
    ['크오르네 멜라락티스 크림', '미백'],
    ['아오엘 PDRN 인텐시브 리커버리 크림', '진정'],
    ['록키스 스네일크림', '진정·목까지'],
    ['타이드온스킨 펩타이드 배리어 크림', '장벽·보습'],
    ['더마컴비안트 펩타이드 크림', '탄력·장벽·목까지']
  ];

  /* 사진으로 다시 읽기 전에 저장해 둔 크림 이름 — 오늘 밤 크림에 예전 이름이 남아 있어도
     지금 이름으로 보여 주고, 지금 보유하지 않은 옛 크림은 고르지 않은 것으로 보여 줘요 */
  var CREAM_ALIASES = {
    '고져스킨 PDRN 아쿠아 듀': '고져스킨 피디알엔 아쿠아듀 하이드레이팅 크림',
    '르누아트 르클레어': '리뉴엣 리클레어 페이스 크림 포 브라이트닝 앤 글로우',
    '리쥬베닐 PDRNEX+ 1500': '리쥬베닐 리페어 피디알엔티엑스 플러스 1500 크림',
    '코르네 멜라락티스': '크오르네 멜라락티스 크림',
    '아델 PDRN 인텐시브 리커버리': '아오엘 PDRN 인텐시브 리커버리 크림',
    '록키스 달팽이 크림': '록키스 스네일크림'
  };
  function creamLabel(name) {
    var v = String(name || '').trim();
    if (!v) return '';
    if (CREAM_ALIASES[v]) v = CREAM_ALIASES[v];
    for (var i = 0; i < CREAMS.length; i++) if (CREAMS[i][0] === v) return v;
    /* [등록]에서 직접 고른 크림 후보도 오늘 밤 크림으로 보여 줘요 */
    if (Array.isArray(state.nightCreams) && state.nightCreams.indexOf(v) >= 0) return v;
    if (/크림/.test(v) && findProductByName(v)) return v;
    return '';
  }

  /* 실제 사진으로 확인한 보유 화장품 14종 — 역할까지 같이 보여 줘요 */
  var PRODUCTS = [
    ['어스봄 어성초 수분 진정 봄날 토너', '토너 · 수분·진정 (오일프리)'],
    ['뷰(VU) 오로라 프라임 에센스', '에센스 · 속건조 결 정돈'],
    ['베이비셀 스킨핏 캡슐 앰플', '앰플 · 탄력·영양 재생'],
    ['디렉소 글루타치온 토닝 솔루션 앰플', '앰플 · 수분·미백 톤업'],
    ['리쥬베닐 아바파하 샴페인 미스트 앰플', '미스트 · 각질 케어 (주 2~3회 밤)'],
    ['고져스킨 피디알엔 아쿠아듀 하이드레이팅 크림', '크림 · 산뜻 수분 (낮 추천)'],
    ['데일리바이 제라늄 모이스처 미스트', '미스트 · 수분 진정·보습'],
    ['리쥬베닐 리페어 피디알엔티엑스 플러스 1500 크림', '크림 · 기미·미백 집중'],
    ['크오르네 멜라락티스 크림', '크림 · 잡티·미백 케어'],
    ['아오엘 PDRN 인텐시브 리커버리 크림', '크림 · 피부 진정·회복'],
    ['록키스 스네일크림', '크림 · 진정·영양 (목까지)'],
    ['더마컴비안트 펩타이드 크림', '크림 · 탄력·장벽 (목까지)'],
    ['리뉴엣 리클레어 페이스 크림 포 브라이트닝 앤 글로우', '크림 · 수분·화사한 톤업'],
    ['타이드온스킨 펩타이드 배리어 크림', '크림 · 장벽 회복·보습'],
    /* 2026-12-05 새로 산 세럼 — 이미 목록에 있으면 한 번만 더해요(migratedNesipic) */
    ['네시픽 라이스 펩타 콜라겐 글로우 밀키 세럼', '세럼 · 속건조·결광·탄력 (모닝·나이트)'],
    /* 2026-12-17 새로 산 미스트 2종 — 이미 목록에 있으면 한 번만 더해요(migratedMist261217) */
    ['케이-베리어 컴플렉스 카니카 리커버리 에센스 미스트', '미스트 · 진정·장벽 (아르니카 10%·병풀·PDRN)'],
    ['비오진 알부민 멜라리셋 토닝 미스트', '미스트 · 미백·광채 (알부민·콜라겐·2중 기능성)']
  ];

  /* ---------------------------------------------------------
     1. 작은 도우미들
  --------------------------------------------------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function parseKey(k) {
    var p = String(k).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function addDays(d, n) {
    var x = new Date(d.getTime());
    x.setDate(x.getDate() + n);
    return x;
  }
  function diffDays(fromKey, toKey) {
    return Math.round((parseKey(toKey) - parseKey(fromKey)) / 86400000);
  }
  function uid(prefix) {
    return prefix + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6);
  }
  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function todayKey() { return dayKey(new Date()); }
  function todayLabel() {
    var d = new Date();
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + DAY_WORDS[d.getDay()] + '요일';
  }
  function shortDate(k) {
    var d = parseKey(k);
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }
  function md(k) {
    var d = parseKey(k);
    return (d.getMonth() + 1) + '/' + d.getDate();
  }
  function ampm(hm) {
    var p = String(hm || '').split(':');
    if (p.length < 2 || p[0] === '') return String(hm || '');
    var h = Number(p[0]);
    var m = Number(p[1]);
    if (isNaN(h) || isNaN(m)) return String(hm);
    var ap = h < 12 ? '오전' : '오후';
    var hh = h % 12;
    if (hh === 0) hh = 12;
    return ap + ' ' + hh + ':' + pad2(m);
  }
  function nowStamp() {
    var d = new Date();
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  /* "2026-12-02 05:20" · "12월 2일 05:20" 둘 다 읽어요 */
  function parseStamp(s) {
    var t = String(s || '').trim();
    var m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})/);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]));
    m = t.match(/^(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*(\d{1,2}):(\d{2})/);
    if (m) return new Date(new Date().getFullYear(), Number(m[1]) - 1, Number(m[2]), Number(m[3]), Number(m[4]));
    m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return null;
  }
  function normTitle(s) {
    return String(s || '').replace(/\s+/g, '').replace(/[.?!,~\u3002\uff1f\uff01]+$/g, '').toLowerCase();
  }

  /* ---------------------------------------------------------
     2. 상태
  --------------------------------------------------------- */
  function makeSteps(rows, prefix) {
    return rows.map(function (r, i) {
      return { id: prefix + (i + 1), product: r[0], note: r[1] };
    });
  }

  function isCreamStep(step) {
    if (!step) return false;
    if (step.cream) return true;
    return String(step.product || '').indexOf('크림 1종') >= 0;
  }

  function beautyProductList() {
    return seedProductInfo(PRODUCTS.map(function (p, i) { return { id: 'p' + (i + 1), name: p[0], role: p[1] }; }));
  }

  function beautyCosmetics() {
    var c = {
      morning: makeSteps(MORNING_STEPS, 'm'),
      night: makeSteps(NIGHT_STEPS, 'n'),
      caution: makeSteps(CAUTION_STEPS, 'c')
    };
    c.night.forEach(function (s) { if (isCreamStep(s)) s.cream = true; });
    return c;
  }

  /* 복합성 14종 · 새 루틴으로 한 번만 갈아 끼워요
     (예전 저장본 · 동기화본 · 백업 복원에도 같이 적용)
     · 내용이 아니라 migratedBeautyV4 표시로만 판단해요.
       예전엔 제품 이름 14개만 보고 건너뛰어서, 사용자가 직접 넣어 둔
       14번째 제품 때문에 루틴이 바뀌지 않는 일이 있었어요. */
  function applyBeautyV4(st) {
    st.products = beautyProductList();
    var fresh = beautyCosmetics();
    if (!st.cosmetics || typeof st.cosmetics !== 'object') st.cosmetics = {};
    st.cosmetics.morning = fresh.morning;
    st.cosmetics.night = fresh.night;
    st.cosmetics.caution = fresh.caution;
    st.migratedBeautyV4 = true;
    return st;
  }

  /* ---------------------------------------------------------
     2번 방 — 보유 화장품(종류·성분) · 오늘 밤 크림 후보 ·
     스페셜 케어 · 오늘 피부 체크 → 모닝·나이트 루틴 추천
     (값은 모두 state 에 저장되고 Gist 동기화·백업에 같이 실립니다)
  --------------------------------------------------------- */
  var PROD_KINDS = ['토너', '미스트', '에센스', '세럼', '앰플', '크림', '각질·스페셜', '선크림', '기타'];
  /* 오늘 피부 체크 5항목 · 밤 스페셜 케어 기본값 */
  var SKIN_ITEMS = [
    { key: 'trouble', label: '트러블' },
    { key: 'dry', label: '건조함' },
    { key: 'oil', label: '유분기' },
    { key: 'dull', label: '칙칙함' },
    { key: 'sens', label: '민감도' }
  ];
  var NIGHT_EXTRA_DEFAULT = [
    { id: 'nx-aha', product: '아바파하 샴페인 미스트', note: '스페셜 · 각질 케어 · 주 2~3회 밤에만', track: 'extra' }
  ];
  var PROD_WHENS = [
    { v: 'both', label: '모닝·나이트' },
    { v: 'am', label: '모닝만' },
    { v: 'pm', label: '나이트만' }
  ];
  /* 성분·효능 프리셋 — 누르면 입력칸에 붙어요 */
  var PROD_ACTIVE_PRESETS = [
    '어성초·진정', '수분·보습', '히알루론산', '세라마이드·장벽', '펩타이드·탄력', '콜라겐',
    '쌀발효·결광', '글루타치온·미백', '나이아신아마이드', '비타민C', 'PDRN·회복', '스네일뮤신',
    '스쿠알란', 'AHA·BHA·PHA·각질', '레티놀', '병풀·시카'
  ];
  var NESIPIC_NAME = '네시픽 라이스 펩타 콜라겐 글로우 밀키 세럼';
  var NESIPIC_ACTIVES = '쌀발효·결광·펩타이드·콜라겐';
  /* 보유 15종의 실제 종류·핵심 성분 — 비어 있는 칸만 채워요 */
  var PROD_SEED = [
    { re: /어성초/, kind: '토너', actives: '어성초·진정·수분', when: 'both', memo: '오일프리' },
    { re: /오로라 ?프라임|뷰\(?VU\)?/, kind: '에센스', actives: '수분·결광·톤 정돈', when: 'both', memo: '' },
    { re: /베이비셀|스킨핏/, kind: '앰플', actives: '탄력·영양·재생', when: 'both', memo: '1개만' },
    { re: /디렉소|글루타치온/, kind: '앰플', actives: '글루타치온·미백·톤업', when: 'both', memo: '모닝엔 선크림' },
    { re: /아바파하/, kind: '각질·스페셜', actives: 'AHA·BHA·PHA·각질·모공', when: 'pm', memo: '주 2~3회 밤에만 · 다음 날 선크림' },
    { re: /고져스킨|아쿠아듀/, kind: '크림', actives: 'PDRN·수분·산뜻', when: 'both', memo: '낮에 가볍게' },
    { re: /제라늄/, kind: '미스트', actives: '제라늄·수분·진정', when: 'both', memo: '' },
    { re: /리쥬베닐 ?리페어|피디알엔티엑스/, kind: '크림', actives: 'PDRN·미백·재생', when: 'pm', memo: '목까지' },
    { re: /멜라락티스/, kind: '크림', actives: '미백·잡티', when: 'pm', memo: '' },
    { re: /아오엘|리커버리 ?크림/, kind: '크림', actives: 'PDRN·진정·회복', when: 'pm', memo: '' },
    { re: /록키스|스네일/, kind: '크림', actives: '스네일뮤신·진정·영양', when: 'pm', memo: '목까지' },
    { re: /더마컴비안트|펩타이드 ?크림/, kind: '크림', actives: '펩타이드·탄력·장벽', when: 'pm', memo: '목까지' },
    { re: /리뉴엣|리클레어/, kind: '크림', actives: '나이아신아마이드·브라이트닝·톤업', when: 'both', memo: '' },
    { re: /타이드온스킨|배리어 ?크림/, kind: '크림', actives: '펩타이드·세라마이드·장벽', when: 'both', memo: '' },
    { re: /네시픽|밀키 ?세럼/, kind: '세럼', actives: NESIPIC_ACTIVES, when: 'both', memo: '앰플과 겹치지 않게 1개만 · T존은 얇게' },
    { re: /카니카/, kind: '미스트', actives: '아르니카·병풀·식물성 PDRN·카페인·진정·장벽·수분', when: 'both', memo: '수시로 뿌려요' },
    { re: /비오진|알부민/, kind: '미스트', actives: '알부민·콜라겐·미백·주름개선·광채·수분', when: 'both', memo: '흔들어 뿌리기 · 미백·주름 2중 기능성' }
  ];

  function prodKindFromName(name) {
    var s = String(name || '');
    if (/선\s?크림|선스크린/.test(s)) return '선크림';
    if (/아바파하|필링|각질|패드|레티놀/.test(s)) return '각질·스페셜';
    if (/앰플/.test(s)) return '앰플';
    if (/세럼/.test(s)) return '세럼';
    if (/에센스/.test(s)) return '에센스';
    if (/토너|스킨/.test(s)) return '토너';
    if (/미스트/.test(s)) return '미스트';
    if (/크림/.test(s)) return '크림';
    return '기타';
  }
  /* 저장된 종류 → 없으면 이름·역할에서 추론 */
  function prodKind(p) {
    if (!p) return '기타';
    var k = String(p.kind || '');
    if (PROD_KINDS.indexOf(k) >= 0) return k;
    var r = String(p.role || '');
    for (var i = 0; i < PROD_KINDS.length; i++) {
      if (r.indexOf(PROD_KINDS[i]) === 0) return PROD_KINDS[i];
    }
    return prodKindFromName(p.name);
  }
  function prodActives(p) {
    if (!p) return '';
    var a = String(p.actives || '');
    if (a) return a;
    /* 옛 '종류 · 성분' 한 줄에서 성분만 떼어 보여 줘요 */
    var r = String(p.role || '');
    var i = r.indexOf('·');
    return i >= 0 ? r.slice(i + 1).trim() : '';
  }
  function prodActivesText(p) {
    return prodKind(p) + ' ' + prodActives(p) + ' ' + String((p && p.name) || '');
  }
  function prodWhenText(p) {
    var w = (p && p.when) || 'both';
    for (var i = 0; i < PROD_WHENS.length; i++) if (PROD_WHENS[i].v === w) return PROD_WHENS[i].label;
    return '모닝·나이트';
  }

  /* 네시픽 세럼은 목록에 없을 때 한 번만 더해요 (사용자가 지우면 다시 넣지 않음) */
  function ensureNesipic(st) {
    if (!Array.isArray(st.products)) st.products = [];
    var hit = st.products.some(function (p) { return p && normTitle(p.name).indexOf('네시픽') >= 0; });
    if (!hit) {
      st.products.push({
        id: 'p-nesipic', name: NESIPIC_NAME, kind: '세럼', actives: NESIPIC_ACTIVES,
        when: 'both', memo: '앰플과 겹치지 않게 1개만 · T존은 얇게',
        role: '세럼 · 속건조·결광·탄력 (모닝·나이트)'
      });
    }
    st.migratedNesipic = true;
    return st;
  }

  /* 2026-12-17 새로 산 미스트 2종 — 목록에 없을 때 한 번만 더해요.
     · 표시(migratedMist261217)가 없을 때만 돌아서 사용자가 지우면 다시 살아나지 않아요.
     · 사용자가 직접 고친 목록은 건드리지 않고 뒤에 붙이기만 해요. */
  var MIST_261217 = [
    {
      id: 'p-canica-261217', name: '케이-베리어 컴플렉스 카니카 리커버리 에센스 미스트',
      kind: '미스트', actives: '아르니카·병풀·식물성 PDRN·카페인·진정·장벽·수분', when: 'both',
      memo: '수시로 뿌려요', role: '미스트 · 진정·장벽 (아르니카 10%·병풀·PDRN)'
    },
    {
      id: 'p-beogin-261217', name: '비오진 알부민 멜라리셋 토닝 미스트',
      kind: '미스트', actives: '알부민·콜라겐·미백·주름개선·광채·수분', when: 'both',
      memo: '흔들어 뿌리기 · 미백·주름 2중 기능성', role: '미스트 · 미백·광채 (알부민·콜라겐)'
    }
  ];
  var MIST_261217_RES = [/카니카/, /비오진|알부민/];
  function ensureMists261217(st) {
    if (!Array.isArray(st.products)) st.products = [];
    MIST_261217.forEach(function (base, i) {
      var re = MIST_261217_RES[i];
      var hit = st.products.some(function (p) {
        return p && (normTitle(p.name) === normTitle(base.name) || re.test(normTitle(p.name)));
      });
      if (!hit) {
        st.products.push({
          id: base.id, name: base.name, kind: base.kind, actives: base.actives,
          when: base.when, memo: base.memo, role: base.role
        });
      }
    });
    st.migratedMist261217 = true;
    return st;
  }

  /* 종류·성분이 비어 있는 제품만 채워요 — 제품명·목록·순서는 그대로 */
  function seedProductInfo(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (p) {
      if (!p || typeof p !== 'object') return;
      var name = String(p.name || '');
      var seed = null;
      for (var i = 0; i < PROD_SEED.length; i++) {
        if (PROD_SEED[i].re.test(name)) { seed = PROD_SEED[i]; break; }
      }
      var q = { id: p.id, name: p.name, role: p.role || '' };
      q.kind = p.kind && PROD_KINDS.indexOf(String(p.kind)) >= 0 ? p.kind : (seed ? seed.kind : prodKindFromName(name));
      q.actives = (p.actives !== undefined && String(p.actives).trim()) ? p.actives : (seed ? seed.actives : '');
      q.when = (p.when === 'am' || p.when === 'pm' || p.when === 'both') ? p.when : (seed ? seed.when : 'both');
      q.memo = p.memo !== undefined ? String(p.memo) : (seed ? seed.memo : '');
      if (p.cream) q.cream = true;
      out.push(q);
    });
    return out;
  }

  function defaultNightCreams() {
    return CREAMS.map(function (c) { return c[0]; });
  }

  /* 사용자가 [등록]에서 직접 고른 후보 — 저장값이 없으면 기본 8종 */
  function nightCreamList() {
    if (!Array.isArray(state.nightCreams)) return defaultNightCreams();
    return state.nightCreams.filter(function (n) { return typeof n === 'string' && n.trim(); });
  }

  function findProductByName(name) {
    var v = normTitle(name);
    var list = state.products || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && normTitle(list[i].name) === v) return list[i];
    }
    return null;
  }

  function creamRoleOf(name) {
    for (var i = 0; i < CREAMS.length; i++) if (CREAMS[i][0] === name) return CREAMS[i][1];
    var p = findProductByName(name);
    return p ? prodActives(p).slice(0, 22) : '';
  }

  function defaultNightExtras() {
    return NIGHT_EXTRA_DEFAULT.map(function (x) {
      return { id: x.id, product: x.product, note: x.note, track: x.track || 'extra' };
    });
  }
  function normalizeNightExtras(list) {
    if (!Array.isArray(list)) return defaultNightExtras();
    return list.filter(function (x) { return x && typeof x === 'object'; }).map(function (x, i) {
      return {
        id: (typeof x.id === 'string' && x.id) ? x.id : ('nx-' + i),
        product: String(x.product || '').slice(0, 60),
        note: String(x.note || '').slice(0, 60),
        track: 'extra'
      };
    }).filter(function (x) { return !!x.product; });
  }
  function nightExtras() {
    if (!Array.isArray(state.nightExtras)) state.nightExtras = defaultNightExtras();
    return state.nightExtras;
  }

  function extraUseList(id) {
    if (!state.extraUse || typeof state.extraUse !== 'object') state.extraUse = {};
    if (!Array.isArray(state.extraUse[id])) state.extraUse[id] = [];
    return state.extraUse[id];
  }
  function extraOn(item) {
    if (!item) return false;
    return extraUseList(item.id).indexOf(currentDay) >= 0;
  }
  function extraWeekCount(item) {
    if (!item) return 0;
    var start = weekStartKey();
    var t = currentDay;
    return extraUseList(item.id).filter(function (k) { return k >= start && k <= t; }).length;
  }
  function extraToggle(item) {
    if (!item) return;
    var list = extraUseList(item.id);
    var idx = list.indexOf(currentDay);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(currentDay);
    save();
    renderBeauty();
  }

  /* ---- 오늘 피부 체크 (1~5단계 · 날짜가 바뀌면 새로) ---- */
  function skinToday() {
    var s = state.skinCheck;
    if (!s || typeof s !== 'object' || s.date !== todayKey()) return null;
    if (!s.v || typeof s.v !== 'object') s.v = {};
    return s;
  }
  function skinValues() {
    var s = skinToday();
    if (!s) return null;
    var out = {};
    for (var i = 0; i < SKIN_ITEMS.length; i++) {
      var n = Number(s.v[SKIN_ITEMS[i].key]);
      if (!(n >= 1 && n <= 5)) return null;
      out[SKIN_ITEMS[i].key] = n;
    }
    return out;
  }
  function skinSet(key, val) {
    var t = todayKey();
    var s = skinToday();
    if (!s) s = state.skinCheck = { date: t, v: {} };
    s.v[key] = Math.max(1, Math.min(5, Number(val) || 0));
    var vals = skinValues();
    if (vals) {
      var first = !s.plan;
      s.plan = skinPlan(vals);
      if (!Array.isArray(state.skinLog)) state.skinLog = [];
      state.skinLog = state.skinLog.filter(function (r) { return r && r.date !== t; });
      state.skinLog.push({ date: t, v: vals });
      if (state.skinLog.length > 60) state.skinLog = state.skinLog.slice(-60);
      save();
      renderBeauty();
      refreshSkinSheet();
      if (first && window.KH && KH.skinPlanShare) {
        try { KH.skinPlanShare(vals, s.plan); } catch (e) { /* 무시 */ }
      }
      return;
    }
    save();
    renderBeauty();
    refreshSkinSheet();
  }
  /* 팝업으로 띄운 피부 체크도 같이 새로 그려요 */
  function refreshSkinSheet() {
    if (!activeSheet || !activeSheet.skinCard || !sheetBodyEl) return;
    activeSheet.body = skinCardHtml();
    sheetBodyEl.innerHTML = activeSheet.body;
  }
  function skinLabelOf(vals) {
    if (!vals) return '';
    return SKIN_ITEMS.map(function (it) { return it.label + ' ' + vals[it.key]; }).join(' · ');
  }
  /* 저장된 체크·추천 (오늘 것) — 보유 화장품이 바뀌면(추가·수정·삭제) 늘 지금 목록으로 다시 골라요 */
  function skinSummary() {
    var vals = skinValues();
    if (!vals) return null;
    var s = skinToday();
    var plan = skinPlan(vals);
    if (s) s.plan = plan;
    return { vals: vals, plan: plan, label: skinLabelOf(vals), date: s.date };
  }

  /* ---- 보유 화장품의 종류·성분으로 고르기 ----
     제품 이름을 코드에 박아 두지 않고, 지금 state.products 의 종류·핵심 성분·언제 로만 골라요.
     목록에서 빼면 다음 계산부터 바로 후보에서 빠지고, 새로 넣으면 성분에 맞게 올라와요. */
  var PROD_TAGS = [
    { tag: 'sooth', re: /진정|어성초|시카|병풀|센텔라|카니카|아르니카|마데카/ },
    { tag: 'hydra', re: /수분|보습|촉촉|히알루론|아쿠아|하이드라|속건조/ },
    { tag: 'barrier', re: /장벽|세라마이드|배리어|회복|리커버리|재생/ },
    { tag: 'firm', re: /펩타이드|탄력|콜라겐|리프팅|주름|스쿠알란/ },
    { tag: 'bright', re: /글루타치온|미백|톤업|브라이트닝|나이아신|멜라|비타민C|알부민/ },
    { tag: 'glow', re: /쌀발효|결광|글로우|광채|밀키/ },
    { tag: 'repair', re: /PDRN|피디알엔|스네일|달팽이|뮤신/ },
    { tag: 'exfo', re: /각질|AHA|BHA|PHA|필링|레티놀|모공/ },
    { tag: 'light', re: /산뜻|가볍|오일프리|오일 프리/ },
    { tag: 'neck', re: /목까지|목주름/ }
  ];
  function prodTags(p) {
    var t = prodActivesText(p) + ' ' + String((p && p.memo) || '');
    var out = {};
    PROD_TAGS.forEach(function (x) { if (x.re.test(t)) out[x.tag] = true; });
    if (prodKind(p) === '각질·스페셜') out.exfo = true;
    return out;
  }
  /* kinds: 종류 후보 · when: 'am'/'pm' (모닝만·나이트만 표시를 지켜요)
     want: 오늘 피부에 맞는 성분 이름표 (앞에 있을수록 무겁게) · skipExfo: 각질·고기능은 빼기 */
  function pickProd(kinds, when, want, skipExfo) {
    var list = (state.products || []).filter(function (p) {
      if (!p || kinds.indexOf(prodKind(p)) < 0) return false;
      var w = p.when || 'both';
      if (when === 'am' && w === 'pm') return false;
      if (when === 'pm' && w === 'am') return false;
      if (skipExfo && prodTags(p).exfo) return false;
      return true;
    });
    var best = null, bestScore = -1e9;
    list.forEach(function (p) {
      var tags = prodTags(p);
      var score = 0;
      (want || []).forEach(function (tag, i) { if (tags[tag]) score += (want.length - i); });
      /* 같은 점수면 목록에 먼저 있는 것 — 사용자가 정한 차례를 따라요 */
      score = score * 100 - list.indexOf(p);
      if (score > bestScore) { bestScore = score; best = p; }
    });
    return best ? best.name : '';
  }

  /* 5개 수치 + 보유 화장품의 종류·성분 → 오늘 쓸 것만 골라 모닝·나이트 루틴 */
  function skinPlan(v) {
    v = v || {};
    var g = function (k) { var n = Number(v[k]); return isFinite(n) ? n : 0; };
    var trouble = g('trouble'), dry = g('dry'), oil = g('oil'), dull = g('dull'), sens = g('sens');
    var sensHigh = sens >= 4 || trouble >= 4;
    var dryHigh = dry >= 4;
    var oilHigh = oil >= 4;
    var dullHigh = dull >= 4;

    var AM = ['세럼', '앰플', '에센스'];
    var PM = ['세럼', '앰플', '에센스'];
    var morning = [];
    var night = [];
    var note = '';

    /* 모닝 */
    var mToner = pickProd(['토너', '미스트'], 'am',
      sensHigh ? ['sooth', 'barrier', 'hydra'] : (dryHigh ? ['hydra', 'glow', 'sooth'] : ['hydra', 'sooth', 'glow']), true);
    if (mToner) morning.push({ t: mToner, n: sensHigh ? '진정부터' : '수분 결 정돈' });
    var mSerum = '';
    var mNote = '';
    if (dullHigh) { mSerum = pickProd(AM, 'am', ['bright', 'glow'], true); mNote = '칙칙함 · 톤업'; }
    else if (dryHigh) { mSerum = pickProd(AM, 'am', ['hydra', 'glow', 'firm'], true); mNote = '속건조 · 결광'; }
    else if (oilHigh) { mSerum = pickProd(['에센스', '세럼'], 'am', ['light', 'hydra', 'glow'], true); mNote = 'T존 가벼운 수분'; }
    else { mSerum = pickProd(AM, 'am', ['hydra', 'glow', 'sooth'], true); mNote = '수분 결 정돈'; }
    if (mSerum && mSerum !== mToner) morning.push({ t: mSerum, n: mNote + ' · 1개만' });
    var mCream = pickProd(['크림'], 'am',
      (oilHigh || sensHigh) ? ['light', 'hydra', 'bright'] : ['hydra', 'firm', 'glow', 'bright'], true);
    if (mCream) morning.push({ t: mCream, n: oilHigh ? '소량 · T존은 스치듯, 볼만' : '소량 1종만' });
    morning.push({ t: '선크림', n: '마지막 단계 · 자외선 차단' });

    /* 나이트 */
    var nToner = pickProd(['토너', '미스트'], 'pm',
      sensHigh ? ['sooth', 'barrier', 'repair'] : ['hydra', 'sooth', 'bright'], true);
    if (nToner) night.push({ t: nToner, n: sensHigh ? '각질 대신 진정부터' : '첫 단계 정돈' });
    var nSerum = '';
    var nNote = '';
    if (sensHigh) { nSerum = pickProd(PM, 'pm', ['repair', 'sooth', 'firm'], true); nNote = '재생·진정'; }
    else if (dullHigh) { nSerum = pickProd(PM, 'pm', ['bright', 'glow'], true); nNote = '톤·결 정돈'; }
    else if (dryHigh) { nSerum = pickProd(PM, 'pm', ['hydra', 'firm', 'glow'], true); nNote = '속건조 보습'; }
    else if (oilHigh) { nSerum = pickProd(['에센스', '세럼'], 'pm', ['light', 'hydra', 'glow'], true); nNote = '가벼운 수분'; }
    else { nSerum = pickProd(PM, 'pm', ['hydra', 'firm', 'glow'], true); nNote = '1개만'; }
    if (nSerum && nSerum !== nToner) night.push({ t: nSerum, n: nNote === '1개만' ? nNote : nNote + ' · 1개만' });
    var nCream = pickProd(['크림'], 'pm',
      sensHigh ? ['sooth', 'repair', 'barrier']
        : (dullHigh ? ['bright', 'glow']
          : (dryHigh ? ['barrier', 'hydra', 'firm']
            : (oilHigh ? ['hydra', 'light', 'bright'] : ['hydra', 'barrier', 'glow']))), true);
    if (nCream) night.push({ t: nCream, n: '오늘 밤 크림 1종' });

    /* 밤 스페셜(각질) — 민감·트러블이 높으면 오늘은 쉬어요 */
    var specials = (state.nightExtras || []).filter(function (x) { return x && x.product; });
    if (specials.length) {
      var sp = specials[0].product;
      if (sensHigh) note = '민감도·트러블이 높아 오늘은 ' + sp + ' 같은 각질·고기능은 쉬어요.';
      else if (dullHigh) note = '칙칙함엔 미백을 밤에 1개만, 다음 날 아침 선크림 필수예요.';
      else if (dryHigh) note = '속건조엔 세럼 다음에 크림으로 꼭 덮어 주세요.';
      else if (oilHigh) note = '유분이 높아 T존은 얇게, 수분 위주로 가볍게 발라 주세요.';
    } else if (sensHigh) note = '민감도·트러블이 높아 오늘은 고기능 앰플을 쉬어요.';
    else if (dullHigh) note = '칙칙함엔 미백을 밤에 1개만, 다음 날 아침 선크림 필수예요.';
    else if (dryHigh) note = '속건조엔 세럼 다음에 크림으로 꼭 덮어 주세요.';

    return { morning: morning, night: night, note: note };
  }

  /* ---- 새 화장품 등록 (수동) ---- */
  function productSheetBody(p) {
    var kind = p ? prodKind(p) : '토너';
    var act = p ? prodActives(p) : '';
    var when = (p && p.when) || 'both';
    var html = '<div class="field"><label>제품명</label>'
      + '<input type="text" name="name" value="' + esc(p ? p.name : '') + '" placeholder="예) 네시픽 라이스 펩타 콜라겐 글로우 밀키 세럼" autocomplete="off"></div>';
    html += '<div class="field"><label>종류</label><div class="pf-chips" data-pf-group="kind">';
    PROD_KINDS.forEach(function (k) {
      html += '<button type="button" class="pf-chip' + (k === kind ? ' on' : '') + '" data-act="pf-kind" data-v="' + esc(k) + '">' + esc(k) + '</button>';
    });
    html += '</div><input type="hidden" name="kind" value="' + esc(kind) + '"></div>';
    html += '<div class="field pf-field"><label>핵심 성분 · 효능</label>'
      + '<input type="text" name="actives" value="' + esc(act) + '" placeholder="예) 어성초 · 진정 · 수분" autocomplete="off">'
      + '<div class="pf-chips pf-chips-sm">';
    PROD_ACTIVE_PRESETS.forEach(function (a) {
      html += '<button type="button" class="pf-chip" data-act="pf-active" data-v="' + esc(a) + '">' + esc(a) + '</button>';
    });
    html += '</div></div>';
    html += '<div class="field"><label>언제</label><div class="pf-chips" data-pf-group="when">';
    PROD_WHENS.forEach(function (w) {
      html += '<button type="button" class="pf-chip' + (w.v === when ? ' on' : '') + '" data-act="pf-when" data-v="' + w.v + '">' + esc(w.label) + '</button>';
    });
    html += '</div><input type="hidden" name="when" value="' + esc(when) + '"></div>';
    html += '<div class="field"><label>메모 (선택)</label>'
      + '<input type="text" name="memo" value="' + esc(p && p.memo ? p.memo : '') + '" placeholder="예) 주 2~3회 밤에만 · 앰플과 겹치지 않게" autocomplete="off"></div>';
    return html;
  }

  function openProductSheet(target) {
    openSheet({
      title: target ? '화장품 수정' : '화장품 추가',
      body: productSheetBody(target),
      onSubmit: function (v) {
        var name = String(v.name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
        if (!name) { toast('제품 이름을 적어 주세요'); return; }
        var data = {
          name: name,
          kind: PROD_KINDS.indexOf(String(v.kind)) >= 0 ? v.kind : prodKindFromName(name),
          actives: String(v.actives || '').replace(/\s+/g, ' ').trim().slice(0, 60),
          when: (v.when === 'am' || v.when === 'pm') ? v.when : 'both',
          memo: String(v.memo || '').replace(/\s+/g, ' ').trim().slice(0, 60)
        };
        if (target) {
          target.name = data.name; target.kind = data.kind; target.actives = data.actives;
          target.when = data.when; target.memo = data.memo;
        } else {
          state.products.push({
            id: uid('p-'), name: data.name, kind: data.kind, actives: data.actives,
            when: data.when, memo: data.memo, role: ''
          });
        }
        /* 새로 넣은 크림은 오늘 밤 크림 후보에도 올려 둬요 */
        if (data.kind === '크림' && nightCreamList().indexOf(data.name) < 0) {
          state.nightCreams = nightCreamList().concat([data.name]);
        }
        save();
        renderBeauty();
        refreshSkinSheet();
        toast(target ? '화장품을 고쳤어요' : '보유 화장품에 넣었어요 · ' + data.kind);
      },
      onDelete: target ? function () {
        state.products = state.products.filter(function (x) { return x.id !== target.id; });
        save();
        renderBeauty();
        refreshSkinSheet();
      } : null
    });
  }

  /* ---- 화면 조각 ---- */
  function skinCardHtml() {
    var s = skinToday();
    var v = (s && s.v) || {};
    var sum = skinSummary();
    var html = '<div class="skin-card">';
    html += '<div class="skin-head"><b>오늘 피부 체크</b><span class="skin-side"><em>' + shortDate(todayKey()) + '</em>'
      + '<button type="button" class="skin-caution" data-act="caution-open">주의사항</button></span></div>';
    SKIN_ITEMS.forEach(function (it) {
      var cur = Number(v[it.key]) || 0;
      html += '<div class="skin-row"><span class="skin-label">' + it.label + '</span><span class="skin-chips">';
      for (var i = 1; i <= 5; i++) {
        html += '<button type="button" class="skin-chip' + (cur === i ? ' on' : (i <= cur ? ' past' : '')) + '"'
          + ' data-act="skin-set" data-k="' + it.key + '" data-v="' + i + '"'
          + ' aria-label="' + it.label + ' ' + i + '단계" aria-pressed="' + (cur === i ? 'true' : 'false') + '">' + i + '</button>';
      }
      html += '</span></div>';
    });
    if (sum) {
      html += '<div class="skin-plan">';
      html += '<div class="skin-plan-row"><b>모닝</b><ol>' + sum.plan.morning.map(function (x) {
        return '<li>' + esc(x.t) + '<i>' + esc(x.n) + '</i></li>';
      }).join('') + '</ol></div>';
      html += '<div class="skin-plan-row"><b>나이트</b><ol>' + sum.plan.night.map(function (x) {
        return '<li>' + esc(x.t) + '<i>' + esc(x.n) + '</i></li>';
      }).join('') + '</ol></div>';
      if (sum.plan.note) html += '<p class="skin-note">' + esc(sum.plan.note) + '</p>';
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  function openCreamSetup() {
    var list = state.products || [];
    var cur = nightCreamList();
    var body = '<div class="cream-setup">';
    list.forEach(function (p, i) {
      var on = cur.indexOf(p.name) >= 0;
      body += '<label class="cream-opt"><input type="checkbox" name="c' + i + '"' + (on ? ' checked' : '') + '>'
        + '<span class="co-body"><b>' + esc(p.name) + '</b>'
        + '<em>' + esc(prodKind(p)) + (prodActives(p) ? ' · ' + esc(prodActives(p)) : '') + '</em></span></label>';
    });
    body += '</div>';
    openSheet({
      title: '오늘 밤 크림 후보',
      body: body,
      onSubmit: function (v) {
        var picked = [];
        list.forEach(function (p, i) { if (v['c' + i]) picked.push(p.name); });
        if (!picked.length) { toast('크림 후보를 1개 이상 골라 주세요'); return; }
        state.nightCreams = picked;
        save();
        renderBeauty();
        toast('오늘 밤 크림 후보 ' + picked.length + '종');
      }
    });
  }

  function openExtraSheet(target) {
    openSheet({
      title: target ? '스페셜 케어 수정' : '스페셜 케어 추가',
      fields: [
        { name: 'product', label: '제품명', type: 'product', value: target ? target.product : '', placeholder: '예) 아바파하 샴페인 미스트' },
        { name: 'note', label: '안내 · 주기 (선택)', type: 'text', value: target ? (target.note || '') : '', placeholder: '예) 주 2~3회 밤에만' }
      ],
      onSubmit: function (v) {
        var nm = String(v.product || '').replace(/\s+/g, ' ').trim();
        if (!nm) return;
        if (target) {
          target.product = nm;
          target.note = String(v.note || '').replace(/\s+/g, ' ').trim();
        } else {
          state.nightExtras.push({ id: uid('nx-'), product: nm, note: String(v.note || '').replace(/\s+/g, ' ').trim(), track: 'extra' });
        }
        save();
        renderBeauty();
      },
      onDelete: target ? function () {
        state.nightExtras = nightExtras().filter(function (x) { return x.id !== target.id; });
        if (state.extraUse) delete state.extraUse[target.id];
        save();
        renderBeauty();
      } : null
    });
  }

  function normalizePetRecord(r, i, pet, kind) {
    return {
      id: (r && r.id) || (pet + '-' + kind + '-' + i),
      date: (r && typeof r.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.date)) ? r.date : '',
      note: (r && typeof r.note === 'string') ? r.note : ''
    };
  }

  function normalizePet(src, pet, base) {
    var p = base || defaultPet(pet);
    if (!src || typeof src !== 'object') return p;
    if (typeof src.name === 'string' && src.name.trim()) p.name = src.name.trim().slice(0, 20);
    p.breed = (typeof src.breed === 'string' && src.breed.trim()) ? src.breed.trim().slice(0, 20) : (pet === 'peanut' ? '단모 치와와' : '');
    p.birth = (typeof src.birth === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(src.birth)) ? src.birth : '';
    p.regNo = (typeof src.regNo === 'string') ? src.regNo.trim().slice(0, 30) : '';
    p.weight = (typeof src.weight === 'string') ? src.weight : (typeof src.weight === 'number' ? String(src.weight) : '');
    p.size = (typeof src.size === 'string') ? src.size : '';
    p.note = (typeof src.note === 'string') ? src.note : '';
    p.memo = (typeof src.memo === 'string') ? src.memo.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
    ['deworm', 'heart'].forEach(function (kind) {
      var list = Array.isArray(src[kind]) ? src[kind] : [];
      p[kind] = list.filter(function (r) { return r && typeof r === 'object'; })
        .map(function (r, i) { return normalizePetRecord(r, i, pet, kind); })
        .filter(function (r) { return !!r.date; })
        .sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
    });
    return p;
  }

  function normalizePassport(src) {
    var out = defaultPassport();
    if (!src || typeof src !== 'object') return out;
    out.kero = normalizePet(src.kero, 'kero', out.kero);
    out.vero = normalizePet(src.vero, 'vero', out.vero);
    out.peanut = normalizePet(src.peanut, 'peanut', out.peanut);
    return out;
  }

  function normalizeDiet(src) {
    var out = defaultDiet();
    if (!src || typeof src !== 'object') return out;
    var f = src.fast;
    if (f && typeof f === 'object') {
      var startAt = Number(f.startAt);
      out.fast.startAt = (isFinite(startAt) && startAt > 0) ? startAt : 0;
      out.fast.preset = ['free', '16', '18', '20'].indexOf(String(f.preset)) >= 0 ? String(f.preset) : 'free';
      /* 날짜별 단식 분 — 7일 그래프에 써요 */
      if (f.history && typeof f.history === 'object') {
        Object.keys(f.history).forEach(function (k) {
          var n = Number(f.history[k]);
          if (/^\d{4}-\d{2}-\d{2}$/.test(k) && isFinite(n) && n > 0) out.fast.history[k] = Math.min(7 * 1440, Math.round(n));
        });
      }
    }
    if (src.water && typeof src.water === 'object') {
      Object.keys(src.water).forEach(function (k) {
        var n = Number(src.water[k]);
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && isFinite(n) && n > 0) out.water[k] = Math.min(8, Math.round(n));
      });
    }
    if (Array.isArray(src.weigh)) {
      out.weigh = src.weigh.filter(function (r) {
        return r && typeof r.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
          isFinite(Number(r.kg)) && Number(r.kg) > 0 && Number(r.kg) < 300;
      }).map(function (r) { return { date: r.date, kg: Math.round(Number(r.kg) * 10) / 10 }; });
    }
    var goal = Number(src.goal);
    out.goal = (isFinite(goal) && goal > 0 && goal < 300) ? Math.round(goal * 10) / 10 : 0;
    if (src.last && typeof src.last === 'object' && isFinite(Number(src.last.ms)) && Number(src.last.ms) > 0) {
      out.last = {
        ms: Number(src.last.ms), startAt: Number(src.last.startAt) || 0,
        endAt: Number(src.last.endAt) || 0, preset: String(src.last.preset || 'free')
      };
      /* 예전에 마친 단식 한 건도 7일 그래프에 한 번만 올려 둬요 */
      if (out.last.endAt > 0 && !Object.keys(out.fast.history).length) {
        var lk = dayKey(new Date(out.last.endAt));
        out.fast.history[lk] = Math.min(7 * 1440, Math.round(out.last.ms / 60000));
      }
    }
    return out;
  }

  function normalizeSleep(src) {
    var out = defaultSleep();
    if (!src || typeof src !== 'object') return out;
    var startAt = Number(src.startAt);
    out.startAt = (isFinite(startAt) && startAt > 0) ? startAt : 0;
    if (src.days && typeof src.days === 'object') {
      Object.keys(src.days).forEach(function (k) {
        var n = Number(src.days[k]);
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && isFinite(n) && n > 0) out.days[k] = Math.min(1440, Math.round(n));
      });
    }
    return out;
  }

  /* 챌린지 탭 타이머 저장본 — 처음에는 예전 수면·단식 기록을 그대로 옮겨 담아요 */
  function normalizeTimers(src, base) {
    var out = defaultTimers();
    var legacySleepDays = (base && base.sleep && base.sleep.days && typeof base.sleep.days === 'object') ? base.sleep.days : {};
    var legacyFastHist = (base && base.diet && base.diet.fast && base.diet.fast.history && typeof base.diet.fast.history === 'object') ? base.diet.fast.history : {};
    var legacySleepStart = (base && base.sleep && Number(base.sleep.startAt) > 0) ? Number(base.sleep.startAt) : 0;
    var legacyFastStart = (base && base.diet && base.diet.fast && Number(base.diet.fast.startAt) > 0) ? Number(base.diet.fast.startAt) : 0;
    var ids = ['sleep', 'fast', 'exercise', 'study', 'alcohol'];
    if (!src || typeof src !== 'object') {
      Object.keys(legacySleepDays).forEach(function (k) {
        var min = Number(legacySleepDays[k]);
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && isFinite(min) && min > 0) {
          out.recs.sleep.push({ id: 'lg-sleep-' + k, date: k, start: 0, end: 0, ms: Math.round(min * 60000) });
          out.sleepSnap[k] = Math.round(min);
        }
      });
      Object.keys(legacyFastHist).forEach(function (k) {
        var min = Number(legacyFastHist[k]);
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && isFinite(min) && min > 0) {
          out.recs.fast.push({ id: 'lg-fast-' + k, date: k, start: 0, end: 0, ms: Math.round(min * 60000) });
        }
      });
      if (legacySleepStart > 0) out.run.sleep.startAt = legacySleepStart;
      if (legacyFastStart > 0) out.run.fast.startAt = legacyFastStart;
      return out;
    }
    var a = (src.alarm && typeof src.alarm === 'object') ? src.alarm : {};
    var setMs = Math.round(Number(a.setMs));
    out.alarm.setMs = (isFinite(setMs) && setMs > 0) ? Math.min(99 * 3600000 + 59 * 60000 + 59000, setMs) : 0;
    var remain = Math.round(Number(a.remainMs));
    out.alarm.remainMs = (isFinite(remain) && remain > 0) ? Math.min(out.alarm.setMs > 0 ? out.alarm.setMs : remain, remain) : 0;
    var endsAt = Number(a.endsAt);
    out.alarm.endsAt = (isFinite(endsAt) && endsAt > 0) ? endsAt : 0;
    out.alarm.sound = a.sound !== false;
    ids.forEach(function (tid) {
      var rs = (src.run && src.run[tid] && typeof src.run[tid] === 'object') ? src.run[tid] : {};
      var st = Number(rs.startAt), bm = Number(rs.baseMs);
      out.run[tid].startAt = (isFinite(st) && st > 0) ? st : 0;
      out.run[tid].baseMs = (isFinite(bm) && bm > 0) ? Math.min(60 * 86400000, Math.round(bm)) : 0;
      var list = (src.recs && Array.isArray(src.recs[tid])) ? src.recs[tid] : [];
      out.recs[tid] = list.map(function (r0, i) {
        if (!r0 || typeof r0 !== 'object') return null;
        var date = /^\d{4}-\d{2}-\d{2}$/.test(String(r0.date || '')) ? String(r0.date) : '';
        var ms = Math.round(Number(r0.ms));
        if (!date || !isFinite(ms) || ms <= 0) return null;
        var s0 = Number(r0.start), e0 = Number(r0.end);
        return {
          id: (typeof r0.id === 'string' && r0.id) ? r0.id : ('tm-' + i + '-' + Date.now().toString(36)),
          date: date,
          start: (isFinite(s0) && s0 > 0) ? Math.round(s0) : 0,
          end: (isFinite(e0) && e0 > 0) ? Math.round(e0) : 0,
          ms: Math.min(60 * 86400000, ms)
        };
      }).filter(Boolean).slice(-4000);
    });
    if (src.sleepSnap && typeof src.sleepSnap === 'object') {
      Object.keys(src.sleepSnap).forEach(function (k) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k)) out.sleepSnap[k] = Math.max(0, Math.round(Number(src.sleepSnap[k]) || 0));
      });
    } else {
      Object.keys(legacySleepDays).forEach(function (k) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k)) out.sleepSnap[k] = Math.round(Number(legacySleepDays[k]) || 0);
      });
    }
    /* 2026-12-20 — 카드 차례 · 직접 바꾼 이름 · 알람 사용 횟수 */
    if (Array.isArray(src.order)) {
      var ord = [];
      src.order.forEach(function (id) {
        id = String(id);
        if (ids.indexOf(id) >= 0 && ord.indexOf(id) < 0) ord.push(id);
      });
      ids.forEach(function (id) { if (ord.indexOf(id) < 0) ord.push(id); });
      out.order = ord;
    }
    if (src.names && typeof src.names === 'object') {
      ids.forEach(function (id) {
        var nm = src.names[id];
        if (typeof nm === 'string' && nm.replace(/\s+/g, ' ').trim()) out.names[id] = nm.replace(/\s+/g, ' ').trim().slice(0, 12);
      });
    }
    if (src.stats && typeof src.stats === 'object') {
      out.stats.alarmStarts = Math.max(0, Math.round(Number(src.stats.alarmStarts) || 0));
      out.stats.alarmFinishes = Math.max(0, Math.round(Number(src.stats.alarmFinishes) || 0));
    }
    if (src.migratedAlcohol && typeof src.migratedAlcohol === 'object') out.migratedAlcohol = src.migratedAlcohol;
    return out;
  }

  /* 칭호 진열장 저장본 v2 — 승진형(카드 1개 = Lv.1~Lv.7) · 시작 스냅숏 · 누적 기록 */
  function normalizeTitles(src) {
    var out = { v: 2, rep: '', unlocked: {}, start: '', startMs: 0, base: null, tally: null };
    if (!src || typeof src !== 'object' || src.v !== 2) return out;
    if (typeof src.rep === 'string') out.rep = src.rep.slice(0, 80);
    if (src.unlocked && typeof src.unlocked === 'object') {
      Object.keys(src.unlocked).forEach(function (k) {
        var v = Math.round(Number(src.unlocked[k]));
        if (isFinite(v) && v > 0) out.unlocked[k] = Math.min(7, v);
      });
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(src.start || ''))) out.start = String(src.start);
    out.startMs = Math.max(0, Number(src.startMs) || 0);
    if (src.base && typeof src.base === 'object') out.base = src.base;
    if (src.tally && typeof src.tally === 'object') out.tally = src.tally;
    return out;
  }

  /* 2026-12-20 — 기존 100일 챌린지의 운동·공부·금주를 영구 삭제하고,
     금주 시작일(1일차)로 금주 타이머를 실행 상태로 이관해요.
     · 이미 금주 타이머에 기록·진행이 있으면 덮어쓰지 않아요. */
  function migrateChallenge261220(base, saved) {
    var ch = base.challenge;
    var legacyId = function (it) {
      var id = String((it && it.id) || '');
      return id === 'ch-manbo' || id === 'ch-geumju' || id === 'ch-study';
    };
    if (saved && saved.migratedChallenge261220) {
      if (ch && Array.isArray(ch.items)) {
        ch.items = ch.items.filter(function (it) { return !legacyId(it); });
      }
      return;
    }
    base.migratedChallenge261220 = true;
    challengeMigratedNow = true;
    if (!ch || typeof ch !== 'object') return;
    var geumju = null;
    if (Array.isArray(ch.items)) {
      ch.items = ch.items.filter(function (it) {
        if (!it || typeof it !== 'object') return false;
        var id = String(it.id || '');
        var nm = String(it.name || '').replace(/\s+/g, '');
        if (id === 'ch-geumju' || nm === '금주') { geumju = it; return false; }
        if (id === 'ch-manbo' || id === 'ch-study') return false;
        if (nm === '운동' || nm === '공부' || /^만보/.test(nm)) return false;
        return true;
      });
    }
    var t = base.timers || (base.timers = defaultTimers());
    var aRun = t.run && t.run.alcohol ? t.run.alcohol : null;
    var aRecs = (t.recs && Array.isArray(t.recs.alcohol)) ? t.recs.alcohol : [];
    var empty = (!aRun || (Number(aRun.startAt) === 0 && Number(aRun.baseMs) === 0)) && !aRecs.length;
    if (geumju && empty) {
      var startKey = /^\d{4}-\d{2}-\d{2}$/.test(String(geumju.start || '')) ? String(geumju.start) : String(ch.start || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(startKey)) startKey = todayKey();
      var sp = startKey.split('-');
      var startMs = new Date(Number(sp[0]), Number(sp[1]) - 1, Number(sp[2]), 0, 0, 0, 0).getTime();
      if (!(startMs > 0) || startMs > Date.now()) startMs = Date.now();
      t.run.alcohol.startAt = startMs;
      t.run.alcohol.baseMs = 0;
      t.migratedAlcohol = { from: startKey, at: Date.now() };
    }
  }

  /* 가계부 저장본 — 날짜·구분·내역·금액만 남기고 조용히 고쳐요 */
  function normalizeLedger(src) {
    var out = defaultLedger();
    if (!src || typeof src !== 'object') return out;
    /* 고정지출·구독 — 이름·금액·결제 주기(매월/매년)·결제일
       · 예전 저장본에는 cycle·month가 없어요 → 매월로 그대로 써요 */
    if (Array.isArray(src.fixed)) {
      src.fixed.forEach(function (f, i) {
        if (!f || typeof f !== 'object') return;
        var nm = String(f.name || '').replace(/\s+/g, ' ').trim().slice(0, 30);
        var amt = Math.round(Number(f.amount));
        if (!nm || !isFinite(amt) || amt <= 0) return;
        var day = Math.round(Number(f.day));
        day = (isFinite(day) && day >= 1 && day <= 31) ? day : 1;
        var cycle = f.cycle === 'year' ? 'year' : 'month';
        var month = Math.round(Number(f.month));
        month = (isFinite(month) && month >= 1 && month <= 12) ? month : 1;
        var rec = { id: f.id || ('fx-' + i), name: nm, amount: amt, day: day, cycle: cycle };
        if (cycle === 'year') rec.month = month;
        out.fixed.push(rec);
      });
    }
    var budget = Math.round(Number(src.budget));
    out.budget = (isFinite(budget) && budget > 0) ? budget : 0;
    /* 연·월 요약 아카이브 — 오래된 일간 내역을 지울 때 남겨 둔 합계라 지우지 않아요 */
    if (src.archives && typeof src.archives === 'object') {
      ['years', 'months'].forEach(function (kind) {
        var bag = src.archives[kind];
        if (!bag || typeof bag !== 'object') return;
        Object.keys(bag).forEach(function (k) {
          if (kind === 'years' ? !/^\d{4}$/.test(k) : !/^\d{4}-\d{2}$/.test(k)) return;
          var r = bag[k];
          if (!r || typeof r !== 'object') return;
          var inc = Math.round(Number(r.income) || 0);
          var exp = Math.round(Number(r.expense) || 0);
          var sv = Math.round(Number(r.saving) || 0);
          var so = Math.round(Number(r.saving_out) || 0);
          var sk = Math.min(sv, Math.max(0, Math.round(Number(r.saving_keep) || 0)));
          if (!inc && !exp && !sv && !so) return;
          var arec = { income: inc, expense: exp, saving: sv, saving_out: so };
          if (sk > 0) arec.saving_keep = sk;
          out.archives[kind][k] = arec;
        });
      });
    }
    if (!Array.isArray(src.items)) return out;
    src.items.forEach(function (it, i) {
      if (!it || typeof it !== 'object') return;
      var date = (typeof it.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(it.date)) ? it.date : '';
      if (!date) return;
      var amount = Math.round(Number(it.amount));
      if (!isFinite(amount) || amount <= 0) return;
      var irec = {
        id: it.id || ('lg-' + i),
        date: date,
        type: (it.type === 'saving' || it.type === 'saving_out') ? it.type : (it.type === 'income' ? 'income' : 'expense'),
        text: typeof it.text === 'string' ? it.text : '',
        amount: amount,
        createdAt: Number(it.createdAt) || 0
      };
      /* 2026-12-22 — 새 저금만 잔액에서 빼지 않아요 (예전 저금은 keepBalance 속성이 없어요) */
      if (irec.type === 'saving' && it.keepBalance === true) irec.keepBalance = true;
      out.items.push(irec);
    });
    return out;
  }

  /* 2026-12-20 — 루틴 탭: 오늘의 업로드 체크 · 나이트/샤워 루틴 항목
     · 업로드 기록은 날짜별로 최근 30일치만 보관하고 30일이 지난 기록은 저장할 때 자동으로 지워요
     · 먹스타는 이틀 주기라 마지막 업로드 날짜(lastMeoksta)를 따로 기억해 둬요 */
  var RUPLOAD_KEYS = ['reels', 'shorts', 'clipVideo', 'clipFeed', 'meoksta'];
  var RUPLOAD_KEEP_DAYS = 30;
  function isDayKeyStr(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }
  function defaultRoutineUpload() { return { days: {}, lastMeoksta: '' }; }
  function normalizeRoutineUpload(src) {
    var out = defaultRoutineUpload();
    var s = (src && typeof src === 'object') ? src : {};
    if (isDayKeyStr(s.lastMeoksta)) out.lastMeoksta = s.lastMeoksta;
    var days = (s.days && typeof s.days === 'object') ? s.days : {};
    Object.keys(days).forEach(function (k) {
      if (!isDayKeyStr(k)) return;
      var v = days[k];
      if (!v || typeof v !== 'object') return;
      var rec = {};
      var blog = Math.round(Number(v.blog) || 0);
      if (!isFinite(blog) || blog < 0) blog = 0;
      if (blog > 6) blog = 6;
      if (blog > 0) rec.blog = blog;
      RUPLOAD_KEYS.forEach(function (kk) { if (v[kk]) rec[kk] = true; });
      if (Object.keys(rec).length) out.days[k] = rec;
      if (rec.meoksta && k > out.lastMeoksta) out.lastMeoksta = k;
    });
    return out;
  }
  /* 2026-12-22 — 오피스 > 일정: 오늘의 업로드를 5개 월간 달력으로
     · state.uploadCal = { labels:{ blog, clip, youtube, insta1, insta2 }, days:{ 'YYYY-MM-DD': { blog:n, clip:1, youtube:1, insta1:1, insta2:1 } } }
     · 예전 루틴 탭의 30일 업로드 체크(state.routineUpload)는 한 번만 옮겨 와요 (원래 기록은 그대로 남겨요) */
  var UC_KEYS = ['blog', 'clip', 'youtube', 'insta1', 'insta2'];
  var UC_DEFAULT_LABELS = { blog: '블로그', clip: '클립', youtube: '유튜브', insta1: '인스타1', insta2: '인스타2' };
  var UC_TAP_MAX = 6;
  var ucYear = -1, ucMonth = -1;
  var uploadCalSeededNow = false;
  function defaultUploadCal() {
    return { labels: { blog: '블로그', clip: '클립', youtube: '유튜브', insta1: '인스타1', insta2: '인스타2' }, days: {} };
  }
  function normalizeUploadCal(src) {
    var out = defaultUploadCal();
    var s = (src && typeof src === 'object') ? src : {};
    var lb = (s.labels && typeof s.labels === 'object') ? s.labels : {};
    UC_KEYS.forEach(function (k) {
      if (typeof lb[k] === 'string' && lb[k].trim()) out.labels[k] = lb[k].trim().slice(0, 14);
    });
    var days = (s.days && typeof s.days === 'object') ? s.days : {};
    Object.keys(days).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      var v = days[k];
      if (!v || typeof v !== 'object') return;
      var rec = {};
      var b = Math.round(Number(v.blog) || 0);
      if (b > 0) rec.blog = Math.min(99, b);
      ['clip', 'youtube', 'insta1', 'insta2'].forEach(function (kk) { if (Number(v[kk])) rec[kk] = 1; });
      if (Object.keys(rec).length) out.days[k] = rec;
    });
    return out;
  }
  function uploadCalState() {
    if (!state.uploadCal || typeof state.uploadCal !== 'object') state.uploadCal = defaultUploadCal();
    var u = state.uploadCal;
    if (!u.labels || typeof u.labels !== 'object') u.labels = {};
    UC_KEYS.forEach(function (k) {
      if (typeof u.labels[k] !== 'string' || !u.labels[k].trim()) u.labels[k] = UC_DEFAULT_LABELS[k];
    });
    if (!u.days || typeof u.days !== 'object') u.days = {};
    return u;
  }

  /* 오피스 '리스트' > 문구 카드 — 예전 단일 문자열(officeListMemo)도 첫 항목으로 자연스럽게 옮겨요 */
  function normalizeOfficeListMemo(src) {
    var out = [];
    function push(text, id) {
      var t = String(text === null || text === undefined ? '' : text).replace(/\r/g, '');
      if (!t.trim()) return;
      out.push({ id: (typeof id === 'string' && id) ? id : uid('om-'), text: t });
    }
    if (Array.isArray(src)) {
      src.forEach(function (it) {
        if (it && typeof it === 'object') push(it.text, it.id);
        else if (typeof it === 'string') push(it, '');
      });
    } else if (typeof src === 'string') {
      /* 2026-12-15~22 저장본: 단일 문자열 → 첫 항목 */
      push(src, 'om-1');
    }
    var seen = {};
    out.forEach(function (it) { if (seen[it.id]) it.id = uid('om-'); seen[it.id] = true; });
    return out;
  }

  function routineUploadState() {
    if (!state.routineUpload || typeof state.routineUpload !== 'object') state.routineUpload = defaultRoutineUpload();
    var ru = state.routineUpload;
    if (!ru.days || typeof ru.days !== 'object') ru.days = {};
    if (typeof ru.lastMeoksta !== 'string') ru.lastMeoksta = '';
    return ru;
  }
  /* 30일이 지난 업로드 기록은 지워요 (먹스타 마지막 업로드 날짜는 따로 남아요) */
  function pruneRoutineUpload(ru) {
    var o = (ru && typeof ru === 'object') ? ru : routineUploadState();
    if (!o.days || typeof o.days !== 'object') return;
    var cutoff = dayKey(addDays(new Date(), -(RUPLOAD_KEEP_DAYS - 1)));
    Object.keys(o.days).forEach(function (k) { if (k < cutoff) delete o.days[k]; });
  }
  function normalizeRoutineTasks(src) {
    var out = { night: [], shower: [] };
    ['night', 'shower'].forEach(function (g) {
      var arr = (src && Array.isArray(src[g])) ? src[g] : [];
      arr.forEach(function (it, i) {
        if (!it || typeof it !== 'object') return;
        var text = String(it.text == null ? '' : it.text).replace(/\s+/g, ' ').trim();
        if (!text) return;
        out[g].push({
          id: (typeof it.id === 'string' && it.id) ? it.id : ('rt-' + g + '-' + (i + 1)),
          text: text.slice(0, 120),
          note: typeof it.note === 'string' ? it.note : ''
        });
      });
    });
    return out;
  }

  /* 2026-12-20 — 나이트·샤워 루틴 추천 항목 10개씩
     · 사용자가 아직 아무것도 넣지 않은 초기 상태일 때만 한 번 채워요
     · routineSeeded261220 표시가 남으면 지운 뒤에도 다시 채우지 않아요 */
  var ROUTINE_SEED_261220 = {
    night: [
      '내일 할 일 1~2가지 미리 적어두기',
      '나이트 스킨케어 · 목주름 케어 바르기',
      '립밤 · 핸드크림 · 큐티클 오일 바르기',
      '케로·베로 물그릇 씻고 새 물 갈아주기',
      '잠들기 전 실내 환기 5분 & 가습 확인',
      '폰 충전기 꽂고 블루라이트 줄이기',
      '따뜻한 물 반 컵 마시고 화장실 다녀오기',
      '어깨 · 승모근 · 종아리 가볍게 풀기',
      '내일 입을 옷·가방 한곳에 챙겨두기',
      '수면 타이머 누르고 불 끄기'
    ],
    shower: [
      '미지근한 물로 두피 먼저 충분히 불리기',
      '약산성 샴푸 거품 내서 두피 마사지하기',
      '트리트먼트 2~3분 방치 후 꼼꼼히 헹구기',
      '세안은 자극 없이 미온수로 마무리하기',
      '바디워시 후 물기 톡톡 두드려 닦기',
      '물기 마르기 전 3분 안에 바디로션 바르기',
      '두피부터 찬바람·미지근한 바람으로 말리기',
      '긴 머리 끝부분 헤어에센스 발라주기',
      '샤워실 머리카락 치우고 환풍기 켜기',
      '수건 젖은 채 두지 말고 빨래바구니에 넣기'
    ]
  };
  function routineSeedIfNeeded(base, saved) {
    if (saved && saved.routineSeeded261220) { base.routineSeeded261220 = true; return base; }
    var rt = (base && base.routineTasks && typeof base.routineTasks === 'object') ? base.routineTasks : null;
    if (!rt) return base;
    ['night', 'shower'].forEach(function (g) {
      var arr = Array.isArray(rt[g]) ? rt[g] : [];
      if (arr.length) return;   /* 사용자가 이미 넣어 둔 항목은 그대로 둬요 */
      ROUTINE_SEED_261220[g].forEach(function (text, i) {
        arr.push({ id: 'rt-' + g + '-seed-' + (i + 1), text: text, note: '' });
      });
      rt[g] = arr;
    });
    base.routineSeeded261220 = true;
    return base;
  }

  /* 1번 방 데일리 '체크' 칸 — 내가 적어 둔 항목은 글자·체크 상태 그대로 살려요 */
  function normalizeDailyChecks(src) {
    var out = { items: [] };
    var list = (src && Array.isArray(src.items)) ? src.items : [];
    list.forEach(function (it, i) {
      if (!it || typeof it !== 'object') return;
      var text = String(it.text == null ? '' : it.text).replace(/\s+/g, ' ').trim();
      if (!text) return;
      out.items.push({
        id: (typeof it.id === 'string' && it.id) ? it.id : ('dc-' + (i + 1)),
        text: text.slice(0, 120),
        done: !!it.done
      });
    });
    return out;
  }

  function normalizeWorkNote(n, i) {
    var id = (n && n.id) || ('wn-' + i);
    return {
      id: id,
      title: (n && typeof n.title === 'string' && n.title.trim()) ? n.title.trim() : (n && n.hr ? '구분선' : '메모 칸'),
      type: (n && n.type === 'check') ? 'check' : 'note',
      hr: !!(n && n.hr),
      text: (n && typeof n.text === 'string') ? n.text : '',
      items: (n && Array.isArray(n.items) ? n.items : []).filter(function (it) { return it && typeof it === 'object'; })
        .map(function (it, j) { return { id: it.id || (id + '-i' + j), text: typeof it.text === 'string' ? it.text : '' }; })
    };
  }

  /* 4번 방 메모(일반 메모장·체크리스트)를 3번 방 접이식 칸으로 한 글자도 잃지 않게 옮겨요 */
  function workNoteFromMemo(memo) {
    return normalizeWorkNote({
      id: memo.id,
      title: memo.title,
      type: memo.type,
      text: memo.text,
      items: (memo.items || []).filter(function (it) { return it && !it.divider; })
    }, 0);
  }

  var STAR_COLORS = ['#ffb3cd', '#ffdf8f', '#a9e6c3', '#aed6fa', '#c6b2f5', '#ffc59a', '#f6b6d2', '#9fd8f2'];
  var OBJ_DEFAULTS = {
    '1': { name: 'DAILY', color: '#ffb3cd', x: 19, y: 33, size: 1, kind: 'star' },
    '2': { name: 'BEAUTY', color: '#ffdf8f', x: 33, y: 21, size: 1, kind: 'star' },
    '3': { name: 'WORK', color: '#a9e6c3', x: 50, y: 16, size: 1, kind: 'star' },
    '4': { name: 'WOW', color: '#aed6fa', x: 67, y: 21, size: 1, kind: 'star' },
    '5': { name: 'NEW', color: '#c6b2f5', x: 81, y: 33, size: 1, kind: 'star' },
    '7': { name: '빈 방', color: '#a9e6c3', x: 12.5, y: 53, size: 1, kind: 'star' },
    '8': { name: '가계부', color: '#ffc59a', x: 87.5, y: 53, size: 1, kind: 'star' }
  };

  /* 구름방·정원은 없앴어요 — 남은 별 방만 메인에 놓여요 */
  var OBJ_ORDER = ['1', '2', '3', '4', '5', '7', '8'];
  /* 케로·베로·땅콩도 별 캐릭터 — 자리는 % 로 저장해요 */
  var PET_IDS = ['kero', 'vero', 'peanut'];
  var PET_DEFAULTS = { kero: { x: 42, y: 74 }, vero: { x: 57, y: 76.5 }, peanut: { x: 70, y: 79 } };
  /* 땅콩은 베로보다 조금 크고 케로보다 작아요 */
  var PET_SIZE = { kero: 1, vero: 0.74, peanut: 0.84 };
  var ROOM_DEFS = {
    '1': { title: 'DAILY', color: '#ffb3cd' },
    '2': { title: 'BEAUTY', color: '#ffdf8f' },
    '3': { title: 'WORK', color: '#a9e6c3' },
    '4': { title: 'WOW', color: '#aed6fa' },
    '5': { title: 'NEW', color: '#c6b2f5' },
    '7': { title: '빈 방', color: '#a9e6c3' },
    '8': { title: '가계부', color: '#ffc59a' }
  };
  var ROOM_BLOCKS = {
    '1': [
      { key: 'calendar', title: '달력' },
      { key: 'checks', title: '체크' },
      { key: 'tasks', title: '모닝' },
      { key: 'routines', title: '이번 주 루틴' },
      { key: 'specials', title: '특별한 일정' }
    ],
    '2': [
      { key: 'sleep', title: '수면 타이머' },
      { key: 'diet', title: '다이어트' },
      { key: 'routine', title: '루틴' },
      { key: 'products', title: '보유 화장품' }
    ],
    '3': [
      { key: 'sns', title: 'SNS' },
      { key: 'phrases', title: '문구' },
      { key: 'topics', title: '블로그 글감 추천' },
      { key: 'list', title: '리스트' }
    ],
    '4': [{ key: 'memos', title: '메모장' }],
    '5': [
      { key: 'hero', title: '오늘의 신문' },
      { key: 'weather', title: '날씨' },
      { key: 'fortune', title: '운세' },
      { key: 'news', title: '뉴스' },
      { key: 'events', title: '행사' },
      { key: 'refresh', title: '새로고침' }
    ],
    '7': [],
    '8': [{ key: 'ledger', title: '가계부' }]
  };
  var CB_TYPES = [
    { key: 'memo', label: '메모장' },
    { key: 'check', label: '체크리스트' },
    { key: 'counter', label: '카운터' },
    { key: 'timer', label: '타이머' },
    { key: 'link', label: '단축 링크 버튼' }
  ];
  /* 기능 추가 메뉴에는 메모장·체크리스트만 보여요 (예전에 붙인 칸은 그대로 보여 줍니다) */
  var CB_ADD_TYPES = ['memo', 'check'];

  function defaultState() {
    return {
      version: 2,
      tasks: DEFAULT_TASKS.map(function (t, i) { return { id: 't' + (i + 1), text: t[0], note: t[1] }; }),
      dailyChecks: { items: [] },
      /* 2026-12-20 — 루틴 탭: 오늘의 업로드 체크(최근 30일 보관) · 나이트/샤워 루틴 항목(모닝은 state.tasks 그대로) */
      routineUpload: defaultRoutineUpload(),
      routineTasks: { night: [], shower: [] },
      routineSeeded261220: false,
      routines: DEFAULT_ROUTINES.map(function (r, i) {
        return { id: 'r' + (i + 1), weekday: r.weekday, title: r.title, note: r.note, everyOtherWeek: r.everyOtherWeek };
      }),
      specials: DEFAULT_SPECIALS.map(function (s) { return cloneSpecial(s); }),
      products: beautyProductList(),
      cosmetics: beautyCosmetics(),
      nightCreams: defaultNightCreams(),
      nightExtras: defaultNightExtras(),
      extraUse: {},
      skinCheck: null,
      skinLog: [],
      days: {},
      weeks: {},
      quads: DEFAULT_QUADS.map(function (t, i) { return { id: 'q' + (i + 1), text: t, note: '' }; }),
      ddays: makeDdays(),
      calendarNotes: [],
      phrases: DEFAULT_PHRASES.map(function (t, i) { return { id: 'ph' + (i + 1), text: t }; }),
      /* 오피스 '리스트' 맨 위 '문구' 카드 — state.phrases와 무관한 독립 문구 목록 (예전 단일 문자열도 첫 항목으로 옮겨요) */
      officeListMemo: [],
      /* 2026-12-22 — 오피스 일정: 오늘의 업로드 5개 달력 (블로그·클립·유튜브·인스타1·인스타2) */
      uploadCal: defaultUploadCal(),
      uploadCalSeeded261222: false,
      alarms: [],
      wnOrder: [],
      memos: DEFAULT_MEMOS.map(cloneMemo),
      workNotes: defaultWorkNotes(),
      prompts: [],
      petPassport: defaultPassport(),
      diet: defaultDiet(),
      sleep: defaultSleep(),
      timers: defaultTimers(),
      ledger: defaultLedger(),
      diy: defaultDiy(),
      challenge: null,
      /* 2026-12-23 — 데일리 > 목표 구슬 · 오늘의 운세 뽑기 카드 */
      bucketGoals: defaultBucketGoals(),
      fortuneDraw: null,
      workList: [],
      holding: null,
      anchor: '2026-12-05',
      quoteIndex: -1,
      ideaBoard: null,
      ledgerBots: null,
      /* 칭호 진열장 v2 — 대표칭호(rep) · 해금 단계(unlocked[key] = Lv) (2026-12-20) */
      titles: { v: 2, rep: '', unlocked: {}, start: '', startMs: 0, base: null, tally: null },
      migratedV2: true,
      migratedXmas2026: true,
      migratedChecklists: true,
      migratedWorkNotes: true,
      migratedBeautyV4: true,
      migratedNesipic: true,
      migratedMist261217: true,
      migratedProdInfo: true,
      migratedChallenge261220: true
    };
  }

  function cloneMemo(m) {
    return {
      id: m.id, title: m.title, type: m.type === 'check' ? 'check' : (m.type === 'hr' ? 'hr' : 'note'),
      text: m.text || '',
      items: (m.items || []).map(function (it, i) {
        return { id: it.id || ('ci-' + i), text: it.text || '', done: !!it.done, divider: !!it.divider };
      })
    };
  }

  function cloneSpecial(s) {
    return {
      id: s.id, title: s.title, start: s.start, end: s.end || s.start,
      repeatMonths: s.repeatMonths || 0, time: s.time || '', alarm: s.alarm || '',
      note: s.note || '', done: !!s.done,
      showOnCalendar: s.showOnCalendar !== false
    };
  }

  /* 케톡 읽음 표시(readAt)는 뒤로 가지 않게 — 합칠 때 큰 값만 남겨요 */
  function mergeHoldingReadAt(target, prev) {
    if (!target || typeof target !== 'object' || !prev || typeof prev !== 'object') return;
    if (!prev.readAt || typeof prev.readAt !== 'object') return;
    if (!target.readAt || typeof target.readAt !== 'object') target.readAt = {};
    Object.keys(prev.readAt).forEach(function (k) {
      var a = Number(prev.readAt[k]) || 0;
      var b = Number(target.readAt[k]) || 0;
      if (a > b) target.readAt[k] = a;
    });
    if (prev.readAtMigrated) target.readAtMigrated = true;
  }

  /* ---------------------------------------------------------
     2026-12-15 — 오피스 '프롬포트' 분류 (블로그·인스타·숏폼·기타)
     · 예전 저장본에는 분류가 없어요. '인스타'가 적힌 항목만 한 번 정리해서
       제목의 인스타 표기를 떼고 분류를 '인스타'로, 나머지는 '기타'로 두어요.
       한 번 분류가 붙은 항목은 다시 건드리지 않아요.
  --------------------------------------------------------- */
  var PRM_CATS = ['블로그', '인스타', '숏폼', '공부', '기타'];
  var prmCatDirty = false;
  function prmCatValid(cat) {
    return PRM_CATS.indexOf(cat) >= 0 ? cat : '';
  }
  /* 제목의 '인스타'/'인스타그램' 표기만 떼요 — 괄호 표기 · 맨 앞 · 맨 뒤 */
  function prmCleanTitle(title) {
    var t = String(title || '');
    if (!t) return '';
    t = t.replace(/[[({【〔]\s*(?:인스타그램|인스타)\s*[\])}】〕]/g, ' ');
    t = t.replace(/^\s*(?:인스타그램|인스타)(?:용|에서|으로|에|로)?(?=$|[\s\-–—:;|·,.\/_~])[\s\-–—:;|·,.\/_~]*/, '');
    t = t.replace(/[\-–—:;|·,._~/]+ *\s*(?:인스타그램|인스타)\s*$/, '');
    t = t.replace(/[\s\u00a0]+/g, ' ').replace(/^[\s\-–—:;|·,.\/_~]+/, '').replace(/[\s\-–—:;|·,._]+$/, '');
    return t.trim();
  }
  /* 내용 첫 줄이 '인스타'/'인스타그램' 한 줄일 때만 그 줄을 떼요 (본문은 그대로) */
  function prmCleanText(text) {
    var s = String(text || '');
    var m = s.match(/^[ \t]*[[({【〔]?\s*(?:인스타그램|인스타)\s*[\])}】〕]?[ \t]*:?[ \t]*\r?\n/);
    return m ? s.slice(m[0].length) : s;
  }
  function prmCatMigrate(title, text) {
    var t = String(title || ''), x = String(text || '');
    if (!/인스타그램|인스타/.test(t) && !/인스타그램|인스타/.test(x)) {
      return { cat: '기타', title: t, text: x };
    }
    var nt = prmCleanTitle(t);
    var nx = prmCleanText(x);
    if (!nt.trim()) {
      var line = nx.split('\n')[0].replace(/\s+/g, ' ').trim();
      nt = line ? line.slice(0, 40) : '무제';
    }
    return { cat: '인스타', title: nt, text: nx };
  }

  /* 2026-12-15 — 정원 단톡방(curr mbtiChat)·정원 글감(blogTopics)·아하(aha) 삭제
     · 예전 저장본에 남아 있어도 다시 싣지 않아요 (다음 저장 때 함께 지워져요) */
  function dropOldState(base, saved) {
    delete base.mbtiChat;
    delete base.blogTopics;
    delete base.aha;
    if (saved) { delete saved.mbtiChat; delete saved.blogTopics; delete saved.aha; }
  }

  /* =========================================================
     2026-12-23 — 하우스 > 데일리 > 목표(구슬) · 운세(사주·뽑기)
     · state.bucketGoals : 목표 구슬 목록 (제목·아이콘·목표치·모은 별·구슬 위치)
     · state.fortuneDraw : 오늘의 운세 뽑기 카드 4장 (날짜별 캐시 · 좋은 2 / 주의 2)
     ========================================================= */
  var GOAL_ICON_COLORS = { k: '#4c4356', w: '#ffffff', Y: '#ffd65c', P: '#ff9dbb', r: '#ef6f96', G: '#8ed6a6', g: '#5aa974' };
  var GOAL_ICON_MAPS = {
    rainbow: [
      '................',
      '.....kkkkkk.....',
      '...kkPPPPPPkk...',
      '..kPPPPPPPPPPk..',
      '.kPPkkkkkkkkPPk.',
      '.kPkYYYYYYYYkPk.',
      'kPPkYYkkkkYYkPPk',
      'kPkYYkGGGGkYYkPk',
      'kPkYkGGGGGGkYkPk',
      'kPkYkGkkkkGkYkPk',
      'kPkYkGk..kGkYkPk',
      'kPkYkGk..kGkYkPk',
      'kPkYkGk..kGkYkPk',
      '.k.k.k....k.k.k.',
      '................',
      '................'
    ],
    cloud: [
      '................',
      '................',
      '......kkkk......',
      '.....kwwwwk.....',
      '....kwwwwwwk....',
      '...kwwwwwwwwk...',
      '..kwwwwwwwwwwk..',
      '..kwwwwwwwwwwk..',
      '.kwwwwwwwwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '..kwwwwwwwwwwk..',
      '...kkkkkkkkkk...',
      '................',
      '................',
      '................'
    ],
    star: [
      '......kkkk......',
      '.....kYYYYk.....',
      '.....kYYYYk.....',
      '....kYYYYYYk....',
      'kkkkkYYYYYYkkkkk',
      'kYYYYYYYYYYYYYYk',
      '.kYYYYYYYYYYYYk.',
      '..kYYYYYYYYYYk..',
      '..kYYYYYYYYYYk..',
      '.kYYYYYYYYYYYYk.',
      '.kYYYYkkkkYYYYk.',
      'kYYYYk...kYYYYk.',
      'kYYYk......kYYYk',
      '.kYk........kYk.',
      '..k..........k..',
      '................'
    ],
    moon: [
      '................',
      '......kkkkk.....',
      '....kkYYYYYk....',
      '...kYYYYYYk.....',
      '..kYYYYYYk......',
      '..kYYYYYk.......',
      '.kYYYYYYk.......',
      '.kYYYYYYk.......',
      '.kYYYYYYk.......',
      '.kYYYYYYk.......',
      '.kYYYYYYk.......',
      '..kYYYYYk.......',
      '..kYYYYYYk......',
      '...kYYYYYYk.....',
      '....kkYYYYYk....',
      '......kkkkk.....'
    ],
    shoot: [
      '.............kk.',
      '............kYYk',
      '...........kYYk.',
      '..........kYYk..',
      '.........kYYk...',
      '........kYYk....',
      '.......kYYk.....',
      '......kYYk......',
      '.....kYYk.......',
      '..kkkYYk........',
      '.kYYYYk.........',
      'kYYYYk..........',
      'kYYk............',
      'kYk.............',
      '.k..............',
      '................'
    ],
    sun: [
      '.......kk.......',
      '..k...kYYk...k..',
      '...k..kYYk..k...',
      '....kkYYYYkk....',
      '...kkYYYYYYkk...',
      '..kYYYYYYYYYYk..',
      '..kYYYYYYYYYYk..',
      'kkYYYYYYYYYYYYkk',
      'kkYYYYYYYYYYYYkk',
      '..kYYYYYYYYYYk..',
      '..kYYYYYYYYYYk..',
      '...kkYYYYYYkk...',
      '....kkYYYYkk....',
      '...k..kYYk..k...',
      '..k...kYYk...k..',
      '.......kk.......'
    ],
    heart: [
      '................',
      '..kkkk....kkkk..',
      '.krrrrk..krrrrk.',
      'krrrrrrkkrrrrrrk',
      'krrrrrrrrrrrrrrk',
      'krrrrrrrrrrrrrrk',
      'krrrrrrrrrrrrrrk',
      '.krrrrrrrrrrrrk.',
      '..krrrrrrrrrrk..',
      '...krrrrrrrrk...',
      '....krrrrrrk....',
      '.....krrrrk.....',
      '......krrk......',
      '.......kk.......',
      '................',
      '................'
    ],
    sparkle: [
      '.......kk.......',
      '......kYYk......',
      '......kYYk......',
      '.....kYYYYk.....',
      '.....kYYYYk.....',
      '.kkkkYYYYYYkkkk.',
      'kYYYYYYYYYYYYYYk',
      '.kkkkYYYYYYkkkk.',
      '.....kYYYYk.....',
      '.....kYYYYk.....',
      '......kYYk......',
      '......kYYk......',
      '.......kk.......',
      '................',
      '................',
      '................'
    ]
  };
  var GOAL_ICON_DEFS = {
    rainbow: { label: '무지개', a: '#e7fbf1', b: '#a9e3c9' },
    cloud: { label: '구름', a: '#eef7ff', b: '#a9d2f7' },
    star: { label: '별', a: '#fff1f6', b: '#f6bcd0' },
    moon: { label: '달', a: '#f1f6ff', b: '#bfd7fa' },
    shoot: { label: '별똥별', a: '#f4efff', b: '#c9b9f3' },
    sun: { label: '해', a: '#fff8e3', b: '#f5d282' },
    heart: { label: '하트', a: '#ffedf3', b: '#f6aec5' },
    sparkle: { label: '반짝', a: '#fff7dd', b: '#f7d07b' }
  };
  var GOAL_ICON_KEYS = ['rainbow', 'cloud', 'star', 'moon', 'shoot', 'sun', 'heart', 'sparkle'];
  var goalSelId = '';
  var goalPhys = null;
  var goalMotionPerm = '';
  var goalMotionBound = false;
  var goalLastShakeAt = 0;
  var bucketMigratedNow = false;

  function goalPixelSvg(icon) {
    var map = GOAL_ICON_MAPS[icon] || GOAL_ICON_MAPS.star;
    var out = '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">';
    for (var y = 0; y < map.length; y++) {
      var row = map[y], x = 0;
      while (x < 16) {
        var ch = row.charAt(x);
        if (ch === '.') { x++; continue; }
        var x2 = x;
        while (x2 < 16 && row.charAt(x2) === ch) x2++;
        out += '<rect x="' + x + '" y="' + y + '" width="' + (x2 - x) + '" height="1" fill="' + (GOAL_ICON_COLORS[ch] || '#4c4356') + '"/>';
        x = x2;
      }
    }
    out += '</svg>';
    return out;
  }

  function goalIconAuto(title) {
    var t = String(title || '');
    if (/무지개/.test(t)) return 'rainbow';
    if (/자격증|따기|도전|창업|취업|로켓|오디션/.test(t)) return 'shoot';
    if (/책|독서|읽|공부|시험|합격|배움|강의|필기/.test(t)) return 'moon';
    if (/운동|달리기|러닝|마라톤|산책|건강|다이어트|감량|수영|요가|여행|휴가|피크닉/.test(t)) return 'sun';
    if (/사랑|마음|친구|반려|강아지|케로|베로|엄마|아빠|부모|가족/.test(t)) return 'heart';
    if (/돈|저축|적금|모으|목돈|수익|연금|용돈|월급/.test(t)) return 'cloud';
    if (/방|꾸미기|집|인테리어|정리|가구/.test(t)) return 'star';
    if (/AI|인공지능|성장|목표|꿈|별|반짝|빛|스킬/.test(t)) return 'sparkle';
    var h = 0;
    for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 10007;
    return GOAL_ICON_KEYS[h % GOAL_ICON_KEYS.length];
  }

  function goalClamp(n, lo, hi) {
    n = Number(n);
    if (!isFinite(n)) n = lo;
    return Math.max(lo, Math.min(hi, n));
  }
  function goalNewId() {
    return 'bg-' + nowMs().toString(36) + '-' + Math.floor(Math.random() * 46656).toString(36);
  }
  function defaultBucketGoals() {
    return { v: 1, seeded: false, items: [] };
  }
  function normalizeBucketGoals(src) {
    var out = defaultBucketGoals();
    if (!src || typeof src !== 'object') return out;
    out.seeded = !!src.seeded;
    var arr = Array.isArray(src.items) ? src.items : [];
    arr.forEach(function (it, i) {
      if (!it || typeof it !== 'object') return;
      var title = String(it.title || '').replace(/\s+/g, ' ').trim().slice(0, 32);
      if (!title) return;
      var target = Math.round(Number(it.target));
      if (!isFinite(target) || target < 1) target = 1;
      if (target > 999) target = 999;
      var current = Math.round(Number(it.current));
      if (!isFinite(current) || current < 0) current = 0;
      if (current > target) current = target;
      var icon = (it.icon && Object.prototype.hasOwnProperty.call(GOAL_ICON_DEFS, it.icon)) ? it.icon : goalIconAuto(title);
      out.items.push({
        id: (typeof it.id === 'string' && it.id) ? it.id : ('bg-' + i + '-' + nowMs().toString(36)),
        title: title,
        note: typeof it.note === 'string' ? it.note.replace(/\s+/g, ' ').trim().slice(0, 120) : '',
        icon: icon,
        target: target,
        current: current,
        jx: Math.round(goalClamp(it.jx, -160, 160)),
        jy: Math.round(goalClamp(it.jy, -90, 90)),
        rot: Math.round(goalClamp(it.rot, -24, 24) * 10) / 10,
        created: Number(it.created) || 0
      });
    });
    if (out.items.length > 40) out.items = out.items.slice(0, 40);
    return out;
  }
  /* 예전 '목표' 칸(목표 여섯 칸 · 100일 타임라인)을 구슬 목표로 한 번만 옮겨요.
     state.challenge 원본은 그대로 두어 기록을 잃지 않아요. */
  function migrateChallengeToBucket(base) {
    var ch = base.challenge;
    var bg = base.bucketGoals;
    if (!bg || !Array.isArray(bg.items)) return;
    if (!ch || typeof ch !== 'object') return;
    var have = {};
    bg.items.forEach(function (it) { have[String(it.title || '').replace(/\s+/g, '').toLowerCase()] = true; });
    function pushGoal(title, note, target, current) {
      title = String(title || '').replace(/\s+/g, ' ').trim().slice(0, 32);
      if (!title) return;
      var key = title.replace(/\s+/g, '').toLowerCase();
      if (have[key]) return;
      if (bg.items.length >= 40) return;
      have[key] = true;
      bg.items.push({
        id: goalNewId(), title: title, note: String(note || '').replace(/\s+/g, ' ').trim().slice(0, 120),
        icon: goalIconAuto(title), target: target, current: current,
        jx: Math.round((Math.random() * 2 - 1) * 12), jy: Math.round((Math.random() * 2 - 1) * 8),
        rot: Math.round((Math.random() * 2 - 1) * 4 * 10) / 10, created: nowMs()
      });
    }
    (Array.isArray(ch.goals) ? ch.goals : []).forEach(function (g) {
      if (!g || typeof g !== 'object') return;
      var title = String(g.title || '').trim() || String(g.text || '').trim().slice(0, 32);
      if (!title) return;
      pushGoal(title, g.text || '', 1, 0);
    });
    (Array.isArray(ch.items) ? ch.items : []).forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      var nm = String(it.name || '').trim();
      if (!nm) return;
      var ok = 0, half = 0;
      var days = (it.days && typeof it.days === 'object') ? it.days : {};
      Object.keys(days).forEach(function (k) {
        if (days[k] === 'ok') ok++;
        else if (days[k] === 'half') half++;
      });
      var cur = Math.min(100, Math.round(ok + half * 0.5));
      pushGoal(nm, '', 100, cur);
    });
  }

  function goalPctOf(it) {
    var t = Math.max(1, Number(it.target) || 1);
    var c = Math.max(0, Math.min(t, Number(it.current) || 0));
    return Math.round(c / t * 100);
  }
  function goalOverallPct(items) {
    if (!items.length) return 0;
    var sum = 0;
    items.forEach(function (it) { sum += goalPctOf(it); });
    return Math.round(sum / items.length);
  }
  function goalTabInnerHtml() {
    var bg = state.bucketGoals;
    if (!bg || !Array.isArray(bg.items)) bg = state.bucketGoals = defaultBucketGoals();
    var items = bg.items;
    var ov = goalOverallPct(items);
    var sumCur = 0, sumTar = 0;
    items.forEach(function (it) { sumCur += Number(it.current) || 0; sumTar += Math.max(1, Number(it.target) || 1); });
    var html = '';
    html += '<div class="goal-top">';
    html += '<div class="goal-ov"><span class="goal-ov-pill">전체 <b>' + ov + '%</b></span>'
      + '<div class="goal-ov-bar" role="progressbar" aria-label="전체 목표 달성" aria-valuenow="' + ov + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + ov + '%"></i></div></div>';
    html += '<button type="button" class="goal-shake-btn" data-act="goal-shake" aria-label="구슬 흔들기">'
      + '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">'
      + '<rect x="2" y="5" width="2" height="7" fill="#4c4356"/><rect x="12" y="4" width="2" height="7" fill="#4c4356"/>'
      + '<rect x="5" y="2" width="2" height="2" fill="#8a6fb8"/><rect x="9" y="11" width="2" height="2" fill="#8a6fb8"/>'
      + '<rect x="6" y="6" width="4" height="4" fill="#ff8fb3"/><rect x="5" y="7" width="6" height="2" fill="#ffb3cd"/>'
      + '</svg><b>흔들기</b></button>';
    html += '</div>';

    html += '<section class="goal-jar' + (items.length ? '' : ' empty') + '" id="goal-jar" aria-label="목표 구슬">';
    if (!items.length) {
      html += '<div class="goal-jar-empty"><span class="goal-jar-circle" aria-hidden="true">＋</span><b>아직 구슬이 없어요</b></div>';
    }
    items.forEach(function (it) {
      var def = GOAL_ICON_DEFS[it.icon] || GOAL_ICON_DEFS.star;
      var sel = (it.id === goalSelId) ? ' sel' : '';
      html += '<button type="button" class="goal-marble' + sel + '" data-act="goal-pick" data-id="' + esc(it.id) + '"'
        + ' style="--orb-a:' + def.a + ';--orb-b:' + def.b + ';--jx:' + (Number(it.jx) || 0) + 'px;--jy:' + (Number(it.jy) || 0) + 'px;--rot:' + (Number(it.rot) || 0) + 'deg"'
        + ' aria-label="' + esc(it.title) + ' 목표 구슬">'
        + '<span class="gm-orb"><span class="gm-icon">' + goalPixelSvg(it.icon) + '</span></span>'
        + '<span class="gm-pill">' + esc(it.title) + '</span></button>';
    });
    html += '</section>';

    html += '<div class="goal-addrow">'
      + '<input type="text" id="goal-input" class="goal-input" maxlength="30" placeholder="이루고 싶은 꿈 / 목표" aria-label="이루고 싶은 꿈 목표" autocomplete="off" spellcheck="false">'
      + '<button type="button" class="goal-drop" data-act="goal-add">퐁당</button></div>';

    if (items.length) {
      html += '<section class="goal-stars" aria-label="꿈에 별 모으기">';
      html += '<div class="goal-stars-head"><h3>꿈에 별 모으기</h3><span class="goal-stars-sum">별 <b>' + sumCur + '</b>/' + sumTar + '</span></div>';
      html += '<div class="goal-rows">';
      items.forEach(function (it) {
        var pct = goalPctOf(it);
        var done = pct >= 100;
        var def = GOAL_ICON_DEFS[it.icon] || GOAL_ICON_DEFS.star;
        html += '<article class="goal-row' + (done ? ' done' : '') + (it.id === goalSelId ? ' sel' : '') + '" data-goal-row="' + esc(it.id) + '">';
        html += '<div class="gr-top"><span class="gr-ico" style="--orb-a:' + def.a + ';--orb-b:' + def.b + '">' + goalPixelSvg(it.icon) + '</span>'
          + '<b class="gr-title">' + esc(it.title) + '</b>'
          + '<span class="gr-pct' + (done ? ' full' : '') + '">' + pct + '%</span></div>';
        html += '<div class="gr-mid"><div class="gr-bar" role="progressbar" aria-label="' + esc(it.title) + ' 달성률" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div>'
          + '<span class="gr-count">별 ' + (Number(it.current) || 0) + '/' + (Number(it.target) || 1) + '</span></div>';
        html += '<div class="gr-acts">'
          + (it.target > 1
            ? '<button type="button" class="gr-plus' + (done ? ' done' : '') + '" data-act="goal-inc" data-id="' + esc(it.id) + '" aria-label="' + esc(it.title) + ' 별 하나 더">' + (done ? '✓' : '+1') + '</button>'
            : '<button type="button" class="gr-plus chk' + (done ? ' done' : '') + '" data-act="goal-inc" data-id="' + esc(it.id) + '" aria-pressed="' + (done ? 'true' : 'false') + '" aria-label="' + esc(it.title) + ' 달성 체크">✓</button>')
          + '<button type="button" class="gr-edit" data-act="goal-edit" data-id="' + esc(it.id) + '" aria-label="' + esc(it.title) + ' 고치기">✎</button>'
          + '<button type="button" class="gr-del" data-act="goal-del" data-id="' + esc(it.id) + '" aria-label="' + esc(it.title) + ' 지우기">✕</button>'
          + '</div></article>';
      });
      html += '</div></section>';
    }
    return html;
  }

  function goalAfterRender() {
    goalMotionInit();
  }
  function goalMotionInit() {
    if (goalMotionBound) return;
    goalMotionBound = true;
    try {
      window.addEventListener('devicemotion', function (e) {
        if (kkPopKind !== 'goal') return;
        var acc = e && e.accelerationIncludingGravity;
        if (!acc) return;
        var x = Number(acc.x) || 0, y = Number(acc.y) || 0, z = Number(acc.z) || 0;
        var mag = Math.sqrt(x * x + y * y + z * z);
        if (mag < 20) return;
        var now = nowMs();
        if (now - goalLastShakeAt < 1400) return;
        goalLastShakeAt = now;
        goalShake();
      });
    } catch (e) { /* 무시 */ }
  }
  function goalRequestMotion() {
    try {
      if (window.DeviceMotionEvent && typeof window.DeviceMotionEvent.requestPermission === 'function' && goalMotionPerm !== 'granted') {
        window.DeviceMotionEvent.requestPermission().then(function (res) {
          goalMotionPerm = res === 'granted' ? 'granted' : 'denied';
        }).catch(function () { goalMotionPerm = 'denied'; });
      }
    } catch (e) { /* 무시 */ }
  }

  function goalPick(id) {
    if (!id) return;
    goalSelId = id;
    Array.prototype.forEach.call(document.querySelectorAll('.goal-marble'), function (m) {
      m.classList.toggle('sel', m.getAttribute('data-id') === id);
    });
    var hit = null;
    Array.prototype.forEach.call(document.querySelectorAll('.goal-row'), function (r) {
      var on = r.getAttribute('data-goal-row') === id;
      r.classList.toggle('sel', on);
      if (on) hit = r;
    });
    if (hit) {
      try { hit.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { try { hit.scrollIntoView(); } catch (e2) { /* 무시 */ } }
      hit.classList.remove('bump');
      void hit.offsetWidth;
      hit.classList.add('bump');
      window.setTimeout(function () { hit.classList.remove('bump'); }, 620);
    }
  }

  function goalAddFromInput() {
    var inp = document.getElementById('goal-input');
    if (!inp) return;
    var title = String(inp.value || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    if (!title) { try { inp.focus(); } catch (e0) { /* 무시 */ } toast('목표를 적어 주세요'); return; }
    var bg = state.bucketGoals;
    if (!bg || !Array.isArray(bg.items)) bg = state.bucketGoals = defaultBucketGoals();
    if (bg.items.length >= 40) { toast('구슬은 40개까지 담을 수 있어요'); return; }
    var it = {
      id: goalNewId(), title: title, note: '', icon: goalIconAuto(title), target: 1, current: 0,
      jx: Math.round((Math.random() * 2 - 1) * 12), jy: Math.round((Math.random() * 2 - 1) * 8),
      rot: Math.round((Math.random() * 2 - 1) * 4 * 10) / 10, created: nowMs()
    };
    bg.items.push(it);
    goalSelId = it.id;
    save();
    paintGoalTab();
    window.setTimeout(function () {
      var m = document.querySelector('.goal-marble[data-id="' + it.id + '"]');
      if (m) {
        m.classList.add('dropin');
        try { m.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* 무시 */ }
      }
    }, 40);
    toast('구슬을 담았어요');
  }

  function goalInc(id) {
    var bg = state.bucketGoals;
    if (!bg || !Array.isArray(bg.items)) return;
    var it = null;
    bg.items.forEach(function (x) { if (x.id === id) it = x; });
    if (!it) return;
    var target = Math.max(1, Number(it.target) || 1);
    if (target === 1) {
      it.current = (Number(it.current) || 0) > 0 ? 0 : 1;
    } else {
      if ((Number(it.current) || 0) >= target) { toast('별을 다 모았어요'); return; }
      it.current = Math.min(target, (Number(it.current) || 0) + 1);
    }
    var doneNow = (Number(it.current) || 0) >= target;
    save();
    paintGoalTab();
    if (doneNow) toast(target === 1 ? '목표 달성! 별을 모았어요' : '별을 다 모았어요! ' + it.current + '/' + it.target);
    window.setTimeout(function () {
      var row = document.querySelector('.goal-row[data-goal-row="' + id + '"]');
      if (row) { row.classList.add('bump'); window.setTimeout(function () { row.classList.remove('bump'); }, 440); }
    }, 30);
  }

  function removeGoal(id) {
    var bg = state.bucketGoals;
    if (!bg || !Array.isArray(bg.items)) return;
    var it = null;
    bg.items.forEach(function (x) { if (x.id === id) it = x; });
    bg.items = bg.items.filter(function (x) { return x.id !== id; });
    if (goalSelId === id) goalSelId = '';
    save();
    paintGoalTab();
    toast(it ? ('"' + it.title + '" 구슬을 지웠어요') : '구슬을 지웠어요');
  }

  function openGoalSheet(id) {
    var bg = state.bucketGoals;
    if (!bg || !Array.isArray(bg.items)) return;
    var it = null;
    bg.items.forEach(function (x) { if (x.id === id) it = x; });
    if (!it) return;
    var curIcon = it.icon;
    var body = '<div class="field"><label>목표 이름</label><input type="text" name="title" maxlength="30" value="' + esc(it.title) + '" placeholder="예) 책 12권 읽기"></div>'
      + '<div class="goal-numrow">'
      + '<div class="field"><label>목표치</label><input type="number" name="target" min="1" max="999" inputmode="numeric" value="' + (Number(it.target) || 1) + '"></div>'
      + '<div class="field"><label>모은 별</label><input type="number" name="current" min="0" max="999" inputmode="numeric" value="' + (Number(it.current) || 0) + '"></div>'
      + '</div>'
      + '<div class="field"><label>아이콘</label><div class="goal-ico-grid">'
      + GOAL_ICON_KEYS.map(function (k) {
        var d = GOAL_ICON_DEFS[k];
        return '<button type="button" class="goal-ico-pick' + (k === curIcon ? ' on' : '') + '" data-act="goal-icon-pick" data-icon="' + k + '" style="--orb-a:' + d.a + ';--orb-b:' + d.b + '" aria-label="' + d.label + ' 아이콘">'
          + '<span>' + goalPixelSvg(k) + '</span><b>' + d.label + '</b></button>';
      }).join('')
      + '</div><input type="hidden" name="icon" value="' + esc(curIcon) + '"></div>'
      + '<div class="field"><label>메모 (선택)</label><input type="text" name="note" maxlength="120" value="' + esc(it.note || '') + '" placeholder="한 줄 메모"></div>';
    openSheet({
      title: '목표 고치기',
      body: body,
      onSubmit: function (v) {
        var cur = null;
        var list = (state.bucketGoals && state.bucketGoals.items) || [];
        list.forEach(function (x) { if (x.id === id) cur = x; });
        if (!cur) return;
        var title = String(v.title || '').replace(/\s+/g, ' ').trim().slice(0, 30) || cur.title;
        var target = Math.round(Number(v.target));
        if (!isFinite(target) || target < 1) target = 1;
        if (target > 999) target = 999;
        var current = Math.round(Number(v.current));
        if (!isFinite(current) || current < 0) current = 0;
        if (current > target) current = target;
        cur.title = title;
        cur.target = target;
        cur.current = current;
        cur.note = String(v.note || '').replace(/\s+/g, ' ').trim().slice(0, 120);
        if (v.icon && Object.prototype.hasOwnProperty.call(GOAL_ICON_DEFS, v.icon)) cur.icon = v.icon;
        save();
        paintGoalTab();
        toast('목표를 고쳤어요');
      },
      onDelete: function () { removeGoal(id); },
      deleteLabel: '지우기',
      deleteText: '"' + (it.title || '목표') + '" 구슬을 지울까요?'
    });
  }

  function goalShake() {
    if (kkPopKind !== 'goal') return;
    var jar = document.getElementById('goal-jar');
    if (!jar) return;
    var marbles = Array.prototype.slice.call(jar.querySelectorAll('.goal-marble'));
    if (!marbles.length) { toast('흔들 구슬이 없어요'); return; }
    goalRequestMotion();
    if (goalPhys && goalPhys.raf) { window.cancelAnimationFrame(goalPhys.raf); goalPhys = null; }
    var bg = state.bucketGoals;
    if (!bg || !Array.isArray(bg.items)) return;
    var jw = jar.clientWidth, jh = jar.clientHeight;
    var pad = 2;
    var bodies = [];
    marbles.forEach(function (el) {
      var id = el.getAttribute('data-id');
      var it = null;
      bg.items.forEach(function (x) { if (x.id === id) it = x; });
      if (!it) return;
      var w = el.offsetWidth, h = el.offsetHeight;
      bodies.push({
        el: el, item: it, w: w, h: h, r: w * 0.44,
        hx: el.offsetLeft, hy: el.offsetTop,
        homeCx: el.offsetLeft + w / 2, homeCy: el.offsetTop + w / 2,
        dx: Number(it.jx) || 0, dy: Number(it.jy) || 0,
        vx: (Math.random() * 2 - 1) * (7 + Math.random() * 5),
        vy: -(5 + Math.random() * 6),
        rot: Number(it.rot) || 0,
        vr: (Math.random() * 2 - 1) * 3
      });
    });
    if (!bodies.length) return;
    jar.classList.add('shaking');
    var start = 0, prev = 0;
    var DUR = 1250;
    function step(ts) {
      if (!start) { start = ts; prev = ts; }
      var dt = Math.min(32, ts - prev) / 16.667;
      prev = ts;
      if (!(dt > 0)) dt = 1;
      var i, j;
      for (i = 0; i < bodies.length; i++) {
        var b = bodies[i];
        b.vy += 0.55 * dt;
        b.vx *= Math.pow(0.995, dt);
        b.dx += b.vx * dt;
        b.dy += b.vy * dt;
        b.rot += b.vr * dt;
        /* 라벨이 뒤집히지 않게 기울기는 ±12도로 묶고 천천히 제자리로 */
        b.vr += (-b.rot) * 0.012 * dt;
        b.vr *= 0.985;
        if (b.rot > 12) { b.rot = 12; b.vr = -Math.abs(b.vr) * 0.5; }
        if (b.rot < -12) { b.rot = -12; b.vr = Math.abs(b.vr) * 0.5; }
        var minDx = pad - b.hx;
        var maxDx = jw - pad - (b.hx + b.w);
        var minDy = pad - b.hy;
        var maxDy = jh - pad - (b.hy + b.h);
        if (b.dx < minDx) { b.dx = minDx; b.vx = Math.abs(b.vx) * 0.62; b.vr = -Math.abs(b.vr) * 0.5; }
        if (b.dx > maxDx) { b.dx = maxDx; b.vx = -Math.abs(b.vx) * 0.62; b.vr = Math.abs(b.vr) * 0.5; }
        if (b.dy < minDy) { b.dy = minDy; b.vy = Math.abs(b.vy) * 0.6; }
        if (b.dy > maxDy) { b.dy = maxDy; b.vy = -Math.abs(b.vy) * 0.68; b.vr *= 0.9; if (Math.abs(b.vy) < 0.35) b.vy = 0; b.vx *= 0.985; }
      }
      for (i = 0; i < bodies.length; i++) {
        for (j = i + 1; j < bodies.length; j++) {
          var a = bodies[i], c = bodies[j];
          var ax = a.homeCx + a.dx, ay = a.homeCy + a.dy;
          var cx = c.homeCx + c.dx, cy = c.homeCy + c.dy;
          var ddx = cx - ax, ddy = cy - ay;
          var dist = Math.sqrt(ddx * ddx + ddy * ddy) || 0.01;
          var minD = a.r + c.r;
          if (dist < minD) {
            var nx = ddx / dist, ny = ddy / dist;
            var push = (minD - dist) / 2;
            a.dx -= nx * push; a.dy -= ny * push;
            c.dx += nx * push; c.dy += ny * push;
            var rel = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
            if (rel < 0) {
              var imp = -(1 + 0.72) * rel / 2;
              a.vx -= imp * nx; a.vy -= imp * ny;
              c.vx += imp * nx; c.vy += imp * ny;
            }
          }
        }
      }
      for (i = 0; i < bodies.length; i++) {
        var b3 = bodies[i];
        b3.el.style.setProperty('--jx', b3.dx.toFixed(1) + 'px');
        b3.el.style.setProperty('--jy', b3.dy.toFixed(1) + 'px');
        b3.el.style.setProperty('--rot', b3.rot.toFixed(1) + 'deg');
      }
      if (ts - start < DUR) {
        if (goalPhys) goalPhys.raf = window.requestAnimationFrame(step);
      } else {
        jar.classList.remove('shaking');
        bodies.forEach(function (b4) {
          b4.item.jx = Math.round(b4.dx * 10) / 10;
          b4.item.jy = Math.round(b4.dy * 10) / 10;
          b4.item.rot = Math.round(goalClamp(b4.rot, -12, 12) * 10) / 10;
        });
        goalPhys = null;
        save();
      }
    }
    goalPhys = { raf: window.requestAnimationFrame(step), bodies: bodies };
  }

  /* ---- 운세: 사주 원국 · 오행 분포 ---- */
  var SAJU_PILLARS = [
    { label: '연주', stem: { han: '甲', ko: '갑', el: 'wood' }, branch: { han: '戌', ko: '술', el: 'earth' } },
    { label: '월주', stem: { han: '戊', ko: '무', el: 'earth' }, branch: { han: '辰', ko: '진', el: 'earth' } },
    { label: '일주', stem: { han: '己', ko: '기', el: 'earth' }, branch: { han: '丑', ko: '축', el: 'earth' } },
    { label: '시주', stem: { han: '甲', ko: '갑', el: 'wood' }, branch: { han: '戌', ko: '술', el: 'earth' } }
  ];
  var SAJU_OHAENG = [
    { key: 'wood', label: '목(나무)', val: 2 },
    { key: 'fire', label: '화(불)', val: 0 },
    { key: 'earth', label: '토(흙)', val: 6 },
    { key: 'metal', label: '금(쇠)', val: 0 },
    { key: 'water', label: '수(물)', val: 0 }
  ];
  function sajuCardHtml() {
    var html = '<details class="fs-saju">';
    html += '<summary class="fs-saju-sum"><span class="fs-saju-sp" aria-hidden="true">' + goalPixelSvg('sparkle') + '</span><b>나의 사주</b><i class="fs-chev" aria-hidden="true">▾</i></summary>';
    html += '<div class="fs-saju-body">';
    html += '<section class="fs-card"><h3 class="fs-h">나의 사주 원국</h3><div class="fs-won">';
    SAJU_PILLARS.forEach(function (p) {
      html += '<div class="fs-pil"><span class="fs-pil-l">' + p.label + '</span>'
        + '<div class="fs-cell el-' + p.stem.el + '"><b>' + p.stem.han + '</b><span>' + p.stem.ko + '</span></div>'
        + '<div class="fs-cell el-' + p.branch.el + '"><b>' + p.branch.han + '</b><span>' + p.branch.ko + '</span></div></div>';
    });
    html += '</div></section>';
    html += '<section class="fs-card"><h3 class="fs-h">오행 분포</h3><div class="fs-bars">';
    SAJU_OHAENG.forEach(function (o) {
      var w = Math.round(o.val / 8 * 100);
      html += '<div class="fs-bar-row"><span class="fs-bar-l">' + o.label + '</span>'
        + '<span class="fs-track"><i class="fs-fill el-bg-' + o.key + '" style="width:' + w + '%"></i></span>'
        + '<b class="fs-val">' + o.val + '</b></div>';
    });
    html += '</div><p class="fs-cap">기토(己土) 일간 · 지장간에 화·금·수 잠재<br>필요한 기운은 수(水) · 금(金)</p></section>';
    html += '</div></details>';
    return html;
  }

  /* ---- 운세: 오늘의 운세 (NEW에서 옮김) ---- */
  function fortuneHashStr(s) {
    var h = 2166136261;
    s = String(s || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) >>> 0);
    }
    return h >>> 0;
  }
  function fortuneRng(seed) {
    var t = seed >>> 0;
    return function () {
      t = (t + 0x6D2B79F5) >>> 0;
      var r = Math.imul ? Math.imul(t ^ (t >>> 15), 1 | t) : (t ^ (t >>> 15));
      r = (r + (Math.imul ? Math.imul(r ^ (r >>> 7), 61 | r) : r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function fortuneShuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function fortuneTagList(f) {
    var text = String((f && f.headline) || '') + ' ' + ((f && f.body) || []).join(' ') + ' ' + ((f && f.tip) || '');
    var picks = [];
    function add(tag, re) { if (re.test(text) && picks.indexOf(tag) < 0) picks.push(tag); }
    add('재물', /돈|지출|지갑|구독|수입|저축|이득|가격|커피|가방/);
    add('성과', /일|시작|끝|미뤄|해내|정리|집중|시험|공부|준비/);
    add('연애', /사람|관계|웃|고맙|연락|부탁|친구|마음|말/);
    add('건강', /산책|몸|운동|잠|휴식|바람|차 한 잔|물|스트레칭/);
    add('휴식', /쉬|휴식|느린|천천히|멍때리|여유/);
    add('소통', /고맙|연락|부탁|대화|표현/);
    add('정리', /정리정돈|서류|정돈|청소/);
    add('행운', /행운|복|기회|이득|좋은/);
    var pool = ['재물', '성과', '연애', '정재', '건강', '휴식', '소통', '집중', '정리', '행운'];
    var start = fortuneHashStr(currentDay + '#' + text.length) % pool.length;
    for (var i = 0; i < pool.length && picks.length < 4; i++) {
      var t = pool[(start + i) % pool.length];
      if (picks.indexOf(t) < 0) picks.push(t);
    }
    return picks.slice(0, 4);
  }

  /* ---- 운세: 오늘의 운세 뽑기 (좋은 2 / 주의 2 · 하루 1번 Gemini · 기본 덱) ---- */
  var FORTUNE_CARD_THEMES = [
    { icon: 'star', a: '#e9f4ff', b: '#a9d1f7' },
    { icon: 'heart', a: '#ffeef4', b: '#f7b9cf' },
    { icon: 'moon', a: '#f2edff', b: '#c7b5f3' },
    { icon: 'sparkle', a: '#fff7dd', b: '#f6d27e' }
  ];
  var FORTUNE_GOOD_DECK = [
    { title: '행운 한 스푼', message: '미뤄 둔 일 하나가 술술 풀려요. 오늘은 시작한 일이 생각보다 빨리 끝나요.' },
    { title: '복덩이 발동', message: '작은 이득이 찾아와요. 지갑이나 가방을 한 번 정리하면 더 좋아요.' },
    { title: '웃음 보약', message: '먼저 웃으면 좋은 기운이 따라와요. 오늘 웃게 해 준 사람에게 고맙다고 말해 보세요.' },
    { title: '말문이 트여', message: '하고 싶던 말이 술술 나와요. 연락 하나 보내면 생각보다 반가워해요.' },
    { title: '반짝 아이디어', message: '머릿속에 번쩍 떠오른 생각을 바로 적어 두세요. 오늘의 아이디어가 내일의 보물이 돼요.' },
    { title: '달콤한 휴식', message: '잠깐 쉬어도 흐름이 끊기지 않아요. 따뜻한 차 한 잔이 운을 데워 줘요.' },
    { title: '작은 성취', message: '해내고 싶던 일 하나를 오늘 끝내요. 체크 표시 하나만으로도 기분이 가벼워져요.' },
    { title: '인연 줄기', message: '오래된 인연이 먼저 연락을 해요. 반가운 소식이 문 앞에 서 있어요.' },
    { title: '지갑이 방긋', message: '안 쓰는 구독 하나만 정리해도 기분이 시원해요. 오늘의 절약은 내일의 여유로 돌아와요.' },
    { title: '꿈꾸는 밤', message: '밤에 떠오른 생각은 꼭 메모해 두세요. 좋은 꿈이 현실로 이어지는 날이에요.' },
    { title: '용기 한 모금', message: '망설였던 그 한 마디, 오늘은 꺼내도 괜찮아요. 결과가 기대보다 따뜻해요.' },
    { title: '바람이 솔솔', message: '잠깐 밖을 걷기만 해도 머리가 맑아져요. 바람이 나쁜 기운을 데려가요.' },
    { title: '별이 총총', message: '당신의 노력이 누군가의 눈에 띄어요. 칭찬 한 마디가 귀에 들어오는 날이에요.' },
    { title: '운수 대통', message: '고민하던 일이 의외로 간단하게 풀려요. 오늘은 일이 풀리는 날이에요.' },
    { title: '달달한 하루', message: '좋아하는 간식 한 번쯤은 괜찮아요. 달콤함이 기분을 끌어올려요.' },
    { title: '반짝반짝', message: '거울 속 내 모습이 유난히 마음에 들어요. 자신 있게 나서면 좋은 일이 따라와요.' }
  ];
  var FORTUNE_BAD_DECK = [
    { title: '돌다리 두드리기', message: '급하게 정하면 놓치는 게 생겨요. 오늘은 한 번 더 확인하고 움직여요.' },
    { title: '지갑 잠그기', message: '충동구매의 유혹이 와요. 장바구니에 넣고 하룻밤만 재워 두세요.' },
    { title: '말조심', message: '농담이 오해로 번질 수 있어요. 오늘은 말을 조금만 아껴 보세요.' },
    { title: '충전 필요', message: '배터리가 슬슬 방전돼요. 무리하지 말고 일찍 쉬는 게 오늘의 운을 지켜요.' },
    { title: '미루지 말기', message: '귀찮은 일을 뒤로 미루면 더 커져요. 5분만 손을 대면 금방 끝나요.' },
    { title: '우산 챙기기', message: '작은 변수가 생길 수 있어요. 약속 시간보다 10분 먼저 움직이면 여유로워요.' },
    { title: '속마음 주의', message: '겉으로는 괜찮다 해 놓고 속으로 삭이는 일이 생겨요. 오늘은 솔직하게 말해 보세요.' },
    { title: '화 한 끗', message: '웃고 넘기지 못할 일이 있을 수 있어요. 깊게 생각하기 전에 심호흡 한 번이에요.' },
    { title: '느긋하게', message: '서두르면 실수가 따라와요. 오늘은 평소보다 한 박자 천천히 움직여요.' },
    { title: '달콤한 유혹', message: '야식과 밤샘의 유혹이 와요. 오늘만은 일찍 잠드는 편이 이득이에요.' },
    { title: '문자 확인', message: '놓친 연락이 있을 수 있어요. 알림을 한 번만 훑어보면 앗 하는 일이 줄어요.' },
    { title: '비교 금지', message: '남의 하루와 내 하루를 견주게 돼요. 오늘은 내 페이스가 제일 예뻐요.' },
    { title: '작은 실수', message: '손에서 물건을 떨어뜨리기 쉬운 날이에요. 소지품을 한 번 더 만져 보고 나가요.' },
    { title: '쉿, 비밀', message: '하고 싶은 말이 목까지 올라와요. 오늘은 나만 알고 있는 게 더 안전해요.' },
    { title: '휴대폰 거리두기', message: '화면을 오래 보면 눈이 피로해져요. 잠깐 눈을 감고 창밖을 봐요.' },
    { title: '오늘은 패스', message: '괜히 끼어들면 피곤해져요. 지금은 모르는 척 넘어가는 게 최고의 선택이에요.' }
  ];
  var FORTUNE_SYS_PROMPT = '너는 파스텔 픽셀 감성의 운세 카드 작가야. 오늘 하루를 위한 짧은 운세 카드 4장을 써. 반드시 좋은 운(길) 2장, 주의 운(주의) 2장으로 정확히 2:2로. 각 카드는 {"tone":"good" 또는 "caution","title":"짧은 제목(2~6단어)","message":"위트 있고 귀여운 1~2문장"} 형식이야. JSON {"cards":[...]} 만 답해.';
  var fdrOpen = {};
  var fdrActive = -1;
  var fdrDateKey = '';
  var fortuneGeminiBusy = false;
  var fortuneDrawSaveTimer = 0;

  function buildFallbackFortuneCards(seedStr) {
    var rnd = fortuneRng(fortuneHashStr(seedStr));
    var good = fortuneShuffle(FORTUNE_GOOD_DECK, rnd).slice(0, 2);
    var bad = fortuneShuffle(FORTUNE_BAD_DECK, rnd).slice(0, 2);
    return fortuneShuffle(
      good.map(function (c) { return { tone: 'good', title: c.title, message: c.message }; })
        .concat(bad.map(function (c) { return { tone: 'caution', title: c.title, message: c.message }; })),
      rnd
    );
  }
  function buildFortuneDraw(dateKey, seedExtra) {
    return { date: dateKey, cards: buildFallbackFortuneCards(dateKey + '#' + (seedExtra || 0)), source: 'fallback', at: nowMs() };
  }
  function normalizeFortuneDraw(src) {
    if (!src || typeof src !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(String(src.date || ''))) return null;
    var cards = [];
    (Array.isArray(src.cards) ? src.cards : []).forEach(function (c) {
      if (!c || typeof c !== 'object') return;
      var msg = String(c.message || '').replace(/\s+/g, ' ').trim().slice(0, 110);
      var title = String(c.title || '').replace(/\s+/g, ' ').trim().slice(0, 18);
      if (!msg) return;
      cards.push({ tone: c.tone === 'good' ? 'good' : 'caution', title: title || (c.tone === 'good' ? '좋은 운' : '주의'), message: msg });
    });
    if (cards.length !== 4) return null;
    var g = 0, b = 0;
    cards.forEach(function (c) { if (c.tone === 'good') g++; else b++; });
    if (g !== 2 || b !== 2) return null;
    return { date: String(src.date), cards: cards, source: src.source === 'gemini' ? 'gemini' : 'fallback', at: Number(src.at) || 0 };
  }
  function parseFortuneGemini(text, dateKey) {
    var s = String(text || '');
    var m = s.match(/\{[\s\S]*\}/);
    if (!m) return null;
    var o = null;
    try { o = JSON.parse(m[0]); } catch (e1) {
      try { o = JSON.parse(m[0].replace(/,\s*([}\]])/g, '$1')); } catch (e2) { return null; }
    }
    var arr = (o && Array.isArray(o.cards)) ? o.cards : (Array.isArray(o) ? o : []);
    if (!arr.length) return null;
    var good = [], bad = [];
    arr.forEach(function (c) {
      if (!c || typeof c !== 'object') return;
      var msg = String(c.message || c.text || '').replace(/\s+/g, ' ').trim().slice(0, 110);
      var title = String(c.title || c.name || '').replace(/\s+/g, ' ').trim().slice(0, 18);
      if (!msg) return;
      var toneRaw = String(c.tone || c.badge || c.type || '').toLowerCase();
      var isGood = /good|길|좋|행운|positive|luck/.test(toneRaw);
      var isBad = /caution|주의|나쁨|bad|warn/.test(toneRaw);
      if (!isGood && !isBad) isGood = good.length <= bad.length;
      (isGood ? good : bad).push({ title: title, message: msg });
    });
    var fb = buildFallbackFortuneCards(dateKey + '#g');
    var fbGood = fb.filter(function (c) { return c.tone === 'good'; }).map(function (c) { return { title: c.title, message: c.message }; });
    var fbBad = fb.filter(function (c) { return c.tone === 'caution'; }).map(function (c) { return { title: c.title, message: c.message }; });
    good = fortuneShuffle(good, Math.random).slice(0, 2);
    bad = fortuneShuffle(bad, Math.random).slice(0, 2);
    while (good.length < 2 && fbGood.length) good.push(fbGood.pop());
    while (bad.length < 2 && fbBad.length) bad.push(fbBad.pop());
    var out = good.map(function (c) { return { tone: 'good', title: c.title || '좋은 운', message: c.message }; })
      .concat(bad.map(function (c) { return { tone: 'caution', title: c.title || '주의', message: c.message }; }));
    return fortuneShuffle(out, Math.random);
  }
  function fortuneDrawSaveSoon() {
    if (fortuneDrawSaveTimer) return;
    fortuneDrawSaveTimer = window.setTimeout(function () {
      fortuneDrawSaveTimer = 0;
      try { save(); } catch (e) { /* 무시 */ }
    }, 40);
  }
  function fortuneResetFlip() {
    fdrOpen = {};
    fdrActive = -1;
    fdrDateKey = currentDay;
  }
  function fortuneDrawEnsure() {
    var fd = state.fortuneDraw;
    if (fd && fd.date === currentDay && Array.isArray(fd.cards) && fd.cards.length === 4) return fd;
    state.fortuneDraw = buildFortuneDraw(currentDay, 0);
    fortuneDrawSaveSoon();
    window.setTimeout(function () { fortuneDrawAskGemini(false); }, 30);
    return state.fortuneDraw;
  }
  function fortuneDrawAskGemini(manual) {
    if (fortuneGeminiBusy) {
      if (manual) toast('카드를 뽑는 중이에요');
      return;
    }
    fortuneGeminiBusy = true;
    if (manual && kkPopKind === 'fortune') { try { paintFortuneTab(); } catch (e0) { /* 무시 */ } }
    var key = currentDay;
    callGemini(FORTUNE_SYS_PROMPT, [], '오늘 날짜: ' + key + '. 운세 카드 4장 부탁해.', { json: true, maxTokens: 700, temperature: 1.05, quiet: true, silent: true, timeoutMs: 25000 })
      .then(function (text) {
        var cards = parseFortuneGemini(text, key);
        if (!cards) throw new Error('parse');
        if (currentDay !== key) return;
        state.fortuneDraw = { date: key, cards: cards, source: 'gemini', at: nowMs() };
        if (manual) fortuneResetFlip();
        save();
        /* 자동으로 받은 카드는 이미 펼쳐 본 카드가 없을 때만 바로 바꿔 그려요 */
        var anyFlip = false;
        Object.keys(fdrOpen).forEach(function (k) { if (fdrOpen[k]) anyFlip = true; });
        if (kkPopKind === 'fortune' && (manual || !anyFlip)) paintFortuneTab();
        if (manual) toast('새 운세 카드를 뽑았어요');
      })
      .catch(function () {
        if (manual && currentDay === key) {
          state.fortuneDraw = buildFortuneDraw(key, String(Date.now()));
          fortuneResetFlip();
          save();
          if (kkPopKind === 'fortune') paintFortuneTab();
          toast('기본 카드로 새로 뽑았어요');
        }
      })
      .then(function () {
        fortuneGeminiBusy = false;
        if (manual && kkPopKind === 'fortune') { try { paintFortuneTab(); } catch (e1) { /* 무시 */ } }
      });
  }
  function fortuneRevealInner(cards) {
    if (fdrActive < 0 || !cards || !cards[fdrActive]) return '';
    var c = cards[fdrActive];
    var tone = c.tone === 'good' ? 'good' : 'caution';
    return '<div class="fdr-msg ' + tone + '">'
      + '<div class="fdr-msg-top"><span class="fdr-verdict ' + tone + '">' + (tone === 'good' ? '길' : '주의') + '</span>'
      + '<b class="fdr-title">' + esc(c.title || (tone === 'good' ? '좋은 운' : '주의')) + '</b></div>'
      + '<p class="fdr-text">' + esc(c.message || '') + '</p></div>';
  }
  function fortuneDrawBlockHtml(fd) {
    var cards = fd.cards || [];
    var mmdd = currentDay.slice(5, 7).replace(/^0/, '') + '.' + currentDay.slice(8, 10);
    var html = '<section class="fs-draw" aria-label="오늘의 운세 뽑기">';
    html += '<div class="fs-draw-head"><h2 class="fs-sec-t">오늘의 운세 뽑기</h2>'
      + '<button type="button" class="fs-redraw' + (fortuneGeminiBusy ? ' busy' : '') + '" data-act="fortune-redraw" aria-label="운세 카드 새로 뽑기"><i aria-hidden="true">↻</i> 새로 뽑기</button></div>';
    html += '<div class="fdr-fan" id="fdr-fan">';
    cards.forEach(function (c, i) {
      var th = FORTUNE_CARD_THEMES[i % FORTUNE_CARD_THEMES.length];
      var on = !!fdrOpen[i];
      var tone = c.tone === 'good' ? 'good' : 'caution';
      html += '<div class="fdr-slot fdr-s' + i + (on ? ' on' : '') + '">'
        + '<button type="button" class="fdr-card" data-act="fortune-card" data-i="' + i + '" aria-label="' + (i + 1) + '번 운세 카드' + (on ? ', ' + (tone === 'good' ? '길' : '주의') : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '">'
        + '<span class="fdr-in">'
        + '<span class="fdr-face fdr-front" style="--a:' + th.a + ';--b:' + th.b + '">'
        + '<span class="fdr-date">' + mmdd + '</span>'
        + '<span class="fdr-cloud fdr-c1" aria-hidden="true">' + goalPixelSvg('cloud') + '</span>'
        + '<span class="fdr-cloud fdr-c2" aria-hidden="true">' + goalPixelSvg('cloud') + '</span>'
        + '<span class="fdr-ico" aria-hidden="true">' + goalPixelSvg(th.icon) + '</span>'
        + '</span>'
        + '<span class="fdr-face fdr-back fdr-back-' + tone + '">'
        + '<span class="fdr-verdict ' + tone + '">' + (tone === 'good' ? '길' : '주의') + '</span>'
        + '<span class="fdr-bico" aria-hidden="true">' + goalPixelSvg(th.icon) + '</span>'
        + '</span>'
        + '</span></button></div>';
    });
    html += '</div>';
    html += '<div class="fdr-reveal" id="fdr-reveal" aria-live="polite">' + fortuneRevealInner(cards) + '</div>';
    html += '</section>';
    return html;
  }
  function fortuneTabInnerHtml() {
    var fd = fortuneDrawEnsure();
    if (fdrDateKey !== currentDay) fortuneResetFlip();
    var f = fortuneFor(fortuneData);
    var pct = luckyPctFor(f);
    return sajuCardHtml() + renderFortuneBlock(f, pct) + fortuneDrawBlockHtml(fd);
  }
  function fortuneAfterRender() { /* 지금은 따로 할 일 없음 — 카드 펼침 상태는 HTML에 미리 반영 */ }
  function fortuneCardTap(i) {
    i = Number(i);
    if (!(i >= 0 && i < 4)) return;
    fdrOpen[i] = !fdrOpen[i];
    if (fdrOpen[i]) {
      fdrActive = i;
    } else if (fdrActive === i) {
      fdrActive = -1;
      Object.keys(fdrOpen).forEach(function (k) { if (fdrOpen[k]) fdrActive = Number(k); });
    }
    fortuneApplyDom();
    if (fdrOpen[i]) {
      var rv = document.getElementById('fdr-reveal');
      if (rv) {
        try { rv.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* 무시 */ }
      }
    }
  }
  function fortuneApplyDom() {
    var fan = document.getElementById('fdr-fan');
    if (fan) {
      Array.prototype.forEach.call(fan.querySelectorAll('.fdr-slot'), function (s, i) {
        s.classList.toggle('on', !!fdrOpen[i]);
        var btn = s.querySelector('.fdr-card');
        if (btn) btn.setAttribute('aria-pressed', fdrOpen[i] ? 'true' : 'false');
      });
    }
    var rv = document.getElementById('fdr-reveal');
    if (rv && state.fortuneDraw) {
      rv.innerHTML = fortuneRevealInner(state.fortuneDraw.cards || []);
    }
  }
  function paintGoalTab() {
    if (kkPopKind !== 'goal') return;
    try { kkPopRender(); } catch (e) { /* 무시 */ }
  }
  function paintFortuneTab() {
    if (kkPopKind !== 'fortune') return;
    try { kkPopRender(); } catch (e) { /* 무시 */ }
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var t = e.target;
    if (!t || t.id !== 'goal-input') return;
    e.preventDefault();
    goalAddFromInput();
  });

  function loadState() {
    var base = defaultState();
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { raw = null; }
    /* 새 기기(저장본 없음)에는 옮길 목표도 없으니 구슬 이관을 건너뛰도록 표시해 둬요 */
    if (!raw) { base.bucketGoals.seeded = true; return routineSeedIfNeeded(base, null); }
    var saved = null;
    try { saved = JSON.parse(raw); } catch (e) { base.bucketGoals.seeded = true; return routineSeedIfNeeded(base, null); }
    if (!saved || typeof saved !== 'object') { base.bucketGoals.seeded = true; return routineSeedIfNeeded(base, null); }

    ['tasks', 'routines', 'specials', 'products', 'days', 'weeks', 'quads', 'ddays', 'ddayOrder', 'phrases', 'alarms', 'wnOrder', 'memos', 'calendarNotes', 'workList'].forEach(function (k) {
      if (saved[k] !== undefined && saved[k] !== null) base[k] = saved[k];
    });
    base.officeListMemo = normalizeOfficeListMemo(saved.officeListMemo);
    if (typeof saved.anchor === 'string' && saved.anchor) base.anchor = saved.anchor;
    if (typeof saved.quoteIndex === 'number') base.quoteIndex = saved.quoteIndex;
    if (saved.ideaBoard && typeof saved.ideaBoard === 'object' && Array.isArray(saved.ideaBoard.items)) {
      base.ideaBoard = saved.ideaBoard;
    }
    if (saved.ledgerBots && typeof saved.ledgerBots === 'object' && saved.ledgerBots.summary) {
      base.ledgerBots = saved.ledgerBots;
    }
    if (saved.cosmetics && typeof saved.cosmetics === 'object') {
      ['morning', 'night', 'caution'].forEach(function (k2) {
        if (saved.cosmetics[k2] && saved.cosmetics[k2].length !== undefined) {
          base.cosmetics[k2] = saved.cosmetics[k2];
        }
      });
    }
    /* 나이트 크림 후보 · 스페셜 케어 · 오늘 피부 체크 */
    if (Array.isArray(saved.nightCreams)) {
      base.nightCreams = saved.nightCreams.filter(function (x) { return typeof x === 'string' && x.trim(); });
    }
    if (Array.isArray(saved.nightExtras)) base.nightExtras = normalizeNightExtras(saved.nightExtras);
    if (saved.extraUse && typeof saved.extraUse === 'object') base.extraUse = saved.extraUse;
    if (saved.skinCheck && typeof saved.skinCheck === 'object' && typeof saved.skinCheck.date === 'string') {
      base.skinCheck = saved.skinCheck;
    }
    base.skinLog = (Array.isArray(saved.skinLog) ? saved.skinLog : [])
      .filter(function (r) { return r && /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || '')) && r.v && typeof r.v === 'object'; })
      .slice(-60);

    if (!base.weeks || typeof base.weeks !== 'object') base.weeks = {};
    /* 2026-12-15 — 정원 단톡방·정원 글감·아하 삭제 */
    dropOldState(base, saved);

    /* 2번 방 — 예전 저장본도 실제 사진 기준 14종·새 루틴으로 한 번만 갱신해요
       · 내용 비교 없이 무조건 갈아 끼우고 migratedBeautyV4를 남겨요.
         그 뒤에 사용자가 직접 고친 내용은 다음부터 그대로 유지돼요. */
    if (!saved.migratedBeautyV4) applyBeautyV4(base);
    /* 네시픽 세럼은 딱 한 번만 — 그 뒤 사용자가 지우면 다시 넣지 않아요 */
    if (!saved.migratedNesipic) ensureNesipic(base);
    /* 미스트 2종도 딱 한 번만 — 목록에 없을 때만 더하고, 그 뒤 지우면 다시 넣지 않아요 */
    if (!saved.migratedMist261217) ensureMists261217(base);
    /* 종류·핵심 성분은 비어 있는 칸만 한 번 채워요 (제품명·목록·순서는 그대로) */
    if (!saved.migratedProdInfo) {
      base.products = seedProductInfo(base.products);
      base.migratedProdInfo = true;
    }

    /* 4번 방 메모장 — 일반 메모장과 체크리스트 두 가지예요 */
    if (!Array.isArray(base.memos)) {
      base.memos = DEFAULT_MEMOS.map(cloneMemo);
    }
    base.memos = base.memos.filter(function (m) { return m && typeof m === 'object'; });
    base.memos.forEach(function (m, i) {
      if (!m.id) m.id = 'memo' + (i + 1);
      if (typeof m.title !== 'string' || !m.title.trim()) m.title = '메모장 ' + (i + 1);
      if (typeof m.text !== 'string') m.text = '';
      if (m.type !== 'check' && m.type !== 'note' && m.type !== 'hr') m.type = 'note';
      if (!Array.isArray(m.items)) m.items = [];
      m.items = m.items.filter(function (it) { return it && typeof it === 'object'; }).map(function (it, j) {
        return {
          id: it.id || (m.id + '-i' + j),
          text: typeof it.text === 'string' ? it.text : '',
          done: !!it.done,
          divider: !!it.divider
        };
      });
    });

    /* 3번 방 접이식 메모 칸 — '글감 소재'는 4번 방 메모에서 한 번만 옮겨 와요.
       · 사용자가 4번 방에 직접 적어 둔 글은 제목·본문·항목까지 그대로 가져옵니다. */
    if (Array.isArray(saved.workNotes)) base.workNotes = saved.workNotes;
    if (!Array.isArray(base.workNotes)) base.workNotes = defaultWorkNotes();
    base.workNotes = base.workNotes.filter(function (n) { return n && typeof n === 'object'; })
      .map(function (n, i) { return normalizeWorkNote(n, i); });
    if (!saved.migratedWorkNotes) {
      var ideaMemo = null;
      (base.memos || []).forEach(function (m) {
        if (!ideaMemo && m && m.type !== 'hr' && normTitle(m.title) === '글감소재') ideaMemo = m;
      });
      var ideaAt = -1;
      base.workNotes.forEach(function (n, i) {
        if (ideaAt < 0 && normTitle(n.title) === '글감소재') ideaAt = i;
      });
      if (ideaMemo) {
        var moved = workNoteFromMemo(ideaMemo);
        if (ideaAt >= 0) base.workNotes[ideaAt] = moved;
        else base.workNotes.unshift(moved);
        base.memos = base.memos.filter(function (m) { return m !== ideaMemo; });
      } else if (ideaAt < 0) {
        base.workNotes.unshift(defaultWorkNote('글감 소재', DEFAULT_WORK_NOTE_ID));
      }
      base.migratedWorkNotes = true;
    }

    /* 3번 방 '알림' 칸 — '자주 쓰는 문구'와 같은 모양의 글 목록이에요. 지난 저장본에는 없으니 빈 채로 시작해요 */
    base.alarms = (Array.isArray(saved.alarms) ? saved.alarms : [])
      .filter(function (a) { return a && typeof a === 'object'; })
      .map(function (a, i) {
        return { id: (typeof a.id === 'string' && a.id) ? a.id : ('al-' + (i + 1)), text: typeof a.text === 'string' ? a.text : String(a.text || '') };
      })
      .filter(function (a) { return String(a.text || '').trim(); });

    /* 1번 방 데일리 '체크' — 내가 적어 둔 체크 항목은 그대로 살려요 */
    base.dailyChecks = normalizeDailyChecks(saved.dailyChecks || base.dailyChecks);
    /* 2026-12-20 — 루틴 탭 업로드 체크 · 나이트/샤워 루틴 항목 */
    base.routineUpload = normalizeRoutineUpload(saved.routineUpload || base.routineUpload);
    base.routineTasks = normalizeRoutineTasks(saved.routineTasks || base.routineTasks);
    routineSeedIfNeeded(base, saved);
    pruneRoutineUpload(base.routineUpload);
    /* 2026-12-22 — 오피스 일정 5개 달력 · 예전 루틴 탭 업로드 체크를 한 번만 옮겨 와요 */
    base.uploadCal = normalizeUploadCal(saved.uploadCal);
    if (saved.uploadCalSeeded261222) {
      base.uploadCalSeeded261222 = true;
    } else {
      var ruOld = base.routineUpload;
      if (ruOld && ruOld.days && typeof ruOld.days === 'object') {
        Object.keys(ruOld.days).forEach(function (dk) {
          var dv = ruOld.days[dk];
          if (!dv || typeof dv !== 'object' || base.uploadCal.days[dk]) return;
          var rec = {};
          var bOld = Math.round(Number(dv.blog) || 0);
          if (bOld > 0) rec.blog = Math.min(99, bOld);
          if (dv.clipVideo || dv.clipFeed) rec.clip = 1;
          if (dv.shorts) rec.youtube = 1;
          if (dv.reels) rec.insta1 = 1;
          if (dv.meoksta) rec.insta2 = 1;
          if (Object.keys(rec).length) base.uploadCal.days[dk] = rec;
        });
      }
      base.uploadCalSeeded261222 = true;
      uploadCalSeededNow = true;
    }

    /* 1번 방 케로베로 수첩 · 2번 방 다이어트 존 — 저장본을 안전하게 다듬어요 */
    base.petPassport = normalizePassport(saved.petPassport || base.petPassport);
    base.diet = normalizeDiet(saved.diet || base.diet);
    base.sleep = normalizeSleep(saved.sleep || base.sleep);
    base.timers = normalizeTimers(saved.timers, base);
    base.ledger = normalizeLedger(saved.ledger || base.ledger);
    /* 가계부 보관 기간 — 앱을 열 때도 한 번 정리해요 (1년 지난 일간은 연·월 요약만 남김) */
    try { pruneLedgerRetention(base.ledger); } catch (ePr0) { /* 무시 */ }
    base.diy = normalizeDiy(saved.diy || base.diy);
    if (saved.holding && typeof saved.holding === 'object') {
      base.holding = saved.holding;
      /* 케톡 읽음 표시(readAt)는 뒤로 가지 않게 — 이 기기에 있던 값과 큰 값으로 합쳐요 */
      var prevHold = null;
      try { prevHold = (typeof state !== 'undefined' && state) ? state.holding : null; } catch (e) { prevHold = null; }
      mergeHoldingReadAt(base.holding, prevHold);
    }
    /* 2026-12-15 — 정원 글감(blogTopics)은 없앴어요 */
    if (saved.challenge && typeof saved.challenge === 'object') base.challenge = saved.challenge;
    /* 2026-12-20 — 칭호 진열장 저장본 (대표칭호 · 해금 기록) */
    base.titles = normalizeTitles(saved.titles);
    /* 2026-12-20 — 목표(100일 챌린지)에서 운동·공부·금주 영구 삭제 + 금주 진척을 금주 타이머로 이관 */
    migrateChallenge261220(base, saved);
    /* 2026-12-23 — 챌린지의 목표 기록을 데일리 > 목표 구슬로 한 번만 옮겨요 (state.challenge 원본은 유지) */
    base.bucketGoals = normalizeBucketGoals(saved.bucketGoals);
    if (!base.bucketGoals.seeded) {
      migrateChallengeToBucket(base);
      base.bucketGoals.seeded = true;
      bucketMigratedNow = true;
    }
    base.fortuneDraw = normalizeFortuneDraw(saved.fortuneDraw);

    /* 장바구니 · 여행 준비물 · 추천 체크리스트는 예전 저장본에도 한 번만 합쳐요
       (사용자가 지운 체크리스트는 되살아나지 않도록 저장본에 표시를 남깁니다) */
    if (!saved.migratedChecklists) {
      DEFAULT_MEMOS.forEach(function (dm) {
        var def = cloneMemo(dm);
        var already = base.memos.some(function (m) {
          if (!m) return false;
          if (m.id === def.id) return true;
          return m.type === 'check' && normTitle(m.title) === normTitle(def.title);
        });
        if (!already) base.memos.push(def);
      });
      base.migratedChecklists = true;
    }

    /* 네모 네 칸은 반드시 네 개를 유지해요 */
    if (!Array.isArray(base.quads) || base.quads.length !== 4) {
      base.quads = DEFAULT_QUADS.map(function (t, i) { return { id: 'q' + (i + 1), text: t, note: '' }; });
    }
    base.quads.forEach(function (q, i) {
      if (!q.id) q.id = 'q' + (i + 1);
      if (typeof q.text !== 'string') q.text = '내용';
      if (typeof q.note !== 'string') q.note = '';
    });

    /* D-DAY 여섯 칸도 항상 여섯 개를 유지해요 */
    var savedDdays = Array.isArray(base.ddays) ? base.ddays : [];
    base.ddays = [];
    for (var di = 0; di < 6; di++) {
      var ddSrc = (savedDdays[di] && typeof savedDdays[di] === 'object') ? savedDdays[di] : {};
      base.ddays.push({
        id: 'dday' + (di + 1),
        title: typeof ddSrc.title === 'string' ? ddSrc.title : '',
        date: (typeof ddSrc.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ddSrc.date)) ? ddSrc.date : ''
      });
    }
    if (!Array.isArray(base.phrases)) {
      base.phrases = DEFAULT_PHRASES.map(function (t, i) { return { id: 'ph' + (i + 1), text: t }; });
    }
    base.phrases = base.phrases.filter(function (p) { return p && typeof p.text === 'string'; });

    /* 오피스 '프롬포트' — 예전 저장본에는 없으니 빈 채로 시작해요 (2026-12-15)
       · 분류(cat)가 아직 없는 항목만 한 번 정리하고, 분류가 있으면 그대로 둬요 */
    base.prompts = (Array.isArray(saved.prompts) ? saved.prompts : [])
      .filter(function (p) { return p && typeof p === 'object'; })
      .map(function (p, i) {
        var pTitle = typeof p.title === 'string' ? p.title : String(p.title || '');
        var pText = typeof p.text === 'string' ? p.text : String(p.text || '');
        var pCat = prmCatValid(p.cat);
        var pOld = '';
        if (!pCat) {
          var fix = prmCatMigrate(pTitle, pText);
          pCat = fix.cat;
          if (fix.title !== pTitle) { pOld = pTitle; pTitle = fix.title; }
          pText = fix.text;
          prmCatDirty = true;
        }
        return {
          id: (typeof p.id === 'string' && p.id) ? p.id : ('prm-' + (i + 1)),
          title: pTitle,
          text: pText,
          cat: pCat,
          oldTitle: (typeof p.oldTitle === 'string' && p.oldTitle) ? p.oldTitle : pOld,
          updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : ''
        };
      });

    /* 2026-12-15 — 예전에 '기타'로 모여 있던 프롬포트를 한 번만 '공부'로 옮겨요
       · 이 뒤에 새로 '기타'로 쓴 항목은 그대로 '기타'로 남아요 */
    if (saved.migratedPromptStudyV1) base.migratedPromptStudyV1 = true;
    if (!base.migratedPromptStudyV1) {
      var prmMoved = false;
      base.prompts.forEach(function (p) {
        if (!p) return;
        var pc = prmCatValid(p.cat);
        if (!pc || pc === '기타') { p.cat = '공부'; prmMoved = true; }
      });
      base.migratedPromptStudyV1 = true;
      if (prmMoved) prmCatDirty = true;
    }

    /* 예전 저장본에도 새 일정이 한 번만 채워지도록 (지운 일정이 되살아나지 않게) */
    if (!saved.migratedV2) {
      var titles = {};
      (base.specials || []).forEach(function (s) { titles[s.title] = true; });
      DEFAULT_SPECIALS.forEach(function (s) {
        if (!titles[s.title]) base.specials.push(cloneSpecial(s));
      });
      base.migratedV2 = true;
    }

    /* 🎄 크리스마스처럼 나중에 기본으로 들어간 일정도 한 번만 합쳐요
       (사용자가 지운 일정은 되살아나지 않도록 저장본에 표시를 남겨요) */
    if (!saved.migratedXmas2026) {
      if (!Array.isArray(base.specials)) base.specials = [];
      ADDED_SPECIALS.forEach(function (id) {
        var def = DEFAULT_SPECIALS.filter(function (s) { return s.id === id; })[0];
        if (!def) return;
        var already = base.specials.some(function (s) {
          if (!s) return false;
          if (s.id === def.id) return true;
          if (def.start && s.start === def.start) return true;
          return normTitle(s.title) === normTitle(def.title);
        });
        if (!already) base.specials.push(cloneSpecial(def));
      });
      base.migratedXmas2026 = true;
    }

    /* 같은 id를 가진 일정이 둘 이상이면 뒤엣것에 새 id를 줘요
       (예전 저장본에서 생긴 중복 id 때문에 ✎가 엉똥한 일정을 열던 문제) */
    var seenSpecialIds = {};
    base.specials.forEach(function (s) {
      if (!s.id || seenSpecialIds[s.id]) s.id = uid('s-');
      seenSpecialIds[s.id] = true;
      if (s.repeatMonths === undefined) s.repeatMonths = 0;
      if (s.showOnCalendar === undefined) s.showOnCalendar = true;
    });

    /* 특별한 일정·이번 주 루틴도 이제 꾹 눌러 차례를 바꿔요.
       예전에는 화면에서만 날짜·요일 순으로 정렬해서 보여 줬으니, 처음 한 번만 그 차례로
       저장해 두고 그 뒤로는 사용자가 정한 차례를 그대로 씁니다 (직접 바꾼 순서를 지켜요). */
    if (!saved.migratedManualOrder) {
      if (Array.isArray(base.specials)) {
        base.specials = base.specials.slice().sort(function (a, b) {
          return String((a && a.start) || '').localeCompare(String((b && b.start) || ''));
        });
      }
      if (Array.isArray(base.routines)) {
        base.routines = base.routines.slice().sort(function (a, b) {
          var wa = Number(a && a.weekday), wb = Number(b && b.weekday);
          if (!isFinite(wa)) wa = 0;
          if (!isFinite(wb)) wb = 0;
          return ((wa + 6) % 7) - ((wb + 6) % 7);
        });
      }
      base.migratedManualOrder = true;
    }

    /* 달력 기록(고른 칸칸이 색 · 시작일~종료일 · 반복주기)은 이 폰의 localStorage에만 저장해요 */
    if (!Array.isArray(base.calendarNotes)) base.calendarNotes = [];
    base.calendarNotes = base.calendarNotes.filter(function (n) {
      return n && typeof n === 'object';
    }).map(function (n, i) {
      var start = (typeof n.start === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(n.start)) ? n.start
        : ((typeof n.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(n.date)) ? n.date : '');
      var end = (typeof n.end === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(n.end)) ? n.end : start;
      if (start && end < start) end = start;
      var color = (n.color !== undefined && n.color !== null && n.color !== '')
        ? normCalColor(n.color)
        : (LEGACY_CAL_CATS[n.category] || CAL_DEFAULT_COLOR);
      return {
        id: n.id || 'cn-' + i,
        title: (typeof n.title === 'string' && n.title.trim()) ? n.title : '기록',
        note: typeof n.note === 'string' ? n.note : '',
        start: start,
        end: end,
        color: color,
        repeat: normCalRepeat(n.repeat)
      };
    }).filter(function (n) { return !!n.start; });

    /* 3번 방 리스트 — 적은 할 일과 기한, 체크한 날 */
    if (!Array.isArray(base.workList)) base.workList = [];
    base.workList = base.workList.filter(function (it) {
      return it && typeof it === 'object' && (typeof it.text === 'string' || typeof it.title === 'string');
    }).map(function (it, i) {
      var out = {
        id: it.id || ('wl-' + i),
        text: typeof it.text === 'string' ? it.text : '',
        due: (typeof it.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(it.due)) ? it.due : '',
        done: !!it.done,
        checkedAt: (typeof it.checkedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(it.checkedAt)) ? it.checkedAt : '',
        created: Number(it.created) || 0
      };
      /* 플랫폼 · 브랜드명+물품명 · 금액 칸 — 있는 항목만 남기고, 예전 한 줄 글은 그대로 둬요 */
      if (typeof it.platform === 'string') out.platform = it.platform.slice(0, 14);
      /* 제품 카테고리 — 새로고침·동기화로 다시 읽을 때도 그대로 남겨요 */
      if (typeof it.category === 'string') out.category = it.category.slice(0, 30);
      if (typeof it.title === 'string') out.title = it.title.slice(0, 60);
      if (typeof it.brand === 'string') out.brand = it.brand.slice(0, 30);
      if (typeof it.kwMain === 'string') out.kwMain = it.kwMain.slice(0, 40);
      if (typeof it.kwSub === 'string') out.kwSub = it.kwSub.slice(0, 60);
      if (typeof it.ctype === 'string') out.ctype = it.ctype.slice(0, 20);
      if (typeof it.tone === 'string') out.tone = it.tone.slice(0, 40);
      if (typeof it.length === 'string') out.length = it.length.slice(0, 20);
      /* 2026-12-07 — '광고주 요청사항 및 제품 특징'(brief) 칸을 없애고 가이드라인으로 합쳐요 (적어 둔 글은 잃지 않게) */
      var guide0 = (typeof it.guideline === 'string') ? it.guideline.replace(/\r/g, '').trim() : '';
      var brief0 = (typeof it.brief === 'string') ? it.brief.replace(/\r/g, '').trim() : '';
      if (brief0) guide0 = guide0 ? (guide0 + '\n' + brief0) : brief0;
      if (guide0) out.guideline = guide0.slice(0, 4000);
      /* 대표님 실후기 — 직접 써 보고 느낀 점 (글의 중심) */
      if (typeof it.realReview === 'string' && it.realReview.trim()) out.realReview = it.realReview.replace(/\r/g, '').trim().slice(0, 2000);
      if (typeof it.amount === 'number' && isFinite(it.amount) && it.amount >= 0) out.amount = Math.round(it.amount);
      if (it.insta) out.insta = true;
      /* 클립 — 새로고침·동기화로 다시 읽어도 배지가 사라지지 않게 그대로 남겨요 */
      if (it.clip) out.clip = true;
      /* 인스타·블로그 — 예전 항목은 인스타가 아니면 블로그로 보고, 직접 끈 항목은 끈 대로 둬요 */
      out.blog = (it.blog === true) ? true : (it.blog === false ? false : !it.insta);
      if (!out.text && (out.title || out.platform || out.amount)) out.text = workTextOf(out);
      return out;
    });

    return base;
  }

  var challengeMigratedNow = false;
  var state = loadState();
  var currentDay = todayKey();
  var currentRoom = 'home';
  /* 2026-12-20 — 칭호 진열장 v2: 앱을 연 시점의 누적값을 기준으로 잡아 둬요 */
  try { titlesEnsureBase(); } catch (eTb) { /* 무시 */ }

  function save() {
    /* 가계부 보관 기간 — 1년 지난 일간은 연·월 요약으로 남기고 지워요 */
    try { pruneLedgerRetention(); } catch (eLg) { /* 무시 */ }
    /* 루틴 탭 업로드 기록은 최근 30일치만 — 30일이 지난 기록은 자동으로 지워요 */
    try { pruneRoutineUpload(); } catch (eRu) { /* 무시 */ }
    /* 달성한 칭호는 저장할 때마다 조용히 해금 기록에 남겨요 */
    try { titlesRefreshQuiet(); } catch (eTt) { /* 무시 */ }
    var cutoff = dayKey(addDays(new Date(), -60));
    Object.keys(state.days).forEach(function (k) {
      if (k < cutoff) delete state.days[k];
    });
    Object.keys(state.weeks || {}).forEach(function (k) {
      if (k < dayKey(addDays(new Date(), -120))) delete state.weeks[k];
    });
    /* 물 기록도 60일이 지난 날은 정리하고, 체중은 최근 400개까지만 남겨요 */
    if (state.diet && state.diet.water && typeof state.diet.water === 'object') {
      Object.keys(state.diet.water).forEach(function (k) { if (k < cutoff) delete state.diet.water[k]; });
    }
    if (state.diet && Array.isArray(state.diet.weigh) && state.diet.weigh.length > 400) {
      state.diet.weigh = state.diet.weigh.slice(-400);
    }
    /* 수면 기록은 최근 120일만 남겨요 */
    if (state.sleep && state.sleep.days && typeof state.sleep.days === 'object') {
      var sleepCut = dayKey(addDays(new Date(), -120));
      Object.keys(state.sleep.days).forEach(function (k) { if (k < sleepCut) delete state.sleep.days[k]; });
    }
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {
      /* 저장 공간이 꽉 찼거나 브라우저가 막은 경우 — 오류 인턴이 알려 줘요 */
      try { if (window.KH && KH.reportBug) KH.reportBug({ source: '저장 실패', message: '기기에 기록을 저장하지 못했어요 · 저장 공간을 확인해 주세요', where: 'localStorage' }); } catch (e2) { /* 무시 */ }
    }
    gistLocalChanged();
    autoBkSoon();
    autoBkPruneSoon();
    stCheckSoon();
  }
  /* 저장할 때마다가 아니라 5초에 한 번만 — 용량이 80%를 넘으면 버그봇이 알려 줘요 */
  var stCheckT = 0;
  function stCheckSoon() {
    if (stCheckT) return;
    stCheckT = window.setTimeout(function () {
      stCheckT = 0;
      try { if (window.KH && KH.storageCheck) KH.storageCheck(); } catch (e) { /* 무시 */ }
    }, 5000);
  }

  function day(k) {
    var key = k || currentDay;
    if (!state.days[key]) state.days[key] = { tasks: {}, routines: {}, cream: '' };
    var d = state.days[key];
    if (!d.tasks) d.tasks = {};
    if (!d.routines) d.routines = {};
    if (!d.routineDone || typeof d.routineDone !== 'object') d.routineDone = {};
    if (!d.quads || typeof d.quads !== 'object') d.quads = {};
    if (!d.sns || typeof d.sns !== 'object') d.sns = {};
    if (typeof d.cream !== 'string') d.cream = '';
    return d;
  }

  /* ---------------------------------------------------------
     3. 날짜 계산 (주 루틴 · 격주 · 반복 일정 · D-day)
  --------------------------------------------------------- */
  function weekStartKey() {
    var now = new Date();
    var mondayOffset = (now.getDay() + 6) % 7;
    return dayKey(addDays(now, -mondayOffset));
  }
  function weekStore(create) {
    var k = weekStartKey();
    if (!state.weeks[k] && create) state.weeks[k] = {};
    return state.weeks[k] || {};
  }
  function routineDone(r) {
    if (weekStore(false)[r.id]) return true;
    var d = day();
    return !!(Number(r.weekday) === new Date().getDay() && d.routines[r.id]);
  }
  function routineCount() {
    var w = weekStore(false);
    var done = 0;
    state.routines.forEach(function (r) {
      if (r.id && w[r.id]) done++;
    });
    return done;
  }

  function saturdayOf(d) {
    var diff = (6 - d.getDay() + 7) % 7;
    return addDays(d, diff);
  }
  function isOtherWeekOn(d) {
    var anchor = parseKey(state.anchor);
    var anchorSat = saturdayOf(anchor);
    var weeks = Math.floor(diffDays(dayKey(anchorSat), dayKey(saturdayOf(d || new Date()))) / 7);
    return ((weeks % 2) + 2) % 2 === 0;
  }

  function addMonthsKey(key, months, anchorDay) {
    var d = parseKey(key);
    var y = d.getFullYear();
    var m = d.getMonth() + Number(months);
    var dayNum = anchorDay || d.getDate();
    var lastDay = new Date(y, m + 1, 0).getDate();
    return dayKey(new Date(y, m, Math.min(dayNum, lastDay)));
  }
  function occurrences(sp, limit) {
    var out = [];
    if (!sp || !sp.start) return out;
    var anchorDay = parseKey(sp.start).getDate();
    var cur = sp.start;
    var guard = 0;
    while (out.length < limit && guard < 60) {
      out.push(cur);
      if (!sp.repeatMonths) break;
      cur = addMonthsKey(cur, sp.repeatMonths, anchorDay);
      guard++;
    }
    return out;
  }
  function nextOccurrence(sp) {
    var t = todayKey();
    var list = occurrences(sp, 60);
    for (var i = 0; i < list.length; i++) if (list[i] >= t) return list[i];
    return null;
  }
  function dday(sp) {
    var t = todayKey();
    if (sp.repeatMonths) {
      var n = nextOccurrence(sp);
      if (!n) return '진행 중';
      if (n === t) return '오늘';
      return 'D-' + diffDays(t, n);
    }
    if (sp.end && t > sp.end) return '지난 일정';
    if (sp.start && t < sp.start) return 'D-' + diffDays(t, sp.start);
    if (sp.start && t === sp.start) return '오늘';
    return '진행 중';
  }

  /* 1번 방 D-DAY 칸 — 목표 날짜까지 남은 날 (D-23 · D-DAY · D+3) */
  function ddayText(dateKey) {
    if (!dateKey) return 'D-DAY';
    var n = diffDays(todayKey(), dateKey);
    if (n === 0) return 'D-DAY';
    return n > 0 ? 'D-' + n : 'D+' + (-n);
  }

  /* ---------------------------------------------------------
     4. 물방울 봇 그림
  --------------------------------------------------------- */
  /* 비서봇 아바타 — 물방울 대신 동글동글한 파스텔 원 + 눈·볼·입 */
  function dropletSvg(bot, suffix) {
    var gid = 'dg-' + bot.id + '-' + String(suffix || 'x');
    return '<svg class="drop" viewBox="0 0 120 120" aria-hidden="true" focusable="false">'
      + '<defs><linearGradient id="' + gid + '" x1="0.25" y1="0" x2="0.75" y2="1">'
      + '<stop offset="0" stop-color="' + bot.light + '"/>'
      + '<stop offset="0.5" stop-color="' + bot.base + '"/>'
      + '<stop offset="1" stop-color="' + bot.base + '"/>'
      + '</linearGradient></defs>'
      + '<g class="drop-body">'
      + '<circle cx="60" cy="60" r="51" fill="url(#' + gid + ')"/>'
      + '<circle cx="60" cy="60" r="51" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2.2"/>'
      + '<ellipse class="drop-shine" cx="42" cy="39" rx="9" ry="6.5" fill="#ffffff" opacity=".5" transform="rotate(-24 42 39)"/>'
      + '<ellipse class="drop-arm arm-l" cx="9" cy="76" rx="8" ry="10" fill="' + bot.base + '" stroke="rgba(255,255,255,.95)" stroke-width="2"/>'
      + '<ellipse class="drop-arm arm-r" cx="111" cy="76" rx="8" ry="10" fill="' + bot.base + '" stroke="rgba(255,255,255,.95)" stroke-width="2"/>'
      + '<g class="drop-face">'
      + '<g class="drop-eyes">'
      + '<ellipse cx="49" cy="63" rx="4.8" ry="5.9" fill="#4a3d44"/>'
      + '<ellipse cx="71" cy="63" rx="4.8" ry="5.9" fill="#4a3d44"/>'
      + '</g>'
      + '<circle cx="50.7" cy="60.7" r="1.5" fill="#ffffff"/>'
      + '<circle cx="72.7" cy="60.7" r="1.5" fill="#ffffff"/>'
      + '<ellipse class="drop-blush" cx="37" cy="73" rx="6" ry="3.4" fill="#ff8fb3" opacity=".38"/>'
      + '<ellipse class="drop-blush" cx="83" cy="73" rx="6" ry="3.4" fill="#ff8fb3" opacity=".38"/>'
      + '<path class="drop-mouth" d="M54.5 72.5c2 4.2 9 4.2 11 0" fill="none" stroke="#4a3d44" stroke-width="2.4" stroke-linecap="round"/>'
      + '</g>'
      + '</g>'
      + '</svg>';
  }

  /* ---------------------------------------------------------
     5. 입구 화면
  --------------------------------------------------------- */
  function renderHome() {
    /* 입구는 글자 없이 그림만 — 케로는 누를 때만 말해요. */
  }

  /* ---------------------------------------------------------
     5-0. 입구 — 손그림 통통 별이 떠 있는 2D 파스텔 하늘
     · 3D 회전 없이 평면에 놓인 아이콘들이 아주 살짝만 떠 있어요
     · 누르면 그 방으로, 꾹 누른 채 끌면 자리 이동(%), 길게 눌렀다 떼면 별 고치기
  --------------------------------------------------------- */
  var worldEl = $('#world');
  var worldItemsEl = $('#world-items');
  var keroStageEl = $('#kero-stage');
  var veroStageEl = $('#vero-stage');
  var peanutStageEl = $('#peanut-stage');
  var HOLD_DRAG_MS = 360;   /* 꾹 눌러 잡히는 시간 */
  var HOLD_EDIT_MS = 720;   /* 제자리에서 길게 누르면 고치기 */

  var world = {
    w: 0, h: 0, star: 76, pet: 96, objs: [], ready: false,
    drag: null, armTimer: null, blockClick: 0
  };

  function worldMeasure() {
    if (!worldEl) return;
    var w = worldEl.clientWidth || window.innerWidth || 360;
    var h = worldEl.clientHeight || window.innerHeight || 640;
    var vmin = Math.min(w, h);
    world.w = w;
    world.h = h;
    world.star = Math.max(50, Math.min(w * 0.175, vmin * 0.15, 104));
    world.pet = Math.max(66, Math.min(w * 0.2, vmin * 0.185, 128));
    if (worldItemsEl) worldItemsEl.style.setProperty('--wstar', world.star.toFixed(1) + 'px');
    if (keroStageEl) keroStageEl.style.width = world.pet.toFixed(1) + 'px';
    if (veroStageEl) veroStageEl.style.width = (world.pet * PET_SIZE.vero).toFixed(1) + 'px';
    if (peanutStageEl) peanutStageEl.style.width = (world.pet * PET_SIZE.peanut).toFixed(1) + 'px';
  }

  /* x · y 는 화면 기준 %(2~98) — 저장도 %로 해요 */
  function pctOf(v, fallback) {
    var n = Number(v);
    if (!isFinite(n)) return fallback;
    return Math.max(2, Math.min(98, n));
  }
  function objXY(o) {
    return { x: pctOf(o && o.x, 50), y: pctOf(o && o.y, 50) };
  }
  function petXY(id) {
    var d = diyState();
    var p = (d.pets && d.pets[id]) || PET_DEFAULTS[id] || {};
    return { x: pctOf(p.x, 50), y: pctOf(p.y, 80) };
  }

  function placeEl(el, p) {
    if (!el) return;
    el.style.left = p.x.toFixed(2) + '%';
    el.style.top = p.y.toFixed(2) + '%';
  }

  function worldPlace() {
    for (var i = 0; i < world.objs.length; i++) {
      var o = world.objs[i];
      placeEl(o.el, objXY(o.o()));
    }
    placeEl(keroStageEl, petXY('kero'));
    placeEl(veroStageEl, petXY('vero'));
    placeEl(peanutStageEl, petXY('peanut'));
  }

  function nowMs() {
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }
  function homeOn() {
    return document.body.getAttribute('data-view') === 'home';
  }

  /* ---------- 별·구름·클로버·케로·베로 모두 꾹 눌러 자리 옮기기 ---------- */
  function worldHit(e) {
    var t = e.target;
    if (!t || !t.closest) return null;
    var pet = t.closest('#kero-stage, #vero-stage, #peanut-stage');
    if (pet) {
      var pid = pet.id === 'kero-stage' ? 'kero' : (pet.id === 'vero-stage' ? 'vero' : 'peanut');
      return { el: pet, id: pid, pet: true };
    }
    var obj = t.closest('.wobj');
    if (obj) {
      var id = obj.getAttribute('data-obj');
      if (!objOf(id)) return null;
      return { el: obj, id: id, pet: false };
    }
    return null;
  }

  function worldDown(e) {
    if (!worldEl || !homeOn()) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    var hit = worldHit(e);
    if (!hit) return;
    var pos = hit.pet ? petXY(hit.id) : objXY(objOf(hit.id));
    var d = {
      id: hit.id, el: hit.el, pet: hit.pet, pointer: e.pointerId,
      ox: e.clientX, oy: e.clientY,
      sx: e.clientX, sy: e.clientY, x0: pos.x, y0: pos.y,
      lx: e.clientX, ly: e.clientY,
      nx: pos.x, ny: pos.y, moved: 0, dragged: 0, armed: false, t0: Date.now()
    };
    world.drag = d;
    if (world.armTimer) window.clearTimeout(world.armTimer);
    world.armTimer = window.setTimeout(function () {
      world.armTimer = null;
      if (world.drag === d) armObjDrag(d);
    }, HOLD_DRAG_MS);
  }

  /* 꾹 누른 시간이 차면 잡혀요 — 그 뒤로는 손가락을 따라 움직여요 */
  function armObjDrag(d) {
    if (!d || d.armed) return;
    d.armed = true;
    d.sx = d.lx;              /* 지금 손가락 자리에서부터 끌게요 */
    d.sy = d.ly;
    d.el.classList.add('grabbing');
    try { if (navigator.vibrate) navigator.vibrate(14); } catch (err) { /* 무시 */ }
  }

  function worldMove(e) {
    var d = world.drag;
    if (!d || e.pointerId !== d.pointer) return;
    d.lx = e.clientX;
    d.ly = e.clientY;
    d.moved = Math.max(d.moved, Math.abs(e.clientX - d.ox) + Math.abs(e.clientY - d.oy));
    if (!d.armed) {
      if (Date.now() - d.t0 < HOLD_DRAG_MS) return;
      armObjDrag(d);
    }
    var dx = e.clientX - d.sx;
    var dy = e.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) < 3) return;
    d.dragged = Math.max(d.dragged, Math.abs(dx) + Math.abs(dy));
    var rect = worldEl.getBoundingClientRect();
    var nx = d.x0 + (dx / Math.max(1, rect.width)) * 100;
    var ny = d.y0 + (dy / Math.max(1, rect.height)) * 100;
    d.nx = Math.max(2, Math.min(98, nx));
    d.ny = Math.max(2, Math.min(98, ny));
    d.el.style.left = d.nx.toFixed(2) + '%';
    d.el.style.top = d.ny.toFixed(2) + '%';
    if (e.cancelable) e.preventDefault();
  }

  function saveObjPos(id, x, y, isPet) {
    var px = Math.round(x * 10) / 10;
    var py = Math.round(y * 10) / 10;
    if (isPet) {
      var d = diyState();
      if (!d.pets || typeof d.pets !== 'object') d.pets = {};
      d.pets[id] = { x: px, y: py };
      save();
      return;
    }
    var o = objOf(id);
    if (!o) return;
    o.x = px;
    o.y = py;
    save();
  }

  function worldUp(e) {
    var d = world.drag;
    if (!d) return;
    if (e && e.pointerId !== undefined && e.pointerId !== d.pointer) return;
    if (world.armTimer) { window.clearTimeout(world.armTimer); world.armTimer = null; }
    world.drag = null;
    d.el.classList.remove('grabbing');
    var held = Date.now() - d.t0;
    if (d.armed && d.dragged > 4) {
      saveObjPos(d.id, d.nx, d.ny, d.pet);
      world.blockClick = nowMs();
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) { /* 무시 */ }
      return;
    }
    if (!d.pet && held >= HOLD_EDIT_MS && d.moved < 12) {
      world.blockClick = nowMs();
      openObjSheet(d.id);
      return;
    }
    if (d.armed && d.dragged > 2) world.blockClick = nowMs();
  }

  if (worldEl) {
    worldEl.addEventListener('pointerdown', worldDown);
    document.addEventListener('pointermove', worldMove);
    document.addEventListener('pointerup', worldUp);
    document.addEventListener('pointercancel', worldUp);
    worldEl.addEventListener('contextmenu', function (e) {
      if (worldHit(e)) e.preventDefault();
    });
    worldEl.addEventListener('click', function (e) {
      var obj = e.target && e.target.closest ? e.target.closest('.wobj') : null;
      var recent = world.blockClick && (nowMs() - world.blockClick < 520);
      if (recent) {
        world.blockClick = 0;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (diyMode.on && obj) {
        e.preventDefault();
        e.stopPropagation();
        openObjSheet(obj.getAttribute('data-obj'));
      }
    }, true);
    window.addEventListener('resize', function () { worldMeasure(); worldPlace(); });
  }

  function worldInit() {
    if (!worldEl) return;
    worldMeasure();
    renderWorldObjects();
    world.ready = true;
    worldPlace();
  }

  /* ---------- 빈 하늘을 약 430ms 꾹 누르면 새 별 방 만들기 ---------- */
  var skyStageEl = $('.sky-stage');
  var skyHoldTimer = null;
  var skyHoldAt = null;
  function skyHoldCancel() {
    if (skyHoldTimer) { window.clearTimeout(skyHoldTimer); skyHoldTimer = null; }
    skyHoldAt = null;
  }
  function skyHoldStart(e) {
    if (!homeOn()) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    var t = e.target;
    /* 별·케로·베로·버튼 위에서 꾹 누르는 것과 꼭 구분해요 */
    if (t && t.closest && t.closest('.wobj, #kero-stage, #vero-stage, #peanut-stage, .diy-home-bar, button, a, input, .sheet-wrap, .kk-lock')) return;
    skyHoldCancel();
    skyHoldAt = { x: e.clientX, y: e.clientY, id: e.pointerId };
    skyHoldTimer = window.setTimeout(function () {
      skyHoldTimer = null;
      skyHoldAt = null;
      if (!homeOn()) return;
      if (sheet && !sheet.hidden) return;
      if (diyMode.on) return;
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) { /* 무시 */ }
      /* 빈 하늘을 꾹 누르면 수정 모드 — 아래쪽 바(＋ 방 · 저장 · 리셋 · 완료)가 떠요 */
      setEditMode(true);
    }, 430);
  }
  function skyHoldMove(e) {
    if (!skyHoldAt || e.pointerId !== skyHoldAt.id) return;
    if (Math.abs(e.clientX - skyHoldAt.x) + Math.abs(e.clientY - skyHoldAt.y) > 14) skyHoldCancel();
  }
  if (skyStageEl) {
    skyStageEl.addEventListener('pointerdown', skyHoldStart);
    skyStageEl.addEventListener('pointermove', skyHoldMove);
    skyStageEl.addEventListener('pointerup', skyHoldCancel);
    skyStageEl.addEventListener('pointercancel', skyHoldCancel);
    /* 폰에서 꾹 누를 때 뜨는 길게 누르기 메뉴·선택을 막아요 */
    skyStageEl.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  function worldStart() {
    worldMeasure();
    worldPlace();
  }
  function worldStop() { /* 2D라 멈출 회전이 없어요 */ }

  /* 당겨서 새로고침(pull-to-refresh)은 없앴어요 — 상단 ↻ 버튼이 그 자리를 대신해요 */

  /* ---------- 메인 별·클로버·구름 그리기 ---------- */
  function renderWorldObjects() {
    if (!worldItemsEl) return;
    var d = diyState();
    var html = '';
    var i;
    var wing = wingNow();
    (d.order || []).forEach(function (id) {
      var o = objOf(id);
      if (!o) return;
      if (d.hiddenRooms && d.hiddenRooms.indexOf(id) >= 0) return;
      if (isOfficeObjId(id) !== (wing === 'office')) return;
      html += worldObjHtml(id, o);
    });
    (d.customRooms || []).forEach(function (r) {
      if ((d.order || []).indexOf(r.id) >= 0) return; /* 이미 별 목록에 있으면 한 번만 */
      if (d.hiddenRooms && d.hiddenRooms.indexOf(r.id) >= 0) return;
      if (isOfficeObjId(r.id) !== (wing === 'office')) return;
      html += worldObjHtml(r.id, r);
    });
    worldItemsEl.innerHTML = html;
    world.objs = [];
    $all('.wobj', worldItemsEl).forEach(function (el) {
      var id = el.getAttribute('data-obj');
      var o = objOf(id);
      if (o) {
        var seed = ovFloatSeed(id);
        el.style.setProperty('--float-d', (seed * 3.4).toFixed(2) + 's');
        el.style.setProperty('--float-dur', (6.4 + seed * 3.2).toFixed(2) + 's');
        el.style.setProperty('--float-h', (5 + Math.round(seed * 5)) + 'px');
      }
      world.objs.push({
        el: el, id: id, o: function () { return objOf(id); }
      });
    });
    if (diyMode.on) paintRoomTools();
    paintHiddenRoomsButton();
    worldPlace();
  }

  function ovFloatSeed(id) {
    var s = 0;
    for (var i = 0; i < id.length; i++) s += id.charCodeAt(i) * (i + 3);
    return (s % 100) / 100;
  }

  function worldObjHtml(id, o) {
    var kind = o.kind || 'star';
    var art = plushStarSvg(o.color);
    var act = 'data-act="room" data-room="' + esc(id) + '"';
    return '<button type="button" class="wobj wobj-' + kind + '" data-obj="' + esc(id) + '" ' + act
      + ' aria-label="' + esc(o.name || '방') + ' 열기">' + art + '</button>';
  }

  /* ---------------------------------------------------------
     5-1. 성 앞 정원의 케로 · 베로 — 14가지 랜덤 모션 · 말풍선 교대
     · 두 마리는 같은 14가지 표정을 쓰되, 서로 같은 표정을 고르지 않아요.
     · 말풍선은 한 번에 한 마리만 — 케로 ↔ 베로 번갈아 말해요.
  --------------------------------------------------------- */
  var KERO_MOODS = ['sleep', 'ball', 'eat', 'shower', 'work', 'cook', 'sleepy', 'bored',
    'annoyed', 'angry', 'sad', 'baffled', 'surprised', 'peek'];
  var PETS = ['kero', 'vero'];
  var petMoodTimer = null;
  var petState = { kero: { mood: '', line: '' }, vero: { mood: '', line: '' } };
  var petSpeaker = 'kero';

  function keroTrim(s, n) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  }

  function keroUpcomingDday() {
    var t = todayKey();
    var best = null;
    (state.ddays || []).forEach(function (dd) {
      if (!dd || !dd.date || !dd.title) return;
      var gap = diffDays(t, dd.date);
      if (gap < 0) return;
      if (!best || dd.date < best.date) best = { title: dd.title, date: dd.date, gap: gap };
    });
    return best;
  }

  function keroTodaySpecials() {
    var t = todayKey();
    return (state.specials || []).filter(function (s) {
      if (!s || s.done) return false;
      var a = s.start || '';
      var b = s.end || a;
      return !!a && a <= t && b >= t;
    });
  }

  /* 케로가 한 마디 — 1~5번 방과 정원에 실제로 들어 있는 내용에서 골라요 */
  function keroLines() {
    var t = todayKey();
    var lines = [];

    var dd = keroUpcomingDday();
    if (dd) {
      lines.push(dd.gap === 0
        ? '오늘이 바로 「' + dd.title + '」 날이에요! 🎉'
        : '「' + dd.title + '」까지 ' + dd.gap + '일 남았어요 🐾');
    }

    var sp = keroTodaySpecials();
    if (sp.length) {
      lines.push('오늘 「' + sp[0].title + '」 잊지 마세요!' + (sp[0].time ? ' ' + ampm(sp[0].time) : ''));
    }

    var notes = notesOnDate(t);
    if (notes.length) lines.push('오늘 달력에 「' + keroTrim(notes[0].title, 14) + '」 적혀 있어요 ✎');

    var dow = new Date().getDay();
    var routines = (state.routines || []).filter(function (r) { return Number(r.weekday) === dow; });
    if (routines.length) lines.push('오늘이 「' + keroTrim(routines[0].title, 14) + '」 하는 날이에요!');

    var open = (state.workList || []).filter(function (it) { return !it.done; });
    var late = open.filter(function (it) { return it.due && it.due < t; }).length;
    var todayW = open.filter(function (it) { return it.due && it.due === t; }).length;
    var weekW = open.filter(function (it) { return it.due && it.due > t && it.due <= workWeekEnd().sunday; }).length;
    if (late) lines.push('지난 리스트에 ' + late + '개가 밀려 있어요… 같이 할까요? 😥');
    if (todayW) lines.push('오늘 리스트에 ' + todayW + '개! 하나씩 해봐요 💪');
    if (weekW) lines.push('이번 주 안에 끝낼 일이 ' + weekW + '개 남았어요');
    if (!open.length && (state.workList || []).length) lines.push('리스트 다 끝냈어요! 케로랑 놀아요 🎾');

    (state.memos || []).forEach(function (m) {
      if (!m || m.type !== 'check' || !Array.isArray(m.items)) return;
      var left = m.items.filter(function (it) { return !it.divider && !it.done; }).length;
      if (!left) return;
      if (String(m.title).indexOf('장바구니') >= 0) lines.push('장바구니에 아직 ' + left + '개 담겨 있어요 🛒');
      else if (left === 1) lines.push('「' + keroTrim(m.title, 12) + '」에 하나만 남았어요 ✅');
    });

    var w = fortuneData && fortuneData.weather;
    if (w) {
      lines.push('부산은 오늘 ' + (w.cond || '') + ' · 낮 ' + w.high + '° / 밤 ' + w.low + '° ' + (w.icon || '🌈'));
      if (String(w.rain || '').indexOf('비') >= 0) lines.push('밤에 비 소식이 있어요. 우산 챙겨요 ☔');
    }

    var f = fortuneFor(fortuneData);
    if (f && f.headline) lines.push('오늘의 운세 — ' + keroTrim(f.headline, 22));

    var news = fortuneData && fortuneData.news;
    if (news && news.national && news.national.length) {
      lines.push('오늘 뉴스: ' + keroTrim(news.national[0].title, 26));
    }

    var cream = creamLabel(day().cream);
    if (cream) lines.push('오늘 밤 크림은 「' + keroTrim(cream, 16) + '」! 🧴');

    lines.push('케로가 지켜보고 있어요 🐾');
    lines.push('오늘도 화이팅이에요!');
    lines.push('심심해요… 케로를 눌러 줘요 🐶');
    return lines;
  }

  /* 베로가 한 마디 — 케로 동생다운 애교 말투로, 1~5번 방과 정원의 실제 내용을 골라요 */
  function veroLines() {
    var t = todayKey();
    var lines = [];

    var dd = keroUpcomingDday();
    if (dd) {
      lines.push(dd.gap === 0
        ? '오늘이 「' + keroTrim(dd.title, 12) + '」 날이래요! 베로가 응원할게요 🤍'
        : '「' + keroTrim(dd.title, 12) + '」까지 ' + dd.gap + '일~ 베로가 세어 봤어요 🐾');
    }

    var sp = keroTodaySpecials();
    if (sp.length) lines.push('「' + keroTrim(sp[0].title, 12) + '」 하는 날이에요~ 잊으면 안 돼요!');

    var notes = notesOnDate(t);
    if (notes.length) lines.push('달력에 「' + keroTrim(notes[0].title, 12) + '」 적혀 있어요 ✎ 베로가 봤어요!');

    var cream = creamLabel(day().cream);
    if (cream) lines.push('오늘 밤 크림은 「' + keroTrim(cream, 14) + '」래요~ 촉촉해지겠다! 🧴');

    var open = (state.workList || []).filter(function (it) { return !it.done; });
    if (open.length) {
      lines.push(open.length === 1
        ? '할 일이 하나 남았어요~ 「' + keroTrim(open[0].text, 12) + '」 화이팅! 💪'
        : '할 일이 ' + open.length + '개 있어요~ 베로가 같이 할게요! 🐾');
    }

    var phs = state.phrases || [];
    var ph = phs[Math.floor(Math.random() * phs.length)];
    if (ph && ph.text) lines.push('3번 방 문구 「' + keroTrim(ph.text, 14) + '」 복사해 보세요~');

    var pick = null;
    (state.memos || []).forEach(function (m) {
      if (pick || !m || m.type !== 'check' || !Array.isArray(m.items)) return;
      var left = m.items.filter(function (it) { return !it.divider && !it.done; }).length;
      if (left > 0) pick = { title: m.title, left: left };
    });
    if (pick) {
      lines.push(String(pick.title).indexOf('장바구니') >= 0
        ? '장바구니에 ' + pick.left + '개 남았대요~ 베로가 세어 봤어요 🛒'
        : '「' + keroTrim(pick.title, 10) + '」에 ' + pick.left + '개 남았어요! ✅');
    }

    var ideas = ideaStore();
    if (ideas && ideas.items && ideas.items[0]) {
      lines.push('5번 방에 「' + keroTrim(ideas.items[0].idea, 16) + '」 아이디어가 떴어요! ✨');
    }

    var w = fortuneData && fortuneData.weather;
    if (w) lines.push('부산은 오늘 ' + (w.cond || '') + '래요~ ' + (w.icon || '🌈'));

    lines.push('케로 형아가 제일 좋아요 🤍');
    lines.push('베로도 쓰다듬어 주세요~ 🐶');
    lines.push('에헴~ 베로는 말티즈예요! ✨');
    lines.push('심심해요… 베로를 눌러 줘요 🤍');
    lines.push('베로랑 놀아요~ 꼬리 흔들흔들 🐾');
    return lines;
  }

  function petEl(id, suffix) {
    return document.getElementById(id + '-' + suffix);
  }

  function petPickLine(id) {
    var pool = id === 'vero' ? veroLines() : keroLines();
    if (!pool.length) return id === 'vero' ? '베로도 왔어요 🤍' : '케로가 지켜보고 있어요 🐾';
    var pick = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && pick === petState[id].line) pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    return pick;
  }

  /* 한 마리만 말해요 — 다른 아이 말풍선은 감춰서 절대 겹치지 않게 */
  function petSpeak(id) {
    var line = petPickLine(id);
    petState[id].line = line;
    petSpeaker = id;
    PETS.forEach(function (pid) {
      var bub = petEl(pid, 'bubble');
      if (!bub) return;
      var on = pid === id;
      bub.classList.toggle('on', on);
      bub.classList.remove('pop');
      if (!on) return;
      void bub.offsetWidth;
      bub.classList.add('pop');
    });
    var lineEl = petEl(id, 'line');
    if (lineEl) lineEl.textContent = line;
    if (petBubbleTimer) window.clearTimeout(petBubbleTimer);
    petBubbleTimer = window.setTimeout(function () {
      PETS.forEach(function (pid) {
        var b = petEl(pid, 'bubble');
        if (b) b.classList.remove('on');
      });
    }, 5200);
  }
  var petBubbleTimer = null;

  function petNextMood(id) {
    var stage = petEl(id, 'stage');
    if (!stage) return;
    var other = id === 'kero' ? 'vero' : 'kero';
    var pool = KERO_MOODS.filter(function (m) {
      return m !== petState[id].mood && m !== petState[other].mood;
    });
    var mood = pool[Math.floor(Math.random() * pool.length)] || KERO_MOODS[0];
    petState[id].mood = mood;
    stage.setAttribute('data-mood', mood);
    stage.classList.remove('tap');
    void stage.offsetWidth;
    stage.classList.add('tap');
  }

  /* 표정을 바꾸고 그 아이가 말해요 */
  function petTurn(id) {
    petNextMood(id);
    petSpeak(id);
  }

  function petStart() {
    var stage = petEl('kero', 'stage');
    if (!stage) return;
    if (!petState.kero.mood) {
      petState.kero.mood = KERO_MOODS[Math.floor(Math.random() * KERO_MOODS.length)];
      stage.setAttribute('data-mood', petState.kero.mood);
    }
    var vstage = petEl('vero', 'stage');
    if (vstage && !petState.vero.mood) {
      var pool = KERO_MOODS.filter(function (m) { return m !== petState.kero.mood; });
      petState.vero.mood = pool[Math.floor(Math.random() * pool.length)] || KERO_MOODS[0];
      vstage.setAttribute('data-mood', petState.vero.mood);
    }
    if (petMoodTimer) window.clearInterval(petMoodTimer);
    petMoodTimer = window.setInterval(function () {
      if (document.hidden) return;
      petNextMood('kero');
    }, 8500);
    PETS.forEach(function (id) {
      var st = petEl(id, 'stage');
      if (!st || st.getAttribute('data-pet-bound')) return;
      st.setAttribute('data-pet-bound', '1');
      st.addEventListener('click', function () {
        if (id === 'vero') { petNextMood('vero'); openBriefing(); return; }
        petTurn('kero');
      });
      st.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          if (id === 'vero') { petNextMood('vero'); openBriefing(); return; }
          petTurn('kero');
        }
      });
    });
    /* 땅콩 — 누르면 댕댕이수첩(케로·베로·땅콩 카드)이 창모드로 열려요 */
    if (peanutStageEl && !peanutStageEl.getAttribute('data-pet-bound')) {
      peanutStageEl.setAttribute('data-pet-bound', '1');
      function peanutOpen() {
        if (diyMode.on) return;
        if (world.blockClick && (nowMs() - world.blockClick < 520)) { world.blockClick = 0; return; }
        openPassport();
      }
      peanutStageEl.addEventListener('click', peanutOpen);
      peanutStageEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); peanutOpen(); }
      });
    }
  }

  /* ---------------------------------------------------------
     5-2. 베로를 누르면 — 오늘의 브리핑 (1번 방 · 3번 방)
  --------------------------------------------------------- */
  var briefingEl = $('#briefing');

  /* 베로를 누르면 열리는 비서실 — 예전 정원의 봇·아이디어·동기화·백업이 그대로 있어요 */
  function veroOpen() {
    return !!(briefingEl && !briefingEl.hidden);
  }

  function openBriefing() {
    if (!briefingEl) briefingEl = $('#briefing');
    if (!briefingEl) return;
    var wasHidden = briefingEl.hidden;
    briefingEl.hidden = false;
    document.body.style.overflow = 'hidden';
    renderVero();
    if (wasHidden) ovPush('briefing');
  }
  function hideBriefing() {
    if (!briefingEl) briefingEl = $('#briefing');
    if (briefingEl) briefingEl.hidden = true;
    /* 안에 열려 있던 프로필·수정창과 대화방도 같이 정리해요 */
    try { if (window.KH && KH.talkReset) KH.talkReset(); } catch (e) { /* 무시 */ }
    /* 오피스 안 케톡 칸도 새로 그려 둬요 (오버레이에서 읽은 상태 그대로) */
    try { if (window.KH && KH.renderTalk) KH.renderTalk(); } catch (e) { /* 무시 */ }
    document.body.style.overflow = (sheet && !sheet.hidden) ? 'hidden' : '';
  }
  function closeBriefing() {
    /* 대화방 칸이 위에 쌓여 있으면 그것부터 걷어내요 */
    while (ovStack.length && ovStack[ovStack.length - 1].kind === 'talk') {
      ovStack.pop();
      pendingPop++;
      try { window.history.back(); } catch (e) { pendingPop--; }
    }
    var top = ovStack[ovStack.length - 1];
    if (top && top.kind === 'briefing') { ovPopTop(); return; }
    hideBriefing();
  }

  /* ---------------------------------------------------------
     6. 1번 방 — 할일
  --------------------------------------------------------- */
  /* 화면에 보여 줄 D-DAY 세 칸 — 내용이 있는 칸부터, 남는 자리는 빈 칸으로 채워요.
     저장은 여섯 칸 그대로라 뒤쪽 칸에 적어 둔 것도 잃지 않습니다. */
  var DDAY_SHOW = 3;
  function ddayFilledCount() {
    var n = 0;
    state.ddays.forEach(function (dd) { if (dd && (dd.title || dd.date)) n++; });
    return n;
  }
  /* D-DAY 칸 순서 — 꾹 눌러 바꾼 순서(state.ddayOrder)를 먼저 따르고,
     저장된 순서가 없으면 내용이 있는 칸부터 보여 줘요. */
  function ddayOrderFull() {
    var n = state.ddays.length;
    var saved = Array.isArray(state.ddayOrder) ? state.ddayOrder : null;
    var order = [], seen = {};
    if (saved) {
      saved.forEach(function (i) {
        i = Number(i);
        if (i >= 0 && i < n && !seen[i]) { seen[i] = true; order.push(i); }
      });
    }
    var filled = [], empty = [];
    for (var i = 0; i < n; i++) {
      if (seen[i]) continue;
      var dd = state.ddays[i];
      ((dd && (dd.title || dd.date)) ? filled : empty).push(i);
    }
    return order.concat(filled).concat(empty);
  }
  function ddayVisible() {
    return ddayOrderFull().slice(0, DDAY_SHOW);
  }

  /* D-DAY 칸에 담을 수 있는 달력 일정 — 특별한 일정 + 달력에 적은 기록 */
  function ddayCandidates() {
    var t = todayKey();
    var out = [], seen = {};
    function pick(title, date) {
      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      var name = String(title || '').trim() || '일정';
      var key = name + '|' + date;
      if (seen[key]) return;
      seen[key] = true;
      out.push({ title: name, date: date });
    }
    (state.specials || []).forEach(function (s) {
      if (!s || !s.start) return;
      if (s.showOnCalendar === false) return;
      var end = s.end || s.start;
      if (end < t) return;
      var date = s.repeatMonths ? nextOccurrence(s) : (s.start >= t ? s.start : end);
      pick(s.title, date || '');
    });
    (state.calendarNotes || []).forEach(function (n) {
      if (!n || !n.start) return;
      var end = n.end || n.start;
      if (end < t) return;
      pick(n.title, n.start >= t ? n.start : end);
    });
    out.sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
    return out.slice(0, 30);
  }

  /* 2026-12-20 — 내장 공휴일·기념일을 D-DAY 칸에 바로 담기/빼기
     · 같은 제목·날짜가 이미 D-DAY에 있으면 중복으로 만들지 않고 그 칸을 비워요
     · 화면에 보이는 빈 칸부터 채우고, 세 칸이 다 차 있으면 덮어쓰지 않고 알려 줘요 */
  function ddaySlotOf(title, date) {
    var list = state.ddays || [];
    for (var i = 0; i < list.length; i++) {
      var dd = list[i];
      if (dd && dd.title === title && dd.date === date) return i;
    }
    return -1;
  }
  function ddayToggleBuiltin(title, date) {
    title = String(title || '').trim();
    if (!title || !isDayKeyStr(date)) return '';
    var at = ddaySlotOf(title, date);
    if (at >= 0) {
      state.ddays[at].title = '';
      state.ddays[at].date = '';
      save();
      return 'off';
    }
    var vis = ddayVisible();
    var slot = -1;
    for (var i = 0; i < vis.length; i++) {
      var dd = state.ddays[vis[i]];
      if (dd && !dd.title && !dd.date) { slot = vis[i]; break; }
    }
    if (slot < 0) return 'full';
    state.ddays[slot].title = title;
    state.ddays[slot].date = date;
    save();
    return 'on';
  }

  /* D-DAY 칸 — 달력 일정을 톡 누르면 바로 담기고, 직접 적어도 돼요 */
  function openDdaySheet(index) {
    var cell = state.ddays[index];
    if (!cell) return;
    var picks = ddayCandidates();
    var html = '';
    if (picks.length) {
      html += '<div class="dpick"><div class="dpick-head">달력에서 고르기</div><div class="dpick-list">';
      picks.forEach(function (p) {
        html += '<button type="button" class="dpick-item" data-act="dday-pick" data-index="' + index + '"'
          + ' data-title="' + esc(p.title) + '" data-date="' + p.date + '">'
          + '<span class="dp-date">' + esc(md(p.date)) + '</span>'
          + '<span class="dp-title">' + esc(p.title) + '</span>'
          + '<span class="dp-badge">' + esc(ddayText(p.date)) + '</span>'
          + '</button>';
      });
      html += '</div></div>';
    }
    html += '<div class="field"><label>제목</label><input type="text" name="title" value="' + esc(cell.title)
      + '" placeholder="예) 제주 여행"></div>';
    html += '<div class="field"><label>목표 날짜</label><input type="date" name="date" value="' + esc(cell.date) + '"></div>';
    openSheet({
      title: 'D-DAY',
      body: html,
      onSubmit: function (v) {
        cell.title = String(v.title || '').trim();
        cell.date = /^\d{4}-\d{2}-\d{2}$/.test(String(v.date || '')) ? v.date : '';
        save(); renderRoom1();
      },
      onDelete: function () {
        cell.title = '';
        cell.date = '';
        save(); renderRoom1();
        toast('D-DAY 칸을 비웠어요');
      },
      deleteLabel: '비우기'
    });
  }

  /* 왼쪽 러블리 핑크 다이어리 — 누르면 댕댕이수첩이 열려요 */
  function ddayDiaryHtml() {
    var svg = ''
      + '<svg class="dd-diary-art" viewBox="0 0 100 118" aria-hidden="true" focusable="false">'
      + '<defs>'
      + '<linearGradient id="ddCover" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="#ffd9e7"/><stop offset=".55" stop-color="#ffb9d2"/><stop offset="1" stop-color="#ff9fc0"/>'
      + '</linearGradient>'
      + '<linearGradient id="ddPage" x1="0" y1="0" x2="1" y2="0">'
      + '<stop offset="0" stop-color="#fffafc"/><stop offset="1" stop-color="#ffeef6"/>'
      + '</linearGradient>'
      + '</defs>'
      + '<ellipse cx="50" cy="111" rx="33" ry="4" fill="#c98aa6" opacity=".18"/>'
      + '<rect x="9" y="6" width="80" height="102" rx="13" fill="url(#ddCover)"/>'
      + '<rect x="9" y="6" width="20" height="102" rx="10" fill="#ff8fb4" opacity=".5"/>'
      + '<path d="M29 12h52a6 6 0 0 1 6 6v84a6 6 0 0 1-6 6H29z" fill="url(#ddPage)"/>'
      + '<g stroke="#ffc9dc" stroke-width="1.6" stroke-linecap="round">'
      + '<path d="M45 40h32"/><path d="M45 46h32"/><path d="M45 102h24"/>'
      + '</g>'
      + '<path d="M74 6h11v30l-5.5-7-5.5 7z" fill="#ff7fa8"/>'
      + '<path d="M59 60c-3.6-3.6-8.4-4.2-9-.6-.6 3.6 5.4 4.2 9 .6z" fill="#ff9fbc"/>'
      + '<path d="M59 60c3.6-3.6 8.4-4.2 9-.6.6 3.6-5.4 4.2-9 .6z" fill="#ff9fbc"/>'
      + '<text x="59" y="78" text-anchor="middle" font-size="11" font-weight="900" letter-spacing=".3" fill="#b8496e">KERO</text>'
      + '<text x="59" y="90" text-anchor="middle" font-size="11" font-weight="900" letter-spacing=".3" fill="#b8496e">BERO</text>'
      + '<g fill="#ff9fbc" opacity=".8">'
      + '<circle cx="54" cy="16" r="1.6"/><circle cx="59" cy="14.4" r="1.6"/><circle cx="64" cy="16" r="1.6"/>'
      + '<circle cx="56.6" cy="19.6" r="1.6"/><circle cx="61.4" cy="19.6" r="1.6"/>'
      + '</g>'
      + '</svg>';
    return '<button class="dd-diary" data-act="open-passport" aria-label="댕댕이수첩 열기 · 케로·베로·땅콩 여권과 구충제·심장사상충 다음 예정">'
      + '<span class="dd-diary-frame">' + svg + '</span>'
      + '<span class="dd-diary-name">KERO BERO</span>'
      + '</button>';
  }

  /* ---------------------------------------------------------
     6-0. 가계부 수첩 — 민트·아몬드 수첩을 누르면 월별 가계부가 열려요
  --------------------------------------------------------- */
  function ledgerBookHtml() {
    var svg = ''
      + '<svg class="dd-diary-art" viewBox="0 0 100 118" aria-hidden="true" focusable="false">'
      + '<defs>'
      + '<linearGradient id="lgCover" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="#e4f8ee"/><stop offset=".55" stop-color="#c6eeda"/><stop offset="1" stop-color="#a9e2c9"/>'
      + '</linearGradient>'
      + '<linearGradient id="lgPage" x1="0" y1="0" x2="1" y2="0">'
      + '<stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f6fbf5"/>'
      + '</linearGradient>'
      + '</defs>'
      + '<ellipse cx="50" cy="111" rx="33" ry="4" fill="#8fbfa8" opacity=".18"/>'
      + '<rect x="9" y="6" width="80" height="102" rx="13" fill="url(#lgCover)"/>'
      + '<rect x="9" y="6" width="20" height="102" rx="10" fill="#9fdcbe" opacity=".55"/>'
      + '<path d="M29 12h52a6 6 0 0 1 6 6v84a6 6 0 0 1-6 6H29z" fill="url(#lgPage)"/>'
      + '<g stroke="#d3e9dd" stroke-width="1.6" stroke-linecap="round">'
      + '<path d="M45 42h32"/><path d="M45 48h32"/><path d="M45 54h24"/>'
      + '</g>'
      + '<rect x="45" y="66" width="14" height="9" rx="2.5" fill="#fbe9a8"/>'
      + '<rect x="62" y="66" width="14" height="9" rx="2.5" fill="#dcd6f7"/>'
      + '<path d="M74 6h11v30l-5.5-7-5.5 7z" fill="#f6d36b"/>'
      + '<text x="59" y="94" text-anchor="middle" font-size="13" font-weight="900" fill="#2f7a62">가계부</text>'
      + '</svg>';
    return '<button class="dd-diary dd-ledger" data-act="open-ledger" aria-label="가계부 열기">'
      + '<span class="dd-diary-frame">' + svg + '</span>'
      + '<span class="dd-diary-name ledger-name">가계부</span>'
      + '</button>';
  }

  var ledgerEl = $('#ledger');
  var ledgerMonth = todayKey().slice(0, 7);
  var ledgerMode = 'day';            /* day(날짜칸) · month(12칸) · year(12년 12칸) */
  var ledgerAll = true;              /* 전체 보기(그 달)가 기본 · 날짜를 콕 눌렀을 때만 그날 */
  var ledgerDayFocus = todayKey();   /* 선택한 날 — 합계·내역·입력 날짜가 함께 움직여요 */
  var ledgerYearEnd = Number(todayKey().slice(0, 4));   /* 연간 달력 12칸의 마지막 해 */

  function ledgerOf() {
    if (!state.ledger || typeof state.ledger !== 'object') state.ledger = defaultLedger();
    if (!Array.isArray(state.ledger.items)) state.ledger.items = [];
    if (!Array.isArray(state.ledger.fixed)) state.ledger.fixed = [];
    var b = Number(state.ledger.budget);
    if (!isFinite(b) || b < 0) state.ledger.budget = 0;
    return state.ledger;
  }
  function wonText(n) {
    var v = Math.round(Number(n) || 0);
    return (v < 0 ? '-' : '') + Math.abs(v).toLocaleString('ko-KR') + '원';
  }
  function addMonthKey(ym, delta) {
    var y = Number(ym.slice(0, 4));
    var m = Number(ym.slice(5, 7)) - 1 + Number(delta || 0);
    y += Math.floor(m / 12);
    m = ((m % 12) + 12) % 12;
    return y + '-' + pad2(m + 1);
  }
  /* 연·월 요약 아카이브 — 보관 기간이 지난 일간 내역을 지우기 전에 남기는 합계 */
  function ledgerArchive(L) {
    var lg = L || ledgerOf();
    if (!lg.archives || typeof lg.archives !== 'object') lg.archives = { years: {}, months: {} };
    if (!lg.archives.years || typeof lg.archives.years !== 'object') lg.archives.years = {};
    if (!lg.archives.months || typeof lg.archives.months !== 'object') lg.archives.months = {};
    return lg.archives;
  }
  function ledgerEmptySum() {
    return { income: 0, expense: 0, saving: 0, savingIn: 0, savingOut: 0, savingDeduct: 0, balance: 0 };
  }
  function ledgerAddArchived(acc, rec) {
    if (!rec || typeof rec !== 'object') return;
    acc.income += Math.round(Number(rec.income) || 0);
    acc.expense += Math.round(Number(rec.expense) || 0);
    var sv = Math.round(Number(rec.saving) || 0);
    var sk = Math.min(sv, Math.max(0, Math.round(Number(rec.saving_keep) || 0)));
    acc.savingIn += sv;
    acc.savingDeduct += sv - sk;
    acc.savingOut += Math.round(Number(rec.saving_out) || 0);
  }
  /* 기간별 합계 — 저금·출금(saving_out) 규칙 (2026-12-22 수정)
     · saving = savingIn - savingOut (저축 누적 합계)
     · balance = income - expense - savingDeduct + savingOut
     · 예전 저금(keepBalance 없음)은 잔액에서 차감되고, 새 저금(keepBalance: true)만 잔액을 유지해요 */
  function ledgerSumOf(inRange, archived) {
    var acc = ledgerEmptySum();
    ledgerOf().items.forEach(function (it) {
      if (!inRange(String(it.date || ''))) return;
      var amt = Number(it.amount) || 0;
      if (it.type === 'income') acc.income += amt;
      else if (it.type === 'saving') {
        acc.savingIn += amt;
        if (it.keepBalance !== true) acc.savingDeduct += amt;
      }
      /* 저금 출금 — 저금 합계에서 빼고 그만큼 잔액에 더해요 */
      else if (it.type === 'saving_out') acc.savingOut += amt;
      else acc.expense += amt;
    });
    ledgerAddArchived(acc, archived);
    acc.saving = acc.savingIn - acc.savingOut;
    acc.balance = acc.income - acc.expense - acc.savingDeduct + acc.savingOut;
    return acc;
  }
  function ledgerSum(ym) {
    return ledgerSumOf(function (d) { return d.slice(0, 7) === ym; }, ledgerArchive().months[ym]);
  }
  function ledgerYearSum(year) {
    var y = String(year);
    return ledgerSumOf(function (d) { return d.slice(0, 4) === y; }, ledgerArchive().years[y]);
  }
  function ledgerDaySum(key) {
    return ledgerSumOf(function (d) { return d === key; }, null);
  }

  /* 보관 기간 정리 — 1년이 지난 일간 내역은 그 달·해 요약(ledger.archives)에 더한 뒤 지우고,
     지난해 월간 요약과 12년이 지난 연간 요약도 지워요. 올해·최근 1년은 건드리지 않아요. */
  function pruneLedgerRetention(L) {
    var lg = L || ledgerOf();
    if (!Array.isArray(lg.items)) return { removed: 0, cutoff: '' };
    var arc = ledgerArchive(lg);
    var t = todayKey();
    var ty = Number(t.slice(0, 4));
    /* 오늘에서 1년 전 같은 달의 1일 — 이 앞의 내역만 정리해요 (최근 1년은 그대로) */
    var cutoff = (ty - 1) + '-' + pad2(Number(t.slice(5, 7))) + '-01';
    var keep = [];
    var removed = 0;
    function bump(bag, key, it, amt) {
      var rec = bag[key];
      if (!rec || typeof rec !== 'object') rec = { income: 0, expense: 0, saving: 0, saving_out: 0 };
      if (it.type === 'income') rec.income = Math.round(Number(rec.income) || 0) + amt;
      else if (it.type === 'saving') {
        rec.saving = Math.round(Number(rec.saving) || 0) + amt;
        if (it.keepBalance === true) rec.saving_keep = Math.round(Number(rec.saving_keep) || 0) + amt;
      }
      else if (it.type === 'saving_out') rec.saving_out = Math.round(Number(rec.saving_out) || 0) + amt;
      else rec.expense = Math.round(Number(rec.expense) || 0) + amt;
      bag[key] = rec;
    }
    lg.items.forEach(function (it) {
      if (!it || typeof it !== 'object') { keep.push(it); return; }
      var d = String(it.date || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d >= cutoff) { keep.push(it); return; }
      var amt = Math.round(Number(it.amount) || 0);
      bump(arc.years, d.slice(0, 4), it, amt);
      bump(arc.months, d.slice(0, 7), it, amt);
      removed++;
    });
    if (removed) lg.items = keep;
    /* 월간 요약은 올해 12달만, 연간 요약은 최근 12년만 남겨요 */
    Object.keys(arc.months).forEach(function (k) {
      if (!/^\d{4}-\d{2}$/.test(k) || k.slice(0, 4) !== String(ty)) delete arc.months[k];
    });
    Object.keys(arc.years).forEach(function (k) {
      if (!/^\d{4}$/.test(k) || Number(k) < ty - 11) delete arc.years[k];
    });
    return { removed: removed, cutoff: cutoff };
  }

  function ledgerItemsOf(ym) {
    return ledgerOf().items.filter(function (it) {
      return String(it.date || '').slice(0, 7) === ym;
    }).sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return String(a.id) < String(b.id) ? 1 : -1;
    });
  }

  function ledgerTopExpenses(ym, n) {
    var byText = {};
    ledgerItemsOf(ym).forEach(function (it) {
      if (it.type !== 'expense') return;
      var k = String(it.text || '').trim() || '지출';
      if (!byText[k]) byText[k] = { text: k, amount: 0, count: 0 };
      byText[k].amount += Number(it.amount) || 0;
      byText[k].count += 1;
    });
    return Object.keys(byText).map(function (k) { return byText[k]; })
      .sort(function (a, b) { return b.amount - a.amount; })
      .slice(0, n || 3);
  }

  /* ---- 가계부 비서봇 3마리 — 날짜·내역이 바뀔 때 하루 한 번 새로 정리 ---- */
  var LEDGER_BOT1 = { code: 'ISTJ', role: '가계부 상태 요약' };
  var LEDGER_BOT2 = { code: 'ENTJ', role: '절약·소비 분석' };
  var LEDGER_BOT3 = { code: 'ISFJ', role: '고정지출·구독 관리' };
  var ledgerBotBusy = false;
  var ledgerBotTried = '';

  function ledgerBotSig(ym) {
    var src = ledgerItemsOf(ym).map(function (it) {
      return [it.date, it.type, it.text, it.amount].join(':');
    }).join('|');
    src += '#fixed:' + ledgerFixedList().map(function (f) { var c = fixedCycleOf(f); return [f.name, f.amount, c.cycle, c.month, c.day].join(':'); }).join('|');
    src += '#budget:' + ledgerBudgetOf();
    var h = 0;
    for (var i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) | 0;
    return ym + ':' + src.length + ':' + Math.abs(h);
  }
  function ledgerBotNumbers(ym) {
    var sum = ledgerSum(ym);
    var top = ledgerTopExpenses(ym, 3);
    var savingRate = sum.income > 0 ? Math.round((sum.saving / sum.income) * 100) : 0;
    var expenseRate = sum.income > 0 ? Math.round((sum.expense / sum.income) * 100) : 0;
    var budget = ledgerBudgetOf();
    var base = budget || sum.income;
    return {
      ym: ym, sum: sum, top: top, savingRate: savingRate, expenseRate: expenseRate,
      budget: budget, base: base,
      left: base > 0 ? base - sum.expense : 0,
      usePct: base > 0 ? Math.round((sum.expense / base) * 100) : 0,
      fixed: ledgerFixedList(), fixedTotal: ledgerFixedTotal()
    };
  }

  /* 고정지출·구독 — 결제 주기(매월/매년)·결제일
     · 예전 항목에는 cycle이 없어요 → 매월로 읽어 호홖을 지켜요 */
  function fixedCycleOf(f) {
    var cycle = (f && f.cycle === 'year') ? 'year' : 'month';
    var day = Math.round(Number(f && f.day));
    if (!isFinite(day) || day < 1 || day > 31) day = 1;
    var month = Math.round(Number(f && f.month));
    if (!isFinite(month) || month < 1 || month > 12) month = 1;
    if (cycle === 'year') day = Math.min(day, fixedMonthDays(month));
    return { cycle: cycle, month: month, day: day };
  }
  function fixedMonthDays(m) {
    var idx = Math.max(1, Math.min(12, Math.round(Number(m) || 1))) - 1;
    return [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][idx];
  }
  /* 목록·브리핑에 쓰는 결제일 글자 — '매월 15일' · '매년 12월 4일' */
  function fixedDayText(f) {
    var c = fixedCycleOf(f);
    return c.cycle === 'year' ? ('매년 ' + c.month + '월 ' + c.day + '일') : ('매월 ' + c.day + '일');
  }
  /* 한 달에 해당하는 금액 — 매년 결제는 12로 나눠서 봐요 */
  function fixedMonthlyOf(f) {
    var amt = Math.round(Number(f && f.amount) || 0);
    return fixedCycleOf(f).cycle === 'year' ? Math.round(amt / 12) : amt;
  }
  /* 다가오는 결제일 — 매월·매년 모두 오늘부터 가장 가까운 날 */
  function fixedNextOf(f) {
    var c = fixedCycleOf(f);
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (c.cycle === 'month') {
      for (var i = 0; i < 14; i++) {
        var base = new Date(now.getFullYear(), now.getMonth() + i, 1);
        var dim = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
        var cand = new Date(base.getFullYear(), base.getMonth(), Math.min(c.day, dim));
        if (cand >= today) return cand;
      }
      return null;
    }
    for (var j = 0; j < 3; j++) {
      var y = now.getFullYear() + j;
      var dim2 = new Date(y, c.month, 0).getDate();
      var cand2 = new Date(y, c.month - 1, Math.min(c.day, dim2));
      if (cand2 >= today) return cand2;
    }
    return null;
  }
  function fixedDdayText(f) {
    var d = fixedNextOf(f);
    if (!d) return '';
    var gap = diffDays(todayKey(), dayKey(d));
    if (!isFinite(gap)) return '';
    return gap <= 0 ? '오늘' : ('D-' + gap);
  }

  /* ---- 이용 기간 (시작일 ~ 종료일) — 비우면 계속 / 무기한 ---- */
  function fixedPeriodOf(f) {
    var s = String((f && f.start) || ''), e = String((f && f.end) || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) s = '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e)) e = '';
    if (s && e && e < s) e = s;
    return { start: s, end: e };
  }
  function fixedEnded(f) {
    var p = fixedPeriodOf(f);
    return !!(p.end && p.end < todayKey());
  }
  /* 이번 달에 결제가 살아 있는 항목인지 — 기간이 이번 달과 겹치면 셈해요 */
  function fixedActiveThisMonth(f) {
    var p = fixedPeriodOf(f);
    var ms = todayKey().slice(0, 7) + '-01';
    var last = new Date(parseKey(ms).getFullYear(), parseKey(ms).getMonth() + 1, 0).getDate();
    var me = todayKey().slice(0, 7) + '-' + pad2(last);
    if (p.start && p.start > me) return false;
    if (p.end && p.end < ms) return false;
    return true;
  }
  /* 기간 글자 — '2026.12 ~ 2027.11' · '~2027.11.30' · '2026.12 ~' */
  function fixedPeriodText(f) {
    var p = fixedPeriodOf(f);
    if (!p.start && !p.end) return '';
    function ym(k) { return k.slice(0, 4) + '.' + k.slice(5, 7); }
    function ymd(k) { return k.slice(0, 4) + '.' + k.slice(5, 7) + '.' + k.slice(8, 10); }
    if (p.start && p.end) return ym(p.start) + ' ~ ' + ymd(p.end);
    if (p.end) return '~' + ymd(p.end);
    return ym(p.start) + ' ~';
  }
  /* 기간이 얼마나 남았는지 — '3개월 남음' · 'D-12' · '기간 종료' */
  function fixedPeriodNote(f) {
    var p = fixedPeriodOf(f);
    if (!p.end) return { cls: '', text: '' };
    var t = todayKey();
    if (p.end < t) return { cls: 'off', text: '기간 종료' };
    var days = diffDays(t, p.end);
    if (!isFinite(days) || days <= 0) return { cls: 'off', text: '기간 종료' };
    if (days <= 31) return { cls: 'soon', text: 'D-' + days };
    return { cls: '', text: Math.max(1, Math.round(days / 30.4)) + '개월 남음' };
  }
  /* 목록 차례 — 이번 달 살아 있는 결제가 가까운 순, 끝난 항목은 맨 뒤로 */
  function ledgerFixedSorted() {
    var list = ledgerFixedList();
    return list.slice().sort(function (a, b) {
      var ea = fixedEnded(a) ? 1 : 0, eb = fixedEnded(b) ? 1 : 0;
      if (ea !== eb) return ea - eb;
      var da = fixedNextOf(a), db = fixedNextOf(b);
      var ga = da ? diffDays(todayKey(), dayKey(da)) : 9999;
      var gb = db ? diffDays(todayKey(), dayKey(db)) : 9999;
      if (ga !== gb) return ga - gb;
      return String(a.name).localeCompare(String(b.name));
    });
  }
  function ledgerFixedList() {
    var L = ledgerOf();
    if (!Array.isArray(L.fixed)) L.fixed = [];
    return L.fixed.slice().sort(function (a, b) {
      var ca = fixedCycleOf(a), cb = fixedCycleOf(b);
      if (ca.month !== cb.month) return ca.month - cb.month;
      return ca.day - cb.day;
    });
  }
  /* 이번 달에 살아 있는(끝나지 않은·아직 시작 안 한 것 제외) 고정지출만 */
  function ledgerFixedActiveList() {
    return ledgerFixedList().filter(function (f) { return fixedActiveThisMonth(f); });
  }
  /* 한 달로 환산한 합계 — 매년 결제는 ÷12 · 기간이 끝난 항목은 빼고 셈해요 */
  function ledgerFixedTotal() {
    return ledgerFixedActiveList().reduce(function (a, f) { return a + fixedMonthlyOf(f); }, 0);
  }
  function ledgerFixedMonthlySum() {
    return ledgerFixedActiveList().reduce(function (a, f) { return a + (fixedCycleOf(f).cycle === 'month' ? Math.round(Number(f.amount) || 0) : 0); }, 0);
  }
  function ledgerFixedYearlySum() {
    return ledgerFixedActiveList().reduce(function (a, f) { return a + (fixedCycleOf(f).cycle === 'year' ? Math.round(Number(f.amount) || 0) : 0); }, 0);
  }
  function ledgerBudgetOf() {
    var L = ledgerOf();
    var b = Math.round(Number(L.budget));
    return (isFinite(b) && b > 0) ? b : 0;
  }

  /* 소비 패턴 — 반복 지출 · 소액 잦은 지출 · 배달/카페류 */
  function ledgerPatterns(ym) {
    var items = ledgerItemsOf(ym).filter(function (it) { return it.type === 'expense'; });
    var byText = {};
    items.forEach(function (it) {
      var k = String(it.text || '').trim() || '지출';
      if (!byText[k]) byText[k] = { text: k, count: 0, amount: 0 };
      byText[k].count += 1;
      byText[k].amount += Number(it.amount) || 0;
    });
    var repeats = Object.keys(byText).map(function (k) { return byText[k]; })
      .filter(function (v) { return v.count >= 3; })
      .sort(function (a, b) { return b.count - a.count || b.amount - a.amount; });
    var smalls = items.filter(function (it) { return Number(it.amount) < 10000; });
    var smallSum = smalls.reduce(function (a, it) { return a + (Number(it.amount) || 0); }, 0);
    var treat = items.filter(function (it) {
      return /배달|치킨|피자|카페|커피|편의점|간식|야식|술|맥주|쇼핑|쿠팡|택배/.test(String(it.text || ''));
    });
    var treatSum = treat.reduce(function (a, it) { return a + (Number(it.amount) || 0); }, 0);
    return { repeats: repeats, smallCount: smalls.length, smallSum: smallSum, treatCount: treat.length, treatSum: treatSum };
  }
  function ledgerDaysLeft() {
    var now = new Date();
    var last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Math.max(1, last - now.getDate() + 1);
  }
  /* 제미나이 없이도 실제 숫자로 만드는 알찬 스마트 요약 */
  function ledgerBotLocal(ym) {
    var n = ledgerBotNumbers(ym);
    var s = n.sum;
    var mon = Number(ym.slice(5, 7));
    var any = s.income || s.expense || s.saving || s.savingOut;
    var summary;
    var advice;
    if (!any) {
      summary = mon + '월 가계부가 아직 비어 있어요. 수입·지출·저금을 한 건만 적어도 제가 바로 숫자로 정리해 드릴게요.';
      advice = '먼저 이번 달 수입을 적고, 그다음 고정 지출(구독·통신·배달)부터 채워 보세요. 예산은 위의 [이번 달 예산]을 눌러 정할 수 있어요. 저금은 금액이 작아도 좋으니 따로 한 줄 남기는 게 가장 중요해요.';
      return { summary: summary, advice: advice, top: [], savingRate: 0, expenseRate: 0 };
    }
    var saveTxt = '';
    if (s.savingIn > 0 && s.savingOut > 0) saveTxt = ', 저금 ' + wonText(s.savingIn) + ' 중 ' + wonText(s.savingOut) + ' 출금';
    else if (s.savingOut > 0) saveTxt = ', 출금 ' + wonText(s.savingOut);
    else if (s.savingIn > 0) saveTxt = ', 저금 ' + wonText(s.savingIn);
    summary = mon + '월에는 수입 ' + wonText(s.income) + ', 지출 ' + wonText(s.expense)
      + saveTxt + '이에요. 남은 잔액은 ' + wonText(s.balance) + '이에요.';
    if (s.income > 0 && n.savingRate > 0) summary += ' 수입의 ' + n.expenseRate + '%를 쓰고 ' + n.savingRate + '%를 저금했어요.';
    if (n.top.length) {
      summary += ' 가장 큰 지출은 ' + n.top[0].text + ' ' + wonText(n.top[0].amount) + '이에요.';
    }
    if (s.balance < 0) summary += ' 잔액이 마이너스라 지출이 수입보다 커요.';
    else if (s.income === 0) summary += ' 수입 기록이 없어 지출만 보이는 달이에요.';
    if (n.fixedTotal) summary += ' 고정지출·구독은 ' + n.fixed.length + '개, 한 달 ' + wonText(n.fixedTotal) + '이에요.';

    /* ---- 절약·관리 조언 — 예산 대비 잔액 + 소비 패턴 분석 ---- */
    var p = ledgerPatterns(ym);
    var parts = [];
    if (n.base > 0) {
      parts.push('이번 달 예산 ' + wonText(n.base) + (n.budget ? '' : ' (수입 기준)') + ' 중 '
        + n.usePct + '%인 ' + wonText(s.expense) + '을 썼어요. '
        + (n.left >= 0
          ? '남은 돈은 ' + wonText(n.left) + '이고, 남은 ' + ledgerDaysLeft() + '일 동안 하루 '
            + wonText(Math.floor(n.left / ledgerDaysLeft())) + '씩 쓰면 예산 안에 들어와요.'
          : '예산보다 ' + wonText(-n.left) + ' 넘었어요. 남은 기간은 지출을 멈추고 꼭 필요한 것만 쓰는 게 좋아요.'));
    } else {
      parts.push('이번 달은 수입·예산이 아직 없어서 기준을 세우기 어려워요. [이번 달 예산]을 먼저 정해 두면 남은 돈을 바로 계산해 드려요.');
    }
    if (n.fixedTotal) {
      parts.push('고정지출·구독 ' + n.fixed.length + '개(' + wonText(n.fixedTotal) + ')는 매달 나가는 돈이라, 안 쓰는 구독이 있으면 먼저 정리하는 게 제일 빠른 절약이에요.');
    }
    if (p.repeats.length) {
      var r0 = p.repeats[0];
      parts.push('같은 내역이 반복됐어요 — ' + r0.text + ' ' + r0.count + '번, 모두 ' + wonText(r0.amount)
        + '. 한 번씩만으로 줄이면 ' + wonText(Math.round(r0.amount - r0.amount / r0.count)) + '이 남아요.');
    }
    if (p.smallCount >= 5) {
      parts.push('1만원 미만 지출이 ' + p.smallCount + '번(' + wonText(p.smallSum) + ')이라 새는 돈처럼 보여요. ' + wonText(p.smallSum) + '이면 저금으로 한 번에 옮길 수 있는 금액이에요.');
    }
    if (p.treatCount >= 3) {
      parts.push('배달·카페·간식 같은 지출이 ' + p.treatCount + '번(' + wonText(p.treatSum) + ')이에요. 이번 주에 두 번만 참아도 ' + wonText(Math.round(p.treatSum / p.treatCount * 2)) + '이 남아요.');
    }
    if (s.income > 0 && s.balance < 0) parts.push('이번 달은 나가는 돈이 더 많아요. 다음 수입에서는 10%를 저금으로 먼저 떼고 남은 돈으로 생활해 보세요.');
    else if (s.income > 0 && s.savingRate >= 30) parts.push('저금 비율이 ' + n.savingRate + '%로 아주 좋아요. 이 흐름을 유지하면서 저금은 손대기 어려운 통장으로 옮겨 두세요.');
    else if (s.income > 0 && n.savingRate > 0) parts.push('저금은 수입의 ' + n.savingRate + '%예요. 다음 수입에서 ' + wonText(Math.max(10000, Math.ceil(s.income * 0.2))) + '을 먼저 떼어 두면 20% 목표에 가까워져요.');
    else if (!s.income && s.expense > 0) parts.push('수입을 적어 두면 예산·저금 비율까지 함께 계산해 드려요.');
    if (n.top.length > 1) {
      parts.push('지출 순서는 ' + n.top.slice(1).map(function (t) { return t.text + ' ' + wonText(t.amount); }).join(', ') + ' 순이에요.');
    }
    advice = parts.join(' ');
    return { summary: summary, advice: advice, top: n.top, savingRate: n.savingRate, expenseRate: n.expenseRate };
  }

  function ledgerBotPrompt(n) {
    return '너는 "케로왕국"의 가계부 비서봇 두 마리다.\n'
      + '아래 이번 달 실제 수입·지출·저금·고정지출 내역과 예산만 근거로, 한국어 존대말로 짧고 알찬 두 문단을 만든다.\n'
      + '- summary(상태 요약봇): 수입·지출·저금·잔액을 한눈에 요약하고, 가장 큰 지출 항목을 짚는다. 2~3문장.\n'
      + '- advice(절약·소비 분석봇): ① 이번 달 예산 대비 얼마를 썼고 얼마가 남았는지 ② 반복되는 지출·소액 잦은 지출·배달/카페 같은 불필요한 지출 ③ 다음에 할 구체적인 행동을 말한다. 3~4문장.\n'
      + '숫자는 아래 자료에 있는 값만 쓰고 새로 지어내지 않는다. 인사말·설명 없이 JSON 객체만 출력한다.\n'
      + '[출력 형식] {"summary":"...","advice":"..."}\n\n'
      + '[이번 달 자료]\n' + JSON.stringify({
        month: n.ym,
        income: n.sum.income,
        expense: n.sum.expense,
        saving: n.sum.saving,
        savingIn: n.sum.savingIn,
        savingOut: n.sum.savingOut,
        balance: n.sum.balance,
        budget: n.base,
        budgetIsFromIncome: !n.budget,
        budgetLeft: n.left,
        savingRatePct: n.savingRate,
        expenseRatePct: n.expenseRate,
        topExpenses: n.top,
        fixedCosts: n.fixed,
        fixedTotal: n.fixedTotal,
        patterns: ledgerPatterns(n.ym)
      });
  }

  function ledgerBots() {
    if (!state.ledgerBots || typeof state.ledgerBots !== 'object') state.ledgerBots = null;
    return state.ledgerBots;
  }
  function ledgerBotsEnsure(ym) {
    var sig = ledgerBotSig(ym);
    var cache = ledgerBots();
    var fresh = cache && cache.key === sig && cache.summary && cache.advice;
    if (!fresh) {
      var local = ledgerBotLocal(ym);
      state.ledgerBots = {
        key: sig, date: todayKey(), ym: ym,
        summary: local.summary, advice: local.advice,
        source: 'smart', at: nowStamp()
      };
      save();
      cache = state.ledgerBots;
    }
    /* 키가 있으면 AI가 한 번 더 다듬어요 — 이번 달만, 하루 1회·내역이 바뀔 때만 */
    if (aiOn() && ym === todayKey().slice(0, 7) && cache.source !== 'ai' && !ledgerBotBusy && ledgerBotTried !== sig) {
      ledgerBotBusy = true;
      ledgerBotTried = sig;
      var n = ledgerBotNumbers(ym);
      callGemini(ledgerBotPrompt(n), [], '이번 달 가계부를 요약하고 조언해 주세요.', { maxTokens: 700, temperature: 0.7 })
        .then(function (raw) {
          ledgerBotBusy = false;
          var o = null;
          try {
            var m = String(raw || '').match(/\{[\s\S]*\}/);
            o = m ? JSON.parse(m[0]) : null;
          } catch (e) { o = null; }
          if (!o || !o.summary) return;
          var cur = ledgerBots();
          if (!cur || cur.key !== sig) return;
          cur.summary = String(o.summary).slice(0, 320);
          cur.advice = String(o.advice || cur.advice).slice(0, 360);
          cur.source = 'ai';
          cur.at = nowStamp();
          save();
          if (currentRoom === '8') renderRoom8();
          if (ledgerEl && !ledgerEl.hidden) renderLedger();
        })
        .catch(function () {
          ledgerBotBusy = false;
        });
    }
    return cache;
  }

  /* 고정지출·구독 봇이 브리핑하는 한 문단 */
  function ledgerFixedBrief() {
    var list = ledgerFixedList();
    if (!list.length) {
      return '아직 적어 둔 고정지출이 없어요. 저를 눌러 통신·구독·보험을 적어 두면 한 달 총액과 결제일을 정리해 드려요.';
    }
    var active = ledgerFixedActiveList();
    var ended = list.filter(function (f) { return fixedEnded(f); });
    if (!active.length) {
      return '이번 달에 살아 있는 고정지출이 없어요. 기간이 끝난 항목 ' + ended.length + '개는 합계에서 빼 두었어요. 새로 시작하는 구독이 있으면 저를 눌러 적어 주세요.';
    }
    var total = ledgerFixedTotal();
    var monthlySum = ledgerFixedMonthlySum();
    var yearlySum = ledgerFixedYearlySum();
    var head = '이번 달 고정지출·구독은 ' + active.length + '개, 한 달 ' + wonText(total) + '이에요. ';
    var items = active.slice(0, 4).map(function (f) {
      return f.name + ' ' + wonText(f.amount) + ' (' + fixedDayText(f) + ')';
    }).join(', ');
    var more = active.length > 4 ? ' 외 ' + (active.length - 4) + '개' : '';
    var soon = ledgerFixedSorted().filter(function (f) { return !fixedEnded(f); })[0];
    var tail = soon ? ('다음 결제는 ' + soon.name + ' · ' + fixedDayText(soon) + (fixedDdayText(soon) ? ' (' + fixedDdayText(soon) + ')' : '') + '이에요.') : '다음 결제는 없어요.';
    if (yearlySum) tail += ' 이 중 매년 한 번 내는 결제는 1년 ' + wonText(yearlySum) + '(월 환산 ' + wonText(Math.round(yearlySum / 12)) + ')이에요.';
    var soonEnd = active.filter(function (f) { return fixedPeriodNote(f).text && fixedPeriodNote(f).cls !== 'off'; });
    if (monthlySum && yearlySum) tail += ' 매월 결제만 보면 ' + wonText(monthlySum) + '이에요.';
    if (ended.length) tail += ' 기간이 끝난 항목 ' + ended.length + '개는 합계에서 빼 두었어요.';
    else if (soonEnd.length) {
      var pn = fixedPeriodNote(soonEnd[0]);
      tail += ' ' + soonEnd[0].name + '은 ' + pn.text + '이라 끝나면 합계에서 빠져요.';
    }
    return head + items + more + '. ' + tail;
  }

  function ledgerBotCardHtml(spec, text, suffix, act) {
    var bot = mbtiBot(spec.code);
    var tone = (Mbti && Mbti.tone) ? Mbti.tone(bot) : { light: '#f3f7fb', deep: '#5b7e97' };
    var name = botName(spec.code);
    var inner = '<span class="ld-bot-av">' + dropletSvg({ id: 'ledger-' + spec.code, base: bot.base || '#a9bdd8', light: tone.light }, suffix) + '</span>'
      + '<div class="ld-bot-body">'
      + '<span class="ld-bot-who"><b>' + esc(name) + '</b><i>' + esc(spec.role) + '</i></span>'
      + '<p class="ld-bot-text">' + esc(text) + '</p>'
      + '</div>';
    if (act) {
      return '<button type="button" class="ld-bot-card ld-bot-btn" data-act="' + act + '"'
        + ' style="--ld-tone:' + tone.light + ';--ld-deep:' + tone.deep + '" aria-label="' + esc(spec.role + ' 고치기') + '">'
        + inner + '<span class="ld-bot-edit" aria-hidden="true">✎</span></button>';
    }
    return '<div class="ld-bot-card" style="--ld-tone:' + tone.light + ';--ld-deep:' + tone.deep + '">' + inner + '</div>';
  }

  function ledgerBotsHtml(ym) {
    var cache = ledgerBotsEnsure(ym);
    var html = '<div class="ld-bots" aria-label="가계부 비서봇">';
    html += ledgerBotCardHtml(LEDGER_BOT1, cache.summary, 'ldb1');
    html += ledgerBotCardHtml(LEDGER_BOT2, cache.advice, 'ldb2');
    html += ledgerBotCardHtml(LEDGER_BOT3, ledgerFixedBrief(), 'ldb3', 'ledger-fixed-open');
    html += '</div>';
    return html;
  }

  /* ---- 고정지출·구독 관리 창 (ISFJ 봇을 누르면 열려요) ---- */
  function ledgerFixedListHtml() {
    var list = ledgerFixedList();
    var html = '<div class="fx-wrap">';
    if (!list.length) {
      html += '<p class="fx-empty">아직 적어 둔 고정지출이 없어요. 통신비·구독·보험처럼 매달 나가는 돈을 적어 두면 이 봇이 매달 총액을 정리해 드려요.</p>';
    } else {
      var monthlySum = ledgerFixedMonthlySum();
      var yearlySum = ledgerFixedYearlySum();
      var activeList = ledgerFixedActiveList();
      var yearlyN = activeList.filter(function (f) { return fixedCycleOf(f).cycle === 'year'; }).length;
      var monthlyN = activeList.length - yearlyN;
      var endedN = list.length - activeList.length;
      html += '<div class="fx-total"><span>한 달 합계</span><b>' + wonText(ledgerFixedTotal()) + '</b>'
        + '<i>' + activeList.length + '개' + (endedN ? ' · 기간 끝남 ' + endedN + '개 빼고' : '') + '</i></div>';
      html += '<p class="fx-divide">매월 결제 ' + monthlyN + '개 ' + wonText(monthlySum)
        + (yearlyN ? ' · 매년 결제 ' + yearlyN + '개 1년 ' + wonText(yearlySum) + '(월 환산 ' + wonText(Math.round(yearlySum / 12)) + ')' : '')
        + '</p>';
      html += '<ul class="fx-list">';
      ledgerFixedSorted().forEach(function (f) {
        var c = fixedCycleOf(f);
        var amt = Math.round(Number(f.amount) || 0);
        var ended = fixedEnded(f);
        var dday = ended ? '' : fixedDdayText(f);
        var pTxt = fixedPeriodText(f);
        var pNote = fixedPeriodNote(f);
        html += '<li class="fx-row' + (ended ? ' ended' : '') + '" data-fx="' + esc(f.id) + '">'
          + '<button type="button" class="fx-main" data-act="ledger-fixed-edit" data-id="' + esc(f.id) + '" aria-label="' + esc(f.name) + ' 고치기">'
          + '<span class="fx-line">'
          + '<span class="fx-day' + (c.cycle === 'year' ? ' year' : '') + '">' + esc(fixedDayText(f)) + '</span>'
          + '<span class="fx-name">' + esc(f.name) + '</span>'
          + '<span class="fx-money"><b class="fx-amt">' + wonText(amt) + '</b>'
          + (c.cycle === 'year' ? '<em class="fx-amt-sub">월 ' + wonText(Math.round(amt / 12)) + '</em>' : '') + '</span>'
          + (dday ? '<em class="fx-dday' + (dday === '오늘' ? ' now' : '') + '">' + esc(dday) + '</em>' : '')
          + (ended ? '<em class="fx-endtag">기간 종료</em></span>' : '</span>')
          + (pTxt ? '<span class="fx-period' + (pNote.cls ? ' ' + pNote.cls : '') + '">' + esc(pTxt) + (pNote.text ? ' · ' + esc(pNote.text) : '') + '</span>' : '')
          + '</button>'
          + '<button type="button" class="fx-del" data-act="ledger-fixed-del" data-id="' + esc(f.id) + '" aria-label="' + esc(f.name) + ' 삭제">✕</button></li>';
      });
      html += '</ul>';
    }
    html += '<button type="button" class="fx-add" data-act="ledger-fixed-new">＋ 고정지출 · 구독 추가</button>';
    html += '</div>';
    return html;
  }

  function openLedgerFixed() {
    openSheet({
      title: '고정지출 · 구독 관리',
      body: ledgerFixedListHtml(),
      hideActions: true
    });
  }

  /* 시트에서 결제 주기를 바꾸면 '결제 월'칸과 금액 안내말을 바로 비춰 줘요 */
  function ledgerFixedSyncFields() {
    var cycleEl = $('#sheet-body [name=cycle]');
    if (!cycleEl) return;
    var isYear = cycleEl.value === 'year';
    var monthEl = $('#sheet-body [name=month]');
    var monthWrap = monthEl ? monthEl.closest('.field') : null;
    if (monthWrap) monthWrap.style.display = isYear ? '' : 'none';
    var dayEl = $('#sheet-body [name=day]');
    if (dayEl) {
      var hint = dayEl.parentNode.querySelector('.hint');
      if (hint) hint.textContent = isYear
        ? '매년 그 달의 몇 일에 결제되는지 적어 주세요 (1~31).'
        : '매달 몇 일에 결제되는지 적어 주세요 (1~31).';
    }
    var amtEl = $('#sheet-body [name=amount]');
    if (amtEl) {
      var alab = amtEl.parentNode.querySelector('label');
      if (alab) alab.textContent = isYear ? '1년 결제 금액 (원)' : '월 금액 (원)';
      var ahint = amtEl.parentNode.querySelector('.hint');
      if (ahint) ahint.textContent = isYear
        ? '1년에 한 번 내는 금액이에요. 한 달로 보면 12로 나눠서 계산해요.'
        : '한 달에 나가는 금액이에요.';
    }
  }
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.name === 'cycle' && t.form && t.form.id === 'sheet-form') ledgerFixedSyncFields();
  });

  function ledgerFixedItemSheet(id) {
    var item = null;
    ledgerFixedList().forEach(function (f) { if (f.id === id) item = f; });
    var isNew = !item;
    var c0 = fixedCycleOf(item || { day: 1, cycle: 'month', month: 1 });
    var p0 = fixedPeriodOf(item || {});
    var monthOpts = [];
    for (var mi = 1; mi <= 12; mi++) monthOpts.push({ value: String(mi), label: mi + '월' });
    openSheet({
      title: isNew ? '고정지출 추가' : '고정지출 고치기',
      fields: [
        { name: 'name', label: '이름', type: 'text', value: item ? item.name : '', placeholder: '예) 넷플릭스 · 통신비 · 반려견 보험' },
        { name: 'cycle', label: '결제 주기', type: 'select', value: c0.cycle, options: [
          { value: 'month', label: '매월 (매달 같은 날)' },
          { value: 'year', label: '매년 (1년에 한 번)' }
        ], hint: '연간 구독·보험처럼 1년에 한 번 내는 돈은 매년을 골라 주세요.' },
        { name: 'month', label: '결제 월 (매년)', type: 'select', value: String(c0.month), options: monthOpts },
        { name: 'day', label: '결제일', type: 'text', value: String(c0.day), placeholder: '1~31', hint: '매달 몇 일에 결제되는지 적어 주세요 (1~31).' },
        { name: 'amount', label: '월 금액 (원)', type: 'text', value: item ? String(item.amount) : '', placeholder: '예) 17000', hint: '한 달에 나가는 금액이에요.' },
        { name: 'start', label: '이용 시작일 (비워도 돼요)', type: 'date', value: p0.start, hint: '구독·약정이 시작되는 날이에요. 비우면 처음부터 계속으로 봐요.' },
        { name: 'end', label: '이용 종료일 (비워도 돼요)', type: 'date', value: p0.end, hint: '약정·구독이 끝나는 날이에요. 비우면 계속(무기한)이고, 지난 항목은 한 달 합계에서 빼요.' }
      ],
      onSubmit: function (v) {
        var name = String(v.name || '').replace(/\s+/g, ' ').trim().slice(0, 30);
        var amount = Math.round(Number(String(v.amount || '').replace(/[^0-9]/g, '')));
        var cycle = v.cycle === 'year' ? 'year' : 'month';
        var month = Math.round(Number(v.month));
        if (!isFinite(month) || month < 1 || month > 12) month = 1;
        var day = Math.round(Number(String(v.day || '').replace(/[^0-9]/g, '')));
        if (!name) { toast('이름을 적어 주세요'); return; }
        if (!isFinite(amount) || amount <= 0) { toast(cycle === 'year' ? '1년 결제 금액을 숫자로 적어 주세요' : '월 금액을 숫자로 적어 주세요'); return; }
        var maxDay = cycle === 'year' ? fixedMonthDays(month) : 31;
        if (!isFinite(day) || day < 1 || day > maxDay) day = Math.min(maxDay, Math.max(1, isFinite(day) ? day : 1));
        var stRaw = String(v.start || '').trim();
        var enRaw = String(v.end || '').trim();
        var st = /^\d{4}-\d{2}-\d{2}$/.test(stRaw) ? stRaw : '';
        var en = /^\d{4}-\d{2}-\d{2}$/.test(enRaw) ? enRaw : '';
        if (st && en && en < st) { toast('종료일은 시작일보다 뒤로 적어 주세요'); return; }
        var L = ledgerOf();
        if (!Array.isArray(L.fixed)) L.fixed = [];
        var rec = isNew ? { id: 'fx-' + nowMs().toString(36) } : item;
        rec.name = name;
        rec.amount = amount;
        rec.day = day;
        rec.cycle = cycle;
        if (cycle === 'year') rec.month = month;
        else delete rec.month;
        if (st) rec.start = st; else delete rec.start;
        if (en) rec.end = en; else delete rec.end;
        if (isNew) L.fixed.push(rec);
        save();
        renderLedger();
        try { if (window.KH && KH.refreshHoldingReports) KH.refreshHoldingReports(); } catch (e) { /* 무시 */ }
        var pTxt = fixedPeriodText(rec);
        toast(name + ' · ' + fixedDayText(rec)
          + (pTxt ? ' · ' + pTxt : '')
          + (isNew ? ' 고정지출을 담았어요' : ' 고정지출을 고쳤어요'));
        openLedgerFixed();
      },
      onDelete: isNew ? null : function () {
        var L = ledgerOf();
        L.fixed = (L.fixed || []).filter(function (f) { return f.id !== item.id; });
        save();
        renderLedger();
        toast(item.name + ' 고정지출을 지웠어요');
        openLedgerFixed();
      },
      deleteLabel: '지우기'
    });
    ledgerFixedSyncFields();
  }

  function ledgerFixedDelete(id) {
    var L = ledgerOf();
    var item = null;
    (L.fixed || []).forEach(function (f) { if (f.id === id) item = f; });
    if (!item) return;
    askConfirm({
      text: '"' + item.name + '" 고정지출을 지울까요?',
      ok: '지우기', tone: 'danger', ico: '🗑',
      onOk: function () {
        L.fixed = L.fixed.filter(function (f) { return f.id !== id; });
        save();
        renderLedger();
        openLedgerFixed();
        toast('고정지출을 지웠어요');
      }
    });
  }

  /* ---- 이번 달 예산 ---- */
  function openBudgetSheet() {
    var cur = ledgerBudgetOf();
    openSheet({
      title: '이번 달 예산',
      fields: [
        { name: 'budget', label: '한 달 예산 (원)', type: 'text', value: cur ? String(cur) : '',
          placeholder: '비워 두면 수입을 예산으로 써요', hint: '지출에 쓸 수 있는 한 달 금액이에요. 비우면 이번 달 수입이 예산이 돼요.' }
      ],
      onSubmit: function (v) {
        var b = Math.round(Number(String(v.budget || '').replace(/[^0-9]/g, '')));
        var L = ledgerOf();
        L.budget = (isFinite(b) && b > 0) ? b : 0;
        save();
        renderLedger();
        holdingReportsChanged();
        toast(L.budget ? '이번 달 예산을 ' + wonText(L.budget) + '으로 정했어요' : '예산을 비웠어요 · 수입 기준으로 볼게요');
      },
      onDelete: cur ? function () {
        var L = ledgerOf();
        L.budget = 0;
        save();
        renderLedger();
        holdingReportsChanged();
        toast('예산을 비웠어요 · 수입 기준으로 볼게요');
      } : null,
      deleteLabel: '예산 지우기'
    });
  }

  /* 잔액 맞추기 — 실제 잔액과의 차이만큼 내역 한 줄을 넣어 잔액을 딱 맞춰요 */
  function ledgerBalanceDate(ym) {
    var t = todayKey();
    if (ym === t.slice(0, 7)) return t;
    if (ym < t.slice(0, 7)) {
      var y = Number(ym.slice(0, 4));
      var m = Number(ym.slice(5, 7));
      return ym + '-' + pad2(new Date(y, m, 0).getDate());
    }
    return ym + '-01';
  }
  function openLedgerBalanceSheet() {
    var ym = ledgerMonth;
    var sum = ledgerSum(ym);
    openSheet({
      title: '잔액 맞추기',
      body: '<div class="ld-bal-pop">'
        + '<div class="ldbp-now"><span>지금 잔액</span><b' + (sum.balance < 0 ? ' class="neg"' : '') + '>' + wonText(sum.balance) + '</b></div>'
        + '<div class="field"><label>실제 잔액</label>'
        + '<input type="text" name="target" inputmode="numeric" maxlength="12" value="'
        + (sum.balance > 0 ? String(Math.round(sum.balance)) : '') + '" placeholder="예) 320000"></div>'
        + '</div>',
      onSubmit: function (v) {
        var target = Math.round(Number(String(v.target || '').replace(/[^0-9-]/g, '')));
        if (!isFinite(target) || String(v.target || '').replace(/[^0-9]/g, '') === '') { toast('금액을 적어 주세요'); return; }
        var diff = target - ledgerSum(ym).balance;
        if (diff === 0) { toast('잔액이 이미 같아요'); return; }
        ledgerOf().items.push({
          id: uid('lg-'), date: ledgerBalanceDate(ym),
          type: diff > 0 ? 'income' : 'expense',
          text: '잔액 맞추기', amount: Math.abs(diff), createdAt: Date.now()
        });
        ledgerMonth = ym;
        ledgerMode = 'day';
        ledgerDayFocus = ledgerBalanceDate(ym);
        save();
        renderLedger();
        toast('잔액을 ' + wonText(target) + '으로 맞췄어요');
      }
    });
    /* ≡ 팝업(가계부)을 띄운 체로 눌렀을 때도 이 창이 위로 보이게 */
    if (kkPopKind) { try { document.getElementById('sheet').style.zIndex = '13600'; } catch (eZ) { /* 무시 */ } }
  }

  /* 일별 지출 합계를 한눈에 — 3.2만 / 9,500 처럼 짧게 */
  function compactWon(n) {
    var v = Math.round(Number(n) || 0);
    if (v >= 10000) {
      var man = Math.round((v / 10000) * 10) / 10;
      return (man % 1 === 0 ? String(man) : man.toFixed(1)) + '만';
    }
    return v.toLocaleString('ko-KR');
  }

  /* 가계부 맨 위 3칸 — 고정지출·구독 · 미납·채무 · 이번 달 예산 (각각 관리 팝업으로 열려요) */
  function ledgerTop3Html() {
    var fxN = 0, fxTotal = 0;
    try {
      fxN = ledgerFixedActiveList().length;
      fxTotal = ledgerFixedTotal();
    } catch (eFx) { fxN = 0; fxTotal = 0; }
    var dbN = 0, dbTotal = 0;
    try {
      if (window.KH && window.KH.debtBrief) {
        var db = window.KH.debtBrief();
        dbN = Number(db && db.n) || 0;
        dbTotal = Number(db && db.total) || 0;
      }
    } catch (eDb) { dbN = 0; dbTotal = 0; }
    var sum = ledgerSum(ledgerMonth);
    var budget = 0;
    try { budget = ledgerBudgetOf(); } catch (eBg) { budget = 0; }
    var base = budget || sum.income;
    var left = base - sum.expense;
    var html = '<div class="ld-top3">';
    html += '<button type="button" class="ld-top3-card fx" data-act="ledger-fixed-open" aria-label="고정지출·구독 관리 열기">'
      + '<span class="ldt-k">고정지출·구독</span>'
      + '<b class="ldt-v">' + (fxN ? fxN + '개' : '없어요') + '</b>'
      + '<span class="ldt-s">' + (fxN ? compactWon(fxTotal) : '0원') + '</span></button>';
    html += '<button type="button" class="ld-top3-card debt" data-act="ledger-debt-open" aria-label="미납·채무 열기">'
      + '<span class="ldt-k">미납·채무</span>'
      + '<b class="ldt-v">' + (dbN ? dbN + '건' : '없어요') + '</b>'
      + '<span class="ldt-s">' + (dbN ? compactWon(dbTotal) : '0원') + '</span></button>';
    html += '<button type="button" class="ld-top3-card budget" data-act="ledger-budget" aria-label="이번 달 예산 고치기">'
      + '<span class="ldt-k">이번 달 예산</span>'
      + '<b class="ldt-v">' + (budget ? compactWon(budget) : '예산 없음') + '</b>'
      + '<span class="ldt-s">' + (budget ? '남은 ' + compactWon(left) : (sum.income ? '수입 ' + compactWon(sum.income) : '')) + '</span></button>';
    html += '</div>';
    return html;
  }

  /* 가계부 달력 — 일간(날짜칸) · 월간(12칸) · 연간(12년 12칸)
     · 헤더의 연·월·일간 버튼으로 서로 오가고, 칸을 누르면 그 해·달이 선택돼요 */
  function ledgerCalMode() {
    return (ledgerMode === 'year' || ledgerMode === 'month') ? ledgerMode : 'day';
  }
  /* 선택한 날 — 그 달 안에서만 써요. 다른 달이면 같은 날짜(없으면 그 달 1일)로 맞춰요 */
  function ledgerDayKeyIn(ym) {
    var k = /^\d{4}-\d{2}-\d{2}$/.test(String(ledgerDayFocus || '')) ? String(ledgerDayFocus) : '';
    if (k && k.slice(0, 7) === ym) return k;
    var t = todayKey();
    if (t.slice(0, 7) === ym) return t;
    var days = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0).getDate();
    var d = Number(k.slice(8, 10)) || 1;
    if (d > days) d = days;
    return ym + '-' + pad2(d || 1);
  }
  function ledgerYearWindowEnd(ym) {
    var sel = Number(String(ym || ledgerMonth).slice(0, 4));
    var end = Number(ledgerYearEnd) || Number(todayKey().slice(0, 4));
    if (sel > end) end = sel;
    return end;
  }
  function ledgerCalHeadHtml(ym, mode) {
    var y = Number(ym.slice(0, 4));
    var m = Number(ym.slice(5, 7));
    if (mode === 'year') {
      var end = ledgerYearWindowEnd(ym);
      return '<div class="ld-cal-head">'
        + '<span class="ldc-title"><b class="ldc-range">' + (end - 11) + ' ~ ' + end + '년</b></span>'
        + '<span class="ldc-btns">'
        + '<button type="button" class="ldc-mode" data-act="ledger-mode-month">월간</button>'
        + '<button type="button" class="ldc-mode" data-act="ledger-mode-day">일간</button>'
        + '</span></div>';
    }
    var ymBtn = '<button type="button" class="ldc-ym" data-act="ledger-mode-year" aria-label="연간 달력으로">' + y + '년</button>';
    if (mode === 'month') {
      return '<div class="ld-cal-head">'
        + '<button type="button" data-act="ledger-prev" aria-label="이전 해">‹</button>'
        + '<span class="ldc-title">' + ymBtn + '</span>'
        + '<span class="ldc-btns"><button type="button" class="ldc-mode" data-act="ledger-mode-day">일간</button></span>'
        + '<button type="button" data-act="ledger-next" aria-label="다음 해">›</button></div>';
    }
    return '<div class="ld-cal-head">'
      + '<button type="button" data-act="ledger-prev" aria-label="이전 달">‹</button>'
      + '<span class="ldc-title">' + ymBtn
      + '<button type="button" class="ldc-ym" data-act="ledger-mode-month" aria-label="월간 달력으로">' + m + '월</button></span>'
      + '<button type="button" data-act="ledger-next" aria-label="다음 달">›</button></div>';
  }
  /* 12칸 요약 한 칸 — 연도·월과 그 기간의 지출(지출이 없으면 들어온 돈)을 적어요 */
  function ledger12CellHtml(act, attr, val, label, sum, isSel, isNow, aria) {
    var exp = sum.expense || 0;
    var other = (!exp && (sum.income || sum.saving)) ? sum.income : 0;
    var has = exp > 0 || other > 0;
    var cls = 'ld-12cell' + (isSel ? ' pick' : '') + (isNow ? ' today' : '') + (has ? ' has' : '');
    var amtHtml = exp > 0
      ? '<span class="ldc-amt">-' + compactWon(exp) + '</span>'
      : (other > 0 ? '<span class="ldc-amt in">+' + compactWon(other) + '</span>' : '');
    return '<button type="button" class="' + cls + '" data-act="' + act + '" ' + attr + '="' + esc(val) + '"'
      + ' aria-label="' + esc(aria) + '"><span class="ldc-d">' + label + '</span>' + amtHtml + '</button>';
  }
  function ledgerMonthGridHtml(ym) {
    var y = ym.slice(0, 4);
    var selM = Number(ym.slice(5, 7));
    var tKey = todayKey();
    var html = '<div class="ld-grid12" role="group" aria-label="' + y + '년 열두 달">';
    for (var m = 1; m <= 12; m++) {
      var key = y + '-' + pad2(m);
      var s = ledgerSum(key);
      html += ledger12CellHtml('ledger-mo', 'data-month', key, m + '월', s, m === selM, key === tKey.slice(0, 7),
        y + '년 ' + m + '월' + (s.expense ? ' · 지출 ' + Math.round(s.expense).toLocaleString('ko-KR') + '원' : ' · 지출 없음'));
    }
    return html + '</div>';
  }
  function ledgerYearGridHtml(ym) {
    var end = ledgerYearWindowEnd(ym);
    var selY = Number(ym.slice(0, 4));
    var curY = Number(todayKey().slice(0, 4));
    var html = '<div class="ld-grid12" role="group" aria-label="최근 12년">';
    for (var y = end - 11; y <= end; y++) {
      var s = ledgerYearSum(y);
      html += ledger12CellHtml('ledger-yr', 'data-year', String(y), y + '년', s, y === selY, y === curY,
        y + '년' + (s.expense ? ' · 지출 ' + Math.round(s.expense).toLocaleString('ko-KR') + '원' : ' · 지출 없음'));
    }
    return html + '</div>';
  }
  function ledgerCalHtml(ym) {
    var mode = ledgerCalMode();
    var y = Number(ym.slice(0, 4));
    var m = Number(ym.slice(5, 7));
    var slideCls = ledgerSlideClass ? ' ' + ledgerSlideClass : '';
    ledgerSlideClass = '';
    var label = mode === 'year' ? '최근 12년 지출 달력'
      : (mode === 'month' ? y + '년 열두 달 지출 달력' : y + '년 ' + m + '월 지출 달력');
    var html = '<section class="ld-cal mode-' + mode + slideCls + '" aria-label="' + label + '">';
    html += ledgerCalHeadHtml(ym, mode);
    if (mode === 'year') return html + ledgerYearGridHtml(ym) + '</section>';
    if (mode === 'month') return html + ledgerMonthGridHtml(ym) + '</section>';

    var first = new Date(y, m - 1, 1);
    var startDow = first.getDay();
    var daysIn = new Date(y, m, 0).getDate();
    var byDay = {};
    ledgerItemsOf(ym).forEach(function (it) {
      if (!it || it.type !== 'expense') return;
      var d = Number(String(it.date).slice(8, 10));
      if (!d) return;
      byDay[d] = (byDay[d] || 0) + Number(it.amount || 0);
    });
    var tKey = todayKey();
    var wd = ['일', '월', '화', '수', '목', '금', '토'];
    var daySel = ledgerAll ? '' : ledgerDayKeyIn(ym);
    ledgerDayFocus = ledgerDayKeyIn(ym);
    html += '<div class="ld-cal-week" aria-hidden="true">' + wd.map(function (w) {
      return '<span' + (w === '일' ? ' class="sun"' : (w === '토' ? ' class="sat"' : '')) + '>' + w + '</span>';
    }).join('') + '</div>';
    html += '<div class="ld-cal-grid">';
    for (var i = 0; i < startDow; i++) html += '<span class="ld-cal-cell pad" aria-hidden="true"></span>';
    for (var d = 1; d <= daysIn; d++) {
      var key = ym + '-' + pad2(d);
      var amt = byDay[d] || 0;
      var cls = 'ld-cal-cell' + (key === tKey ? ' today' : '') + (amt ? ' has' : '')
        + (key === daySel ? ' pick' : '');
      html += '<button type="button" class="' + cls + '" data-act="ledger-day" data-date="' + key + '"'
        + ' aria-label="' + m + '월 ' + d + '일' + (amt ? ' · 지출 ' + Math.round(amt).toLocaleString('ko-KR') + '원' : ' · 지출 없음') + '">'
        + '<span class="ldc-d">' + d + '</span>'
        + (amt ? '<span class="ldc-amt">-' + compactWon(amt) + '</span>' : '')
        + '</button>';
    }
    html += '</div>';
    html += '</section>';
    return html;
  }

  /* 내역 한 줄 — 목록이 함께 써요 */
  function ledgerItemHtml(it, noPick) {
    var d = parseKey(it.date);
    var cls = it.type === 'income' ? ' in' : (it.type === 'saving' ? ' sv' : (it.type === 'saving_out' ? ' sv-out' : ''));
    var sign = it.type === 'income' ? '+' : (it.type === 'saving' ? '→ ' : (it.type === 'saving_out' ? '← ' : '-'));
    var label = it.type === 'saving' ? '저금' : (it.type === 'saving_out' ? '출금' : (it.type === 'income' ? '수입' : '지출'));
    var html = '<li class="ld-item' + cls + (!noPick && it.date === ledgerDayFocus ? ' pick' : '') + '" data-date="' + esc(it.date) + '">';
    html += '<button type="button" class="ld-main" data-act="ledger-edit" data-id="' + esc(it.id) + '" aria-label="' + esc(it.text || '내역') + ' 수정">';
    html += '<span class="ld-day">' + (d.getMonth() + 1) + '/' + d.getDate() + '</span>';
    html += '<span class="ld-text">' + esc(it.text || label) + '</span>';
    html += '<b class="ld-amt">' + sign + wonText(it.amount) + '</b>';
    html += '</button>';
    html += '<button type="button" class="ld-del" data-act="ledger-del" data-id="' + esc(it.id) + '" aria-label="' + esc(it.text || '내역') + ' 삭제">✕</button>';
    html += '</li>';
    return html;
  }

  function ledgerInnerHtml(skipBudget, skipCal) {
    var ym = ledgerMonth;
    var mode = ledgerCalMode();
    var dy = Number(ym.slice(0, 4));
    var dm = Number(ym.slice(5, 7));
    var all = (mode === 'day' && ledgerAll);
    var daySel = ledgerDayKeyIn(ym);
    ledgerDayFocus = daySel;
    var dd = Number(daySel.slice(8, 10));
    var sum, listItems = null, barTitle, barAct, barLabel;
    if (mode === 'year') {
      sum = ledgerYearSum(dy);
      listItems = null;
      barTitle = dy + '년 합계';
      barAct = 'ledger-mode-month';
      barLabel = '월간 보기';
    } else if (mode === 'month') {
      sum = ledgerSum(ym);
      listItems = ledgerItemsOf(ym);
      barTitle = dy + '년 ' + dm + '월 합계';
      barAct = 'ledger-mode-day';
      barLabel = '일간 보기';
    } else if (all) {
      sum = ledgerSum(ym);
      listItems = ledgerItemsOf(ym);
      barTitle = dm + '월 합계';
      barAct = 'ledger-all-toggle';
      barLabel = '일간 보기';
    } else {
      sum = ledgerDaySum(daySel);
      listItems = ledgerItemsOf(ym).filter(function (it) { return it && it.date === daySel; });
      barTitle = dm + '월 ' + dd + '일 기록';
      barAct = 'ledger-all-toggle';
      barLabel = '전체 보기';
    }
    /* 예산 카드는 달 기준이라 날·해를 볼 때도 그 달 합계를 그대로 써요 */
    var monthSum = (mode === 'month' || all) ? sum : ledgerSum(ym);

    var html = '';
    /* 가계부 달력 — 일간·월간·연간 */
    if (!skipCal) html += ledgerCalHtml(ym);

    /* 달력 바로 아래 — 장바구니 (4번 방 메모장에서 이사해 왔어요. 내용은 그대로) */
    var basket = basketMemo();
    if (basket) {
      html += '<div class="ld-basket" id="ld-basket">' + memoCardHtml(basket) + '</div>';
    }

    /* 합계 카드 — 보고 고른 기간(해·달·날)의 수입·지출·저금·잔액 */
    html += '<div class="ld-sum">';
    html += '<div class="ld-sum-cell"><span>수입</span><b class="in">' + wonText(sum.income) + '</b></div>';
    html += '<div class="ld-sum-cell"><span>지출</span><b class="out">' + wonText(sum.expense) + '</b></div>';
    html += '<div class="ld-sum-cell save"><span>저금</span><b class="sv' + (sum.saving < 0 ? ' neg' : '') + '">' + wonText(sum.saving) + '</b></div>';
    var balCell = '<span>잔액</span><b>' + wonText(sum.balance) + '</b>';
    if (mode === 'year') {
      html += '<div class="ld-sum-cell bal">' + balCell + '</div>';
    } else {
      html += '<button type="button" class="ld-sum-cell bal is-btn" data-act="ledger-balance-edit" aria-label="잔액 맞추기">'
        + balCell + '</button>';
    }
    html += '</div>';

    /* 이번 달 예산 — 봇 분석과 같은 기준, 누르면 바로 고쳐요 */
    var budget = ledgerBudgetOf();
    var bbase = budget || monthSum.income;
    var bleft = bbase - monthSum.expense;
    if (!skipBudget) {
      html += '<button type="button" class="ld-budget' + (budget ? '' : ' auto') + '" data-act="ledger-budget" aria-label="이번 달 예산 고치기">'
        + '<span class="ldb-k">이번 달 예산</span>'
        + '<b class="ldb-v">' + (bbase > 0 ? wonText(bbase) : '정해 주세요') + '</b>'
        + (bbase > 0
          ? '<span class="ldb-sub">' + esc(budget ? '지출 ' + wonText(monthSum.expense) + ' · 남은 ' + wonText(bleft) : '수입 기준 · 남은 ' + wonText(bleft)) + '</span>'
          : '<span class="ldb-sub">눌러서 예산을 정하면 남은 돈을 바로 알려 드려요</span>')
        + '<i class="ldb-edit" aria-hidden="true">✎</i></button>';
    }

    /* 보고 있는 기간 + 전체 보기 / 일간 보기 */
    html += '<div class="ld-month">'
      + '<b>' + barTitle + '</b>'
      + '<button type="button" class="ld-all" data-act="' + barAct + '">' + barLabel + '</button></div>';

    /* 입력 — 일간일 때만, 날짜는 선택한 날로 고정 */
    if (mode === 'day') {
      html += '<form class="ld-form" id="ledger-form" autocomplete="off">'
        + '<input type="date" name="date" value="' + esc(daySel) + '" aria-label="날짜">'
        + '<select name="type" aria-label="구분"><option value="expense">지출</option><option value="income">수입</option><option value="saving">저금</option><option value="saving_out">출금</option></select>'
        + '<input type="text" name="text" maxlength="40" placeholder="내역" aria-label="내역">'
        + '<input type="text" name="amount" inputmode="numeric" maxlength="12" placeholder="금액" aria-label="금액">'
        + '<div class="ld-quick-chips">'
        + [['배달', 'expense'], ['캐시백', 'income'], ['일급', 'income'], ['교통비', 'expense']].map(function (w) {
          return '<button type="button" class="ld-qchip" data-act="ledger-chip" data-chip="' + esc(w[0]) + '" data-type="' + w[1] + '">' + esc(w[0]) + '</button>';
        }).join('')
        + '</div>'
        + '<button type="submit" class="ld-add">추가</button></form>';
    }

    if (listItems) {
      html += '<ul class="ld-list">';
      if (!listItems.length) html += '<li class="ld-empty">내역이 없어요</li>';
      listItems.forEach(function (it) { html += ledgerItemHtml(it, !!all); });
      html += '</ul>';
    }
    return html;
  }

  /* 미납·채무 관리 팝업 — 추가·고치기·완납·지우기를 이 창 안에서 (목록은 holding.js) */
  function openLedgerDebtPop() {
    openSheet({
      title: '미납 · 채무',
      body: (window.KH && window.KH.debtManageHtml) ? window.KH.debtManageHtml() : '',
      hideActions: true
    });
  }

  /* 가계부 내역칸을 눌렀을 때만 예시 칩 — 포커스가 빠지면 다시 숨겨요 */
  var ldChipTimer = null;
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (!t || t.name !== 'text' || !t.form || t.form.id !== 'ledger-form') return;
    if (ldChipTimer) { window.clearTimeout(ldChipTimer); ldChipTimer = null; }
    t.form.classList.add('ld-chips');
  });
  document.addEventListener('focusout', function (e) {
    var t = e.target;
    if (!t || t.name !== 'text' || !t.form || t.form.id !== 'ledger-form') return;
    var f = t.form;
    if (ldChipTimer) window.clearTimeout(ldChipTimer);
    ldChipTimer = window.setTimeout(function () {
      ldChipTimer = null;
      var ae = document.activeElement;
      /* 칩을 누르는 중이거나 내역칸으로 돌아왔으면 그대로 둬요 */
      if (ae && ae.closest && ae.closest('#ledger-form .ld-quick-chips')) return;
      if (ae && ae.name === 'text' && ae.form === f) return;
      f.classList.remove('ld-chips');
    }, 200);
  });

  function renderLedger() {
    var body = $('#ledger-body');
    if (body && ledgerEl && !ledgerEl.hidden) body.innerHTML = ledgerInnerHtml();
    if (currentRoom === '8') renderRoom8();
    /* ≡ 팝업(가계부)에 띄워 뒀으면 그 칸도 새 값으로 */
    if (kkPopKind === 'ledger') { try { kkPopRender(); } catch (e) { /* 무시 */ } }
  }

  /* 달력 넘기기 — 일간은 달, 월간은 해를 넘겨요 (연간은 최근 12년 고정) */
  function ledgerShift(dir) {
    if (ledgerMode === 'year') return;
    if (ledgerMode === 'month') ledgerMonth = addMonthKey(ledgerMonth, dir * 12);
    else ledgerMonth = addMonthKey(ledgerMonth, dir);
    ledgerDayFocus = ledgerDayKeyIn(ledgerMonth);
    ledgerSlideClass = dir > 0 ? 'slide-next' : 'slide-prev';
    renderLedger();
  }
  /* 일간 · 월간(12칸) · 연간(12년 12칸) 전환 */
  function ledgerSetMode(mode) {
    if (mode === 'year') {
      var sel = Number(ledgerMonth.slice(0, 4));
      var cur = Number(todayKey().slice(0, 4));
      ledgerYearEnd = sel > cur ? sel : cur;
      ledgerMode = 'year';
    } else if (mode === 'month') {
      ledgerMode = 'month';
    } else {
      ledgerMode = 'day';
      ledgerAll = true;
      ledgerDayFocus = ledgerDayKeyIn(ledgerMonth);
    }
    renderLedger();
  }
  /* 연간 달력 칸 — 한 번 누르면 그 해가 선택되고, 또 누르면 그 해 월간으로 */
  function ledgerPickYear(year) {
    var y = Number(year);
    if (!isFinite(y) || y < 1900 || y > 2200) return;
    if (ledgerMode === 'year' && Number(ledgerMonth.slice(0, 4)) === y) {
      ledgerSetMode('month');
      return;
    }
    ledgerMonth = y + '-' + ledgerMonth.slice(5, 7);
    ledgerMode = 'year';
    ledgerDayFocus = ledgerDayKeyIn(ledgerMonth);
    renderLedger();
  }
  /* 월간 달력 칸 — 한 번 누르면 그 달이 선택되고, 또 누르면 일간으로 */
  function ledgerPickMonth(ymKey) {
    if (!/^\d{4}-\d{2}$/.test(String(ymKey || ''))) return;
    if (ledgerMode === 'month' && ledgerMonth === ymKey) {
      ledgerSetMode('day');
      return;
    }
    ledgerMonth = ymKey;
    ledgerDayFocus = ledgerDayKeyIn(ymKey);
    renderLedger();
  }
  /* 달력에서 날짜를 콕 — 그 날이 선택되고 합계·내역·입력 날짜가 함께 움직여요 */
  function ledgerPickDay(key) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(key || ''))) return;
    /* 고른 날을 한 번 더 누르면 전체 보기로 돌아가요 */
    if (ledgerMode === 'day' && !ledgerAll && ledgerDayFocus === key) {
      ledgerAll = true;
      renderLedger();
      return;
    }
    ledgerMode = 'day';
    ledgerAll = false;
    ledgerDayFocus = key;
    ledgerMonth = key.slice(0, 7);
    renderLedger();
    var d = parseKey(key);
    var label = (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    var sum = ledgerDaySum(key).expense;
    toast(sum ? label + ' 지출 ' + wonText(sum) : label + ' 기록을 모았어요');
  }

  /* 가계부 — 고른 날짜 말고 다른 바탕(달력 여백·카드 바깥)을 누르면 바로 전체 보기로 돌아가요.
     입력칸·버튼·달력 칸은 건드리지 않아요. */
  document.addEventListener('click', function (e) {
    if (ledgerAll || ledgerMode !== 'day') return;
    var t = e.target;
    if (!t || typeof t.closest !== 'function') return;
    if (!ledgerEl) ledgerEl = $('#ledger');
    /* 창모드(#ledger)와 ≡ 가맥부 칸(.kk-ledger) 둘 다 */
    var host = (ledgerEl && !ledgerEl.hidden) ? ledgerEl : document.querySelector('.kk-ledger');
    if (!host || !host.contains(t)) return;
    if (t.closest('button, a, input, select, textarea, label, form, [data-act], [data-kh], .ld-item, .ld-empty')) return;
    ledgerAll = true;
    renderLedger();
  }, true);

  function openLedger() {
    ledgerMonth = todayKey().slice(0, 7);
    ledgerMode = 'day';
    ledgerAll = true;
    ledgerDayFocus = todayKey();
    try { pruneLedgerRetention(); } catch (ePr) { /* 무시 */ }
    if (!ledgerEl) ledgerEl = $('#ledger');
    if (!ledgerEl) return;
    var wasHidden = ledgerEl.hidden;
    renderLedger();
    ledgerEl.hidden = false;
    document.body.style.overflow = 'hidden';
    if (wasHidden) ovPush('ledger');
  }
  function hideLedger() {
    if (!ledgerEl) ledgerEl = $('#ledger');
    if (ledgerEl) ledgerEl.hidden = true;
    document.body.style.overflow = (sheet && !sheet.hidden) ? 'hidden' : '';
  }  function closeLedger() {
    var top = ovStack[ovStack.length - 1];
    if (top && top.kind === 'ledger') { ovPopTop(); return; }
    hideLedger();
  }
  /* 미납 완납을 '오늘 지출'로 바로 넣는 작은 창구 (holding.js 재무 서랍에서 불러요) */
  function ledgerAddExpense(text, amount, date) {
    var amt = Math.round(Number(amount) || 0);
    if (!isFinite(amt) || amt <= 0) return null;
    var d = /^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) ? String(date) : todayKey();
    var item = {
      id: uid('lg-'), date: d, type: 'expense',
      text: String(text || '지출').replace(/\s+/g, ' ').slice(0, 40),
      amount: amt, createdAt: Date.now()
    };
    ledgerOf().items.push(item);
    save();
    ledgerMonth = d.slice(0, 7);
    ledgerMode = 'day';
    ledgerDayFocus = d;
    renderLedger();
    return item;
  }
  function ledgerAdd(form) {
    var dateEl = form.querySelector('[name=date]');    var typeEl = form.querySelector('[name=type]');
    var textEl = form.querySelector('[name=text]');
    var amountEl = form.querySelector('[name=amount]');
    var date = dateEl ? String(dateEl.value || '') : '';
    var amount = Math.round(Number(String(amountEl ? amountEl.value : '').replace(/[^0-9]/g, '')));
    var text = String(textEl ? textEl.value : '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { toast('날짜를 골라 주세요'); return; }
    if (!isFinite(amount) || amount <= 0) { toast('금액을 적어 주세요'); return; }
    var type = 'expense';
    if (typeEl && typeEl.value === 'income') type = 'income';
    else if (typeEl && typeEl.value === 'saving') type = 'saving';
    else if (typeEl && typeEl.value === 'saving_out') type = 'saving_out';
    var item = {
      id: uid('lg-'), date: date, type: type,
      text: text, amount: amount, createdAt: Date.now()
    };
    /* 2026-12-22 — 지금부터 새로 적는 저금은 잔액을 깎지 않아요 */
    if (type === 'saving') item.keepBalance = true;
    ledgerOf().items.push(item);
    save();
    ledgerMonth = date.slice(0, 7);
    ledgerMode = 'day';
    ledgerDayFocus = date;
    renderLedger();
    toast('기록했어요');
  }
  function ledgerDelete(id) {    var it = null;
    ledgerOf().items.forEach(function (x) { if (x.id === id) it = x; });
    if (!it) return;
    askConfirm({
      text: '이 내역을 지울까요?',
      ok: '지우기',
      cancel: '취소',
      ico: '🧾',
      onOk: function () {
        ledgerOf().items = ledgerOf().items.filter(function (x) { return x.id !== id; });
        save();
        renderLedger();
        toast('지웠어요');
      }
    });
  }
  function ledgerEdit(id) {
    var it = null;
    ledgerOf().items.forEach(function (x) { if (x.id === id) it = x; });
    if (!it) return;
    openSheet({
      title: '가계부 내역',
      fields: [
        { name: 'date', label: '날짜', type: 'date', value: it.date },
        { name: 'type', label: '구분', type: 'select', value: (it.type === 'income' || it.type === 'saving' || it.type === 'saving_out') ? it.type : 'expense', options: [{ value: 'expense', label: '지출' }, { value: 'income', label: '수입' }, { value: 'saving', label: '저금' }, { value: 'saving_out', label: '출금' }] },
        { name: 'text', label: '내역', type: 'text', value: it.text || '' },
        { name: 'amount', label: '금액', type: 'text', value: String(it.amount || ''), placeholder: '예) 12000' }
      ],
      onSubmit: function (v) {
        var amount = Math.round(Number(String(v.amount || '').replace(/[^0-9]/g, '')));
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v.date || ''))) { toast('날짜를 골라 주세요'); return; }
        if (!isFinite(amount) || amount <= 0) { toast('금액을 적어 주세요'); return; }
        var prevKeep = it.keepBalance === true;
        it.date = String(v.date);
        it.type = v.type === 'income' ? 'income' : (v.type === 'saving' ? 'saving' : (v.type === 'saving_out' ? 'saving_out' : 'expense'));
        /* 수정할 때 기존 저금의 keepBalance 값을 그대로 보존해요 */
        if (it.type === 'saving' && prevKeep) it.keepBalance = true;
        else delete it.keepBalance;
        it.text = String(v.text || '').trim();
        it.amount = amount;
        ledgerMonth = it.date.slice(0, 7);
        ledgerMode = 'day';
        ledgerDayFocus = it.date;
        save();
        renderLedger();
        toast('저장했어요');
      },
      onDelete: function () {
        ledgerOf().items = ledgerOf().items.filter(function (x) { return x.id !== id; });
        save();
        renderLedger();
        toast('지웠어요');
      }
    });
  }

  /* 소모품 교체일이 오늘 이하(D-0·지남)인 항목 — 데일리 '매일 할 일'에 저절로 올라와요 */
  function dailyConsDue() {
    var h = (state && state.holding) || {};
    var shop = (h.shop && typeof h.shop === 'object') ? h.shop : {};
    var list = Array.isArray(shop.consumables) ? shop.consumables : [];
    var t = todayKey();
    var taskTexts = (state.tasks || []).map(function (x) {
      return String(x.text || '').replace(/\s+/g, '');
    }).filter(Boolean);
    var seen = {};
    var out = [];
    list.forEach(function (c) {
      if (!c || !c.text) return;
      var name = String(c.text).replace(/\s+/g, ' ').trim();
      if (!name) return;
      var cyc = Math.round(Number(c.cycle));
      if (!isFinite(cyc) || cyc <= 0) cyc = 30;
      var last = /^\d{4}-\d{2}-\d{2}$/.test(String(c.last || '')) ? String(c.last) : t;
      var next = dayKey(addDays(parseKey(last), cyc));
      if (next > t) return;
      var key = String(c.id || name);
      if (seen[key]) return;
      /* 같은 이름의 할 일이 이미 있으면 두 번 올리지 않아요 */
      var flat = name.replace(/\s+/g, '');
      for (var i = 0; i < taskTexts.length; i++) {
        if (taskTexts[i] === flat || taskTexts[i].indexOf(flat) >= 0 || flat.indexOf(taskTexts[i]) >= 0) return;
      }
      seen[key] = true;
      out.push({ c: c, next: next, gap: diffDays(t, next), cycle: cyc });
    });
    out.sort(function (a, b) { return a.gap - b.gap; });
    return out;
  }

  /* ---------------------------------------------------------
     5-0. 데일리 '체크' — 접이식 메모 체크 칸 ('매일 할 일' 바로 위)
     · 제목을 누르면 접히고 펴져요. 접힌 상태는 이 기기에 기억해 둡니다.
  --------------------------------------------------------- */
  function dailyChecksState() {
    if (!state.dailyChecks || typeof state.dailyChecks !== 'object') state.dailyChecks = { items: [] };
    var dc = state.dailyChecks;
    if (!Array.isArray(dc.items)) dc.items = [];
    return dc;
  }

  var DC_OPEN_KEY = 'kk-dcheck-open-v1';
  var dcOpenCache = null;
  function dailyCheckOpen() {
    if (dcOpenCache !== null) return dcOpenCache;
    var v = null;
    try { v = window.localStorage.getItem(DC_OPEN_KEY); } catch (e) { v = null; }
    dcOpenCache = (v !== '0');   /* 처음 한 번은 펼쳐서 보여 줘요 */
    return dcOpenCache;
  }
  function setDailyCheckOpen(on) {
    dcOpenCache = !!on;
    try { window.localStorage.setItem(DC_OPEN_KEY, on ? '1' : '0'); } catch (e) { /* 무시 */ }
  }

  function dailyCheckHtml() {
    var dc = dailyChecksState();
    var items = dc.items;
    var done = items.filter(function (it) { return it.done; }).length;
    var open = dailyCheckOpen();
    var html = '<div class="sec-title dc-head">';
    html += '<button type="button" class="dc-fold" data-act="dcheck-fold" aria-expanded="' + (open ? 'true' : 'false')
      + '" aria-label="체크 ' + (open ? '접기' : '펼치기') + '">';
    html += '<span class="dc-chev" aria-hidden="true">' + (open ? '▾' : '▸') + '</span>';
    html += '<span class="dc-name">체크</span>';
    if (items.length) {
      html += '<small class="dc-count' + (done === items.length ? ' all' : '') + '">' + done + '/' + items.length + '</small>';
    }
    html += '</button>';
    html += '<button type="button" class="sec-add" data-act="dcheck-add">＋ 추가</button>';
    html += '</div>';
    html += '<div class="dc-body"' + (open ? '' : ' hidden') + '>';
    if (items.length) {
      html += '<ul class="list dc-list">';
      items.forEach(function (it) {
        var on = !!it.done;
        html += '<li class="row dc-row' + (on ? ' done' : '') + '" data-dc="' + esc(it.id) + '">';
        html += '<button type="button" class="tick" data-act="dcheck-check" data-id="' + esc(it.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(it.text) + ' 체크">✓</button>';
        html += '<div class="row-main"><span class="row-text">' + esc(it.text) + '</span></div>';
        html += '<button type="button" class="icon-btn" data-act="dcheck-edit" data-id="' + esc(it.id) + '" aria-label="' + esc(it.text) + ' 수정">✎</button>';
        html += '<button type="button" class="icon-btn dc-del" data-act="dcheck-del" data-id="' + esc(it.id) + '" aria-label="' + esc(it.text) + ' 지우기">✕</button>';
        html += mvBtns('dcheck', it.id);
        html += '</li>';
      });
      html += '</ul>';
    }
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     2026-12-20 — 공용 접이식 카드 (데일리 '체크'와 같은 모양·동작)
     · 제목을 누르면 접히고 펴져요. 접힘 상태는 이 기기에 기억해 둡니다.
  --------------------------------------------------------- */
  var FOLD_OPEN_KEY = 'kk-fold-open-v1';
  var foldOpenCache = null;
  function foldOpenMap() {
    if (foldOpenCache !== null) return foldOpenCache;
    foldOpenCache = {};
    try {
      var raw = window.localStorage.getItem(FOLD_OPEN_KEY);
      var o = raw ? JSON.parse(raw) : null;
      if (o && typeof o === 'object') foldOpenCache = o;
    } catch (e) { foldOpenCache = {}; }
    return foldOpenCache;
  }
  /* 2026-12-22 — 이번 주 루틴 · 모닝 · 나이트 · 샤워는 처음부터 접힌 상태가 기본이에요 (사용자가 펼친 것만 펼쳐 둬요) */
  var FOLD_DEFAULT_CLOSED = { 'daily-routines': true, 'routine-morning': true, 'routine-night': true, 'routine-shower': true };
  function foldOpen(key) {
    var m = foldOpenMap();
    if (m[key] === undefined) return !FOLD_DEFAULT_CLOSED[key];   /* 나머지 접이식 칸은 처음 한 번 펼쳐서 보여 줘요 */
    return !!m[key];
  }
  function setFoldOpen(key, on) {
    var m = foldOpenMap();
    m[key] = !!on;
    try { window.localStorage.setItem(FOLD_OPEN_KEY, JSON.stringify(m)); } catch (e) { /* 무시 */ }
  }
  function foldHeadHtml(key, name, countHtml, addHtml) {
    var open = foldOpen(key);
    var html = '<div class="sec-title dc-head">';
    html += '<button type="button" class="dc-fold" data-act="fold-toggle" data-fold="' + esc(key)
      + '" aria-expanded="' + (open ? 'true' : 'false')
      + '" aria-label="' + esc(name) + ' ' + (open ? '접기' : '펼치기') + '">';
    html += '<span class="dc-chev" aria-hidden="true">' + (open ? '\u25be' : '\u25b8') + '</span>';
    html += '<span class="dc-name">' + esc(name) + '</span>';
    if (countHtml) html += countHtml;
    html += '</button>';
    html += addHtml || '';
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     2026-12-20 — 데일리 > 루틴 탭
     · 루틴 체크리스트 3종: 모닝(기존 state.tasks · d.tasks 그대로) · 나이트 · 샤워
     · 2026-12-22 — 오늘의 업로드는 오피스 > 일정 탭의 5개 달력으로 옮겼어요
  --------------------------------------------------------- */
  function routineGroupOf(g) {
    g = String(g || '');
    return (g === 'night' || g === 'shower') ? g : 'morning';
  }
  function routineGroupLabel(g) {
    g = routineGroupOf(g);
    return g === 'night' ? '나이트' : (g === 'shower' ? '샤워' : '모닝');
  }
  function routineTasksState() {
    if (!state.routineTasks || typeof state.routineTasks !== 'object') state.routineTasks = { night: [], shower: [] };
    var rt = state.routineTasks;
    if (!Array.isArray(rt.night)) rt.night = [];
    if (!Array.isArray(rt.shower)) rt.shower = [];
    return rt;
  }
  function routineItems(group) {
    group = routineGroupOf(group);
    if (group === 'morning') {
      if (!Array.isArray(state.tasks)) state.tasks = [];
      return state.tasks;
    }
    return routineTasksState()[group];
  }
  function routineDoneMap(group) {
    group = routineGroupOf(group);
    var dd = day();
    if (group === 'morning') {
      if (!dd.tasks) dd.tasks = {};
      return dd.tasks;
    }
    if (!dd.routineDone || typeof dd.routineDone !== 'object') dd.routineDone = {};
    if (!dd.routineDone[group] || typeof dd.routineDone[group] !== 'object') dd.routineDone[group] = {};
    return dd.routineDone[group];
  }
  function routineCheckCardHtml(group) {
    group = routineGroupOf(group);
    var doneMap = routineDoneMap(group);
    var items = routineItems(group);
    var consDue = (group === 'morning') ? dailyConsDue() : [];
    var doneN = 0;
    items.forEach(function (t) { if (doneMap[t.id]) doneN++; });
    var gKey = 'routine-' + group;
    var gCount = items.length ? ('<small class="dc-count' + (doneN === items.length ? ' all' : '') + '">' + doneN + '/' + items.length + '</small>') : '';
    var html = foldHeadHtml(gKey, routineGroupLabel(group), gCount,
      '<button class="sec-add" data-act="add-task" data-group="' + group + '">＋ 추가</button>');
    html += '<div class="dc-body" data-fold-body="' + gKey + '"' + (foldOpen(gKey) ? '' : ' hidden') + '>';
    html += '<ul class="list routine-list" id="routine-list-' + group + '">';
    consDue.forEach(function (x) {
      var note = x.cycle + '일 주기 · ' + (x.gap === 0 ? '오늘 교체' : 'D+' + (-x.gap) + ' 지남');
      html += '<li class="row cons-row" data-cons="' + esc(String(x.c.id || '')) + '">';
      html += '<span class="cons-ico" aria-hidden="true">🧴</span>';
      html += '<div class="row-main"><span class="row-text">' + esc(x.c.text) + '</span>';
      html += '<span class="row-note">' + esc(note) + '</span></div>';
      html += '<button class="cons-done" data-act="cons-done" data-id="' + esc(String(x.c.id || '')) + '">교체완료</button>';
      html += '</li>';
    });
    if (!items.length && !consDue.length) {
      html += '<li class="row"><div class="row-main"><span class="row-note">아직 할 일이 없어요. 추가해 보세요.</span></div></li>';
    }
    items.forEach(function (t) {
      var on = !!doneMap[t.id];
      html += '<li class="row' + (on ? ' done' : '') + '" data-task="' + esc(t.id) + '" data-task-group="' + group + '">';
      html += '<button class="tick" data-act="toggle-task" data-id="' + esc(t.id) + '" data-group="' + group + '" aria-pressed="' + on + '" aria-label="' + esc(t.text) + ' 완료">✓</button>';
      html += '<div class="row-main"><span class="row-text">' + esc(t.text) + '</span>';
      if (t.note) html += '<span class="row-note">' + esc(t.note) + '</span>';
      html += '</div>';
      html += '<button class="icon-btn" data-act="edit-task" data-id="' + esc(t.id) + '" data-group="' + group + '" aria-label="' + esc(t.text) + ' 수정">✎</button>';
      html += mvBtns('task', t.id, group === 'morning' ? '' : group);
      html += '</li>';
    });
    html += '</ul>';
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     2026-12-22 — 오피스 > 일정: 오늘의 업로드를 5개 월간 달력으로
     · 순서: 블로그 → 클립 → 유튜브 → 인스타1 → 인스타2
     · 블로그는 하루에 여러 개 — 칸에 개수(숫자), 탭하면 1→2→3→4→5→6→0 (연보라 6단계 그라데이션)
     · 나머지는 탭하면 파스텔 색이 칠해지고 다시 탭하면 꺼져요 (클립 연핑크 · 유튜브 연노랑 · 인스타1 연그린 · 인스타2 연블루)
     · 상단 ✎ — 채널 이름 수정 · 날짜별 개수/기록 수정
  --------------------------------------------------------- */
  function ucEnsureMonth() {
    if (ucMonth < 0) {
      var n = new Date();
      ucYear = n.getFullYear();
      ucMonth = n.getMonth();
    }
  }
  function ucShiftMonth(delta) {
    ucEnsureMonth();
    var d = new Date(ucYear, ucMonth + delta, 1);
    ucYear = d.getFullYear();
    ucMonth = d.getMonth();
  }
  function ucCount(rec, ch) {
    if (!rec || typeof rec !== 'object') return 0;
    if (ch === 'blog') {
      var b = Math.round(Number(rec.blog) || 0);
      return b > 0 ? b : 0;
    }
    return rec[ch] ? 1 : 0;
  }
  function ucMonthTotals(y, m) {
    var u = uploadCalState();
    var out = { blog: 0, clip: 0, youtube: 0, insta1: 0, insta2: 0 };
    var lastDay = new Date(y, m + 1, 0).getDate();
    for (var d = 1; d <= lastDay; d++) {
      var rec = u.days[dayKey(new Date(y, m, d))];
      if (!rec) continue;
      UC_KEYS.forEach(function (k) { out[k] += ucCount(rec, k); });
    }
    return out;
  }
  function ucCardHtml(ch, y, m, totals) {
    var u = uploadCalState();
    var label = u.labels[ch] || UC_DEFAULT_LABELS[ch];
    var startDow = new Date(y, m, 1).getDay();
    var lastDay = new Date(y, m + 1, 0).getDate();
    var tk = todayKey();
    var html = '<section class="uc-card" data-ch="' + ch + '">';
    html += '<div class="uc-card-h"><b class="uc-name">' + esc(label) + '</b><span class="uc-total">' + (totals[ch] || 0) + '</span></div>';
    html += '<div class="uc-dow">';
    DAY_WORDS.forEach(function (w) { html += '<span>' + w + '</span>'; });
    html += '</div><div class="uc-days">';
    for (var b = 0; b < startDow; b++) html += '<span class="uc-blank" aria-hidden="true"></span>';
    for (var d = 1; d <= lastDay; d++) {
      var k = dayKey(new Date(y, m, d));
      var dow = (startDow + d - 1) % 7;
      var cnt = ucCount(u.days[k], ch);
      var cls = 'uc-day' + (cnt > 0 ? ' on' : '') + (k === tk ? ' today' : '') + (dow === 0 ? ' sun' : (dow === 6 ? ' sat' : ''));
      var aria = (m + 1) + '월 ' + d + '일 ' + label + (cnt > 0 ? ' · ' + cnt + '개' : '');
      var lvAttr = (ch === 'blog' && cnt > 0) ? ' data-lv="' + Math.min(UC_TAP_MAX, cnt) + '"' : '';
      html += '<button type="button" class="' + cls + '" data-act="uc-day" data-ch="' + ch + '" data-date="' + k + '"' + lvAttr
        + ' aria-pressed="' + (cnt > 0 ? 'true' : 'false') + '" aria-label="' + esc(aria) + '">'
        + '<span class="uc-d">' + d + '</span>'
        + (ch === 'blog' ? (cnt > 0 ? '<span class="uc-cnt">' + cnt + '</span>' : '') : (cnt > 0 ? '<span class="uc-tick" aria-hidden="true">✓</span>' : ''))
        + '</button>';
    }
    html += '</div></section>';
    return html;
  }
  function uploadCalPageHtml() {
    ucEnsureMonth();
    var y = ucYear, m = ucMonth;
    var totals = ucMonthTotals(y, m);
    var now = new Date();
    var isThis = (y === now.getFullYear() && m === now.getMonth());
    var html = '<div class="uc-root">';
    html += '<div class="uc-head">';
    html += '<button type="button" class="uc-nav" data-act="uc-prev" aria-label="이전 달">&#8249;</button>';
    html += '<div class="uc-month"><b>' + y + '</b>년 ' + (m + 1) + '월</div>';
    html += '<button type="button" class="uc-nav" data-act="uc-next" aria-label="다음 달">&#8250;</button>';
    html += '<button type="button" class="uc-today' + (isThis ? ' on' : '') + '" data-act="uc-today">오늘</button>';
    html += '<button type="button" class="uc-edit" data-act="uc-edit" aria-label="일정 수정">✎</button>';
    html += '</div>';
    html += '<div class="uc-cals">';
    UC_KEYS.forEach(function (ch) { html += ucCardHtml(ch, y, m, totals); });
    html += '</div></div>';
    return html;
  }
  function paintUploadCal() {
    if (kkPopKind !== 'work-sched') return;
    try { kkPopRender(); } catch (e) { /* 무시 */ }
  }
  function ucSetCount(date, ch, n) {
    var u = uploadCalState();
    var rec = u.days[date] || {};
    if (ch === 'blog') {
      if (n > 0) rec.blog = Math.min(99, Math.round(n));
      else delete rec.blog;
    } else {
      if (n > 0) rec[ch] = 1;
      else delete rec[ch];
    }
    if (Object.keys(rec).length) u.days[date] = rec;
    else delete u.days[date];
  }
  function openUploadCalSheet() {
    var u = uploadCalState();
    var date = todayKey();
    var rec = u.days[date] || {};
    openSheet({
      title: '일정 수정',
      ucEdit: true,
      fields: [
        { name: 'l_blog', label: '블로그 이름', type: 'text', value: u.labels.blog },
        { name: 'l_clip', label: '클립 이름', type: 'text', value: u.labels.clip },
        { name: 'l_youtube', label: '유튜브 이름', type: 'text', value: u.labels.youtube },
        { name: 'l_insta1', label: '인스타1 이름', type: 'text', value: u.labels.insta1 },
        { name: 'l_insta2', label: '인스타2 이름', type: 'text', value: u.labels.insta2 },
        { name: 'date', label: '날짜', type: 'date', value: date },
        { name: 'n_blog', label: '블로그 개수', type: 'text', value: String(rec.blog || 0) },
        { name: 'n_clip', label: u.labels.clip, type: 'check', value: !!rec.clip },
        { name: 'n_youtube', label: u.labels.youtube, type: 'check', value: !!rec.youtube },
        { name: 'n_insta1', label: u.labels.insta1, type: 'check', value: !!rec.insta1 },
        { name: 'n_insta2', label: u.labels.insta2, type: 'check', value: !!rec.insta2 }
      ],
      onSubmit: function (v) {
        var uu = uploadCalState();
        UC_KEYS.forEach(function (k) {
          var nm = String(v['l_' + k] || '').trim();
          uu.labels[k] = nm ? nm.slice(0, 14) : UC_DEFAULT_LABELS[k];
        });
        var dt = /^\d{4}-\d{2}-\d{2}$/.test(String(v.date || '')) ? String(v.date) : date;
        var nBlog = Math.round(Number(String(v.n_blog || '').replace(/[^0-9]/g, '')) || 0);
        if (nBlog < 0) nBlog = 0;
        if (nBlog > 99) nBlog = 99;
        var next = {};
        if (nBlog > 0) next.blog = nBlog;
        if (v.n_clip) next.clip = 1;
        if (v.n_youtube) next.youtube = 1;
        if (v.n_insta1) next.insta1 = 1;
        if (v.n_insta2) next.insta2 = 1;
        if (Object.keys(next).length) uu.days[dt] = next;
        else delete uu.days[dt];
        save();
        paintUploadCal();
      },
      onDelete: function () {
        /* 글자에서 고른 날짜의 기록을 지워요 — 시트가 닫기 직전이라 날짜 칸을 읽을 수 있어요 */
        var inp = sheetForm ? sheetForm.querySelector('[name="date"]') : null;
        var dt = (inp && /^\d{4}-\d{2}-\d{2}$/.test(String(inp.value || ''))) ? String(inp.value) : date;
        delete uploadCalState().days[dt];
        save();
        paintUploadCal();
      },
      deleteText: '이 날짜 기록을 지울까요?'
    });
  }
  /* 일정 수정 시트에서 날짜를 바꾸면 그 날짜의 기록을 칸에 바로 채워요 */
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || el.name !== 'date' || !activeSheet || !activeSheet.ucEdit) return;
    if (!el.form || el.form.id !== 'sheet-form') return;
    var d = String(el.value || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return;
    var rec = uploadCalState().days[d] || {};
    var bInp = sheetForm.querySelector('[name="n_blog"]');
    if (bInp) bInp.value = String(rec.blog || 0);
    ['clip', 'youtube', 'insta1', 'insta2'].forEach(function (k2) {
      var c = sheetForm.querySelector('[name="n_' + k2 + '"]');
      if (c) c.checked = !!rec[k2];
    });
  });

  function routineTabHtml() {
    /* 2026-12-22 — '오늘의 업로드'는 오피스 > 일정 탭의 5개 달력으로 옮겼어요 (루틴은 모닝·나이트·샤워만) */
    var html = '<div class="rt-cards">';
    ['morning', 'night', 'shower'].forEach(function (g) {
      html += '<section class="rt-card" data-routine-group="' + g + '">' + routineCheckCardHtml(g) + '</section>';
    });
    html += '</div>';
    return html;
  }
  function paintRoutineTab() {
    var el = document.querySelector('.kk-routine');
    if (el) el.innerHTML = routineTabHtml();
  }

  function renderRoom1() {
    var d = day();
    var now = new Date();
    var dow = now.getDay();
    var otherOn = isOtherWeekOn(now);
    var parts = {};

    /* DAILY 맨 위 D-DAY 세 칸 (제목 + 남은 날만), 그 아래 달력
       · 데일리에서 '달력' 부제를 없앴어요 — D-DAY가 DAILY 첫 화면에 바로 보이게 위로 올렸어요 */
    var cal = '<div class="dday-grid" aria-label="D-DAY 세 칸">';
    ddayVisible().forEach(function (i) {
      var dd = state.ddays[i] || { title: '', date: '' };
      var on = !!(dd.title || dd.date);
      var txt = dd.date ? ddayText(dd.date) : 'D-DAY';
      var cls = 'dday-chip' + (on ? ' on' : '') + (dd.date && txt === 'D-DAY' ? ' today' : '');
      cal += '<button class="' + cls + '" data-act="edit-dday" data-index="' + i + '"'
        + ' aria-label="' + esc((dd.title || 'D-DAY ' + (i + 1)) + ' ' + txt + ' 수정') + '">';
      cal += '<span class="dd-title">' + esc(dd.title || 'D-DAY') + '</span>';
      cal += '<span class="dd-badge">' + esc(dd.date ? txt : '＋') + '</span>';
      cal += '</button>';
    });
    cal += '</div>';
    cal += renderCalendar();
    parts.calendar = cal;

    /* 체크 — 접이식 메모 체크 칸 */
    parts.checks = dailyCheckHtml();

    /* 매일 할 일 카드는 2026-12-20 루틴 탭 > '모닝'으로 옮겼어요 (DAILY에서는 빠짐) */

    /* 이번 주 루틴 — '체크'처럼 접었다 폈다 해요 */
    var week = state.routines.slice();
    var routines = foldHeadHtml('daily-routines', '이번 주 루틴',
      (week.length ? '<small class="dc-count">' + week.length + '개</small>' : ''),
      '<button class="sec-add" data-act="add-routine">＋ 추가</button>');
    routines += '<div class="dc-body" data-fold-body="daily-routines"' + (foldOpen('daily-routines') ? '' : ' hidden') + '>';
    routines += '<ul class="list">';
    /* 이번 주 루틴 — 사용자가 꾹 눌러 정한 차례대로 보여 줘요 */
    if (!week.length) {
      routines += '<li class="row"><div class="row-main"><span class="row-note">요일 루틴이 없어요.</span></div></li>';
    }
    week.forEach(function (r) {
      var isToday = Number(r.weekday) === dow;
      var off = !!(r.everyOtherWeek && !otherOn);
      var on = routineDone(r);
      var cls = 'row routine';
      if (isToday) cls += ' today';
      if (on) cls += ' done';
      if (!isToday && !on) cls += ' dim';

      routines += '<li class="' + cls + '" data-routine="' + esc(r.id) + '">';
      routines += '<button class="tick" data-act="toggle-routine" data-id="' + r.id + '" aria-pressed="' + on + '" aria-label="' + esc(r.title) + ' 체크">✓</button>';
      routines += '<div class="row-main"><span class="row-text">' + esc(r.title) + '</span>';
      var note = DAY_WORDS[Number(r.weekday) % 7] + '요일';
      if (r.everyOtherWeek) note += (otherOn ? ' · 이번 주는 하는 주' : ' · 이번 주는 쉬는 주');
      if (r.note) note += ' · ' + r.note;
      routines += '<span class="row-note">' + esc(note) + '</span>';
      routines += '</div>';
      if (isToday) routines += '<span class="badge ' + (off ? 'off' : 'hot') + '">' + (off && r.everyOtherWeek ? '쉬는 주' : '오늘') + '</span>';
      routines += '<button class="icon-btn" data-act="edit-routine" data-id="' + r.id + '" aria-label="' + esc(r.title) + ' 수정">✎</button>';
      routines += mvBtns('routine', r.id);
      routines += '</li>';
    });
    routines += '</ul>';
    routines += '</div>';
    /* 2026-12-22 — 루틴 서브탭의 '모닝 · 나이트 · 샤워' 카드를 '이번 주 루틴' 바로 아래로 옮겼어요 (기본 접힘) */
    routines += '<div class="rt-cards daily-routines-cards">';
    ['morning', 'night', 'shower'].forEach(function (g) {
      routines += '<section class="rt-card" data-routine-group="' + g + '">' + routineCheckCardHtml(g) + '</section>';
    });
    routines += '</div>';
    parts.routines = routines;

    /* 특별한 일정 — '체크'처럼 접었다 폈다 해요 */
    var specials = foldHeadHtml('daily-specials', '특별한 일정',
      (state.specials.length ? '<small class="dc-count">' + state.specials.length + '개</small>' : ''),
      '<button class="sec-add" data-act="add-special">＋ 추가</button>');
    specials += '<div class="dc-body" data-fold-body="daily-specials"' + (foldOpen('daily-specials') ? '' : ' hidden') + '>';
    specials += '<ul class="list special-card">';
    if (!state.specials.length) {
      specials += '<li class="row"><div class="row-main"><span class="row-note">특별한 일정이 없어요.</span></div></li>';
    }
    var sp = state.specials.slice();
    sp.forEach(function (s) {
      var on = !!s.done;
      var dd = dday(s);
      var badgeCls = (dd.indexOf('D-') === 0) ? 'hot' : (dd === '지난 일정' ? 'off' : 'cool');
      var next = s.repeatMonths ? nextOccurrence(s) : null;
      /* 구충제·심장사상충처럼 주기가 있는 펫케어 일정 — ✓를 누르면 다음 예정이 주기만큼 밀려요 */
      var petCareRepeat = !!s.repeatMonths && /구충|사상충|심장|예방접종|접종|백신|케로|베로|펫케어/.test(String(s.title || ''));
      specials += '<li class="row special-row' + (on ? ' done' : '') + '" data-special="' + esc(s.id) + '">';
      if (petCareRepeat) {
        specials += '<button class="tick" data-act="toggle-special" data-id="' + s.id + '" aria-pressed="false" aria-label="' + esc(s.title) + ' 완료">✓</button>';
      } else if (s.repeatMonths) {
        specials += '<span class="sched-dot" aria-hidden="true">↻</span>';
      } else {
        specials += '<button class="tick" data-act="toggle-special" data-id="' + s.id + '" aria-pressed="' + on + '" aria-label="' + esc(s.title) + ' 완료">✓</button>';
      }
      specials += '<div class="row-main"><span class="row-text">' + esc(s.title) + '</span>';

      if (s.repeatMonths) {
        var label = s.repeatMonths + '개월마다';
        if (next) label += ' · 다음 ' + shortDate(next) + (next !== todayKey() ? ' (D-' + diffDays(todayKey(), next) + ')' : ' (오늘)');
        specials += '<span class="row-note">' + esc(label) + '</span>';
        specials += '<div class="chips">';
        occurrences(s, 4).forEach(function (k) {
          specials += '<span class="chip' + (k === next ? ' on' : '') + '">' + md(k) + '</span>';
        });
        specials += '</div>';
        if (s.note && s.note.indexOf('개월마다') < 0) specials += '<span class="row-note">' + esc(s.note) + '</span>';
      } else {
        var sub = '';
        if (s.start && s.end && s.start !== s.end) sub = shortDate(s.start) + ' ~ ' + shortDate(s.end);
        else if (s.start) sub = shortDate(s.start);
        if (s.alarm) sub += (sub ? ' · ' : '') + ampm(s.alarm) + ' 알림 설정됨';
        else if (s.time) sub += (sub ? ' · ' : '') + ampm(s.time);
        if (s.note) sub += (sub ? ' · ' : '') + s.note;
        specials += '<span class="row-note">' + esc(sub) + '</span>';
      }
      specials += '</div>';
      specials += '<span class="badge ' + badgeCls + '">' + dd + '</span>';
      specials += '<button class="icon-btn" data-act="edit-special" data-id="' + s.id + '" aria-label="' + esc(s.title) + ' 수정">✎</button>';
      specials += mvBtns('special', s.id);
      specials += '</li>';
    });
    specials += '</ul>';
    specials += '</div>';
    parts.specials = specials;

    paintRoom('1', parts);
  }

  /* ---------------------------------------------------------
     5-1. 댕댕이수첩 — 여권형 카드 (증명사진 · 기본 정보 · 구충제·심장사상충 기록)
  --------------------------------------------------------- */
  var passportEl = $('#passport');

  function petOf(pet) {
    var p = state.petPassport;
    if (!p || typeof p !== 'object') { state.petPassport = defaultPassport(); p = state.petPassport; }
    var key = pet === 'vero' ? 'vero' : (pet === 'peanut' ? 'peanut' : 'kero');
    if (!p[key] || typeof p[key] !== 'object') p[key] = defaultPet(key);
    if (key === 'peanut' && !p[key].breed) p[key].breed = '단모 치와와';
    return p[key];
  }
  function petName(pet) {
    return petOf(pet).name || (pet === 'vero' ? '베로' : (pet === 'peanut' ? '땅콩' : '케로'));
  }
  function petAgeText(pet) {
    var p = petOf(pet);
    if (!p.birth) return '';
    var b = parseKey(p.birth);
    if (isNaN(b.getTime())) return '';
    var now = new Date();
    var months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
    if (now.getDate() < b.getDate()) months--;
    if (months < 0) return '';
    if (months < 12) return months + '개월';
    var y = Math.floor(months / 12);
    var m = months % 12;
    return y + '살' + (m ? ' ' + m + '개월' : '');
  }

  /* 증명사진 — 입구 성의 케로·베로 색을 그대로 쓰는 파스텔 초상화 (사진 파일 없이 가벼워요) */
  function petPhotoSvg(pet) {
    var kero = pet !== 'vero';
    var gid = kero ? 'ppK' : 'ppV';
    var fur1 = kero ? '#fbe2b8' : '#ffffff';
    var fur2 = kero ? '#e8b06a' : '#e6dfec';
    var line = kero ? '#d79b52' : '#d8cfe0';
    var bg2 = kero ? '#e4f2ff' : '#ffeaf2';
    var ear2 = kero ? '#f9d0d9' : '#f9d7de';
    var s = '<svg class="pp-photo-svg" viewBox="0 0 120 132" role="img" aria-label="' + esc(petName(pet)) + ' 증명사진">';
    s += '<defs>';
    s += '<linearGradient id="' + gid + 'Bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="' + bg2 + '"/></linearGradient>';
    s += '<linearGradient id="' + gid + 'Fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + fur1 + '"/><stop offset="1" stop-color="' + fur2 + '"/></linearGradient>';
    s += '</defs>';
    s += '<rect width="120" height="132" fill="url(#' + gid + 'Bg)"/>';
    s += '<circle cx="14" cy="16" r="22" fill="#ffffff" opacity=".55"/>';
    s += '<circle cx="108" cy="114" r="26" fill="#ffffff" opacity=".4"/>';
    s += '<ellipse cx="60" cy="140" rx="46" ry="41" fill="' + fur2 + '"/>';
    s += '<ellipse cx="60" cy="121" rx="17" ry="15" fill="' + (kero ? '#fff2de' : '#ffffff') + '"/>';
    s += '<path d="M33 107q27 17 54 0" fill="none" stroke="' + (kero ? '#ff9fbc' : '#9fd2f2') + '" stroke-width="4" stroke-linecap="round"/>';
    s += '<circle cx="60" cy="117" r="4.4" fill="#ffd166" stroke="#e6b13a" stroke-width="1"/>';
    if (kero) {
      s += '<path d="M37 55C29 45 23 32 25 25c2-7 11-6 17 5 4 7 7 17 8 25z" fill="' + fur2 + '" stroke="' + line + '" stroke-width=".8"/>';
      s += '<path d="M37.5 52C31.5 44 27.5 35 29 30c1.5-5 7.5-4 11.5 4 3 6 5 13 5.5 18z" fill="' + ear2 + '" opacity=".9"/>';
      s += '<path d="M83 55C91 45 97 32 95 25c-2-7-11-6-17 5-4 7-7 17-8 25z" fill="' + fur2 + '" stroke="' + line + '" stroke-width=".8"/>';
      s += '<path d="M82.5 52C88.5 44 92.5 35 91 30c-1.5-5-7.5-4-11.5 4-3 6-5 13-5.5 18z" fill="' + ear2 + '" opacity=".9"/>';
    }
    s += '<ellipse cx="60" cy="66" rx="34" ry="32" fill="url(#' + gid + 'Fur)"/>';
    if (!kero) {
      /* 말티즈 — 양옆으로 내려온 귀 + 볼 옆까지 내려온 단발머리 털 */
      s += '<ellipse cx="31" cy="74" rx="8.4" ry="20" fill="#ffffff"/>';
      s += '<ellipse cx="89" cy="74" rx="8.4" ry="20" fill="#ffffff"/>';
      s += '<path d="M27 62c0-16 15-27 33-27s33 11 33 27" fill="none" stroke="' + line + '" stroke-width=".8" opacity=".75"/>';
      s += '<path d="M36 50c-8 4-12 13-12 21 0 6 4 9 7 6 2-2 1-8 2-13 1-5 3-9 7-11z" fill="' + fur2 + '" stroke="' + line + '" stroke-width=".8"/>';
      s += '<path d="M84 50c8 4 12 13 12 21 0 6-4 9-7 6-2-2-1-8-2-13-1-5-3-9-7-11z" fill="' + fur2 + '" stroke="' + line + '" stroke-width=".8"/>';
    }
    s += '<ellipse cx="37" cy="77" rx="7" ry="4.4" fill="#ffb3c0" opacity=".42"/>';
    s += '<ellipse cx="83" cy="77" rx="7" ry="4.4" fill="#ffb3c0" opacity=".42"/>';
    s += '<ellipse cx="60" cy="79" rx="18" ry="13" fill="' + (kero ? '#fff8ea' : '#fffdfe') + '"/>';
    s += '<ellipse cx="47" cy="59" rx="5.2" ry="5.9" fill="#3b2f2b"/>';
    s += '<circle cx="45.4" cy="56.8" r="1.7" fill="#ffffff"/>';
    s += '<ellipse cx="73" cy="59" rx="5.2" ry="5.9" fill="#3b2f2b"/>';
    s += '<circle cx="71.4" cy="56.8" r="1.7" fill="#ffffff"/>';
    s += '<ellipse cx="60" cy="71.5" rx="6" ry="4.6" fill="#4a3a33"/>';
    s += '<ellipse cx="58.2" cy="70" rx="1.6" ry="1.2" fill="#ffffff" opacity=".8"/>';
    s += '<path d="M52 79.5q8 7 16 0" fill="none" stroke="#8a5c4a" stroke-width="2.2" stroke-linecap="round"/>';
    s += '<path d="M60 84v4" stroke="#8a5c4a" stroke-width="1.6" stroke-linecap="round"/>';
    if (!kero) {
      s += '<g><path d="M60 30c-5.4-5-12.6-6-13.6-1s8 6.2 13.6 1z" fill="#ffb3c9"/>'
        + '<path d="M60 30c5.4-5 12.6-6 13.6-1s-8 6.2-13.6 1z" fill="#ffb3c9"/>'
        + '<circle cx="60" cy="30" r="2.6" fill="#ff8fb0"/></g>';
    } else {
      s += '<path d="M58 34c-2-4-5.6-6.4-8-6 1 3 3.4 5.6 8 6z" fill="#f3c78c"/>';
      s += '<path d="M60 33c0-4.4 1.6-7.6 4-7.6 0 3.4-1.2 6.4-4 7.6z" fill="#f3c78c"/>';
    }
    s += '</svg>';
    return s;
  }

  function ppRow(label, value) {
    return '<div class="pp-row"><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>';
  }
  function ppRowReg(regNo) {
    var v = String(regNo || '').trim();
    return '<div class="pp-row pp-row-reg"><dt>동물등록번호</dt><dd>' + esc(v || '—') + '</dd></div>';
  }

  /* 특별한 일정 이름에 keyword가 들어간 첫 일정 — 구충제·심장사상충약 연동 */
  function specialByKeyword(keywords) {
    var list = state.specials || [];
    for (var i = 0; i < list.length; i++) {
      var t = String(list[i].title || '');
      for (var j = 0; j < keywords.length; j++) {
        if (t.indexOf(keywords[j]) >= 0) return list[i];
      }
    }
    return null;
  }
  function specialNextKey(sp) {
    if (!sp || !sp.start) return '';
    return sp.repeatMonths ? (nextOccurrence(sp) || '') : sp.start;
  }
  function dewormNextKey() { return specialNextKey(specialByKeyword(['구충제'])); }
  function heartNextKey() { return specialNextKey(specialByKeyword(['심장사상충', '사상충'])); }

  /* 부산 모기 소식 — data.json의 mosquito 상태를 먼저 보고, 없으면 계절로 판단해요 */
  function mosquitoStatus() {
    var src = (fortuneData && typeof fortuneData === 'object') ? fortuneData : {};
    var m = (src.mosquito && typeof src.mosquito === 'object') ? src.mosquito : {};
    var active = false;
    if (typeof m.active === 'boolean') active = m.active;
    else if (typeof m.mosquitoActive === 'boolean') active = m.mosquitoActive;
    else if (typeof src.mosquitoActive === 'boolean') active = src.mosquitoActive;
    else if (typeof src.mosquitoAlert === 'boolean') active = src.mosquitoAlert;
    var note = String(m.note || src.mosquitoNote || '');
    var month = new Date().getMonth() + 1;
    return { active: active, note: note, offSeason: (month >= 12 || month <= 3) };
  }

  function petSexBadge() {
    return '<span class="pp-sex" title="여아" aria-label="여아">\u2640</span>';
  }

  function ppNextHtml(nextKey, sub) {
    return '<div class="pp-next"><span class="pp-next-label">다음 예정</span>'
      + '<b class="pp-next-date">' + esc(shortDate(nextKey)) + '</b>'
      + (sub ? '<span class="pp-next-sub">' + esc(sub) + '</span>' : '') + '</div>';
  }

  /* 여권 아래 약 칸 — 따로 적는 기록 없이 특별한 일정과만 맞춰 보여 줘요 */
  function petTrackHtml(pet, kind, label) {
    var html = '<div class="pp-track' + (kind === 'heart' ? ' pp-track-heart' : ' pp-track-deworm') + '">';
    html += '<div class="pp-track-head"><span class="pp-track-name">' + esc(label) + '</span></div>';

    if (kind === 'deworm') {
      /* 특별한 일정의 '구충제' 날짜와 같은 다음 예정을 보여 줘요 */
      var nextKey = dewormNextKey();
      if (nextKey) html += ppNextHtml(nextKey, '');
    } else {
      /* 심장사상충약 — 특별한 일정에 '심장사상충'이 올라오면 그 날짜를,
         아직 없으면 부산 모기 시즌 안내를 보여 줘요 */
      var heartKey = heartNextKey();
      if (heartKey) {
        html += ppNextHtml(heartKey, '특별한 일정과 함께 맞춰져요');
      } else {
        var mo = mosquitoStatus();
        if (mo.active) {
          html += '<div class="pp-mosquito on">🦟 부산 모기 출현! 심장사상충약 급여를 시작하세요</div>';
        } else if (mo.offSeason) {
          html += '<div class="pp-mosquito">모기 비활동기 · 부산 모기 소식 뜨면 급여 시작 알려 드려요</div>';
        } else {
          html += '<div class="pp-mosquito season">모기 시즌이에요 · 한 달에 한 번 급여일을 챙겨요</div>';
        }
      }
    }

    html += '</div>';
    return html;
  }

  function passportCardHtml(pet) {
    var p = petOf(pet);
    var kero = pet !== 'vero';
    var age = petAgeText(pet);
    var html = '<article class="pp-card' + (kero ? ' kero' : ' vero') + '">';
    html += '<div class="pp-band"><span class="pp-band-title">PET PASSPORT</span>'
      + '<span class="pp-band-code">' + (kero ? 'KERO' : 'BERO') + '</span></div>';
    html += '<div class="pp-main">';
    html += '<div class="pp-photo">' + petPhotoSvg(pet) + '<span class="pp-photo-cap">' + esc(petName(pet)) + '</span></div>';
    html += '<div class="pp-info">';
    html += '<div class="pp-name-row"><h3 class="pp-name">' + esc(petName(pet)) + '</h3>'
      + '<span class="pp-species">' + (kero ? '믹스견' : '말티즈') + '</span>'
      + petSexBadge()
      + '<button class="pp-edit" data-act="pp-edit" data-pet="' + pet + '" aria-label="' + esc(petName(pet)) + ' 정보 수정">✎</button></div>';
    html += '<dl class="pp-rows">';
    html += '<div class="pp-row-pair">' + ppRow('나이', age || '아직 몰라요') + ppRow('생일', p.birth ? shortDate(p.birth) : '—') + '</div>';
    html += ppRowReg(p.regNo);
    html += ppRow('몸무게', p.weight ? p.weight + 'kg' : '—');
    html += ppRow('사이즈', p.size || '—');
    html += ppRow('특이사항', p.note || '—');
    html += '</dl>';
    html += '</div>';
    html += '</div>';
    html += petTrackHtml(pet, 'deworm', '구충제약');
    html += petTrackHtml(pet, 'heart', '심장사상충약');
    html += '<div class="pk-note pp-note ' + (kero ? 'kero-note' : 'vero-note') + '">' + petNoteHtml(pet) + '</div>';
    html += '</article>';
    return html;
  }

  /* 케로·베로 카드 맨 아래 한 줄 — ✎ 수정 창에서 직접 적고 저장해요 */
  function petNoteHtml(pet) {
    var p = petOf(pet);
    var memo = String(p.memo || '').replace(/\s+/g, ' ').trim();
    if (memo) return esc(memo);
    return '<span class="pp-note-ph">✎ 로 오늘의 한 줄을 적어 보세요</span>';
  }

  function renderPassport() {
    var body = $('#passport-body');
    if (!body) return;
    var doctor = '';
    var panel = '';
    try {
      if (window.KH) {
        if (KH.passportDoctorHtml) doctor = KH.passportDoctorHtml();
        panel = '<div id="dept-panel-passport" class="dept-panel-host"></div>';
      }
    } catch (e) { /* 무시 */ }
    body.innerHTML = panel + doctor + passportCardHtml('kero') + passportCardHtml('vero') + peanutCardHtml();
    try { if (window.KH && KH.paintDeptPanels) KH.paintDeptPanels(); } catch (e) { /* 무시 */ }
  }

  /* ---------- 땅콩 — 옅은 크림베지 단모 치와와, 무지개다리를 건넌 아이 ---------- */
  function peanutPhotoSvg() {
    var fur1 = '#fffaf0';
    var fur2 = '#f2dfc0';
    var line = '#cba87a';
    var s = '<svg class="pp-photo-svg" viewBox="0 0 120 132" role="img" aria-label="땅콩 증명사진">';
    s += '<defs>';
    s += '<linearGradient id="ppPBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#fff2dd"/></linearGradient>';
    s += '<linearGradient id="ppPFur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + fur1 + '"/><stop offset="1" stop-color="' + fur2 + '"/></linearGradient>';
    s += '</defs>';
    s += '<rect width="120" height="132" fill="url(#ppPBg)"/>';
    s += '<circle cx="14" cy="16" r="22" fill="#ffffff" opacity=".55"/>';
    s += '<circle cx="108" cy="114" r="26" fill="#ffffff" opacity=".4"/>';
    s += '<ellipse cx="60" cy="140" rx="46" ry="41" fill="' + fur2 + '"/>';
    s += '<ellipse cx="60" cy="121" rx="16" ry="14" fill="#fffaf0"/>';
    s += '<path d="M34 108q26 16 52 0" fill="none" stroke="#f3d7a8" stroke-width="4" stroke-linecap="round"/>';
    /* 쫑긋한 큰 귀 · 둥근 이마 — 단모 치와와 */
    s += '<path d="M42 54C34 44 21 18 16 5c-1-3 4-6 7-3 9 9 20 30 24 42 2 6-2 11-5 10z" fill="' + fur2 + '" stroke="' + line + '" stroke-width="1"/>';
    s += '<path d="M40 47C34 37 25 20 22 12c-1-2 2-3 4-1 6 7 14 23 17 31 1 3-1 6-3 5z" fill="#f6cfc4" opacity=".95"/>';
    s += '<path d="M78 54C86 44 99 18 104 5c1-3-4-6-7-3-9 9-20 30-24 42-2 6 2 11 5 10z" fill="' + fur2 + '" stroke="' + line + '" stroke-width="1"/>';
    s += '<path d="M80 47C86 37 95 20 98 12c1-2-2-3-4-1-6 7-14 23-17 31-1 3 1 6 3 5z" fill="#f6cfc4" opacity=".95"/>';
    s += '<ellipse cx="60" cy="66" rx="33" ry="31" fill="url(#ppPFur)"/>';
    s += '<path d="M45 44c4-7 11-11 15-11s11 4 15 11" fill="none" stroke="#fffdf7" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>';
    s += '<ellipse cx="37" cy="77" rx="6.6" ry="4.2" fill="#ffb3c0" opacity=".4"/>';
    s += '<ellipse cx="83" cy="77" rx="6.6" ry="4.2" fill="#ffb3c0" opacity=".4"/>';
    s += '<ellipse cx="60" cy="80" rx="15" ry="11" fill="#fffaf0"/>';
    s += '<ellipse cx="46.5" cy="60" rx="7.4" ry="8.2" fill="#3b2f2b"/>';
    s += '<circle cx="44.2" cy="57" r="2.5" fill="#ffffff"/>';
    s += '<ellipse cx="73.5" cy="60" rx="7.4" ry="8.2" fill="#3b2f2b"/>';
    s += '<circle cx="71.2" cy="57" r="2.5" fill="#ffffff"/>';
    s += '<ellipse cx="60" cy="73" rx="5" ry="3.8" fill="#4a3a33"/>';
    s += '<ellipse cx="58.4" cy="71.8" rx="1.4" ry="1.1" fill="#ffffff" opacity=".8"/>';
    s += '<path d="M53 80.5q7 6 14 0" fill="none" stroke="#8a5c4a" stroke-width="2.1" stroke-linecap="round"/>';
    s += '<path d="M60 84.6v3.4" stroke="#8a5c4a" stroke-width="1.5" stroke-linecap="round"/>';
    s += '</svg>';
    return s;
  }

  /* 안드로이드는 설치된 '별꾹' 앱으로, 그 외 기기는 웹으로 열어요 */
  var PEANUT_WEB = 'https://starkkuk.com/';
  function openPeanut() {
    var intent = 'intent://#Intent;package=com.kkoristar.memorial;S.browser_fallback_url=' + encodeURIComponent(PEANUT_WEB) + ';end';
    if (/Android/i.test(navigator.userAgent)) {
      window.location.href = intent;
      return;
    }
    /* 폰·PC 모두에서 새 창이 확실히 열리도록 링크를 직접 눌러 줘요 */
    try {
      var a = document.createElement('a');
      a.href = PEANUT_WEB;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      if (a.parentNode) a.parentNode.removeChild(a);
    } catch (e) {
      window.location.href = PEANUT_WEB;
    }
  }

  /* 땅콩 카드 맨 아래 한 줄 — ✎ 수정 창에서 사용자가 직접 고쳐 저장할 수 있어요 */
  function peanutNoteText() {
    var p = petOf('peanut');
    var memo = String(p.memo || '').replace(/\s+/g, ' ').trim();
    if (memo) return memo;
    return petName('peanut') + '이는 무지개다리를 건너 별에서 쉬고 있어요. 사진을 누르면 추모 앱 별꾹이 열려요.';
  }

  function peanutCardHtml() {
    var p = petOf('peanut');
    var name = petName('peanut');
    var breed = p.breed || '단모 치와와';
    var age = petAgeText('peanut');
    var html = '<article class="pp-card peanut pk-card">';
    html += '<div class="pp-band pk-band"><span class="pp-band-title">PET PASSPORT</span>'
      + '<span class="pp-band-code">PEANUT</span></div>';
    html += '<div class="pp-main">';
    html += '<button type="button" class="pp-photo pk-photo" data-act="open-peanut" aria-label="' + esc(name) + ' 사진 · 별꾹 앱 열기">'
      + peanutPhotoSvg() + '<span class="pp-photo-cap">' + esc(name) + '</span></button>';
    html += '<div class="pp-info">';
    html += '<div class="pp-name-row"><h3 class="pp-name">' + esc(name) + '</h3>'
      + '<span class="pp-species">' + esc(breed) + '</span>'
      + petSexBadge()
      + '<button class="pp-edit" data-act="pp-edit" data-pet="peanut" aria-label="' + esc(name) + ' 정보 수정">✎</button></div>';
    html += '<dl class="pp-rows">';
    html += '<div class="pp-row-pair">' + ppRow('나이', age || '아직 몰라요') + ppRow('생일', p.birth ? shortDate(p.birth) : '—') + '</div>';
    html += ppRowReg(p.regNo);
    html += ppRow('몸무게', p.weight ? p.weight + 'kg' : '—');
    html += ppRow('사이즈', p.size || '—');
    html += ppRow('특이사항', p.note || '—');
    html += '</dl>';
    html += '</div>';
    html += '</div>';
    html += '<div class="pk-note">' + esc(peanutNoteText()) + '</div>';
    html += '</article>';
    return html;
  }

  function openPassport() {
    if (!passportEl) return;
    var wasHidden = passportEl.hidden;
    passportEl.hidden = false;
    document.body.style.overflow = 'hidden';
    renderPassport();
    if (wasHidden) ovPush('passport');
  }

  function hidePassport() {
    if (passportEl) passportEl.hidden = true;
    var sheetOpen = !!(sheet && !sheet.hidden);
    var dayOpen = !!(daySheetDate && daySheet && !daySheet.hidden);
    document.body.style.overflow = (sheetOpen || dayOpen) ? 'hidden' : '';
  }

  function closePassport() {
    var top = ovStack[ovStack.length - 1];
    if (top && top.kind === 'passport') { ovPopTop(); return; }
    hidePassport();
  }

  function openPetEdit(pet) {
    var p = petOf(pet);
    var isPeanut = pet === 'peanut';
    var fields = [
      { name: 'name', label: '이름', type: 'text', value: p.name }
    ];
    if (isPeanut) {
      fields.push({ name: 'breed', label: '견종', type: 'text', value: p.breed || '단모 치와와', placeholder: '예) 단모 치와와' });
    }
    fields = fields.concat([
      { name: 'birth', label: '생일 (선택)', type: 'date', value: p.birth },
      { name: 'regNo', label: '동물등록번호', type: 'text', value: p.regNo || '', placeholder: '예: 410100012345678' },
      { name: 'weight', label: '몸무게 (kg)', type: 'text', value: p.weight, placeholder: '예) 6.0' },
      { name: 'size', label: '사이즈', type: 'text', value: p.size, placeholder: '예) 등길이 30cm · 가슴둘레 40cm' },
      { name: 'note', label: '특이사항 (한 줄)', type: 'text', value: p.note, placeholder: '예) 닭고기 알레르기 · OO동물병원' }
    ]);
    fields.push({
      name: 'memo', label: '카드 맨 아래 문구', type: 'textarea', value: p.memo || '',
      placeholder: isPeanut
        ? petName('peanut') + '이는 무지개다리를 건너 별에서 쉬고 있어요. 사진을 누르면 추모 앱 별꾹이 열려요.'
        : petName(pet) + '의 오늘을 한 줄로 남겨 보세요.'
    });
    openSheet({
      title: petName(pet) + ' 정보 수정',
      fields: fields,
      onSubmit: function (v) {
        p.name = String(v.name || '').trim().slice(0, 20) || (pet === 'vero' ? '베로' : (isPeanut ? '땅콩' : '케로'));
        if (isPeanut) p.breed = String(v.breed || '').trim().slice(0, 20) || '단모 치와와';
        p.birth = /^\d{4}-\d{2}-\d{2}$/.test(String(v.birth || '')) ? v.birth : '';
        p.regNo = String(v.regNo || '').trim().slice(0, 30);
        p.weight = String(v.weight || '').trim().slice(0, 12);
        p.size = String(v.size || '').trim().slice(0, 60);
        p.note = String(v.note || '').trim().slice(0, 80);
        p.memo = String(v.memo || '').replace(/\s+/g, ' ').trim().slice(0, 120);
        save();
        renderPassport();
        try { if (typeof kkPopIsOpen === 'function' && kkPopIsOpen()) kkPopRepaint(); } catch (e) { /* 무시 */ }
        toast(petName(pet) + ' 정보를 저장했어요');
      }
    });
  }

  /* ---------------------------------------------------------
     6-1. 1번 방 달력 — 일~토 가로 · 공휴일/기념일/내 기록
  --------------------------------------------------------- */
  /* 공용 데이터(대한민국 법정 공휴일·주요 기념일)만 넣어요.
     사용자의 생일·일정 같은 개인 기록은 localStorage(state.calendarNotes)에만 둡니다. */
  var KR_HOLIDAYS = {
    /* 2026년 */
    '2026-01-01': '신정',
    '2026-02-16': '설날 연휴',
    '2026-02-17': '설날',
    '2026-02-18': '설날 연휴',
    '2026-03-01': '삼일절',
    '2026-03-02': '삼일절 대체공휴일',
    '2026-05-01': '노동절',
    '2026-05-05': '어린이날',
    '2026-05-24': '부처님오신날',
    '2026-05-25': '부처님오신날 대체공휴일',
    '2026-06-03': '지방선거일',
    '2026-06-06': '현충일',
    '2026-07-17': '제헌절',
    '2026-08-15': '광복절',
    '2026-08-17': '광복절 대체공휴일',
    '2026-09-24': '추석 연휴',
    '2026-09-25': '추석',
    '2026-09-26': '추석 연휴',
    '2026-10-03': '개천절',
    '2026-10-05': '개천절 대체공휴일',
    '2026-10-09': '한글날',
    '2026-12-25': '크리스마스',
    /* 2027년 */
    '2027-01-01': '신정',
    '2027-02-06': '설날 연휴',
    '2027-02-07': '설날',
    '2027-02-08': '설날 연휴',
    '2027-02-09': '설날 대체공휴일',
    '2027-03-01': '삼일절',
    '2027-05-01': '노동절',
    '2027-05-03': '노동절 대체공휴일',
    '2027-05-05': '어린이날',
    '2027-05-13': '부처님오신날',
    '2027-06-06': '현충일',
    '2027-07-17': '제헌절',
    '2027-07-19': '제헌절 대체공휴일',
    '2027-08-15': '광복절',
    '2027-08-16': '광복절 대체공휴일',
    '2027-09-14': '추석 연휴',
    '2027-09-15': '추석',
    '2027-09-16': '추석 연휴',
    '2027-10-03': '개천절',
    '2027-10-04': '개천절 대체공휴일',
    '2027-10-09': '한글날',
    '2027-10-11': '한글날 대체공휴일',
    '2027-12-25': '크리스마스',
    '2027-12-27': '크리스마스 대체공휴일'
  };

  /* 해마다 같은 날짜의 기념일 */
  var FIXED_ANNIV = [
    ['02-14', '발렌타인데이'],
    ['03-14', '화이트데이'],
    ['05-08', '어버이날'],
    ['05-15', '스승의날'],
    ['11-11', '빼빼로데이']
  ];

  /* ---------- 고른 칸칸이 색 하나로 배경 · 형광펜 · 글자색을 만들어요 ---------- */
  function colorRgb(h) {
    var s = String(h || '').replace('#', '').trim();
    if (s.length === 3) s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
    var n = parseInt(s, 16);
    if (s.length !== 6 || isNaN(n)) return { r: 255, g: 208, b: 224 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function clampByte(n) { return Math.max(0, Math.min(255, Math.round(n))); }
  function rgbaOf(h, a) {
    var c = colorRgb(h);
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')';
  }
  function colorLum(h) {
    var c = colorRgb(h);
    return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  }
  function inkOf(h) {
    if (colorLum(h) < 0.56) return '#ffffff';
    var c = colorRgb(h);
    return 'rgb(' + clampByte(c.r * 0.36 + 40) + ',' + clampByte(c.g * 0.33 + 32) + ',' + clampByte(c.b * 0.36 + 36) + ')';
  }
  /* 저장된 색이 #rrggbb 인지, 예전 이름(pink)인지 확인해 하나의 HEX로 맞춰요 */
  function normCalColor(v) {
    var s = String(v || '').trim().toLowerCase();
    if (/^#[0-9a-f]{6}$/.test(s)) return s;
    if (/^#[0-9a-f]{3}$/.test(s)) {
      return '#' + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2) + s.charAt(3) + s.charAt(3);
    }
    if (LEGACY_CAL_COLORS[s]) return LEGACY_CAL_COLORS[s];
    return CAL_DEFAULT_COLOR;
  }
  function calColorOf(n) {
    var hex = normCalColor(n && n.color);
    return {
      hex: hex, bg: hex,
      soft: rgbaOf(hex, 0.34),
      band: rgbaOf(hex, 0.62),
      ink: inkOf(hex)
    };
  }

  /* 그날의 공휴일 · 기념일 (공용) */
  function builtinOn(k) {
    var out = [];
    if (KR_HOLIDAYS[k]) out.push({ kind: '공휴일', name: KR_HOLIDAYS[k] });
    var md = k.slice(5);
    for (var i = 0; i < FIXED_ANNIV.length; i++) {
      if (FIXED_ANNIV[i][0] === md) out.push({ kind: '기념일', name: FIXED_ANNIV[i][1] });
    }
    return out;
  }

  /* 그날에 걸린 '특별한 일정' (반복 일정 포함) — '달력에 표시'를 끈 일정은 달력에서 빼요 */
  function specialsOnDate(k) {
    var out = [];
    state.specials.forEach(function (s) {
      if (!s || !s.start) return;
      if (s.showOnCalendar === false) return;
      if (s.repeatMonths) {
        var gap = Number(s.repeatMonths) || 0;
        if (!gap) return;
        var d0 = parseKey(s.start);
        var d1 = parseKey(k);
        var months = (d1.getFullYear() - d0.getFullYear()) * 12 + (d1.getMonth() - d0.getMonth());
        if (months < 0) return;
        var idx = Math.floor(months / gap);
        for (var i = Math.max(0, idx - 1); i <= idx + 1; i++) {
          if (addMonthsKey(s.start, i * gap, d0.getDate()) === k) { out.push(s); return; }
        }
      } else {
        var end = s.end || s.start;
        if (k >= s.start && k <= end) out.push(s);
      }
    });
    return out;
  }

  /* ---------- 기록 반복주기 (반복 없음 · 매주 · 매월 · 3개월마다 · 매년) ---------- */
  function calRepeatGap(rep) {
    if (rep === 'monthly') return 1;
    if (rep === 'quarterly') return 3;
    if (rep === 'yearly') return 12;
    return 0;
  }
  function normCalRepeat(v) {
    for (var i = 0; i < CAL_REPEATS.length; i++) if (CAL_REPEATS[i].value === v) return v;
    return 'none';
  }
  function calRepeatLabel(v) {
    var r = normCalRepeat(v);
    for (var i = 0; i < CAL_REPEATS.length; i++) if (CAL_REPEATS[i].value === r) return CAL_REPEATS[i].label;
    return '반복 없음';
  }
  /* k 가 기록의 '한 번 시작하는 날'인지 */
  function noteStartsOn(n, k) {
    if (!n || !n.start || k < n.start) return false;
    var rep = normCalRepeat(n.repeat);
    if (rep === 'none') return k === n.start;
    var d0 = parseKey(n.start);
    var dk = parseKey(k);
    var anchor = d0.getDate();
    if (rep === 'weekly') return diffDays(n.start, k) % 7 === 0;
    var months = (dk.getFullYear() - d0.getFullYear()) * 12 + (dk.getMonth() - d0.getMonth());
    var gap = calRepeatGap(rep);
    if (!gap || months % gap !== 0) return false;
    var lastDay = new Date(dk.getFullYear(), dk.getMonth() + 1, 0).getDate();
    return dk.getDate() === Math.min(anchor, lastDay);
  }
  /* k 가 기록의 기간(시작일~종료일) 안인지 — 반복이면 그어진 날들 모두 */
  function noteCoversOn(n, k) {
    if (!n || !n.start) return false;
    var len = Math.max(0, diffDays(n.start, n.end || n.start));
    if (len > 400) len = 400;
    for (var i = 0; i <= len; i++) {
      if (noteStartsOn(n, dayKey(addDays(parseKey(k), -i)))) return true;
    }
    return false;
  }
  /* 반복 기록이 달력 칸들을 그리는 범위 안에서 시작하는 날들 */
  function noteStartsInWindow(n, fromKey, toKey) {
    var out = [];
    if (!n || !n.start) return out;
    if (fromKey > toKey) return out;
    var rep = normCalRepeat(n.repeat);
    var d0 = parseKey(n.start);
    var anchor = d0.getDate();
    var guard = 0;
    if (rep === 'none') {
      if (n.start >= fromKey && n.start <= toKey) out.push(n.start);
      return out;
    }
    if (rep === 'weekly') {
      var cur = n.start;
      if (cur < fromKey) {
        var jump = Math.floor(diffDays(cur, fromKey) / 7);
        cur = dayKey(addDays(parseKey(cur), jump * 7));
        if (cur < fromKey) cur = dayKey(addDays(parseKey(cur), 7));
      }
      while (cur <= toKey && guard < 400) { out.push(cur); cur = dayKey(addDays(parseKey(cur), 7)); guard++; }
      return out;
    }
    var gap = calRepeatGap(rep);
    var idx = 0;
    if (fromKey > n.start) {
      var months = (parseKey(fromKey).getFullYear() - d0.getFullYear()) * 12 + (parseKey(fromKey).getMonth() - d0.getMonth());
      idx = Math.floor(months / gap) - 1;
      if (idx < 0) idx = 0;
    }
    while (guard < 400) {
      var startKey = addMonthsKey(n.start, idx * gap, anchor);
      guard++;
      if (startKey > toKey) break;
      if (startKey >= fromKey && startKey >= n.start) out.push(startKey);
      idx++;
    }
    return out;
  }

  /* 그날에 걸린 내 기록 — 시작일~종료일 사이면 모두 나오고, 반복주기에 맞춰 되풀이돼요 */
  function notesOnDate(k) {
    return (state.calendarNotes || []).filter(function (n) {
      if (!n || !n.start) return false;
      return noteCoversOn(n, k);
    });
  }

  function calNoteById(id) {
    var list = state.calendarNotes || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  var calYear = new Date().getFullYear();
  var calMonth = new Date().getMonth();
  var calMinYear = 2025;
  var calMaxYear = 2028;
  /* 좌우로 밀어 달을 바꿀 때 넘어가는 방향 (next · prev) */
  var calSlideClass = '';

  function calShift(delta) {
    var y = calYear;
    var m = calMonth + delta;
    y += Math.floor(m / 12);
    m = ((m % 12) + 12) % 12;
    if (y < calMinYear) { y = calMinYear; m = 0; }
    if (y > calMaxYear) { y = calMaxYear; m = 11; }
    calYear = y;
    calMonth = m;
    renderRoom1();
  }

  /* ---------- 달력 좌우로 밀어 달 바꾸기 (터치·마우스 가로 45px) ---------- */
  var calSwipe = null;
  var calSwipeIgnoreClick = 0;
  var ledgerSlideClass = '';

  document.addEventListener('pointerdown', function (e) {
    var card = e.target.closest ? e.target.closest('.cal-card, .ld-cal') : null;
    if (!card) return;
    if (e.button !== undefined && e.button > 0) return;
    calSwipe = { card: card, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
  });

  document.addEventListener('pointermove', function (e) {
    if (!calSwipe || e.pointerId !== calSwipe.id) return;
    var dx = e.clientX - calSwipe.x;
    var dy = e.clientY - calSwipe.y;
    calSwipe.dx = dx;
    calSwipe.dy = dy;
    if (Math.abs(dx) < 10 || Math.abs(dx) <= Math.abs(dy)) return;
    if (e.cancelable) e.preventDefault();
    calSwipe.card.classList.add('swiping');
    calSwipe.card.style.transform = 'translateX(' + Math.max(-64, Math.min(64, dx * 0.34)) + 'px)';
  }, { passive: false });

  function calSwipeEnd(e) {
    if (!calSwipe) return;
    if (e && e.pointerId !== undefined && e.pointerId !== calSwipe.id) return;
    var s = calSwipe;
    calSwipe = null;
    s.card.classList.remove('swiping');
    s.card.style.transform = '';
    if (Math.abs(s.dx) >= 45 && Math.abs(s.dx) > Math.abs(s.dy)) {
      calSwipeIgnoreClick = Date.now();
      var dir = s.dx < 0 ? 1 : -1;
      if (s.card.classList.contains('ld-cal')) {
        /* 가계부 지출 달력도 좌우로 밀어 지난달·다음달 (연간은 그대로) */
        if (ledgerMode !== 'year') ledgerShift(dir);
      } else {
        calSlideClass = dir > 0 ? 'slide-next' : 'slide-prev';
        calShift(dir);
      }
    }
  }
  document.addEventListener('pointerup', calSwipeEnd);
  document.addEventListener('pointercancel', calSwipeEnd);

  /* 밀고 난 뒤 손을 떼면 날짜 칸이 눌리지 않게 */
  document.addEventListener('click', function (e) {
    if (!calSwipeIgnoreClick) return;
    if (Date.now() - calSwipeIgnoreClick > 420) { calSwipeIgnoreClick = 0; return; }
    calSwipeIgnoreClick = 0;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  function dayAria(k) {
    var dt = parseKey(k);
    var parts = [(dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 ' + DAY_WORDS[dt.getDay()] + '요일'];
    builtinOn(k).forEach(function (it) { parts.push(it.name); });
    var sp = specialsOnDate(k);
    if (sp.length) parts.push('특별한 일정 ' + sp.length + '개');
    var nt = notesOnDate(k);
    if (nt.length) parts.push('내 기록 ' + nt.length + '개');
    return parts.join(', ');
  }

  /* 달력에 형광펜 띠로 이어 그릴 기간 항목 — 내 기록(반복 포함) + 여러 날 특별한 일정 */
  function calRangeItems(fromKey, toKey) {
    var out = [];
    (state.calendarNotes || []).forEach(function (n) {
      if (!n || !n.start) return;
      var c = calColorOf(n);
      var len = Math.max(0, diffDays(n.start, n.end || n.start));
      if (len > 400) len = 400;
      noteStartsInWindow(n, fromKey, toKey).forEach(function (sKey) {
        var eKey = dayKey(addDays(parseKey(sKey), len));
        out.push({
          key: 'note-' + n.id + '-' + sKey, kind: 'note', id: n.id, title: n.title || '기록',
          start: sKey, end: eKey,
          soft: c.soft, band: c.band, ink: c.ink
        });
      });
    });
    (state.specials || []).forEach(function (s) {
      if (!s || !s.start) return;
      if (s.showOnCalendar === false) return;
      var end = s.end || s.start;
      if (end === s.start) return; /* 하루짜리 일정은 지금처럼 라벨·점으로 보여요 */
      if (end < fromKey || s.start > toKey) return;
      out.push({
        key: 'sp-' + s.id, kind: 'special', id: s.id, title: s.title || '일정',
        start: s.start, end: end,
        soft: 'rgba(255,175,205,.22)', band: 'rgba(255,168,200,.42)', ink: '#a95f78'
      });
    });
    return out;
  }

  /* 겹치는 기간도 줄이 엉키지 않도록 위에서부터 빈 줄(lane)을 잡아요 */
  function calLaneMap(items) {
    var MAX_LANES = 3;
    var sorted = items.slice().sort(function (a, b) {
      if (a.start !== b.start) return a.start < b.start ? -1 : 1;
      if (a.end !== b.end) return a.end < b.end ? -1 : 1;
      return a.key < b.key ? -1 : 1;
    });
    var laneEnds = [];
    sorted.forEach(function (it) {
      var lane = -1;
      for (var i = 0; i < MAX_LANES; i++) {
        if (!laneEnds[i] || laneEnds[i] < it.start) { lane = i; break; }
      }
      it.lane = lane;
      if (lane >= 0) laneEnds[lane] = it.end;
    });
    return sorted;
  }

  function renderCalendar() {
    var y = calYear;
    var m = calMonth;
    var startDow = new Date(y, m, 1).getDay();
    var lastDay = new Date(y, m + 1, 0).getDate();
    var tk = todayKey();
    var now = new Date();
    var isThisMonth = (y === now.getFullYear() && m === now.getMonth());
    var gridFrom = dayKey(addDays(new Date(y, m, 1), -startDow));
    var gridTo = dayKey(addDays(new Date(y, m, lastDay), 6));
    var ranges = calLaneMap(calRangeItems(gridFrom, gridTo));
    var slide = calSlideClass ? ' ' + calSlideClass : '';
    calSlideClass = '';
    var html = '<div class="cal-card' + slide + '" aria-label="월간 달력">';

    html += '<div class="cal-head">';
    html += '<button class="cal-nav" data-act="cal-prev" aria-label="이전 달">&#8249;</button>';
    html += '<div class="cal-month"><b>' + y + '</b>년 ' + (m + 1) + '월</div>';
    html += '<button class="cal-nav" data-act="cal-next" aria-label="다음 달">&#8250;</button>';
    html += '<button class="cal-today' + (isThisMonth ? ' on' : '') + '" data-act="cal-today">오늘</button>';
    html += '</div>';

    html += '<div class="cal-dow">';
    DAY_WORDS.forEach(function (w) { html += '<span>' + w + '</span>'; });
    html += '</div>';

    html += '<div class="cal-grid">';
    for (var b = 0; b < startDow; b++) html += '<span class="cal-blank" aria-hidden="true"></span>';

    for (var d = 1; d <= lastDay; d++) {
      var k = dayKey(new Date(y, m, d));
      var dow = (startDow + d - 1) % 7;
      var hol = KR_HOLIDAYS[k] || '';
      var items = builtinOn(k);
      var sp = specialsOnDate(k);
      var nt = notesOnDate(k);
      var cls = 'cal-cell';
      if (dow === 0) cls += ' sun';
      if (dow === 6) cls += ' sat';
      if (hol) cls += ' holiday';
      if (k === tk) cls += ' today';
      if (k === daySheetDate) cls += ' sel';

      /* 하루짜리 내 기록은 칸 배경도 고른 칸칸이 색으로 살짝 물들여요 */
      var wash = '';
      if (nt.length) wash = calColorOf(nt[0]).soft;

      html += '<button class="' + cls + '" data-act="cal-day" data-date="' + k + '" aria-label="' + esc(dayAria(k)) + '"'
        + (wash ? ' style="background:' + wash + '"' : '') + '>';
      html += '<span class="cal-num">' + d + '</span>';

      /* 형광펜 줄 — 시작일부터 종료일까지 옆 칸과 끊기지 않게 이어져요 */
      var bands = [];
      ranges.forEach(function (it) { if (it.lane >= 0 && k >= it.start && k <= it.end) bands.push(it); });
      var maxLane = -1;
      bands.forEach(function (it) { if (it.lane > maxLane) maxLane = it.lane; });
      for (var ln = 0; ln <= maxLane; ln++) {
        var band = null;
        for (var bi = 0; bi < bands.length; bi++) if (bands[bi].lane === ln) band = bands[bi];
        if (!band) { html += '<span class="cal-band gap" aria-hidden="true"></span>'; continue; }
        var atStart = (k === band.start) || dow === 0 || d === 1;
        var atEnd = (k === band.end) || dow === 6 || d === lastDay;
        html += '<span class="cal-band' + (atStart ? ' start' : '') + (atEnd ? ' end' : '') + '"'
          + ' style="background:' + band.band + ';color:' + band.ink + '" aria-hidden="true">'
          + (atStart ? esc(band.title) : '') + '</span>';
      }

      /* 공휴일·기념일·하루 일정 이름은 형광펜 줄 아래에 놓여요 (줄이 칸마다 같은 높이에 이어지도록) */
      if (hol) {
        html += '<span class="cal-lbl hol">' + esc(hol) + '</span>';
      } else if (items.length) {
        html += '<span class="cal-lbl ann">' + esc(items[0].name) + '</span>';
      } else {
        var oneDay = null;
        for (var si = 0; si < sp.length; si++) {
          if (String(sp[si].start || '') === String(sp[si].end || sp[si].start || '')) { oneDay = sp[si]; break; }
        }
        if (oneDay) {
          html += '<span class="cal-lbl sp">' + esc(oneDay.title) + '</span>';
        }
      }

      var dots = '';
      sp.forEach(function (s) { dots += '<i class="cd sp"></i>'; });
      if (dots) html += '<span class="cal-dots">' + dots + '</span>';
      html += '</button>';
    }
    html += '</div>';
    html += '</div>';
    return html;
  }

  /* ---------- 날짜 창모드(모달 시트) ---------- */
  var daySheet = $('#day-sheet');
  var daySheetDate = null;
  var dayFormMode = null; /* null | 'add' | 'edit' */
  var dayFormId = null;

  function resetDayForm() {
    dayFormMode = null;
    dayFormId = null;
  }

  function openDayModal(k) {
    daySheetDate = k;
    resetDayForm();
    if (!daySheet) return;
    var wasHidden = daySheet.hidden;
    daySheet.hidden = false;
    document.body.style.overflow = 'hidden';
    renderDayModal();
    if (wasHidden) ovPush('day');
  }

  function hideDayModal() {
    if (daySheet) daySheet.hidden = true;
    daySheetDate = null;
    resetDayForm();
    var genericOpen = sheet && !sheet.hidden;
    document.body.style.overflow = genericOpen ? 'hidden' : '';
  }

  function closeDayModal() {
    var top = ovStack[ovStack.length - 1];
    if (top && top.kind === 'day') { ovPopTop(); return; }
    hideDayModal();
  }

  function daySpecialSub(s) {
    var bits = [];
    if (s.repeatMonths) bits.push(s.repeatMonths + '개월마다');
    if (s.time) bits.push(ampm(s.time));
    else if (s.alarm) bits.push(ampm(s.alarm) + ' 알림');
    if (s.note) bits.push(s.note);
    return bits.join(' · ');
  }

  function renderDayModal() {
    if (!daySheetDate || !daySheet) return;
    var k = daySheetDate;
    var dt = parseKey(k);
    var holiday = KR_HOLIDAYS[k] || '';
    var items = builtinOn(k);
    var sp = specialsOnDate(k);
    var nt = notesOnDate(k);

    $('#day-modal-title').textContent = (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 ' + DAY_WORDS[dt.getDay()] + '요일';
    var badges = '';
    if (holiday) badges += '<span class="day-badge hol">공휴일</span>';
    if (k === todayKey()) badges += '<span class="day-badge today">오늘</span>';
    $('#day-modal-badges').innerHTML = badges;

    /* 구분 제목 없이 한 줄씩 깔끔하게 — 내 기록 · 특별한 일정 · 공휴일·기념일 */
    var rows = '';

    nt.forEach(function (n) {
      var c = calColorOf(n);
      var bits = [];
      if (normCalRepeat(n.repeat) !== 'none') bits.push(calRepeatLabel(n.repeat));
      if (n.end && n.end !== n.start) bits.push(shortDate(n.start) + ' ~ ' + shortDate(n.end));
      if (n.note) bits.push(n.note);
      var sub = bits.join(' · ');
      rows += '<li class="day-row">';
      rows += '<span class="day-dot" style="background:' + c.bg + '" aria-hidden="true"></span>';
      rows += '<span class="day-main"><b>' + esc(n.title) + '</b>' + (sub ? '<span class="day-sub">' + esc(sub) + '</span>' : '') + '</span>';
      rows += '<button class="icon-btn" data-act="cal-note-edit" data-id="' + esc(n.id) + '" aria-label="' + esc(n.title) + ' 수정">✎</button>';
      rows += '<button class="icon-btn del" data-act="cal-note-del" data-id="' + esc(n.id) + '" aria-label="' + esc(n.title) + ' 삭제">🗑</button>';
      rows += '</li>';
    });

    sp.forEach(function (s) {
      var sub = daySpecialSub(s);
      rows += '<li class="day-row">';
      rows += '<span class="day-emoji" style="background:rgba(255,175,205,.24)">📌</span>';
      rows += '<span class="day-main"><b>' + esc(s.title) + '</b>' + (sub ? '<span class="day-sub">' + esc(sub) + '</span>' : '') + '</span>';
      rows += '<button class="icon-btn" data-act="cal-special-edit" data-id="' + esc(s.id) + '" aria-label="' + esc(s.title) + ' 수정">✎</button>';
      rows += '<button class="icon-btn del" data-act="cal-special-del" data-id="' + esc(s.id) + '" aria-label="' + esc(s.title) + ' 삭제">🗑</button>';
      rows += '</li>';
    });

    items.forEach(function (it) {
      var inDday = ddaySlotOf(it.name, k) >= 0;
      rows += '<li class="day-row">';
      rows += '<span class="day-emoji" style="background:' + (it.kind === '공휴일' ? 'rgba(255,224,230,.85)' : 'rgba(239,231,255,.85)') + '">'
        + (it.kind === '공휴일' ? '📅' : '🌷') + '</span>';
      rows += '<span class="day-main"><b>' + esc(it.name) + '</b><span class="day-sub">' + esc(it.kind) + '</span></span>';
      rows += '<button type="button" class="day-dday' + (inDday ? ' on' : '') + '" data-act="dday-builtin"'
        + ' data-title="' + esc(it.name) + '" data-date="' + esc(k) + '" aria-pressed="' + (inDday ? 'true' : 'false') + '"'
        + ' aria-label="' + esc(it.name) + (inDday ? ' D-DAY에서 빼기' : ' D-DAY에 담기') + '">D-DAY' + (inDday ? ' ✓' : '') + '</button>';
      rows += '</li>';
    });

    var html = '';
    if (rows) html += '<ul class="day-list">' + rows + '</ul>';
    else html += '<p class="day-empty">이 날 적어 둔 기록이 없어요.</p>';

    /* 추가/수정 폼 — 배경색(칸칸이 · 직접 고르기) · 제목 · 시작일~종료일 · 반복주기 */
    if (dayFormMode) {
      var editing = dayFormMode === 'edit';
      var cur = editing ? calNoteById(dayFormId) : null;
      var color = cur ? normCalColor(cur.color) : CAL_DEFAULT_COLOR;
      var repeat = cur ? normCalRepeat(cur.repeat) : 'none';
      var customOn = CAL_PALETTE.indexOf(color) < 0;
      var startV = cur ? cur.start : daySheetDate;
      var endV = (cur && cur.end && cur.end !== cur.start) ? cur.end : '';
      /* 종료일은 '시작일 다음 날'부터만 터치할 수 있어요 (시작일 당일·이전 날짜는 비활성) */
      var endMinV = /^\d{4}-\d{2}-\d{2}$/.test(String(startV || '')) ? dayKey(addDays(parseKey(startV), 1)) : '';

      html += '<form id="day-note-form" class="day-form" autocomplete="off">';
      html += '<div class="day-form-title">' + (editing ? '기록 수정' : '새 기록') + '</div>';

      html += '<div class="field"><label>배경색</label><div class="swatch-grid" role="radiogroup" aria-label="배경색 고르기">';
      CAL_PALETTE.forEach(function (hex, i) {
        html += '<input type="radio" name="color" id="co-' + i + '" value="' + hex + '"'
          + (!customOn && hex === color ? ' checked' : '') + '>'
          + '<label class="swatch" for="co-' + i + '" style="background:' + hex + '" aria-label="색 ' + (i + 1) + '"></label>';
      });
      html += '<span class="swatch swatch-custom' + (customOn ? ' on' : '') + '" data-custom="' + (customOn ? '1' : '0') + '"'
        + ' style="background:' + (customOn ? color : '#fff') + '">'
        + '<input type="color" id="day-note-color-pick" value="' + color + '" aria-label="직접 색 고르기">'
        + '</span>';
      html += '</div></div>';

      html += '<div class="field"><label for="day-note-title">제목</label>'
        + '<input id="day-note-title" type="text" name="title" value="' + esc(cur ? cur.title : '') + '" placeholder="예) 생일 · 시험일 · 여행"></div>';

      html += '<div class="field two">'
        + '<div><label for="day-note-start">시작일</label><input id="day-note-start" type="date" name="start" value="' + esc(startV) + '"></div>'
        + '<div><label for="day-note-end">종료일 (선택)</label><input id="day-note-end" type="date" name="end" value="' + esc(endV) + '"'
        + (endMinV ? ' min="' + endMinV + '"' : '') + '></div>'
        + '</div>';
      html += '<p class="day-form-hint">종료일을 고르면 그날까지 달력에 형광펜 줄이 이어져요.</p>';

      html += '<div class="field"><label>반복주기</label><div class="rep-chips" role="radiogroup" aria-label="반복주기">';
      CAL_REPEATS.forEach(function (r) {
        html += '<input type="radio" name="repeat" id="rp-' + r.value + '" value="' + r.value + '"'
          + (r.value === repeat ? ' checked' : '') + '>'
          + '<label for="rp-' + r.value + '">' + esc(r.label) + '</label>';
      });
      html += '</div></div>';

      html += '<div class="field"><label for="day-note-memo">메모 (선택)</label>'
        + '<textarea id="day-note-memo" name="note" placeholder="작게 적어 둘 내용">' + esc(cur ? cur.note : '') + '</textarea></div>';
      html += '<div class="day-form-actions">'
        + '<button type="button" class="btn ghost" data-act="cal-note-cancel">취소</button>'
        + '<button type="submit" class="btn primary">저장</button>'
        + '</div>';
      html += '</form>';
    } else {
      html += '<button class="day-add" data-act="cal-note-add">＋ 기록하기</button>';
    }
    html += '<p class="day-hint">여기 적은 기록은 이 폰에만 저장돼요.</p>';

    $('#day-modal-body').innerHTML = html;
  }

  function focusDayForm() {
    /* 팝업이 열릴 때 입력칸에 자동으로 키패드를 올리지 않아요 (사용자가 직접 톡 누를 때만) */
  }

  /* ---------------------------------------------------------
     7. 뉴스 · 날씨 · 운세 데이터
  --------------------------------------------------------- */
  var fortuneData = null;
  var fortuneState = 'idle'; /* idle | loading | ok | fail */

  function dayOfYear(d) {
    var start = new Date(d.getFullYear(), 0, 1);
    return Math.floor((d - start) / 86400000);
  }

  function fortuneFor(data) {
    if (!data) return null;
    var t = currentDay;
    var days = data.days || [];
    for (var i = 0; i < days.length; i++) {
      if (days[i].date === t) return days[i];
    }
    var pool = data.fortunePool || [];
    if (pool.length) return pool[dayOfYear(parseKey(t)) % pool.length];
    if (days.length) return days[days.length - 1];
    return null;
  }

  function newsList(title, list, cls, markCls) {
    if (!list || !list.length) return '';
    var html = '<h2 class="sec-title">' + esc(title) + '</h2>';
    html += '<div class="news-card">';
    list.forEach(function (n, i) {
      html += '<a class="' + cls + '" href="' + esc(n.link || '#') + '" target="_blank" rel="noopener">';
      html += '<span class="' + markCls + '">' + (i + 1) + '</span>';
      html += '<span class="news-main"><span class="news-title">' + esc(n.title) + '</span>';
      if (n.summary) html += '<span class="news-body">' + esc(n.summary) + '</span>';
      html += '<span class="news-meta">';
      if (n.keyword) html += '<span class="news-tag">#' + esc(n.keyword) + '</span>';
      if (n.source) html += '<span class="news-src">' + esc(n.source) + '</span>';
      html += '</span></span></a>';
    });
    html += '</div>';
    return html;
  }

  /* 기기 시간대와 상관없이 한국(Asia/Seoul) 날짜로 맞춰요 */
  function kstTodayKey() {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (e) {
      var n = new Date();
      return n.getFullYear() + '-' + pad2(n.getMonth() + 1) + '-' + pad2(n.getDate());
    }
  }
  /* "12월 4일 04시 기준" — data.json의 관측 시각을 한국 날짜로 그대로 적어요 */
  function weatherObservedLabel(w, data) {
    var raw = String((w && w.observedAt) || '');
    var m = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}))?/);
    if (m) {
      var out = Number(m[2]) + '월 ' + Number(m[3]) + '일';
      if (m[4] != null) out += ' ' + Number(m[4]) + '시';
      return out + ' 기준';
    }
    var old = String((w && w.observed) || '');
    if (old) return old;
    return data && data.updated ? (Number(String(data.updated).slice(5, 7)) + '월 ' + Number(String(data.updated).slice(8, 10)) + '일 기준') : '';
  }

  function renderWeather(data) {
    var w = data && data.weather;
    if (!w) return '';
    var html = '';
    html += '<h2 class="sec-title">오늘의 날씨</h2>';
    html += '<div class="weather-card">';
    html += '<div class="wc-head"><span class="wc-place">' + esc(w.place || '부산 날씨') + '</span>';
    html += '<span class="wc-now">' + esc(weatherObservedLabel(w, data)) + '</span></div>';
    html += '<div class="wc-main">';
    html += '<div class="wc-temp">' + esc(w.now) + '<small>°C</small></div>';
    html += '<div class="wc-desc"><div class="wc-cond">' + esc(w.cond || '') + '</div>';
    html += '<div class="wc-range">최고 ' + esc(w.high) + '° · 최저 ' + esc(w.low) + '°</div></div>';
    html += '<div class="wc-icon" aria-hidden="true">' + esc(w.icon || '☀️') + '</div>';
    html += '</div>';
    html += '<div class="wc-rows">';
    if (w.day) html += '<div class="wc-row"><b>하늘</b><span>' + esc(w.day) + '</span></div>';
    if (w.rain) html += '<div class="wc-row"><b>비</b><span>' + esc(w.rain) + '</span></div>';
    if (w.wind) html += '<div class="wc-row"><b>바람</b><span>' + esc(w.wind) + '</span></div>';
    html += '</div>';
    if (w.dust) {
      html += '<div class="wc-dust">';
      if (w.dust.pm10) html += '<span class="dust-chip">미세먼지 <b>' + esc(w.dust.pm10.grade) + '</b> ' + esc(w.dust.pm10.value) + '</span>';
      if (w.dust.pm25) html += '<span class="dust-chip">초미세먼지 <i>' + esc(w.dust.pm25.grade) + '</i> ' + esc(w.dust.pm25.value) + '</span>';
      html += '</div>';
    }
    if (w.note) html += '<div class="fh-tip" style="margin-top:12px">' + esc(w.note) + '</div>';
    html += '<p class="attrib"><a href="https://open-meteo.com/" target="_blank" rel="noopener">날씨 · 대기질 Open-Meteo</a></p>';
    html += '</div>';

    html += renderWeekWeather(w);
    return html;
  }

  /* 오늘 아래에 붙는 일주일 날씨 — 부산, 요일·이모지·최저/최고 */
  function renderWeekWeather(w) {
    if (!w || !Array.isArray(w.week) || !w.week.length) return '';
    var html = '';
    var todayK = kstTodayKey();
    var days = w.week.filter(function (d) { return !d.date || String(d.date) >= todayK; }).slice(0, 7);
    if (!days.length) return '';
    html += '<h2 class="sec-title">일주일 날씨<small>부산</small></h2>';
    html += '<div class="week-card" aria-label="부산 일주일 날씨">';
    days.forEach(function (d) {
      var isToday = d.date ? String(d.date) === todayK : !!d.today;
      html += '<div class="wk-cell' + (isToday ? ' today' : '') + '" title="' + esc(d.dow + '요일 ' + (d.cond || '') + ' 최고 ' + d.high + '도 최저 ' + d.low + '도') + '">';
      html += '<span class="wk-dow">' + esc(d.dow || '') + '</span>';
      html += '<span class="wk-ico" aria-hidden="true">' + esc(d.icon || '·') + '</span>';
      html += '<span class="wk-temp"><b>' + esc(d.high) + '°</b><i>' + esc(d.low) + '°</i></span>';
      html += '</div>';
    });
    html += '</div>';
    if (w.weekNote) html += '<p class="week-note">' + esc(w.weekNote) + '</p>';
    return html;
  }

  /* ---------------------------------------------------------
     8. 4번 방 — WOW (날씨 · 운세 · 명언)
  --------------------------------------------------------- */
  /* 행운 퍼센트 — data.json의 luckyPct를 먼저 쓰고, 없으면 날짜 시드로 60~95% */
  function luckyPctFor(f) {
    if (f && typeof f.luckyPct === 'number' && !isNaN(f.luckyPct)) {
      return Math.max(60, Math.min(95, Math.round(f.luckyPct)));
    }
    var k = currentDay;
    var n = 0;
    for (var i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) % 100003;
    return 60 + (n % 36);
  }

  /* 오늘의 운세 카드 — 2026-12-23 하우스 > 데일리 > 운세 서브탭으로 옮김 (사진 2의 키워드·총운 알약 + 픽셀 카드) */
  function renderFortuneBlock(f, pct) {
    var html = '<section class="ft-today" aria-label="오늘의 운세">';
    html += '<h2 class="fs-sec-t">오늘의 운세</h2>';
    if (!f) {
      html += '<div class="ft-card ft-empty"><p>' + (fortuneState === 'fail' ? '운세를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.' : '운세를 불러오는 중이에요…') + '</p></div></section>';
      return html;
    }
    var tags = fortuneTagList(f);
    html += '<div class="ft-pills">';
    html += '<span class="ft-kw">' + tags.map(function (t) { return '#' + esc(t); }).join(' ') + '</span>';
    html += '<span class="ft-score">총운 <b>' + pct + '</b> 점</span>';
    html += '</div>';
    html += '<div class="ft-card">';
    html += '<div class="ft-date">' + esc(todayLabel()) + '</div>';
    html += '<div class="ft-head">' + esc(f.headline || '') + '</div>';
    html += '<div class="ft-body">';
    (f.body || []).forEach(function (p) {
      html += '<p>' + esc(p) + '</p>';
    });
    html += '</div>';
    if (f.lucky) {
      html += '<div class="ft-lucky">';
      if (f.lucky.color) html += '<span class="ft-chip">행운의 색 <b>' + esc(f.lucky.color) + '</b></span>';
      if (f.lucky.number) html += '<span class="ft-chip">숫자 <b>' + esc(f.lucky.number) + '</b></span>';
      if (f.lucky.time) html += '<span class="ft-chip">좋은 시간 <b>' + esc(f.lucky.time) + '</b></span>';
      if (f.lucky.item) html += '<span class="ft-chip">아이템 <b>' + esc(f.lucky.item) + '</b></span>';
      html += '</div>';
    }
    if (f.tip) html += '<div class="ft-tip">' + esc(f.tip) + '</div>';
    html += '</div></section>';
    return html;
  }

  /* ---------------------------------------------------------
     8-1. 4번 방 — 메모장 (일반 메모장 · 체크리스트)
  --------------------------------------------------------- */

  /* 일반 메모장에서 ---- 처럼 하이픈만 있는 줄은 심플한 가로 구분선으로 그려요 */
  function memoHrLine(line) {
    return /^\s*-{3,}\s*$/.test(String(line || ''));
  }
  function memoTextHtml(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n');
    var out = '';
    lines.forEach(function (line) {
      if (memoHrLine(line)) out += '<hr class="memo-hr">';
      else out += '<div class="mb-line">' + (line ? esc(line) : '') + '</div>';
    });
    return out;
  }

  function memoCardHtml(memo) {
    var open = !!memoOpen[memo.id];
    var html = '';

    /* 큰 틀을 나누는 심플한 가로 구분선 카드 — 내용 없이 선만 있어요 */
    if (memo.type === 'hr') {
      html += '<div class="memo-board memo-hr-card" data-memo="' + esc(memo.id) + '">';
      html += '<hr class="mb-hr-line" data-hr="card" data-memo="' + esc(memo.id) + '" tabindex="0" role="button"'
        + ' aria-label="구분선 · 살짝 꾹 누르면 삭제" title="살짝 꾹 누르면 삭제할 수 있어요">';
      html += '</div>';
      return html;
    }

    if (memo.type === 'check') {
      var items = memo.items || [];
      var realItems = items.filter(function (it) { return !it.divider; });
      var done = realItems.filter(function (it) { return it.done; }).length;
      html += '<details class="memo-board check"' + (open ? ' open' : '') + ' data-memo="' + esc(memo.id) + '">';
      html += '<summary>'
        + '<span class="mb-title">' + esc(memo.title) + '</span>'
        + '<span class="mb-tag cb-tag' + (realItems.length && done === realItems.length ? ' all' : '') + '">' + done + '/' + realItems.length + '</span></summary>';
      html += '<div class="mb-body">';
      html += '<div class="mb-tools">'
        + '<button class="mb-del" data-act="delete-memo" data-id="' + esc(memo.id) + '" aria-label="' + esc(memo.title) + ' 지우기">🗑 지우기</button>'
        + '<button class="mb-edit" data-act="edit-memo" data-id="' + esc(memo.id) + '" aria-label="' + esc(memo.title) + ' 수정">✎ 수정</button>'
        + mvBtns('memo', memo.id) + '</div>';
      html += '<ul class="cb-list">';
      items.forEach(function (it) {
        if (it.divider) {
          html += '<li class="cb-item cb-hr" data-item="' + esc(it.id) + '">';
          html += '<hr class="cb-divider" data-hr="item" data-memo="' + esc(memo.id) + '" data-item="' + esc(it.id) + '" tabindex="0" role="button"'
            + ' aria-label="구분선 · 살짝 꾹 누르면 삭제" title="살짝 꾹 누르면 삭제할 수 있어요">';
          html += '</li>';
          return;
        }
        html += '<li class="cb-item' + (it.done ? ' done' : '') + '" data-item="' + esc(it.id) + '">';
        html += '<button class="cb-tick" data-act="memo-check" data-id="' + esc(memo.id) + '" data-item="' + esc(it.id) + '" aria-pressed="' + !!it.done + '" aria-label="' + esc(it.text) + ' 체크">✓</button>';
        html += '<span class="cb-text">' + esc(it.text) + '</span>';
        html += '<button class="cb-edit" data-act="memo-item-edit" data-id="' + esc(memo.id) + '" data-item="' + esc(it.id) + '" aria-label="' + esc(it.text) + ' 수정">✎</button>';
        html += '<button class="cb-del" data-act="memo-item-del" data-id="' + esc(memo.id) + '" data-item="' + esc(it.id) + '" aria-label="' + esc(it.text) + ' 항목 지우기">✕</button>';
        html += mvBtns('memo-item', memo.id, it.id);
        html += '</li>';
      });
      if (!items.length) html += '<li class="cb-empty">아직 항목이 없어요. 아래에 하나씩 적어 보세요.</li>';
      html += '</ul>';
      html += '<div class="mb-additem">'
        + '<input type="text" class="mb-newitem" data-memo-input="' + esc(memo.id) + '" value="' + esc(memoDraft[memo.id] || '') + '" placeholder="항목 추가" aria-label="' + esc(memo.title) + ' 항목 추가">'
        + '<button class="mb-addbtn" data-act="memo-item-add" data-id="' + esc(memo.id) + '" aria-label="' + esc(memo.title) + ' 항목 추가">＋</button></div>';
      html += '<div class="mb-hrrow"><button class="mb-hrbtn" data-act="memo-item-hr" data-id="' + esc(memo.id) + '" aria-label="' + esc(memo.title) + '에 구분선 넣기">― 구분선</button></div>';
      html += '</div></details>';
      return html;
    }

    var body = String(memo.text || '');
    html += '<details class="memo-board"' + (open ? ' open' : '') + ' data-memo="' + esc(memo.id) + '">';
    html += '<summary>'
      + '<span class="mb-title">' + esc(memo.title) + '</span>'
      + '<span class="mb-tag">' + (body.trim() ? '메모 ' + body.trim().length + '자' : '비어 있음') + '</span></summary>';
    html += '<div class="mb-body">';
    html += '<div class="mb-tools">'
      + '<button class="mb-del" data-act="delete-memo" data-id="' + esc(memo.id) + '" aria-label="' + esc(memo.title) + ' 지우기">🗑 지우기</button>'
      + '<button class="mb-edit" data-act="edit-memo" data-id="' + esc(memo.id) + '">✎ 수정</button></div>';
    if (body.trim()) html += '<div class="mb-text">' + memoTextHtml(body) + '</div>';
    else html += '<p class="mb-text empty">비어 있어요. ✎ 수정을 눌러 첫 메모를 적어 보세요.</p>';
    html += '</div></details>';
    return html;
  }

  function renderMemoRoom() {
    var html = '';

    /* 2026-12-22 — '자주 쓰는 문구'(state.phrases)는 하우스 > 메모 맨 위로 (오피스 메모 탭에서 이동) */
    html += '<div class="memo-phrases">' + phraseCardHtml(false) + '</div>';

    html += '<div class="memo-head"><button class="sec-add" data-act="add-memo">＋ 추가</button></div>';
    html += '<div class="memo-list">';
    var basket = basketMemo();
    var shown = state.memos.filter(function (memo) { return memo && memo !== basket; });
    if (!shown.length) {
      html += '<div class="card"><p class="card-sub">메모장이 없어요. ＋ 추가로 만들어 보세요.</p></div>';
    }
    shown.forEach(function (memo) {
      html += memoCardHtml(memo);
    });
    html += '</div>';

    paintRoom('4', { memos: html });
  }

  /* 장바구니 메모 — 가계부 달력 아래로 옮겨 그려요 (저장된 항목은 그대로) */
  function basketMemo() {
    for (var i = 0; i < state.memos.length; i++) {
      var m = state.memos[i];
      if (m && (m.id === 'memo-basket' || (m.type === 'check' && normTitle(m.title) === '장바구니'))) return m;
    }
    return null;
  }

  function renderNew() {
    ensureNewLiveToday();
    var data = fortuneData;
    var news = data && data.news;
    var f = fortuneFor(data);
    var pct = luckyPctFor(f);
    var parts = {};

    /* 오늘의 신문 */
    var hero = '<div class="new-hero">';
    var liveAt = newLiveStored();
    hero += '<div class="nh-date">' + todayLabel() + (liveAt && liveAt.date === todayKey() && liveAt.updated ? ' · ' + esc(liveAt.updated) + ' 받음' : '') + '</div>';
    hero += '<div class="nh-title">오늘의 신문</div>';
    hero += '<p class="nh-sub">' + esc((news && news.summary) || '오늘 대한민국과 부산에서 꼭 알아야 할 소식만 골라 담았어요.') + '</p>';
    hero += '</div>';
    parts.hero = hero;

    parts.weather = renderWeather(data);
    /* 2026-12-23 — 오늘의 운세는 하우스 > 데일리 > 운세 서브탭으로 옮겼어요 (NEW에는 날씨·뉴스만) */

    /* 오늘의 빅뉴스 · 부산 소식 · 부산·근교 행사 */
    if (!news) {
      parts.news = '<div class="card" style="margin-top:14px"><p class="card-sub">' + (fortuneState === 'fail' ? '뉴스를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.' : '뉴스를 불러오는 중이에요…') + '</p></div>';
      parts.events = '';
      parts.refresh = '';
    } else {
      parts.news = '<div class="pane-grid">'
        + '<div class="pane">' + newsList('오늘의 빅뉴스', news.national, 'news-item', 'news-rank') + '</div>'
        + '<div class="pane">' + newsList('부산 주요소식', news.busan, 'busan-item', 'busan-mark') + '</div>'
        + '</div>';
      parts.events = renderEvents(data);
      parts.refresh = '<div style="display:flex;justify-content:center;margin-top:16px">'
        + '<button class="small-btn" data-act="reload-fortune">날씨 · 운세 · 뉴스 새로고침</button></div>';
    }

    paintRoom('5', parts);
  }

  /* ---------- 순서 바꾸기 — ⋮⋮ 핸들 없이, 카드·줄을 약 350ms 꾹 누르면 시작 ---------- */
  var HOLD_MS = 350;
  /* 자리를 바꿄 때 손가락이 더 움직여야 하는 거리(px) — 칸이 휙휙 넘어가지 않게 */
  var DRAG_DEAD = 26;
  var dragHold = null;   /* 350ms 세는 중 */
  var dragMove = null;   /* 실제로 끌고 있는 중 */
  var dragQuiet = 0;     /* 끌고 난 뒤 따라오는 클릭은 막아요 */

  function memoCardsOf(list) {
    if (!list) return [];
    return Array.prototype.filter.call(list.children, function (c) {
      return c && c.classList && c.classList.contains('memo-board');
    });
  }

  function cbItemsOf(list) {
    if (!list) return [];
    return Array.prototype.filter.call(list.children, function (c) {
      return c && c.classList && c.classList.contains('cb-item');
    });
  }

  function stepRowsOf(list) {
    if (!list) return [];
    return Array.prototype.filter.call(list.children, function (c) {
      return c && c.classList && c.classList.contains('row') && c.getAttribute('data-step-id');
    });
  }

  function saveMemoOrder() {
    var list = $('.memo-list');
    if (!list) return;
    var byId = {};
    (state.memos || []).forEach(function (m) { byId[m.id] = m; });
    var next = [];
    memoCardsOf(list).forEach(function (c) {
      var id = c.getAttribute('data-memo');
      if (byId[id]) { next.push(byId[id]); delete byId[id]; }
    });
    (state.memos || []).forEach(function (m) { if (byId[m.id]) next.push(m); });
    var changed = next.length !== state.memos.length || next.some(function (m, i) { return state.memos[i] !== m; });
    if (changed) { state.memos = next; save(); }
  }

  function saveItemOrder(memoId, list) {
    var memo = findById(state.memos, memoId);
    if (!memo || !Array.isArray(memo.items) || !list) return;
    var byId = {};
    memo.items.forEach(function (it) { byId[it.id] = it; });
    var next = [];
    cbItemsOf(list).forEach(function (c) {
      var id = c.getAttribute('data-item');
      if (byId[id]) { next.push(byId[id]); delete byId[id]; }
    });
    memo.items.forEach(function (it) { if (byId[it.id]) next.push(it); });
    var changed = next.length !== memo.items.length || next.some(function (it, i) { return memo.items[i] !== it; });
    if (changed) { memo.items = next; save(); }
  }

  function saveStepOrder(section, list) {
    var arr = state.cosmetics[section];
    if (!Array.isArray(arr) || !list) return false;
    var byId = {};
    arr.forEach(function (s) { byId[s.id] = s; });
    var next = [];
    stepRowsOf(list).forEach(function (c) {
      var id = c.getAttribute('data-step-id');
      if (byId[id]) { next.push(byId[id]); delete byId[id]; }
    });
    arr.forEach(function (s) { if (byId[s.id]) next.push(s); });
    var changed = next.length !== arr.length || next.some(function (s, i) { return arr[i] !== s; });
    if (changed) { state.cosmetics[section] = next; save(); }
    return changed;
  }

  /* 1번 방 루틴 체크리스트 순서 (모닝 · 나이트 · 샤워) */
  function saveTaskOrder(list, group) {
    group = routineGroupOf(group);
    var arr = routineItems(group);
    if (!Array.isArray(arr) || !list) return;
    var next = reorderById(arr, list, 'data-task');
    if (!next) return;
    if (group === 'morning') state.tasks = next;
    else routineTasksState()[group] = next;
    save();
  }

  /* 목록을 끌어 놓은 차례를 그대로 저장하는 공통 도움 — id 속성으로 원래 항목을 찾아요 */
  function reorderById(arr, list, attr) {
    if (!Array.isArray(arr) || !list) return null;
    var byId = {}, next = [], seen = {};
    arr.forEach(function (o) { if (o && o.id) byId[o.id] = o; });
    Array.prototype.forEach.call(list.children, function (el) {
      var id = el && el.getAttribute ? el.getAttribute(attr) : '';
      if (id && byId[id] && !seen[id]) { seen[id] = true; next.push(byId[id]); }
    });
    arr.forEach(function (o) { if (o && !seen[o.id]) next.push(o); });
    var changed = next.length !== arr.length || next.some(function (o, i) { return arr[i] !== o; });
    return changed ? next : null;
  }
  function saveSpecialOrder(list) {
    var next = reorderById(state.specials, list, 'data-special');
    if (next) { state.specials = next; save(); }
  }
  function saveRoutineOrder(list) {
    var next = reorderById(state.routines, list, 'data-routine');
    if (next) { state.routines = next; save(); }
  }
  function saveProductOrder(list) {
    var next = reorderById(state.products, list, 'data-product');
    if (next) { state.products = next; save(); }
  }
  function savePhraseOrder(kind, list) {
    var arr = kind === 'alarm' ? state.alarms : state.phrases;
    var next = reorderById(arr, list, 'data-phrase');
    if (!next) return;
    if (kind === 'alarm') state.alarms = next;
    else state.phrases = next;
    save();
  }

  function dragListItems(kind, list) {
    if (!list) return [];
    return Array.prototype.filter.call(list.children, function (c) {
      if (!c || !c.classList) return false;
      if (kind === 'memo') return c.classList.contains('memo-board');
      if (kind === 'item') return c.classList.contains('cb-item');
      if (kind === 'step') return !!c.getAttribute('data-step-id');
      if (kind === 'task') return !!c.getAttribute('data-task');
      if (kind === 'chgoal') return c.classList.contains('ch-goal');
      if (kind === 'chcard') return c.classList.contains('ch-card');
      if (kind === 'dday') return c.classList.contains('dday-chip');
      if (kind === 'special') return !!c.getAttribute('data-special');
      if (kind === 'routine') return !!c.getAttribute('data-routine');
      if (kind === 'product') return c.classList.contains('prod-row');
      if (kind === 'phrase' || kind === 'alarm') return c.classList.contains('phrase');
      if (kind === 'worknote') return c.classList.contains('wn-card') && !!c.getAttribute('data-wn');
      if (kind === 'workcard') return (c.classList.contains('wn-card') && !!c.getAttribute('data-wn'))
        || (c.classList.contains('phrase-acc') && !!c.getAttribute('data-card'));
      return false;
    });
  }

  /* 누른 곳이 끌 수 있는 카드·줄인지 (버튼·입력칸·구분선은 빼고) */
  function dragMetaOf(target) {
    if (!target || !target.closest) return null;
    /* 챌린지 목표칸 · D-DAY 칩은 버튼이지만 꾹 누르면 순서를 바꿔요 */
    var goal = target.closest('.ch-goal[data-i]');
    if (goal && !target.closest('.ch-pop')) return { kind: 'chgoal', el: goal, list: goal.closest('.ch-goal-grid') };
    var grip = target.closest('.ch-grip');
    if (grip) {
      var gripCard = grip.closest('.ch-card[data-ch]');
      if (gripCard) return { kind: 'chcard', el: gripCard, list: gripCard.parentNode };
    }
    var ddChip = target.closest('.dday-chip[data-index]');
    if (ddChip) return { kind: 'dday', el: ddChip, list: ddChip.parentNode };
    if (target.closest('button, a, input, textarea, select, label, [data-hr], .mb-tools, .mb-additem, .mb-hrrow, .wn-additem, .mb-newitem, .mb-addbtn')) return null;
    /* 3번 방 문구 칸('알림' · '자주 쓰는 문구' · 글감 메모)도 꾹 누르면 순서를 바꿔요 */
    var wn = target.closest('.wn-card[data-wn], .phrase-acc[data-card]');
    if (wn) return { kind: 'workcard', el: wn, list: wn.parentNode };
    var li = target.closest('li.cb-item');
    if (li && !li.classList.contains('cb-hr')) {
      var board = li.closest('details.memo-board');
      return { kind: 'item', el: li, list: li.closest('.cb-list'), memoId: board ? board.getAttribute('data-memo') : '' };
    }
    var step = target.closest('li.row[data-step-id]');
    if (step) return { kind: 'step', el: step, list: step.closest('ul.list'), section: step.getAttribute('data-section') || '' };
    var task = target.closest('li.row[data-task]');
    if (task) return { kind: 'task', el: task, list: task.closest('ul.list'), group: task.getAttribute('data-task-group') || 'morning' };
    /* 1번 방 특별한 일정·이번 주 루틴, 2번 방 보유 화장품도 꾹 눌러 순서를 바꿔요 */
    var spec = target.closest('li.row[data-special]');
    if (spec) return { kind: 'special', el: spec, list: spec.closest('ul.list') };
    var rout = target.closest('li.row[data-routine]');
    if (rout) return { kind: 'routine', el: rout, list: rout.closest('ul.list') };
    var prod = target.closest('.prod-row[data-product]');
    if (prod) return { kind: 'product', el: prod, list: prod.closest('.prod-list') };
    /* 3번 방 '자주 쓰는 문구'·'알림' 안의 글도 꾹 눌러 차례를 바꿔요 */
    var ph = target.closest('.phrase[data-phrase]');
    if (ph) {
      var pl = ph.closest('.phrase-list');
      var lk = pl && pl.getAttribute ? pl.getAttribute('data-list-kind') : '';
      return { kind: lk === 'alarm' ? 'alarm' : 'phrase', el: ph, list: pl };
    }
    var memo = target.closest('.memo-board[data-memo]');
    if (memo) return { kind: 'memo', el: memo, list: memo.parentNode };
    return null;
  }

  function dragHoldCancel() {
    if (!dragHold) return;
    window.clearTimeout(dragHold.timer);
    if (dragHold.el && dragHold.el.classList) dragHold.el.classList.remove('pressing');
    dragHold = null;
  }

  function dragHoldStart(meta, x, y) {
    dragHoldCancel();
    if (meta.el.classList) meta.el.classList.add('pressing');
    dragHold = {
      el: meta.el,
      x: x, y: y,
      timer: window.setTimeout(function () {
        if (!dragHold) return;
        var h = dragHold;
        dragHold = null;
        if (h.el && h.el.classList) h.el.classList.remove('pressing');
        dragBegin(meta, h.x, h.y);
      }, HOLD_MS)
    };
  }

  function dragBegin(meta, x, y) {
    var el = meta.el;
    if (!el || !el.parentNode) return;
    var r = el.getBoundingClientRect();
    var ph = document.createElement('div');
    ph.className = 'kh-drag-ph';
    ph.style.width = r.width + 'px';
    ph.style.height = r.height + 'px';
    el.parentNode.insertBefore(ph, el);
    dragMove = {
      kind: meta.kind, el: el, list: meta.list, ph: ph,
      memoId: meta.memoId || '', section: meta.section || '', group: meta.group || '',
      startX: x, startY: y, w: r.width, h: r.height,
      baseStyle: el.getAttribute('style') || '',
      grid: (meta.kind === 'chgoal' || meta.kind === 'chcard' || meta.kind === 'dday'),
      /* 꾹 누르는 순간의 화면 위치를 기억해 두었다가, 손을 때도 그대로 두어요 */
      scroll: dragScrollSave()
    };
    document.body.classList.add('kk-dragging');
    hrPressDefer();
    /* 화면 위에 그대로 띄워 손가락을 따라오게 해요 — 자리는 빈 자국이 잡아 둡니다 */
    el.classList.add('dragging');
    document.body.appendChild(el);
    el.style.position = 'fixed';
    el.style.left = r.left + 'px';
    el.style.top = r.top + 'px';
    el.style.width = r.width + 'px';
    el.style.height = r.height + 'px';
    el.style.margin = '0';
    el.style.zIndex = '9500';
    el.style.pointerEvents = 'none';
    el.style.touchAction = 'none';
    el.style.transition = 'transform .07s linear, box-shadow .2s ease';
    el.style.transform = 'translate3d(0,0,0)';
    /* 처음 잰 자리와 실제로 놓인 자리가 다르면 그만큼 더해서 손가락에 맞춰요 */
    var nr = el.getBoundingClientRect();
    var fixX = r.left - nr.left, fixY = r.top - nr.top;
    if (Math.abs(fixX) > 0.5 || Math.abs(fixY) > 0.5) {
      el.style.left = (r.left + fixX) + 'px';
      el.style.top = (r.top + fixY) + 'px';
    }
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* 무시 */ }
  }

  /* 끌기·놓기 사이에 화면이 튀지 않게 지금 스크롤 위치를 잡아 두고 되돌려요 */
  function dragScrollSave() {
    return { x: window.pageXOffset || 0, y: window.pageYOffset || 0 };
  }
  function dragScrollRestore(pos) {
    if (!pos) return;
    function back() {
      if (Math.abs((window.pageYOffset || 0) - pos.y) > 2 || Math.abs((window.pageXOffset || 0) - pos.x) > 2) {
        try { window.scrollTo(pos.x, pos.y); } catch (e) { /* 무시 */ }
      }
    }
    back();
    if (window.requestAnimationFrame) window.requestAnimationFrame(back);
    window.setTimeout(back, 60);
  }

  function dragPlaceholderTo(before) {
    var d = dragMove;
    if (!d || !d.ph) return;
    if (before === d.ph) return;
    if (!before && d.ph === d.list.lastElementChild) return;
    if (before && d.ph.nextElementSibling === before) return;
    d.list.insertBefore(d.ph, before || null);
    /* 자리를 바꿄 지점을 기억해요 — 손가락이 그곳에서 조금 더 움직여야 다음 칸으로 넘어가요 */
    d.lockX = d.lastX; d.lockY = d.lastY;
  }

  /* 챌린지 목표칸·카드·D-DAY 칸은 격자라서 가로·세로를 함께 봐요 */
  function saveWorkNoteOrder(list) {
    if (!Array.isArray(state.workNotes) || !list) return;
    var byId = {};
    state.workNotes.forEach(function (n) { byId[n.id] = n; });
    var next = [], seen = {};
    Array.prototype.forEach.call(list.children, function (el) {
      var id = el && el.getAttribute ? el.getAttribute('data-wn') : '';
      if (id && byId[id] && !seen[id]) { seen[id] = true; next.push(byId[id]); }
    });
    state.workNotes.forEach(function (n) { if (!seen[n.id]) next.push(n); });
    var changed = next.length !== state.workNotes.length || next.some(function (n, i) { return state.workNotes[i] !== n; });
    if (changed) { state.workNotes = next; save(); }
  }

  /* '알림' · '자주 쓰는 문구' · 메모 칸이 섞인 차례를 그대로 저장해요 */
  function saveWorkCardOrder(list) {
    if (!list) return;
    var out = [], notes = [], seen = {};
    Array.prototype.forEach.call(list.children, function (el) {
      if (!el || !el.getAttribute || !el.classList) return;
      if (el.classList.contains('phrase-acc') && el.getAttribute('data-card')) {
        var k = el.getAttribute('data-card');
        if ((k === 'alerts' || k === 'phrases') && !seen[k]) { seen[k] = true; out.push(k); }
        return;
      }
      var id = el.classList.contains('wn-card') ? el.getAttribute('data-wn') : '';
      var note = id ? workNoteById(id) : null;
      if (note && !seen[id]) { seen[id] = true; out.push(id); notes.push(note); }
    });
    if (out.indexOf('alerts') < 0) out.unshift('alerts');
    if (out.indexOf('phrases') < 0) out.splice(out.indexOf('alerts') + 1, 0, 'phrases');
    (state.workNotes || []).forEach(function (n) { if (!seen[n.id]) { out.push(n.id); notes.push(n); } });
    state.wnOrder = out;
    state.workNotes = notes;
    save();
    /* 바꾼 차례는 이 기기에 저장해 둡니다 (Gist는 상단 ↑ 저장에서) */
    try { toast('순서를 저장했어요'); } catch (e1) { /* 무시 */ }
  }
  function saveChGoalOrder(list) {
    if (!list) return;
    var c = challengeState();
    var byIndex = {};
    c.goals.forEach(function (g, i) { byIndex[i] = g; });
    var next = [], seen = {};
    Array.prototype.forEach.call(list.children, function (el) {
      if (!el || !el.classList || !el.classList.contains('ch-goal')) return;
      var i = Number(el.getAttribute('data-i'));
      if (!isNaN(i) && byIndex[i] && !seen[i]) { seen[i] = true; next.push(byIndex[i]); }
    });
    c.goals.forEach(function (g, i) { if (!seen[i]) next.push(g); });
    while (next.length < 6) next.push({ title: '', text: '' });
    c.goals = next.slice(0, 6);
    save();
  }
  function saveChCardOrder(list) {
    if (!list) return;
    var c = challengeState();
    var byId = {};
    c.items.forEach(function (it) { byId[it.id] = it; });
    var next = [], seen = {};
    Array.prototype.forEach.call(list.children, function (el) {
      if (!el || !el.classList || !el.classList.contains('ch-card')) return;
      var id = el.getAttribute('data-ch');
      if (id && byId[id] && !seen[id]) { seen[id] = true; next.push(byId[id]); }
    });
    c.items.forEach(function (it) { if (!seen[it.id]) next.push(it); });
    c.items = next;
    save();
  }
  function saveDdayOrder(list) {
    if (!list) return;
    var shown = [];
    Array.prototype.forEach.call(list.children, function (el) {
      if (!el || !el.classList || !el.classList.contains('dday-chip')) return;
      var i = Number(el.getAttribute('data-index'));
      if (!isNaN(i) && shown.indexOf(i) < 0) shown.push(i);
    });
    if (shown.length !== DDAY_SHOW) return;
    var full = ddayOrderFull();
    var rest = full.filter(function (i) { return shown.indexOf(i) < 0; });
    state.ddayOrder = shown.concat(rest);
    save();
  }

  function dragFinish() {
    if (dragMove) {
      var d = dragMove;
      dragMove = null;
      document.body.classList.remove('kk-dragging');
      /* 원래 자리(빈 자국)로 돌려놓고 원래 스타일을 되돌려요 */
      if (d.ph && d.ph.parentNode) d.ph.parentNode.replaceChild(d.el, d.ph);
      else if (d.list) d.list.appendChild(d.el);
      d.el.classList.remove('dragging');
      if (d.baseStyle) d.el.setAttribute('style', d.baseStyle);
      else d.el.removeAttribute('style');
      dragQuiet = Date.now() + 400;
      if (d.kind === 'memo') saveMemoOrder();
      else if (d.kind === 'item') saveItemOrder(d.memoId, d.list);
      else if (d.kind === 'step') { if (saveStepOrder(d.section, d.list)) renderBeauty(); }
      else if (d.kind === 'task') saveTaskOrder(d.list, d.group);
      else if (d.kind === 'workcard') saveWorkCardOrder(d.list);
      else if (d.kind === 'worknote') saveWorkNoteOrder(d.list);
      else if (d.kind === 'chgoal') { saveChGoalOrder(d.list); paintChallenge(); }
      else if (d.kind === 'chcard') { saveChCardOrder(d.list); paintChallenge(); }
      else if (d.kind === 'dday') { saveDdayOrder(d.list); renderRoom1(); }
      else if (d.kind === 'special') { saveSpecialOrder(d.list); renderRoom1(); }
      else if (d.kind === 'routine') { saveRoutineOrder(d.list); renderRoom1(); }
      else if (d.kind === 'product') { saveProductOrder(d.list); renderBeauty(); }
      else if (d.kind === 'phrase' || d.kind === 'alarm') { savePhraseOrder(d.kind, d.list); renderWork(); }
      /* 다시 그린 뒤에도 보던 자리에 그대로 있게 */
      dragScrollRestore(d.scroll);
      return;
    }
    dragHoldCancel();
  }

  function dragTo(clientY, clientX) {
    if (!dragMove || !dragMove.list) return;
    var d = dragMove;
    if (clientX === undefined) clientX = d.startX;
    d.lastX = clientX; d.lastY = clientY;
    /* 카드를 손가락 위치에 그대로 — 목록은 다시 그리지 않아 깜박이지 않아요 */
    var dx = clientX - d.startX;
    var dy = clientY - d.startY;
    d.el.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
    /* 방금 자리를 바꾼 곳에서 조금 더 움직이기 전에는 또 바꾸지 않아요 (칸이 휙휙 넘어가는 것 방지) */
    if (d.lockX !== undefined && Math.abs(clientX - d.lockX) < DRAG_DEAD && Math.abs(clientY - d.lockY) < DRAG_DEAD) return;
    var items = dragListItems(d.kind, d.list).filter(function (c) { return c !== d.el; });
    if (!items.length) return;
    if (d.grid) {
      var best = null, bestD = Infinity, bestAfter = false;
      for (var gi = 0; gi < items.length; gi++) {
        var gr = items[gi].getBoundingClientRect();
        var gcx = gr.left + gr.width / 2, gcy = gr.top + gr.height / 2;
        var gdd = (clientX - gcx) * (clientX - gcx) + (clientY - gcy) * (clientY - gcy);
        if (gdd < bestD) { bestD = gdd; best = items[gi]; bestAfter = Math.abs(clientY - gcy) > gr.height * 0.3 ? clientY > gcy : clientX > gcx; }
      }
      if (!best) return;
      dragPlaceholderTo(bestAfter ? best.nextElementSibling : best);
      return;
    }
    /* 끼는 자리 기준선도 손가락이 움직이는 방향으로 조금 더 넘어야 바뀌게 해요 */
    var up = clientY < (d.lockY === undefined ? d.startY : d.lockY);
    var dead = up ? DRAG_DEAD * 0.6 : -DRAG_DEAD * 0.6;
    var before = null;
    for (var i = 0; i < items.length; i++) {
      var r = items[i].getBoundingClientRect();
      if (clientY < r.top + r.height * 0.55 + dead) { before = items[i]; break; }
    }
    if (!before && (d.kind === 'worknote' || d.kind === 'workcard')) before = d.list.querySelector('.wn-addrow');
    dragPlaceholderTo(before);
  }

  /* 마우스·펜 — 350ms 꾹 누르면 끌기 시작 */
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch') return;
    if (e.button !== undefined && e.button > 0) return;
    var meta = dragMetaOf(e.target);
    if (!meta) return;
    dragHoldStart(meta, e.clientX, e.clientY);
  });

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    if (dragMove) {
      if (e.cancelable) e.preventDefault();
      dragTo(e.clientY, e.clientX);
      return;
    }
    if (dragHold && (Math.abs(e.clientY - dragHold.y) > 8 || Math.abs(e.clientX - dragHold.x) > 8)) dragHoldCancel();
  }, { passive: false });

  document.addEventListener('pointerup', function (e) {
    if (e.pointerType === 'touch') return;
    dragFinish();
  });

  document.addEventListener('pointercancel', function (e) {
    if (e.pointerType === 'touch') return;
    dragFinish();
  });

  /* 터치 — 꾹 누르기 전에 손가락이 움직이면 그냥 스크롤, 꾹 누른 뒤엔 끌기 */
  document.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { dragHoldCancel(); return; }
    var t = e.touches[0];
    var meta = dragMetaOf(e.target);
    if (!meta) return;
    dragHoldStart(meta, t.clientX, t.clientY);
  }, { passive: true });

  document.addEventListener('touchmove', function (e) {
    var t = e.touches && e.touches[0];
    if (dragMove) {
      if (e.cancelable) e.preventDefault();
      if (t) dragTo(t.clientY, t.clientX);
      return;
    }
    if (dragHold && t && (Math.abs(t.clientY - dragHold.y) > 10 || Math.abs(t.clientX - dragHold.x) > 10)) dragHoldCancel();
  }, { passive: false });

  document.addEventListener('touchend', function () { dragFinish(); });
  document.addEventListener('touchcancel', function () { dragFinish(); });

  /* 끌고 난 바로 뒤의 클릭은 삼켜요 (카드가 펼쳐지거나 체크되지 않게) */
  document.addEventListener('click', function (e) {
    if (Date.now() < dragQuiet) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  /* 꾹 누를 때 뜨는 브라우저 메뉴는 막아요 */
  document.addEventListener('contextmenu', function (e) {
    if (dragMove || dragHold || dragMetaOf(e.target)) e.preventDefault();
    else if (e.target && e.target.closest && e.target.closest('.mbr[data-bot]')) e.preventDefault();
  });

  /* ---------- 구분선 — 오른쪽 ✕ 대신, 살짝 꾹 누르면(약 450ms) 삭제할까요? ---------- */
  var hrPress = null;

  function hrInfoOf(el) {
    if (!el || !el.getAttribute) return null;
    var kind = el.getAttribute('data-hr');
    if (!kind) return null;
    return {
      kind: kind,
      memoId: el.getAttribute('data-memo') || '',
      itemId: el.getAttribute('data-item') || el.getAttribute('data-wn-hr') || ''
    };
  }

  /* 구분선 카드·구분선 줄을 눌렀는지 (⋮⋮ 핸들은 빼고) */
  function hrLineOf(target) {
    if (!target || !target.closest) return null;
    if (target.closest('.drag-dots')) return null;
    var box = target.closest('.memo-hr-card') || target.closest('li.cb-hr') || target.closest('.wn-hr-card');
    if (!box) return null;
    return box.querySelector('[data-hr]');
  }

  function hrPressCancel() {
    if (!hrPress) return;
    if (hrPress.timer) window.clearTimeout(hrPress.timer);
    hrPress = null;
  }

  /* 꾹 누르고 있으면 구분선을 지울지 물어요 (끌기로 넘어가면 움직이기가 우선) */
  function hrPressFire() {
    if (!hrPress) return;
    var target = hrPress.box;
    var kept = hrPress.info;
    hrPress = null;
    if (target && target.classList) target.classList.remove('pressing');
    askDeleteDivider(kept);
  }
  /* 끌기가 시작되면 지우기 타이머를 조금 미루어, 움직이면 지우지 않고 옮기게 해요 */
  function hrPressDefer() {
    if (!hrPress) return;
    window.clearTimeout(hrPress.timer);
    hrPress.timer = window.setTimeout(hrPressFire, 220);
  }

  function askDeleteDivider(info) {
    if (!info) return;
    if (!window.confirm('이 구분선을 삭제할까요?')) return;
    if (info.kind === 'wn') {
      var noteId = info.itemId;
      var had = state.workNotes.length;
      state.workNotes = state.workNotes.filter(function (n) { return n.id !== noteId; });
      if (state.workNotes.length === had) return;
      state.wnOrder = (state.wnOrder || []).filter(function (k) { return k !== noteId; });
      save(); renderWork();
      toast('구분선을 지웠어요');
      return;
    }
    if (info.kind === 'card') {
      var before = state.memos.length;
      state.memos = state.memos.filter(function (m) { return m.id !== info.memoId; });
      if (state.memos.length === before) return;
      save(); renderMemoRoom();
      toast('구분선을 지웠어요');
      return;
    }
    var memo = findById(state.memos, info.memoId);
    if (!memo || !Array.isArray(memo.items)) return;
    var b = memo.items.length;
    memo.items = memo.items.filter(function (it) { return it.id !== info.itemId; });
    if (memo.items.length === b) return;
    memoOpen[memo.id] = true;
    save(); renderMemoRoom();
    toast('구분선을 지웠어요');
  }

  document.addEventListener('pointerdown', function (e) {
    var line = hrLineOf(e.target);
    if (!line) return;
    if (e.button !== undefined && e.button > 0) return;
    var box = line.closest('.memo-hr-card') || line.closest('li.cb-hr') || line.closest('.wn-hr-card');
    var info = hrInfoOf(line);
    if (!box || !info) return;
    hrPressCancel();
    hrPress = {
      info: info, box: box, pointerId: e.pointerId,
      x: e.clientX, y: e.clientY,
      timer: window.setTimeout(hrPressFire, 450)
    };
    box.classList.add('pressing');
  });

  document.addEventListener('pointermove', function (e) {
    if (!hrPress || e.pointerId !== hrPress.pointerId) return;
    if (Math.abs(e.clientX - hrPress.x) > 10 || Math.abs(e.clientY - hrPress.y) > 10) {
      if (hrPress.box) hrPress.box.classList.remove('pressing');
      hrPressCancel();
    }
  }, { passive: true });

  document.addEventListener('pointerup', function (e) {
    if (!hrPress) return;
    if (e.pointerId !== undefined && e.pointerId !== hrPress.pointerId) return;
    if (hrPress.box) hrPress.box.classList.remove('pressing');
    hrPressCancel();
  });

  document.addEventListener('pointercancel', function () {
    if (!hrPress) return;
    if (hrPress.box) hrPress.box.classList.remove('pressing');
    hrPressCancel();
  });

  /* 모바일에서 꾹 누를 때 뜨는 메뉴는 막아요 */
  document.addEventListener('contextmenu', function (e) {
    var line = hrLineOf(e.target);
    if (line) e.preventDefault();
  });

  /* 키보드 — 구분선에 포커스를 두고 Enter·Space·Delete */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar' && e.key !== 'Delete' && e.key !== 'Backspace') return;
    var line = e.target && e.target.closest ? e.target.closest('[data-hr]') : null;
    if (!line) return;
    e.preventDefault();
    askDeleteDivider(hrInfoOf(line));
  });

  /* ＋ 추가 → 일반 메모장 / 체크리스트 / 구분선 고르기 */
  function openMemoTypeSheet() {
    openSheet({
      title: '메모장 추가',
      hideActions: true,
      body: '<p class="sheet-lead">무엇을 더할까요?</p>'
        + '<div class="memo-type">'
        + '<button type="button" class="memo-type-btn" data-act="memo-create" data-type="note">'
        + '<span class="mt-ico" aria-hidden="true">📝</span><b>일반 메모장</b><small>자유롭게 글을 적어 둬요</small></button>'
        + '<button type="button" class="memo-type-btn" data-act="memo-create" data-type="check">'
        + '<span class="mt-ico" aria-hidden="true">✅</span><b>체크리스트</b><small>항목을 하나씩 체크해요</small></button>'
        + '<button type="button" class="memo-type-btn" data-act="memo-create" data-type="hr">'
        + '<span class="mt-ico" aria-hidden="true">➖</span><b>구분선</b><small>메모장 사이를 가로로 나눠요</small></button>'
        + '</div>'
    });
  }

  /* 큰 틀 구분선 카드 만들기 — ⋮⋮ 로 옮기고 ✕ 로 지울 수 있어요 */
  function addMemoDivider() {
    var made = { id: uid('memo-hr-'), title: '구분선', type: 'hr', text: '', items: [] };
    state.memos.push(made);
    save(); renderMemoRoom();
    toast('구분선을 넣었어요 · ⋮⋮ 로 위치를 옮겨 보세요');
  }

  /* 고른 종류로 새 메모장 만들기 — 같은 시트 자리에서 바로 바뀌어요 */
  function openMemoCreateSheet(type) {
    var isCheck = type === 'check';
    var n = state.memos.length + 1;
    openSheet({
      title: isCheck ? '체크리스트 추가' : '일반 메모장 추가',
      fields: isCheck ? [
        { name: 'title', label: '제목', type: 'text', value: '체크리스트 ' + n, placeholder: '예) 장바구니' }
      ] : [
        { name: 'title', label: '제목', type: 'text', value: '메모장 ' + n, placeholder: '예) 메모장 1' },
        { name: 'text', label: '메모 (선택)', type: 'textarea', value: '', placeholder: '자유롭게 적어 두세요. 줄바꿈도 그대로 남아요.', tall: true }
      ],
      onSubmit: function (v) {
        var made = {
          id: uid('memo-'),
          title: String(v.title || '').trim() || (isCheck ? '체크리스트' : '메모장'),
          type: isCheck ? 'check' : 'note',
          text: isCheck ? '' : String(v.text || '').replace(/\r/g, ''),
          items: []
        };
        state.memos.push(made);
        memoOpen[made.id] = true;
        save(); renderMemoRoom();
        toast(isCheck ? '체크리스트를 추가했어요' : '메모장을 추가했어요');
      }
    });
  }

  function addMemoItem(memoId) {
    var memo = findById(state.memos, memoId);
    if (!memo) return;
    if (!Array.isArray(memo.items)) memo.items = [];
    var input = $('[data-memo-input="' + memoId + '"]');
    var text = String((input ? input.value : memoDraft[memoId]) || '').trim();
    if (!text) {
      toast('넣을 항목을 먼저 적어 주세요');
      return;
    }
    memo.items.push({ id: uid('ci-'), text: text, done: false });
    memoDraft[memoId] = '';
    memoOpen[memoId] = true;
    save(); renderMemoRoom();
  }

  /* ---------------------------------------------------------
     9. 5번 방 — NEW (빅뉴스 10 + 부산 10 + 부산·근교 행사)
  --------------------------------------------------------- */
  function eventStatus(it) {
    var t = todayKey();
    if (it.start && t < it.start) return { cls: 'soon', label: 'D-' + diffDays(t, it.start) };
    if (it.end && t > it.end) return { cls: 'off', label: '종료' };
    return { cls: 'live', label: '진행 중' };
  }

  function renderEvents(data) {
    var ev = data && data.events;
    if (!ev || !Array.isArray(ev.items) || !ev.items.length) return '';
    var html = '';
    html += '<h2 class="sec-title">' + esc(ev.title || '부산·근교 축제·박람회·행사') + '<small>' + ev.items.length + '곳 · ' + esc(ev.date || '') + ' 기준</small></h2>';
    html += '<div class="event-card">';
    ev.items.forEach(function (it) {
      var st = eventStatus(it);
      var meta = [];
      if (it.period) meta.push(it.period);
      if (it.place) meta.push(it.place);
      if (it.time) meta.push(it.time);
      html += '<a class="event-item" href="' + esc(it.link || '#') + '" target="_blank" rel="noopener">';
      html += '<div class="ev-head"><span class="ev-cat">' + esc(it.category || '행사') + '</span>';
      html += '<span class="ev-status ' + st.cls + '">' + esc(st.label) + '</span></div>';
      html += '<div class="ev-title">' + esc(it.title);
      if (it.free) html += ' <i class="ev-free">(무료)</i>';
      html += '</div>';
      if (meta.length) html += '<div class="ev-meta">' + esc(meta.join(' · ')) + '</div>';
      if (it.price && !(it.free && String(it.price).replace(/\s/g, '') === '무료')) html += '<div class="ev-price' + (it.free ? ' free' : '') + '">' + esc(it.price) + '</div>';
      if (it.note) html += '<div class="ev-note">' + esc(it.note) + '</div>';
      html += '</a>';
    });
    html += '</div>';
    return html;
  }

  function loadFortune(force) {
    fortuneState = 'loading';
    var url = 'data.json?v=' + APP_VER + (force ? '&t=' + Date.now() : '');
    var opts = { cache: force ? 'reload' : 'no-cache' };
    function done() { rerender(); }
    if (typeof fetch !== 'function') {
      fortuneState = 'fail';
      try {
        var c0 = window.localStorage.getItem(FORTUNE_CACHE);
        if (c0) fortuneData = JSON.parse(c0);
      } catch (e2) { /* 무시 */ }
      done();
      return;
    }
    fetch(url, opts).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (json) {
      fortuneData = json;
      fortuneState = 'ok';
      try { window.localStorage.setItem(FORTUNE_CACHE, JSON.stringify(json)); } catch (e) { /* 무시 */ }
      done();
    }).catch(function () {
      fortuneState = 'fail';
      if (!fortuneData) {
        try {
          var c1 = window.localStorage.getItem(FORTUNE_CACHE);
          if (c1) fortuneData = JSON.parse(c1);
        } catch (e) { /* 무시 */ }
      }
      done();
    });
  }

  /* ---------------------------------------------------------
     9-1. NEW 방 — 하루 한 번 새 소식 받기
     · data.json 은 저장소에 올려 둔 정적 파일이라 [새로고침]을 눌러도 내용이 그대로예요.
       그래서 하루 한 번(그리고 새로고침을 누를 때) 날씨는 Open-Meteo,
       뉴스는 연합뉴스 RSS(rss2json 경유)에서 바로 받아 화면을 새로 그립니다.
     · 못 받은 항목은 지난 값/기본 data.json 값을 그대로 둡니다.
  --------------------------------------------------------- */
  var NEW_LIVE_KEY = 'pastel-desk-new-live-v1';
  var NEW_LIVE_MS = 9000;
  var newLiveBusy = false;
  var BUSAN_LAT = 35.1796, BUSAN_LON = 129.0756;

  function newLiveStored() {
    try {
      var raw = JSON.parse(window.localStorage.getItem(NEW_LIVE_KEY) || 'null');
      return (raw && typeof raw === 'object') ? raw : null;
    } catch (e) { return null; }
  }
  function newLiveSave(obj) {
    try { window.localStorage.setItem(NEW_LIVE_KEY, JSON.stringify(obj)); } catch (e) { /* 무시 */ }
  }
  function newLiveApply(obj) {
    if (!obj) return false;
    if (!fortuneData || typeof fortuneData !== 'object') fortuneData = {};
    if (obj.weather) fortuneData.weather = obj.weather;
    if (obj.news) fortuneData.news = obj.news;
    if (obj.updated) fortuneData.updated = obj.updated;
    return true;
  }
  /* 이 화면에서 함께 쓰는 NEW 방 자료 (뉴담당 탐구이 브리핑이 읽어요) */
  function newRoomData() {
    var src = (fortuneData && typeof fortuneData === 'object') ? fortuneData : {};
    var c = newLiveStored();
    var fresh = (c && c.date === todayKey()) ? c : null;
    /* 오늘 받아 둔 새 소식이 있으면 그것부터 — 화면이 다 그려지기 전에도 같은 값을 봐요 */
    return {
      news: (fresh && fresh.news) || src.news || null,
      weather: (fresh && fresh.weather) || src.weather || null,
      events: src.events || null,
      updated: (fresh && fresh.updated) || src.updated || ''
    };
  }

  function fetchJsonMs(url, ms) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = window.setTimeout(function () {
        if (done) return;
        done = true;
        reject(new Error('timeout'));
      }, ms || NEW_LIVE_MS);
      fetch(url, { cache: 'no-store' }).then(function (res) {
        if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 0));
        return res.json();
      }).then(function (json) {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        resolve(json);
      }).catch(function (err) {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        reject(err);
      });
    });
  }

  function wmoInfo(code) {
    var c = Number(code);
    if (c === 0) return { cond: '맑음', icon: '☀️' };
    if (c === 1) return { cond: '대체로 맑음', icon: '🌤️' };
    if (c === 2) return { cond: '구름 조금', icon: '⛅' };
    if (c === 3) return { cond: '흐림', icon: '☁️' };
    if (c === 45 || c === 48) return { cond: '안개', icon: '🌫️' };
    if (c >= 51 && c <= 57) return { cond: '이슬비', icon: '🌦️' };
    if (c >= 61 && c <= 67) return { cond: '비', icon: '🌧️' };
    if (c >= 71 && c <= 77) return { cond: '눈', icon: '🌨️' };
    if (c >= 80 && c <= 82) return { cond: '소나기', icon: '🌦️' };
    if (c >= 85 && c <= 86) return { cond: '소나기 눈', icon: '🌨️' };
    if (c >= 95) return { cond: '천둥번개', icon: '⛈️' };
    return { cond: '맑음', icon: '☀️' };
  }
  function dustGrade(kind, v) {
    var n = Number(v);
    if (!isFinite(n)) return '';
    if (kind === 'pm10') return n <= 30 ? '좋음' : (n <= 80 ? '보통' : (n <= 150 ? '나쁨' : '매우나쁨'));
    return n <= 15 ? '좋음' : (n <= 35 ? '보통' : (n <= 75 ? '나쁨' : '매우나쁨'));
  }
  /* 받아 온 값으로 화면 조각(data.weather 모양)을 만들어요 */
  function buildLiveWeather(om, air, base) {
    if (!om || !om.current || !om.daily) return null;
    var daily = om.daily;
    var today = todayKey();
    var cur = wmoInfo(om.current.weather_code);
    var high0 = Math.round(Number(daily.temperature_2m_max[0]));
    var low0 = Math.round(Number(daily.temperature_2m_min[0]));
    var rain0 = Math.round(Number((daily.precipitation_probability_max || [0])[0] || 0));
    var wind0 = Number((daily.wind_speed_10m_max || [0])[0] || 0);
    /* 오늘 아침(8시)·낮(15시) 하늘 */
    var morningCond = '', noonCond = '';
    try {
      var times = om.hourly.time || [];
      var codes = om.hourly.weather_code || [];
      for (var i = 0; i < times.length; i++) {
        var t0 = String(times[i]);
        if (t0.slice(0, 10) !== today) continue;
        var hh = Number(t0.slice(11, 13));
        if (hh === 8) morningCond = wmoInfo(codes[i]).cond;
        if (hh === 15) noonCond = wmoInfo(codes[i]).cond;
      }
    } catch (e) { /* 무시 */ }
    var week = [];
    var rainDays = 0;
    for (var d = 0; d < 7; d++) {
      var dk = String(daily.time[d] || '');
      if (!dk) continue;
      var wi = wmoInfo(daily.weather_code[d]);
      var pr = Math.round(Number((daily.precipitation_probability_max || [])[d] || 0));
      if (pr >= 50) rainDays++;
      week.push({
        date: dk,
        dow: ['일', '월', '화', '수', '목', '금', '토'][new Date(dk + 'T12:00:00').getDay()],
        icon: wi.icon, cond: wi.cond,
        high: Math.round(Number(daily.temperature_2m_max[d])),
        low: Math.round(Number(daily.temperature_2m_min[d])),
        today: d === 0
      });
    }
    var note = '';
    if (rain0 >= 50) note = '비 올 확률 ' + rain0 + '%예요 · 우산 챙기세요.';
    else if (high0 - low0 >= 8) note = '아침 ' + low0 + '도, 낮 ' + high0 + '도로 일교차가 ' + (high0 - low0) + '도예요.';
    var dust = null;
    try {
      if (air && air.current) {
        var pm10 = Math.round(Number(air.current.pm10));
        var pm25 = Math.round(Number(air.current.pm2_5));
        dust = {
          pm10: { value: pm10, grade: dustGrade('pm10', pm10) },
          pm25: { value: pm25, grade: dustGrade('pm25', pm25) }
        };
      }
    } catch (e) { /* 무시 */ }
    if (!dust && base && base.dust) dust = base.dust;
    return {
      place: '부산 날씨',
      observedAt: String(om.current.time || ''),
      now: Math.round(Number(om.current.temperature_2m)),
      cond: cur.cond,
      icon: cur.icon,
      high: high0,
      low: low0,
      day: (morningCond ? '아침 ' + morningCond : '오늘 ' + cur.cond) + (noonCond ? ', 낮 ' + noonCond : ''),
      rain: (rain0 >= 30 ? '비 올 확률 ' + rain0 + '%' : '오늘은 비 소식 없음 · 강수확률 ' + rain0 + '%'),
      wind: '바람 최대 ' + (Math.round(wind0 * 10) / 10) + 'm/s',
      dust: dust,
      note: note,
      week: week,
      weekNote: rainDays >= 2 ? '이번 주 비 오는 날 ' + rainDays + '일이에요.' : ''
    };
  }

  function stripTags(s) {
    return String(s == null ? '' : s)
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;|&amp;|&quot;|&#39;|&lt;|&gt;/g, function (m) {
        return ({ '&nbsp;': ' ', '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>' })[m] || ' ';
      })
      .replace(/\s+/g, ' ').trim();
  }
  /* 연합뉴스 최신·경제·사회 — 한 피드만으로 10건이 안 채워져서 같이 받아요 */
  var NEWS_NAT_FEEDS = [
    'https://www.yna.co.kr/rss/news.xml',
    'https://www.yna.co.kr/rss/economy.xml',
    'https://www.yna.co.kr/rss/society.xml'
  ];
  function rssFeed(url, count) {
    return fetchJsonMs('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(url)
      + (count ? '&count=' + count : ''), NEW_LIVE_MS * 1.5);
  }
  /* 구글 뉴스 검색 피드 — 부산처럼 지역 기사가 한 피드에 모자랄 때 */
  function gnewsFeed(q) {
    var url = 'https://news.google.com/rss/search?q=' + encodeURIComponent(q) + '&hl=ko&gl=KR&ceid=KR:ko';
    return rssFeed(url, 20);
  }
  /* 같은 사건을 여러 번 올린 기사([1보]·[2보])는 앞머리가 같아 한 번만 남겨요 */
  function dedupeNews(list) {
    var out = [], seen = [];
    list.forEach(function (x) {
      var k = String(x.title || '').replace(/^\s*\[[^\]]*\]\s*/, '')
        .replace(/[\s\"'“”‘’…·\-–—\[\]()<>.,!?]/g, '').slice(0, 6);
      if (!k) return;
      for (var i = 0; i < seen.length; i++) if (seen[i] === k) return;
      seen.push(k);
      out.push(x);
    });
    return out;
  }

  /* 구글 뉴스 항목 — 제목 끝 ' - 매체'를 떼어 출처로 써요 */
  function gnewsItems(json, n) {
    var out = [];
    ((json && json.items) || []).slice(0, n).forEach(function (it) {
      var title = stripTags(it && it.title);
      if (!title) return;
      var source = '';
      var idx = title.lastIndexOf(' - ');
      if (idx > 0) {
        var maybe = title.slice(idx + 3).trim();
        if (maybe && maybe.length <= 20) { source = maybe; title = title.slice(0, idx).trim(); }
      }
      out.push({
        title: title,
        summary: '',
        source: source || '구글뉴스',
        keyword: '',
        link: String((it && it.link) || '')
      });
    });
    return out;
  }

  /* 부산 소식 차례 — 제목에 부산이 있는 기사를 먼저, 그다음 부산·울산·경남 */
  function busanScore(x) {
    var t = String((x && x.title) || '');
    if (/부산/.test(t)) return 2;
    if (/울산|경남|김해|양산|창원|거제|밀양|진주/.test(t)) return 1;
    return 0;
  }

  function rssItems(json, n, source) {
    var out = [];
    ((json && json.items) || []).slice(0, n).forEach(function (it) {
      var title = stripTags(it && it.title);
      if (!title) return;
      out.push({
        title: title,
        summary: stripTags(it.description || it.content).slice(0, 140),
        source: source || stripTags((json && json.feed && json.feed.title) || '연합뉴스'),
        keyword: '',
        link: String((it && it.link) || '')
      });
    });
    return out;
  }

  /* NEW 방 자료를 지금 받아 옵니다. force=true 면 오늘 이미 받았어도 다시 */
  function refreshNewLive(force, done) {
    var cb = typeof done === 'function' ? done : function () {};
    var today = todayKey();
    var cached = newLiveStored();
    if (!force && cached && cached.date === today) {
      newLiveApply(cached);
      cb(false);
      return;
    }
    if (newLiveBusy) { cb(false); return; }
    newLiveBusy = true;
    var base = (fortuneData && fortuneData.weather) || null;
    var omUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + BUSAN_LAT + '&longitude=' + BUSAN_LON
      + '&current=temperature_2m,weather_code&hourly=temperature_2m,weather_code'
      + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max'
      + '&timezone=Asia%2FSeoul&forecast_days=7';
    var airUrl = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + BUSAN_LAT
      + '&longitude=' + BUSAN_LON + '&current=pm10,pm2_5&timezone=Asia%2FSeoul';
    var pWeather = fetchJsonMs(omUrl).catch(function () { return null; });
    var pAir = fetchJsonMs(airUrl).catch(function () { return null; });
    /* 연합뉴스 최신·경제·사회 피드를 같이 받아 중복을 걸러요 */
    var pNat = rssFeed(NEWS_NAT_FEEDS[0], 16).catch(function () { return null; });
    var pNat2 = rssFeed(NEWS_NAT_FEEDS[1], 16).catch(function () { return null; });
    var pNat3 = rssFeed(NEWS_NAT_FEEDS[2], 16).catch(function () { return null; });
    var pBus = rssFeed('https://www.yna.co.kr/rss/local.xml', 40).catch(function () { return null; });
    var pBus2 = gnewsFeed('부산').catch(function () { return null; });
    Promise.all([pWeather, pAir, pNat, pNat2, pNat3, pBus, pBus2]).then(function (res) {
      var om = res[0], air = res[1], natJson = res[2], nat2Json = res[3], nat3Json = res[4], busJson = res[5], bus2Json = res[6];
      var out = { date: today, updated: nowStamp() };
      var weather = buildLiveWeather(om, air, base);
      if (weather) out.weather = weather;
      var natAll = [];
      natAll = natAll.concat(rssItems(natJson, 16, '연합뉴스'))
        .concat(rssItems(nat2Json, 16, '연합뉴스'))
        .concat(rssItems(nat3Json, 16, '연합뉴스'));
      var national = dedupeNews(natAll).slice(0, 10);
      var localAll = rssItems(busJson, 40, '연합뉴스').filter(function (x) {
        return /부산|울산|경남|김해|양산|창원|거제|밀양|진주/.test(x.title + ' ' + x.summary);
      });
      /* 부산 소식 — 전국 피드의 부산·울산·경남 기사 + 구글 뉴스 부산 검색 (중복은 한 번만) */
      var busAll = dedupeNews(localAll.concat(gnewsItems(bus2Json, 20)));
      var busan = busAll.map(function (x, i) { return { x: x, i: i, s: busanScore(x) }; })
        .sort(function (a, b) { return b.s - a.s || a.i - b.i; })
        .slice(0, 10).map(function (o) { return o.x; });
      if (national.length || busan.length) {
        out.news = {
          date: today,
          summary: '헤드라인 ' + national.length + '건 · 부산 ' + busan.length + '건',
          national: national,
          busan: busan
        };
      }
      var got = !!(out.weather || out.news);
      if (got) {
        newLiveSave(out);
        newLiveApply(out);
      }
      newLiveBusy = false;
      cb(got);
      rerender();
      if (currentRoom === '5') renderNew();
      try { if (window.KH && KH.paintDeptPanels) KH.paintDeptPanels(); } catch (e) { /* 무시 */ }
    }).catch(function () {
      newLiveBusy = false;
      cb(false);
    });
  }
  /* 오늘 아직 안 받았으면 조용히 한 번 받아요 (하루 1회) */
  function ensureNewLiveToday() {
    var c = newLiveStored();
    if (c && c.date === todayKey()) { newLiveApply(c); return; }
    refreshNewLive(false);
  }
  window.KH_NEW_REFRESH = refreshNewLive;

  /* ---------------------------------------------------------
     10. 3번 방 — WORK (타이머 · SNS 체크 · 문구 복사)
  --------------------------------------------------------- */
  var SNS_ITEMS = [
    { id: 'blog', label: '블로그', emoji: '📝' },
    { id: 'clip', label: '클립', emoji: '🎬' },
    { id: 'insta', label: '인스타', emoji: '📷' }
  ];

  /* 알림음 — 타이머가 끝났을 때 한 번 울려요 (집중 타이머는 없앴고, 방 안 타이머 칸이 써요) */
  var audioCtx = null;
  function beep() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume();
      [0, 0.22, 0.44].forEach(function (offset, i) {
        var t0 = audioCtx.currentTime + offset;
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = i === 2 ? 1046 : 784;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.24, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.2);
      });
    } catch (e) { /* 소리가 안 나도 타이머는 계속 */ }
  }
  function beepOnce(freq, dur) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume();
      var t0 = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch (e) { /* 무시 */ }
  }

  var memoOpen = {};
  var memoDraft = {};

  /* ---------------------------------------------------------
     9-2. 3번 방 — 리스트 (할 일 · 기한 · 체크하면 내려갔다가 다음 날 자동 삭제)
  --------------------------------------------------------- */
  var workDraft = { platform: '', amount: '', category: '', title: '', due: '', dueAt: 0, insta: false, blog: true, guideline: '', guideOpen: false };

  /* 리스트 한 줄의 금액 — amount 칸을 먼저 쓰고, 예전 글의 [50,000원]도 읽어요 */
  function workItemAmount(it) {
    if (it && typeof it.amount === 'number' && isFinite(it.amount) && it.amount >= 0) return Math.round(it.amount);
    var raw = String((it && it.text) || '');
    var re = /\[\s*([0-9][0-9,]*(?:\.[0-9]+)?)\s*(만)?\s*원\s*\]/g;
    var m, sum = 0, any = false;
    while ((m = re.exec(raw))) {
      var n = parseFloat(String(m[1]).replace(/,/g, ''));
      if (!isFinite(n) || n < 0) continue;
      sum += Math.round(m[2] ? n * 10000 : n);
      any = true;
    }
    return any ? sum : 0;
  }

  /* 플랫폼 · 브랜드명+물품명 · 금액으로 나눠 읽기 — 예전 한 줄 글도 그대로 읽어요 */
  function workItemParts(it) {
    var platform = typeof it.platform === 'string' ? it.platform.trim() : '';
    var title = typeof it.title === 'string' ? it.title.trim() : '';
    var hasAmount = typeof it.amount === 'number' && isFinite(it.amount) && it.amount >= 0;
    if (title || platform || hasAmount) {
      return { structured: true, platform: platform, title: title, amount: hasAmount ? Math.round(it.amount) : 0 };
    }
    var raw = String(it.text || '');
    var rest = raw;
    var lead = raw.match(/^\s*\[([^\]\n]{1,14})\]\s*/);
    var leadPlat = '';
    if (lead && !/원\s*$/.test(lead[1])) {
      leadPlat = lead[1].trim();
      rest = raw.slice(lead[0].length);
    }
    var bare = rest.replace(/\[\s*[0-9][0-9,]*(?:\.[0-9]+)?\s*(?:만)?\s*원\s*\]/g, ' ').replace(/\s+/g, ' ').trim();
    return { structured: false, platform: leadPlat, title: bare, amount: workItemAmount(it) };
  }

  /* 저장·다른 화면(및 글감·검색·야간 브리핑)이 함께 쓰는 한 줄 글 */
  function workTextOf(o) {
    var parts = [];
    var plat = String((o && o.platform) || '').replace(/\s+/g, ' ').trim();
    var title = String((o && o.title) || '').replace(/\s+/g, ' ').trim();
    var amount = Math.round(Number(o && o.amount));
    if (plat) parts.push('[' + plat + ']');
    if (title) parts.push(title);
    if (isFinite(amount) && amount > 0) parts.push('[' + workMoneyText(amount) + '원]');
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }

  /* 50000 → 50,000 (화면·저장 글 어디서나 같은 모양) */
  function workMoneyText(n) {
    return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* '50,000' · '50000원' · '5만원' → 50000 */
  function workAmountValue(v) {
    var s = String(v == null ? '' : v).replace(/\s+/g, '');
    var man = s.match(/(\d+(?:\.\d+)?)만/);
    if (man) {
      var mv = Math.round(parseFloat(man[1]) * 10000);
      if (isFinite(mv) && mv > 0) return mv;
    }
    var n = Math.round(Number(s.replace(/[^0-9]/g, '')));
    return isFinite(n) && n > 0 ? n : 0;
  }
  /* 기한 날짜는 한 번 고르면 등록하고 나서도 그대로 남아 연달아 등록할 수 있어요.
     마지막으로 고르거나 등록한 뒤 1시간(3,600,000ms)이 지나거나 앱을 새로 열면 비워요. */
  var WORK_DUE_KEEP_MS = 3600000;
  /* 리스트 검색어 — 다시 그려도 남아 있게 */
  var workSearch = '';

  /* 체크한 날(checkedAt)이 오늘이 아니면 지워요 — 다음 날 자동 삭제 */
  function purgeWorkList() {
    var t = todayKey();
    if (!Array.isArray(state.workList)) { state.workList = []; return false; }
    var before = state.workList.length;
    state.workList = state.workList.filter(function (it) {
      return !(it && it.done && it.checkedAt && it.checkedAt < t);
    });
    return state.workList.length !== before;
  }

  function workSorted() {
    var list = (state.workList || []).slice();
    var open = list.filter(function (it) { return !it.done; }).sort(function (a, b) {
      var ad = a.due || '';
      var bd = b.due || '';
      if (ad && bd && ad !== bd) return ad < bd ? -1 : 1;
      if (ad && !bd) return -1;
      if (!ad && bd) return 1;
      return (a.created || 0) - (b.created || 0);
    });
    var done = list.filter(function (it) { return it.done; }).sort(function (a, b) {
      if (String(a.checkedAt || '') !== String(b.checkedAt || '')) {
        return String(a.checkedAt || '') < String(b.checkedAt || '') ? 1 : -1;
      }
      return (b.created || 0) - (a.created || 0);
    });
    return open.concat(done);
  }

  /* 기한 구간의 끝 — 이번 주 일요일과 다음 주 월요일 */
  function workWeekEnd() {
    var ws = parseKey(weekStartKey());
    return { sunday: dayKey(addDays(ws, 6)), nextMon: dayKey(addDays(ws, 7)) };
  }

  function workBucketOf(it, t, ends) {
    if (!it.due) return 'next';
    if (it.due < t) return 'late';
    if (it.due === t) return 'today';
    if (it.due <= ends.sunday) return 'week';
    return 'next';
  }

  function workDueBadge(due) {
    if (!due) return '';
    var gap = diffDays(todayKey(), due);
    var label = gap === 0 ? 'D-DAY' : (gap > 0 ? 'D-' + gap : 'D+' + Math.abs(gap));
    var cls = gap < 0 ? ' late' : (gap === 0 ? ' today' : '');
    return '<span class="wl-date">' + esc(md(due)) + '</span><span class="wl-dday' + cls + '">' + label + '</span>';
  }

  function workItemHtml(it) {
    var parts = workItemParts(it);
    var label = parts.title || String(it.text || '');
    var html = '<li class="wl-item' + (it.done ? ' done' : '') + '">';
    html += '<button class="wl-check" data-act="wl-toggle" data-id="' + esc(it.id) + '" aria-pressed="' + !!it.done
      + '" aria-label="' + esc(label) + ' 완료">✓</button>';
    html += '<div class="wl-body">';
    /* 1줄 — 브랜드명 + 물품명 */
    html += '<div class="wl-line1">'
      + '<span class="wl-text">' + esc(label) + '</span>'
      + '<button class="wl-done' + (it.done ? ' on' : '') + '" data-act="wl-toggle" data-id="' + esc(it.id) + '"'
      + ' aria-pressed="' + !!it.done + '" aria-label="' + esc(label) + (it.done ? ' 완료 취소' : ' 완료') + '"'
      + ' title="' + (it.done ? '완료 취소' : '완료 — 다음 날 리스트에서 지워져요') + '">' + (it.done ? '완료됨' : '완료') + '</button>'
      + '<button class="wl-edit" data-act="wl-edit" data-id="' + esc(it.id) + '" aria-label="' + esc(label) + ' 고치기" title="고치기">✎</button>'
      + '<button class="wl-del" data-act="wl-del" data-id="' + esc(it.id) + '" aria-label="' + esc(label) + ' 삭제">✕</button>'
      + '</div>';
    /* 2줄 — 플랫폼 · 금액 · 날짜 */
    html += '<div class="wl-line2">';
    if (it.category) html += '<em class="wl-cat">' + esc(it.category) + '</em>';
    if (parts.platform) html += '<em class="wl-plat">' + esc(parts.platform) + '</em>';
    if (it.brand) html += '<em class="wl-brand">' + esc(it.brand) + '</em>';
    if (it.insta) html += '<em class="wl-insta-chip wl-insta">인스타</em>';
    if (it.blog) html += '<em class="wl-insta-chip wl-blog">블로그</em>';
    if (it.clip) html += '<em class="wl-insta-chip wl-clip">클립</em>';
    if (parts.amount) html += '<b class="wl-amt">' + esc(wonText(parts.amount)) + '</b>';
    html += '<button class="wl-due" data-act="wl-due" data-id="' + esc(it.id) + '" aria-label="' + esc(label) + ' 기한 바꾸기" title="기한 바꾸기">';
    html += it.due ? workDueBadge(it.due) : '<span class="wl-date add">＋ 날짜</span>';
    html += '</button>';
    html += '</div>';
    if (it.guideline) {
      html += '<button class="wl-guide" data-act="wl-edit" data-id="' + esc(it.id) + '" aria-label="' + esc(label) + ' 가이드라인 보기">'
        + esc(String(it.guideline)) + '</button>';
    }
    html += '</div></li>';
    return html;
  }

  /* 리스트 한 장 — 블로그 콘텐츠 기획서 양식 (제품·브랜드·키워드·유형·말투·분량·요청사항)
     · 플랫폼 · 금액 · 인스타 · 기간은 내가 보는 용도로만 저장하고 AI 업무지시에는 넘기지 않아요 */
  var PLAN_CTYPES = ['실사용 후기형', '정보 전달형', '문제 해결형', '비교 분석형', '구매 가이드형'];
  var PLAN_TONES = ['전문적이면서 자연스러운 구어체', '정보 전달 중심의 전문가형', '친근하고 편안한 후기형', '깔끔하고 객관적인 설명형'];
  var PLAN_LENGTHS = ['500자 이상', '1,000자 이상', '1,500자 이상', '2,000자 이상', '3,000자 이상'];
  var PLAN_LENGTH_DEFAULT = '2,000자 이상';
  function planChips(name, list, cur) {
    return '<div class="plan-chips" data-plan-group="' + esc(name) + '">' + list.map(function (v) {
      return '<button type="button" class="plan-chip' + (String(v) === String(cur) ? ' on' : '') + '" data-act="plan-pick" data-name="' + esc(name) + '" data-v="' + esc(v) + '" aria-pressed="' + (String(v) === String(cur)) + '">' + esc(v) + '</button>';
    }).join('') + '</div>';
  }
  /* 기획서 입력칸 — 팝업 시트(수정)와 워크부장 페이지의 접이식 폼이 같이 써요 */
  /* 2026-12-09 — 메인 키워드·서브 키워드·대표님 실후기·가이드라인 칸은 없앴어요 (저장값은 그대로 남겨 둬요) */
  function workPlanExtraHtml(v) {
    return '';
  }
  function workPlanFieldsHtml(v) {
    v = v || {};
    return '<div class="field"><label>제품명</label>'
      + '<input type="text" name="title" maxlength="60" value="' + esc(v.title || '') + '" placeholder="예) 강아지 이동장"></div>'
      + '<div class="plan-mine"><span>내가 보는 용도</span></div>'
      + '<div class="wl-duo">'
      + '<div class="field"><label>플랫폼</label><input type="text" name="platform" maxlength="14" value="' + esc(v.platform || '')
      + '" placeholder="예) 네이버" data-plat-pick="1" autocomplete="off" spellcheck="false"></div>'
      + '<div class="field"><label>금액</label><input type="text" name="amount" inputmode="numeric" maxlength="12" value="'
      + esc(v.amount == null ? '' : v.amount) + '" placeholder="예) 50000"></div>'
      + '</div>'
      + '<div class="field"><label>기간</label><input type="date" name="due" value="' + esc(v.due || '') + '"></div>'
      + '<div class="field"><label>올릴 곳</label>'
      + '<label class="wl-insta-pick sheet-insta"><input type="checkbox" name="insta"' + (v.insta ? ' checked' : '')
      + '><span>인스타</span></label>'
      + '<label class="wl-insta-pick sheet-insta"><input type="checkbox" name="blog"' + (v.blog === false ? '' : ' checked')
      + '><span>블로그</span></label>'
      + '<label class="wl-insta-pick sheet-insta"><input type="checkbox" name="clip"' + (v.clip ? ' checked' : '')
      + '><span>클립</span></label></div>';
  }
  function workPlanValues(form) {
    function val(n) { var el = form ? form.querySelector('[name="' + n + '"]') : null; return el ? String(el.value == null ? '' : el.value) : ''; }
    var instaEl = form ? form.querySelector('[name="insta"]') : null;
    var blogEl = form ? form.querySelector('[name="blog"]') : null;
    /* 칸이 없는 값(카테고리·콘텐츠 유형·말투·분량)은 null로 넘겨 예전 저장값을 지우지 않아요 */
    function maybe(n) { var el = form ? form.querySelector('[name="' + n + '"]') : null; return el ? String(el.value == null ? '' : el.value) : null; }
    var clipEl = form ? form.querySelector('[name="clip"]') : null;
    return {
      category: maybe('category'), title: val('title'), brand: maybe('brand'), kwMain: maybe('kwMain'), kwSub: maybe('kwSub'),
      ctype: maybe('ctype'), tone: maybe('tone'), length: maybe('length'), realReview: maybe('realReview'),
      platform: val('platform'), amount: val('amount'), due: val('due'), guideline: maybe('guideline'),
      insta: !!(instaEl && instaEl.checked),
      blog: blogEl ? !!blogEl.checked : true,
      clip: !!(clipEl && clipEl.checked)
    };
  }
  function workPlanApply(target, val) {
    var plat = String(val.platform || '').replace(/\s+/g, ' ').trim().slice(0, 14);
    var dueV = String(val.due || '');
    target.platform = plat;
    target.title = String(val.title || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    /* 화면에서 뺀 칸은 저장값을 건드리지 않아요 (예전에 적은 값 보존) */
    if (val.category != null) {
      target.category = String(val.category || '').replace(/\s+/g, ' ').trim().slice(0, 30);
      if (!target.title && target.category) { target.title = target.category.slice(0, 60); target.category = ''; }
    }
    target.brand = (val.brand == null) ? (target.brand || '') : String(val.brand || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    target.kwMain = (val.kwMain == null) ? (target.kwMain || '') : String(val.kwMain || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    target.kwSub = (val.kwSub == null) ? (target.kwSub || '') : String(val.kwSub || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (val.ctype != null) target.ctype = String(val.ctype || '').slice(0, 20);
    if (val.tone != null) target.tone = String(val.tone || '').slice(0, 40);
    if (val.length != null) target.length = String(val.length || '').slice(0, 20);
    target.realReview = (val.realReview == null) ? (target.realReview || '') : String(val.realReview || '').replace(/\r/g, '').trim().slice(0, 2000);
    target.amount = workAmountValue(val.amount);
    target.insta = !!val.insta;
    target.blog = (val.blog === undefined) ? !target.insta : !!val.blog;
    target.clip = !!val.clip;
    /* 예전 '광고주 요청사항 및 제품 특징'(brief)은 가이드라인으로 합쳤어요 — 다시 쓰지 않아요 */
    delete target.brief;
    target.guideline = (val.guideline == null) ? (target.guideline || '') : String(val.guideline || '').replace(/\r/g, '').trim().slice(0, 2000);
    target.due = /^\d{4}-\d{2}-\d{2}$/.test(dueV) ? dueV : '';
    target.text = workTextOf(target);
  }
  function workAfterPlanSave() {
    save();
    /* 리스트에서 고친 금액·기한·이름을 워크집계에 바로 반영 */
    try { if (window.KH && KH.workSyncNow) KH.workSyncNow(); } catch (e) { /* 무시 */ }
    try { renderWork(); } catch (e) { /* 무시 */ }
    try { if (window.KH && KH.refreshHoldingReports) KH.refreshHoldingReports(); } catch (e2) { /* 무시 */ }
    try { if (window.KH && KH.refreshPop) KH.refreshPop(); } catch (e3) { /* 무시 */ }
  }
  /* 제품명이 비면 카테고리를 제품명으로 써요 — 예전처럼 한 칸만 적어도 저장되게 */
  function workPlanTitleOf(val) {
    var title = String((val && val.title) || '').replace(/\s+/g, ' ').trim();
    if (title) return title;
    return String((val && val.category) || '').replace(/\s+/g, ' ').trim();
  }
  function workPlanSave(id, val) {
    var title = workPlanTitleOf(val);
    if (!title) return { ok: false, msg: '제품명을 적어 주세요' };
    var target = findById(state.workList || [], id);
    if (!target) return { ok: false, msg: '리스트를 찾지 못했어요' };
    var dueBefore = String(target.due || '');
    workPlanApply(target, val);
    if (target.due && target.due !== dueBefore) workLastDueSet(target.due);
    workAfterPlanSave();
    return { ok: true };
  }
  function workPlanCreate(val) {
    var title = workPlanTitleOf(val);
    if (!title) return { ok: false, msg: '제품명을 적어 주세요' };
    if (!Array.isArray(state.workList)) state.workList = [];
    var it = { id: uid('wl-'), platform: '', amount: 0, brand: '', kwMain: '', kwSub: '',
      ctype: PLAN_CTYPES[0], tone: PLAN_TONES[0], length: PLAN_LENGTH_DEFAULT, realReview: '', guideline: '', blog: true, clip: false,
      created: Date.now(), text: '' };
    workPlanApply(it, val);
    if (!it.ctype) it.ctype = PLAN_CTYPES[0];
    if (!it.tone) it.tone = PLAN_TONES[0];
    if (!it.length) it.length = PLAN_LENGTH_DEFAULT;
    if (it.due) workLastDueSet(it.due);
    state.workList.push(it);
    workAfterPlanSave();
    return { ok: true, id: it.id };
  }
  /* 새 리스트의 기간 칸 — 마지막으로 정한 날짜를 그대로 다시 채워요 */
  function workLastDueGet() {
    try {
      var d = diyState();
      var v = String(d.workLastDue || '');
      return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
    } catch (e) { return ''; }
  }
  function workLastDueSet(v) {
    var s = String(v || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return;
    try { diyState().workLastDue = s; } catch (e) { /* 무시 */ }
  }

  function openWorkEdit(id, prefill) {
    var it = findById(state.workList || [], id);
    if (!it) return;
    var parts = workItemParts(it);
    var v = prefill || {
      category: String(it.category || ''),
      title: parts.title,
      brand: String(it.brand || ''),
      kwMain: String(it.kwMain || ''),
      kwSub: String(it.kwSub || ''),
      ctype: String(it.ctype || ''),
      tone: String(it.tone || PLAN_TONES[0]),
      length: String(it.length || PLAN_LENGTH_DEFAULT),
      realReview: String(it.realReview || ''),
      platform: parts.platform,
      amount: parts.amount ? String(parts.amount) : '',
      due: it.due || '',
      insta: !!it.insta,
      blog: it.blog !== false,
      clip: !!it.clip,
      guideline: String(it.guideline || '')
    };
    openSheet({
      title: '블로그 콘텐츠 기획서',
      body: workPlanFieldsHtml(v),
      onSubmit: function (val) {
        var keep = {
          category: String(val.category || ''), title: String(val.title || ''), brand: String(val.brand || '').slice(0, 30), kwMain: String(val.kwMain || '').slice(0, 40),
          kwSub: String(val.kwSub || '').slice(0, 60), ctype: String(val.ctype || ''), tone: String(val.tone || ''),
          length: String(val.length || ''), realReview: String(val.realReview || ''), platform: String(val.platform || ''), amount: String(val.amount || ''),
          due: String(val.due || ''), insta: !!val.insta, blog: val.blog !== false, clip: !!val.clip, guideline: String(val.guideline || '')
        };
        var res = workPlanSave(id, val);
        if (!res.ok) {
          toast(res.msg || '저장하지 못했어요');
          openWorkEdit(id, keep);
          return;
        }
        toast('리스트를 고쳤어요');
      }
    });
  }

  /* ---------- 3번 방 리스트 검색 (글자만 치면 바로) ---------- */
  /* 기한 날짜 고정이 1시간을 넘겼으면 비워요 (화면에 남은 날짜 칸도 함께 비움) */
  function workDraftExpire() {
    if (!workDraft.due) return false;
    if (workDraft.dueAt && Date.now() - workDraft.dueAt < WORK_DUE_KEEP_MS) return false;
    workDraft.due = '';
    workDraft.dueAt = 0;
    var dueEl = $('#work-list-form [name=due]');
    if (dueEl) dueEl.value = '';
    return true;
  }

  function workSearchNorm() {
    return String(workSearch || '').trim().toLowerCase();
  }

  /* 글자(text) 또는 날짜(due · 12/5 처럼 짧게 쳐도)에 검색어가 들어 있으면 맞아요.
     띄어서 여러 단어를 치면 그 단어가 모두 들어 있는 항목만 남깁니다. */
  function workMatch(it, q) {
    if (!q) return true;
    var hay = [it.text, it.platform, it.title, it.category].filter(function (x) { return x; }).join(' ').toLowerCase()
      + ' ' + String(it.due || '') + (it.due ? ' ' + md(it.due) : '') + (it.insta ? ' 인스타' : '') + (it.blog ? ' 블로그' : '') + (it.clip ? ' 클립' : '');
    var words = q.split(/\s+/);
    for (var i = 0; i < words.length; i++) {
      if (words[i] && hay.indexOf(words[i]) < 0) return false;
    }
    return true;
  }

  /* 검색 중일 때 매칭된 항목 (없으면 null) */
  function workSearchHits() {
    var q = workSearchNorm();
    if (!q) return null;
    return workSorted().filter(function (it) { return workMatch(it, q); });
  }

  /* 결과 영역(#work-list-results) 안쪽 — 검색 중이면 매칭된 항목과 건수만 */
  function workListResultsHtml() {
    var hits = workSearchHits();
    var html = '';
    if (hits) {
      html += '<p class="wl-hit">🔍 <b>' + esc(String(workSearch).trim()) + '</b> · ' + hits.length + '건</p>';
      html += '<ul class="wl-list">';
      if (!hits.length) {
        html += '<li class="wl-empty">맞는 리스트가 없어요. 다른 글자로 찾아보세요.</li>';
      } else {
        hits.forEach(function (it) { html += workItemHtml(it); });
      }
      html += '</ul>';
      return html;
    }

    var t = todayKey();
    var ends = workWeekEnd();
    var open = (state.workList || []).filter(function (it) { return !it.done; }).sort(function (a, b) {
      var ad = a.due || '';
      var bd = b.due || '';
      if (ad && bd && ad !== bd) return ad < bd ? -1 : 1;
      if (ad && !bd) return -1;
      if (!ad && bd) return 1;
      return (a.created || 0) - (b.created || 0);
    });
    var done = (state.workList || []).filter(function (it) { return it.done; }).sort(function (a, b) {
      if (String(a.checkedAt || '') !== String(b.checkedAt || '')) {
        return String(a.checkedAt || '') < String(b.checkedAt || '') ? 1 : -1;
      }
      return (b.created || 0) - (a.created || 0);
    });

    var groups = [
      { key: 'late', label: '지난 리스트', items: [] },
      { key: 'today', label: '오늘 리스트', items: [] },
      { key: 'week', label: '이번 주 리스트', items: [] },
      { key: 'next', label: '다음 리스트', items: [] }
    ];
    open.forEach(function (it) {
      var key = workBucketOf(it, t, ends);
      for (var i = 0; i < groups.length; i++) {
        if (groups[i].key === key) { groups[i].items.push(it); return; }
      }
    });

    html += '<ul class="wl-list">';
    if (!open.length && !done.length) {
      html += '<li class="wl-empty">아직 등록한 일이 없어요. 위에 적고 등록을 눌러 주세요.</li>';
    }
    groups.forEach(function (g) {
      if (!g.items.length) return;
      html += '<li class="wl-sep ' + g.key + '" role="presentation"><span class="wl-sep-line"></span>'
        + '<span class="wl-sep-label">' + g.label + '</span>'
        + '<span class="wl-sep-n">' + g.items.length + '</span><span class="wl-sep-line"></span></li>';
      g.items.forEach(function (it) { html += workItemHtml(it); });
    });
    if (done.length) {
      html += '<li class="wl-sep done" role="presentation"><span class="wl-sep-line"></span>'
        + '<span class="wl-sep-label">완료</span>'
        + '<span class="wl-sep-n">' + done.length + '</span><span class="wl-sep-line"></span></li>';
      done.forEach(function (it) { html += workItemHtml(it); });
    }
    html += '</ul>';
    return html;
  }

  /* 오늘 금액에 바로 쓸 수 있는 플랫폼 예시 — 칸을 누르면 한 번에 고를 수 있어요 */
  var PLATFORM_PRESETS = ['클라우드', '네이버커넥트', '리뷰노트', '택배의여왕', '포블로그', '구구다스'];
  /* 입력칸 하나를 플랫폼 고르기 칸으로 — 등록 폼·수정 시트 둘 다 같은 팝업을 써요 */
  var platPick = { el: null, pop: null };

  function platPickClose() {
    if (platPick.pop && platPick.pop.parentNode) platPick.pop.parentNode.removeChild(platPick.pop);
    platPick.pop = null;
    platPick.el = null;
  }

  function platPickPlace() {
    var pop = platPick.pop, el = platPick.el;
    if (!pop || !el) return;
    /* 방을 다시 그려 입력칸이 사라졌으면 팝업도 닫아요 */
    if (!document.body.contains(el)) { platPickClose(); return; }
    var r = el.getBoundingClientRect();
    var vw = window.innerWidth || 360;
    var vh = window.innerHeight || 640;
    var w = Math.min(Math.max(250, r.width + 80), Math.max(240, vw - 24));
    var left = Math.min(Math.max(12, r.left), Math.max(12, vw - w - 12));
    pop.style.width = Math.round(w) + 'px';
    pop.style.left = Math.round(left) + 'px';
    var h = pop.offsetHeight || 92;
    var top = r.bottom + 6;
    if (top + h > vh - 10) top = Math.max(10, r.top - h - 6);
    pop.style.top = Math.round(top) + 'px';
  }

  function platPickOpen(el) {
    if (!el) return;
    if (platPick.pop && platPick.el === el) { platPickPlace(); return; }
    platPickClose();
    var cur = String(el.value || '').trim();
    var pop = document.createElement('div');
    pop.className = 'wl-plat-pop';
    pop.setAttribute('role', 'listbox');
    pop.setAttribute('aria-label', '자주 쓰는 플랫폼');
    var html = '<b>자주 쓰는 플랫폼 · 눌러서 넣어요</b>';
    PLATFORM_PRESETS.forEach(function (p) {
      html += '<button type="button" data-plat="' + esc(p) + '"' + (cur === p ? ' class="on"' : '') + '>' + esc(p) + '</button>';
    });
    pop.innerHTML = html;
    document.body.appendChild(pop);
    platPick.pop = pop;
    platPick.el = el;
    platPickPlace();
  }

  function platPickSet(name) {
    var el = platPick.el;
    var val = String(name || '').slice(0, 14);
    platPickClose();
    if (!el) return;
    el.value = val;
    try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { /* 무시 */ }
    try { el.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) { /* 무시 */ }
  }

  /* 플랫폼 칸: 칸을 누르면 칩 목록이 뜨고, 그대로 타이핑해도 돼요 */
  document.addEventListener('pointerdown', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var chip = t.closest('.wl-plat-pop [data-plat]');
    if (chip) { e.preventDefault(); platPickSet(chip.getAttribute('data-plat')); return; }
    if (t.closest('.wl-plat-pop')) return;
    if (t.closest('[data-plat-pick]')) return;
    platPickClose();
  }, true);
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var chip = t.closest('.wl-plat-pop [data-plat]');
    if (chip) { e.preventDefault(); platPickSet(chip.getAttribute('data-plat')); return; }
    var field = t.closest('[data-plat-pick]');
    if (field) { platPickOpen(field); }
  });
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-plat-pick]')) { platPickOpen(t); return; }
    if (t.closest('.wl-plat-pop')) return;
    platPickClose();
  });
  window.addEventListener('scroll', function () { if (platPick.pop) platPickPlace(); }, true);
  window.addEventListener('resize', function () { if (platPick.pop) platPickPlace(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && platPick.pop) { platPickClose(); }
  });

  function renderWorkList() {
    workDraftExpire();
    var html = '';
    html += '<h2 class="sec-title">리스트</h2>';
    html += '<form class="wl-form wl-form2" id="work-list-form" autocomplete="off">';
    html += '<div class="wl-frow">'
      + '<input class="wl-input wl-cat-in" type="text" name="category" maxlength="30" value="' + esc(workDraft.category) + '" placeholder="제품 카테고리" aria-label="제품 카테고리">'
      + '<input class="wl-input wl-title-in" type="text" name="title" maxlength="60" value="' + esc(workDraft.title) + '" placeholder="제품명" aria-label="제품명">'
      + '<label class="wl-insta-pick"><input type="checkbox" name="insta"' + (workDraft.insta ? ' checked' : '') + '><span>인스타</span></label>'
      + '<label class="wl-insta-pick"><input type="checkbox" name="blog"' + (workDraft.blog === false ? '' : ' checked') + '><span>블로그</span></label>'
      + '</div>';
    html += '<div class="wl-frow">'
      + '<input class="wl-input wl-plat-in" type="text" name="platform" maxlength="14" value="' + esc(workDraft.platform) + '" placeholder="플랫폼" aria-label="플랫폼" data-plat-pick="1" autocomplete="off" spellcheck="false">'
      + '<input class="wl-input wl-amt-in" type="text" name="amount" inputmode="numeric" maxlength="12" value="' + esc(workDraft.amount) + '" placeholder="금액 (예: 50,000)" aria-label="금액">'
      + '<input class="wl-datepick" type="date" name="due" value="' + esc(workDraft.due) + '" aria-label="기한 날짜">'
      + '<button class="wl-add" type="submit">등록</button>'
      + '</div>';
    html += '<div class="wl-guide-wrap' + (workDraft.guideOpen || workDraft.guideline ? ' open' : '') + '">';
    html += '<button type="button" class="wl-guide-toggle" data-act="wl-guide-toggle">가이드라인</button>';
    html += '<textarea class="wl-guide-area" name="guideline" rows="3" placeholder="가이드라인" aria-label="가이드라인">' + esc(workDraft.guideline) + '</textarea>';
    html += '</div>';
    html += '</form>';
    /* 검색창 — 버튼 없이 글자만 치면 바로 걸러요 */
    html += '<div class="wl-search">';
    html += '<input class="wl-search-input" id="work-list-search" type="text" value="' + esc(workSearch) + '"'
      + ' placeholder="🔍 리스트 검색 (글자만 치면 바로 떠요)" aria-label="리스트 검색"'
      + ' autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search">';
    html += '<button type="button" class="wl-search-clear' + (workSearchNorm() ? ' on' : '') + '"'
      + ' id="work-list-search-clear" data-act="wl-search-clear" aria-label="검색어 지우기">✕</button>';
    html += '</div>';
    html += '<div id="work-list-results">' + workListResultsHtml() + '</div>';
    return html;
  }

  /* 검색 중에는 결과 영역만 다시 그려요 — 입력칸 포커스와 한글 조합이 끊기지 않게 */
  function paintWorkResults() {
    var host = $('#work-list-results');
    if (host) host.innerHTML = workListResultsHtml();
    var btn = $('#work-list-search-clear');
    if (btn) btn.classList.toggle('on', !!workSearchNorm());
  }

  /* 3번 방 '자주 쓰는 문구' 접힘 상태 — 2026-12-08부터 기본은 늘 접힘이에요
     · 펼침은 이번에 앱을 켜 둔 동안만 기억하고, 다시 열면 전부 접힌 채로 시작해요 */
  var PHRASES_OPEN_KEY = 'kk-phrases-open-v2';
  var phrasesOpenMemo = null;
  function phrasesOpen() {
    return phrasesOpenMemo === true;
  }
  function setPhrasesOpen(on) {
    phrasesOpenMemo = !!on;
  }

  /* ---------- 3번 방 접이식 메모 칸 (자주 쓰는 문구 · 글감 소재 · 내가 만든 칸) ---------- */
  var WN_OPEN_KEY = 'kk-wn-open-v2';
  var wnOpenMap = null;
  var wnDraft = {};
  /* 2026-12-08 — 메모장은 늘 접힌 채로 시작해요.
     예전에 저장해 둔 펼침 기억이 기본을 덮어쓰지 않게 앱을 열 때마다 비워요. */
  try {
    window.localStorage.removeItem(PHRASES_OPEN_KEY);
    window.localStorage.removeItem(WN_OPEN_KEY);
    window.localStorage.removeItem('kk-cbmemo-open-v1');
    phrasesOpenMemo = null;
    wnOpenMap = null;
  } catch (e) { /* 무시 */ }
  /* 메모장 펼침은 이번에 앱을 켜 둔 동안만 — 다시 열면 전부 접힌 채로 시작해요 */
  function wnOpenAll() {
    if (!wnOpenMap || typeof wnOpenMap !== 'object') wnOpenMap = {};
    return wnOpenMap;
  }
  function wnOpen(id) {
    var m = wnOpenAll();
    return m[id] === true;
  }
  function setWnOpen(id, on) {
    var m = wnOpenAll();
    m[id] = !!on;
  }
  function workNoteById(id) {
    for (var i = 0; i < state.workNotes.length; i++) if (state.workNotes[i].id === id) return state.workNotes[i];
    return null;
  }

  /* '자주 쓰는 문구' · '알림' — 같은 모양의 접이식 글 목록 칸이에요 */
  function textCardHtml(opt) {
    var list = opt.list || [];
    var openFn = opt.forceOpen ? function () { return true; } : opt.open;
    var html = '';
    html += '<details class="phrase-acc" data-card="' + esc(opt.key) + '"' + (openFn() ? ' open' : '') + '>';
    html += '<summary><span class="pa-title">' + esc(opt.title) + '</span>'
      + '<span class="pa-count">' + list.length + '</span></summary>';
    html += '<div class="pa-body">';
    html += '<div class="pa-tools"><button class="sec-add" data-act="' + esc(opt.addAct) + '">＋ 추가</button></div>';
    html += '<div class="phrase-list" data-list-kind="' + esc(opt.moveKind || '') + '">';
    if (!list.length) {
      html += '<div class="card"><p class="card-sub">' + esc(opt.empty) + '</p></div>';
    }
    list.forEach(function (p) {
      html += '<div class="phrase" data-phrase="' + esc(p.id) + '">';
      html += '<p class="phrase-text">' + esc(p.text) + '</p>';
      html += '<div class="phrase-actions">';
      html += '<button class="phrase-copy" data-act="' + esc(opt.copyAct) + '" data-id="' + esc(p.id) + '">복사</button>';
      html += '<button class="icon-btn" data-act="' + esc(opt.editAct) + '" data-id="' + esc(p.id) + '" aria-label="' + esc(opt.editLabel) + '">✎</button>';
      html += mvBtns(opt.moveKind, p.id);
      html += '</div>';
      html += '</div>';
    });
    html += '</div></div></details>';
    return html;
  }

  function phraseCardHtml(forceOpen) {
    return textCardHtml({
      key: 'phrases', title: '자주 쓰는 문구', list: state.phrases, open: phrasesOpen, forceOpen: !!forceOpen,
      addAct: 'add-phrase', copyAct: 'copy-phrase', editAct: 'edit-phrase', editLabel: '문구 수정', moveKind: 'phrase',
      empty: '저장된 문구가 없어요. ＋ 추가로 만들어 보세요.'
    });
  }

  /* 2026-12-22 — '자주 쓰는 문구'가 하우스 > 메모 맨 위로 옮겨져서 두 곳을 같이 다시 그려요 */
  function repaintPhraseViews() {
    try { renderWork(); } catch (e1) { /* 무시 */ }
    try { renderMemoRoom(); } catch (e2) { /* 무시 */ }
  }

  /* 3번 방 메모 칸 차례 — 메모 칸을 한 줄로 기억해요 (2026-12-22 알림카드·자주 쓰는 문구는 빠지고 메모 카드만 남아요) */
  function workCardOrder() {
    var ids = (state.workNotes || []).map(function (n) { return n.id; });
    var cur = Array.isArray(state.wnOrder) ? state.wnOrder : [];
    var out = [];
    cur.forEach(function (k) {
      if (typeof k !== 'string' || out.indexOf(k) >= 0) return;
      if (ids.indexOf(k) >= 0) out.push(k);
    });
    ids.forEach(function (id) { if (out.indexOf(id) < 0) out.push(id); });
    state.wnOrder = out;
    return out;
  }

  /* 소재 칸에서 보여 주는 글 메모(예전 오피스 메모 탭의 글 카드) — 글이 있을 때만 위에 접어 둔 채로 */
  function workNoteTextCardHtml(note) {
    var open = wnOpen('txt:' + note.id);
    var chars = String(note.text || '').trim().length;
    var html = '';
    html += '<details class="phrase-acc wn-card kk-wn-txt"' + (open ? ' open' : '') + ' data-wn-txt="' + esc(note.id) + '">';
    html += '<summary><span class="pa-title">' + esc(note.title) + '</span>'
      + '<span class="pa-count">' + chars + '자</span></summary>';
    html += '<div class="pa-body">';
    html += '<div class="pa-tools wn-tools">'
      + '<button class="wn-tool" data-act="wn-edit" data-id="' + esc(note.id) + '">✎ 수정</button></div>';
    html += '<div class="wn-text">' + memoTextHtml(note.text) + '</div>';
    html += '</div></details>';
    return html;
  }

  function workNoteCardHtml(note, forceOpen) {
    /* 구분선 칸 — 4번 방처럼 선만 있는 칸 (꾹 누르면 지우기, 꾹 끌면 자리 옮기기) */
    if (note.hr) {
      return '<div class="wn-card wn-hr-card" data-wn="' + esc(note.id) + '">'
        + '<hr class="mb-hr-line" data-hr="wn" data-wn-hr="' + esc(note.id) + '" tabindex="0" role="button"'
        + ' aria-label="구분선 · 살짝 꾹 누르면 삭제" title="살짝 꾹 누르면 삭제할 수 있어요">'
        + '</div>';
    }
    var open = forceOpen ? true : wnOpen(note.id);
    var items = note.items || [];
    var chars = String(note.text || '').trim().length;
    var badge = items.length ? (items.length + '개') : (chars ? chars + '자' : '비어 있음');
    var html = '';
    html += '<details class="phrase-acc wn-card"' + (open ? ' open' : '') + ' data-wn="' + esc(note.id) + '">';
    html += '<summary><span class="pa-title">' + esc(note.title) + '</span>'
      + '<span class="pa-count">' + esc(badge) + '</span></summary>';
    html += '<div class="pa-body">';
    html += '<div class="pa-tools wn-tools">'
      + '<button class="wn-tool" data-act="wn-edit" data-id="' + esc(note.id) + '">✎ 수정</button>'
      + '<button class="wn-tool del" data-act="wn-del" data-id="' + esc(note.id) + '">🗑 지우기</button></div>';
    if (chars) html += '<div class="wn-text">' + memoTextHtml(note.text) + '</div>';
    /* 반려견 글감은 새 글감 칸을 맨 위에 둬요 */
    var addRow = '<div class="wn-additem"><input type="text" class="mb-newitem" data-wn-input="' + esc(note.id) + '" value="' + esc(wnDraft[note.id] || '') + '" placeholder="한 줄 추가" aria-label="' + esc(note.title) + ' 항목 추가">'
      + '<button class="mb-addbtn" data-act="wn-item-add" data-id="' + esc(note.id) + '" aria-label="' + esc(note.title) + ' 항목 추가">＋</button></div>';
    var addTop = /반려견/.test(String(note.title || ''));
    if (addTop) html += addRow;
    html += '<div class="phrase-list">';
    if (!items.length && !chars) {
      html += '<p class="wn-empty">아직 적은 게 없어요. ✎ 수정으로 글을 쓰거나 아래에 한 줄씩 적어 보세요.</p>';
    }
    items.forEach(function (it) {
      html += '<div class="phrase wn-item">';
      html += '<p class="phrase-text">' + esc(it.text) + '</p>';
      html += '<div class="phrase-actions">';
      html += '<button class="icon-btn" data-act="wn-item-edit" data-id="' + esc(note.id) + '" data-item="' + esc(it.id) + '" aria-label="' + esc(it.text) + ' 수정">✎</button>';
      html += '<button class="wn-delitem" data-act="wn-item-del" data-id="' + esc(note.id) + '" data-item="' + esc(it.id) + '" aria-label="' + esc(it.text) + ' 지우기">✕</button>';
      html += '</div></div>';
    });
    html += '</div>';
    if (!addTop) html += addRow;
    html += '</div></details>';
    return html;
  }

  function renderWork() {
    var d = day();
    if (!('sns' in d) || !d.sns) d.sns = {};
    var parts = {};

    /* SNS 체크 */
    var sns = '<div class="sns-row" role="group" aria-label="오늘 SNS 작성 체크">';
    SNS_ITEMS.forEach(function (s) {
      var on = !!d.sns[s.id];
      sns += '<button class="sns-chip' + (on ? ' on' : '') + '" data-act="toggle-sns" data-id="' + s.id + '" aria-pressed="' + on + '">'
        + '<span class="sns-emoji" aria-hidden="true">' + s.emoji + '</span>'
        + '<span class="sns-label">' + s.label + '</span>'
        + '<span class="sns-mark" aria-hidden="true">' + (on ? '✓' : '') + '</span>'
        + '</button>';
    });
    sns += '</div>';
    var snsDone = SNS_ITEMS.filter(function (s) { return d.sns[s.id]; }).length;
    sns += '<p class="sns-note">오늘 ' + snsDone + ' / ' + SNS_ITEMS.length + ' 올렸어요</p>';
    parts.sns = sns;

    /* 문구 복사 — 접었다 펼 수 있어요 (접힘 상태도 기억)
       · 2026-12-22 '자주 쓰는 문구'는 하우스 > 메모 맨 위로, '알림'은 없앴어요 — 여기에는 메모 칸만
       · 꾹 눌러 끌면 이 칸들끼리 차례를 바꿔요 */
    var cards = {};
    state.workNotes.forEach(function (note) { cards[note.id] = workNoteCardHtml(note); });
    var phrases = '';
    workCardOrder().forEach(function (k) { if (cards[k]) phrases += cards[k]; });
    phrases += '<div class="wn-addrow">'
      + '<button class="sec-add" data-act="wn-add">＋ 추가</button>'
      + '<button class="sec-add wn-hr-add" data-act="wn-hr-add">─ 구분선</button>'
      + '</div>';
    parts.phrases = phrases;

    /* 블로그 글감 추천은 방 본문 대신 헤더 ⚙️ 옆 AI 버튼 팝업으로 열어요 */

    /* 맨 아래 리스트 — 할 일 등록 · 기한 · 체크 */
    if (purgeWorkList()) save();
    parts.list = renderWorkList();

    paintRoom('3', parts);
    /* 오피스 탭의 블로그·클립·인스타 칸과 열린 ≡ 팝업도 같이 최신으로 */
    paintOwLinks();
    kkPopRepaint();
  }

  /* ---------------------------------------------------------
     10-0. 구름방 — 메인 성 오른쪽 위 작은 흰 구름, 집중 타이머만 있는 방
  --------------------------------------------------------- */
  var CLOUD_ART = ''
    + '<svg class="cloud-art" viewBox="0 0 200 128" aria-hidden="true" focusable="false">'
    + '<defs>'
    + '<linearGradient id="clBody" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0" stop-color="#ffffff"/><stop offset=".62" stop-color="#f6fbff"/><stop offset="1" stop-color="#e2eff9"/></linearGradient>'
    + '<linearGradient id="clSky" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0" stop-color="#dff0ff"/><stop offset="1" stop-color="#ffe8f2"/></linearGradient>'
    + '<radialGradient id="clGlow" cx=".5" cy=".4" r=".6">'
    + '<stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
    + '</defs>'
    + '<ellipse cx="100" cy="116" rx="62" ry="7" fill="#9ec4de" opacity=".18"/>'
    + '<circle cx="100" cy="58" r="52" fill="url(#clSky)" opacity=".7"/>'
    + '<circle cx="100" cy="58" r="40" fill="url(#clGlow)"/>'
    + '<g fill="url(#clBody)" stroke="#cfe4f6" stroke-width="1.8">'
    + '<circle cx="62" cy="78" r="26"/><circle cx="100" cy="62" r="32"/>'
    + '<circle cx="138" cy="78" r="25"/><rect x="42" y="78" width="116" height="26" rx="13"/>'
    + '</g>'
    + '<g fill="#ffffff" opacity=".9">'
    + '<circle cx="76" cy="58" r="9"/><circle cx="100" cy="48" r="7"/>'
    + '</g>'
    + '<g transform="translate(100 76)">'
    + '<circle r="18" fill="#fff" stroke="#b9d8ec" stroke-width="2.4"/>'
    + '<circle r="13.6" fill="#f5fbff"/>'
    + '<g stroke="#7fa8c6" stroke-width="2" stroke-linecap="round">'
    + '<path d="M0 -8.4V0l5.6 4.4"/></g>'
    + '<circle r="1.8" fill="#7fa8c6"/></g>'
    + '<g fill="#ffd7e5">'
    + '<path d="M44 44l2.4 4.6 4.8 1.6-4.8 1.6L44 56l-2.4-4.2-4.8-1.6 4.8-1.6z"/>'
    + '<path d="M160 40l1.8 3.4 3.6 1.2-3.6 1.2L160 49l-1.8-3.2-3.6-1.2 3.6-1.2z"/>'
    + '</g>'
    + '<g fill="#cfe6f7"><circle cx="150" cy="104" r="2.4"/><circle cx="158" cy="110" r="1.6"/><circle cx="48" cy="102" r="2"/></g>'
    + '</svg>';

  /* ---------------------------------------------------------
     구름방 수면 타이머 — 취침 시작(startAt) 기반 · 날짜별 기록 · 7일 그래프
  --------------------------------------------------------- */
  function sleepOf() {
    if (!state.sleep || typeof state.sleep !== 'object') state.sleep = defaultSleep();
    var s = state.sleep;
    if (typeof s.startAt !== 'number' || !isFinite(s.startAt) || s.startAt < 0) s.startAt = 0;
    if (!s.days || typeof s.days !== 'object') s.days = {};
    return s;
  }
  function fmtSleepDur(min) {
    var n = Math.max(0, Math.round(Number(min) || 0));
    var h = Math.floor(n / 60);
    var m = n % 60;
    if (!h) return m + '분';
    return h + '시간' + (m ? ' ' + m + '분' : '');
  }
  function sleepWeek() {
    var out = [];
    var wd = ['일', '월', '화', '수', '목', '금', '토'];
    var now = new Date();
    for (var i = 6; i >= 0; i--) {
      var d = addDays(now, -i);
      var k = dayKey(d);
      out.push({ key: k, min: Number(sleepOf().days[k]) || 0, day: wd[d.getDay()] });
    }
    return out;
  }
  function sleepAvgText() {
    var list = sleepWeek().filter(function (r) { return r.min > 0; });
    if (!list.length) return '';
    var sum = list.reduce(function (a, r) { return a + r.min; }, 0);
    return (sum / list.length / 60).toFixed(1) + 'h';
  }
  /* 2번 방 수면 타이머 카드 — 7일 막대 그래프는 사용자 요청(2026-12-04)으로 뺐어요.
     타이머·기록 저장은 그대로 쓰고, 최근 기록은 아래 한 줄(sleepStatusText)로만 보여요. */
  /* 최근 7일 수면 기록으로 한 줄 상태 — 기록이 없으면 기록 없음만 */
  function sleepStatusText() {
    var list = sleepWeek().filter(function (r) { return r.min > 0; });
    if (!list.length) return '아직 수면 기록이 없어요';
    var sum = list.reduce(function (a, r) { return a + r.min; }, 0);
    var avg = Math.round(sum / list.length);
    var mood = avg >= 420 ? '푹 자고 있어요' : (avg >= 360 ? '잘 자고 있어요' : (avg >= 300 ? '조금 부족해요' : '많이 부족해요'));
    return '최근 평균 ' + fmtSleepDur(avg) + ' · ' + mood;
  }
  function sleepCardHtml() {
    var s = sleepOf();
    var sleeping = s.startAt > 0;
    var today = Number(s.days[todayKey()]) || 0;
    var html = '<section class="sleep-card' + (sleeping ? ' on' : '') + '" aria-label="수면 타이머">';
    html += '<div class="sleep-head"><b>🌙 수면 타이머</b></div>';
    if (sleeping) {
      html += '<div class="sleep-now">';
      html += '<div class="sleep-now-text">';
      html += '<div class="sleep-time" id="sleep-time">' + fmtSleepDur(Math.floor((Date.now() - s.startAt) / 60000)) + '</div>';
      html += '<div class="sleep-since">' + stampClock(s.startAt) + ' 시작 · 자는 중</div>';
      html += '</div>';
      html += '<button class="sleep-btn wake" data-act="sleep-wake">기상</button>';
      html += '</div>';
    } else {
      html += '<div class="sleep-now">';
      html += '<div class="sleep-now-text">';
      html += '<div class="sleep-last">' + (today ? '오늘 <b>' + fmtSleepDur(today) + '</b> 잤어요' : '오늘은 아직 기록이 없어요') + '</div>';
      html += '<div class="sleep-since">' + esc(sleepStatusText()) + '</div>';
      html += '</div>';
      html += '<button class="sleep-btn" data-act="sleep-start">취침 시작</button>';
      html += '</div>';
    }
    html += '</section>';
    return html;
  }
  function sleepStart() {
    var s = sleepOf();
    if (s.startAt > 0) { toast('이미 자는 중이에요 · 기상을 누르면 기록돼요'); return; }
    s.startAt = Date.now();
    save();
    renderBeauty();
    toast('취침 시작 · 잘 자요 🌙');
  }
  function sleepWake() {
    var s = sleepOf();
    if (!(s.startAt > 0)) return;
    var min = Math.round((Date.now() - s.startAt) / 60000);
    if (!isFinite(min) || min < 1) min = 1;
    if (min > 1440) min = 1440;
    var k = todayKey();
    s.days[k] = Math.min(1440, (Number(s.days[k]) || 0) + min);
    s.startAt = 0;
    save();
    renderBeauty();
    toast('수면 기록을 저장했어요 · ' + fmtSleepDur(min));
  }

  var sleepTick = null;
  function sleepLoopEnsure() {
    var sleeping = sleepOf().startAt > 0;
    if (sleeping) {
      if (!sleepTick) sleepTick = window.setInterval(paintSleepClock, 10000);
    } else if (sleepTick) {
      window.clearInterval(sleepTick);
      sleepTick = null;
    }
  }
  function paintSleepClock() {
    var el = $('#sleep-time');
    if (!el) { sleepLoopEnsure(); return; }
    var s = sleepOf();
    if (!(s.startAt > 0)) { sleepLoopEnsure(); return; }
    el.textContent = fmtSleepDur(Math.floor((Date.now() - s.startAt) / 60000));
  }

  /* ---------------------------------------------------------
     10-1. 2번 방 — 뷰티
  --------------------------------------------------------- */
  /* ---------------------------------------------------------
     10-1-1. 2번 방 맨 위 — 다이어트 존 (단식 타이머 · 물 2L · 체중 그래프)
  --------------------------------------------------------- */
  var FAST_PRESETS = [
    { key: 'free', label: '시작', sub: '무제한', hours: 0 },
    { key: '16', label: '16:8', sub: '16시간', hours: 16 },
    { key: '18', label: '18:6', sub: '18시간', hours: 18 },
    { key: '20', label: '20:4', sub: '20시간', hours: 20 }
  ];

  function dietOf() {
    if (!state.diet || typeof state.diet !== 'object') state.diet = defaultDiet();
    var d = state.diet;
    if (!d.fast || typeof d.fast !== 'object') d.fast = { startAt: 0, preset: 'free', history: {} };
    if (!d.fast.history || typeof d.fast.history !== 'object') d.fast.history = {};
    if (!d.water || typeof d.water !== 'object') d.water = {};
    if (!Array.isArray(d.weigh)) d.weigh = [];
    if (typeof d.goal !== 'number') d.goal = 0;
    return d;
  }
  function fastPreset() {
    var key = String(dietOf().fast.preset || 'free');
    for (var i = 0; i < FAST_PRESETS.length; i++) if (FAST_PRESETS[i].key === key) return FAST_PRESETS[i];
    return FAST_PRESETS[0];
  }
  function fastElapsedMs() {
    var d = dietOf();
    return d.fast.startAt > 0 ? Math.max(0, Date.now() - d.fast.startAt) : 0;
  }
  function fmtFastClock(ms) {
    var s = Math.floor(ms / 1000);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    return pad2(h) + ':' + pad2(m) + ':' + pad2(sec);
  }
  /* 24시간이 넘어도 계속 누적해서 '1일 2시간 10분'처럼 적어요 */
  function fmtDaysHours(ms) {
    var s = Math.floor(Math.max(0, ms) / 1000);
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    return d + '일 ' + h + '시간 ' + m + '분';
  }
  function stampClock(ts) {
    var t = new Date(Number(ts) || 0);
    if (!ts || isNaN(t.getTime())) return '';
    return (t.getMonth() + 1) + '월 ' + t.getDate() + '일 ' + pad2(t.getHours()) + ':' + pad2(t.getMinutes());
  }
  function waterToday() {
    var n = Number(dietOf().water[todayKey()]);
    if (!isFinite(n) || n < 0) n = 0;
    return Math.min(8, Math.round(n));
  }
  function waterSet(n) {
    var v = Math.max(0, Math.min(8, Math.round(n)));
    if (v === 0) delete dietOf().water[todayKey()];
    else dietOf().water[todayKey()] = v;
  }
  function weighList() {
    return dietOf().weigh.slice().filter(function (r) {
      return r && typeof r.date === 'string' && isFinite(Number(r.kg)) && Number(r.kg) > 0;
    }).sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
  }
  function weighOfDate(k) {
    var list = weighList();
    for (var i = 0; i < list.length; i++) if (list[i].date === k) return Number(list[i].kg);
    return 0;
  }
  function weighSet(k, kg) {
    var d = dietOf();
    var v = Math.round(Number(kg) * 10) / 10;
    d.weigh = d.weigh.filter(function (r) { return r && r.date !== k; });
    d.weigh.push({ date: k, kg: v });
    d.weigh.sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
  }
  /* 오늘(또는 마지막 기록)이 바로 앞 기록보다 얼마나 달라졌는지 */
  function weighDelta() {
    var list = weighList();
    if (!list.length) return null;
    var t = todayKey();
    var idx = list.length - 1;
    for (var i = list.length - 1; i >= 0; i--) { if (list[i].date === t) { idx = i; break; } }
    if (idx <= 0) return null;
    var cur = list[idx];
    var prev = list[idx - 1];
    return {
      date: cur.date, kg: Number(cur.kg), from: prev.date, fromKg: Number(prev.kg),
      diff: Math.round((Number(cur.kg) - Number(prev.kg)) * 10) / 10,
      yesterday: diffDays(prev.date, cur.date) === 1
    };
  }
  function f1(n) { return Math.round(Number(n) * 10) / 10; }

  function dietGraphHtml() {
    var list = weighList();
    var goal = Number(dietOf().goal) || 0;
    if (!list.length) {
      return '';
    }
    var rows = list.slice(-12);
    var W = 340, H = 176, L = 36, R = 18, T = 22, B = 30;
    var vals = rows.map(function (r) { return Number(r.kg); });
    var lo = Math.min.apply(null, vals);
    var hi = Math.max.apply(null, vals);
    if (goal) { lo = Math.min(lo, goal); hi = Math.max(hi, goal); }
    var padV = Math.max(0.4, (hi - lo) * 0.22);
    lo = Math.floor((lo - padV) * 10) / 10;
    hi = Math.ceil((hi + padV) * 10) / 10;
    if (hi - lo < 1) hi = lo + 1;
    var n = rows.length;
    function X(i) { return n === 1 ? (L + W - R) / 2 : L + (W - L - R) * (i / (n - 1)); }
    function Y(v) { return T + (H - T - B) * (1 - (v - lo) / (hi - lo)); }
    var pts = rows.map(function (r, i) { return { x: X(i), y: Y(Number(r.kg)), kg: Number(r.kg), date: r.date }; });

    var line = '';
    for (var i = 0; i < pts.length; i++) {
      if (i === 0) { line += 'M' + f1(pts[0].x) + ' ' + f1(pts[0].y); continue; }
      var p0 = pts[i - 1], p1 = pts[i];
      var dx = (p1.x - p0.x) * 0.42;
      line += ' C' + f1(p0.x + dx) + ' ' + f1(p0.y) + ' ' + f1(p1.x - dx) + ' ' + f1(p1.y)
        + ' ' + f1(p1.x) + ' ' + f1(p1.y);
    }
    var area = line + ' L' + f1(pts[pts.length - 1].x) + ' ' + (H - B) + ' L' + f1(pts[0].x) + ' ' + (H - B) + ' Z';

    var svg = '<svg class="dz-graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="체중 꺾은선 그래프">';
    svg += '<defs><linearGradient id="dzArea" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="#9ad9c4" stop-opacity=".38"/>'
      + '<stop offset="1" stop-color="#9ad9c4" stop-opacity="0"/></linearGradient></defs>';
    /* 가로 안내선 3줄 */
    [0, 0.5, 1].forEach(function (f) {
      var v = lo + (hi - lo) * f;
      var y = Y(v);
      svg += '<line x1="' + L + '" y1="' + f1(y) + '" x2="' + (W - R) + '" y2="' + f1(y) + '" stroke="#dfeee7" stroke-width="1"/>';
      svg += '<text x="' + (L - 6) + '" y="' + f1(y + 3) + '" text-anchor="end" font-size="7.5" fill="#9db2a9">' + f1(v) + '</text>';
    });
    /* 목표 체중 점선 */
    if (goal) {
      var gy = Y(goal);
      svg += '<line x1="' + L + '" y1="' + f1(gy) + '" x2="' + (W - R) + '" y2="' + f1(gy) + '"'
        + ' stroke="#b9c3d8" stroke-width="1.4" stroke-dasharray="5 4"/>';
      svg += '<text x="' + (W - R) + '" y="' + f1(gy - 4) + '" text-anchor="end" font-size="8" font-weight="800" fill="#8f9bb5">목표 ' + f1(goal) + 'kg</text>';
    }
    svg += '<path d="' + area + '" fill="url(#dzArea)"/>';
    svg += '<path d="' + line + '" fill="none" stroke="#61bfa0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
    var step = pts.length > 8 ? 2 : 1;
    pts.forEach(function (p, i) {
      var isLast = i === pts.length - 1;
      svg += '<g><title>' + md(p.date) + ' · ' + f1(p.kg) + 'kg</title>';
      svg += '<circle cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" r="' + (isLast ? 4.2 : 3.2) + '" fill="#fff" stroke="#61bfa0" stroke-width="2"/>';
      if (i % step === 0 || isLast) {
        svg += '<text x="' + f1(p.x) + '" y="' + f1(p.y - 8) + '" text-anchor="middle" font-size="7.6" font-weight="800" fill="' + (isLast ? '#3d8d74' : '#8aa79c') + '">' + f1(p.kg) + '</text>';
      }
      svg += '</g>';
    });
    /* 아래 날짜 — 처음·마지막·중간 하나쯤 */
    [0, Math.floor((pts.length - 1) / 2), pts.length - 1].forEach(function (i, k) {
      if (i < 0 || (k > 0 && i === 0)) return;
      var anchor = k === 0 ? 'start' : (k === 2 ? 'end' : 'middle');
      svg += '<text x="' + f1(pts[i].x) + '" y="' + (H - 8) + '" text-anchor="' + anchor + '" font-size="7.6" fill="#a9b8b1">' + md(pts[i].date) + '</text>';
    });
    svg += '</svg>';
    return svg;
  }

  function dietZoneHtml() {
    /* 2026-12-20 — 단식 타이머는 챌린지 탭 5종 타이머로 옮겼어요 (뷰티에는 물 8칸만 남아요) */
    var html = '<section class="diet-zone" aria-label="다이어트 존">';
    html += '<div class="dz-grid dz-only">';

    /* 하루 물 2L */
    var cups = waterToday();
    var ml = cups * 250;
    html += '<div class="dz-card dz-water">';
    html += '<div class="dzc-head"><b>하루 물 2L</b><span class="dzc-tag">250ml × 8칸</span></div>';
    html += '<div class="dz-cups">';
    for (var i2 = 0; i2 < 8; i2++) {
      html += '<button class="dz-cup' + (i2 < cups ? ' on' : '') + '" data-act="diet-water" data-i="' + i2 + '"'
        + ' aria-pressed="' + (i2 < cups) + '" aria-label="' + (i2 + 1) + '잔 · 250ml"><span class="dz-cup-wave" aria-hidden="true"></span></button>';
    }
    html += '</div>';
    html += '<div class="dz-total"><b>' + ml.toLocaleString('ko-KR') + '</b> / 2,000 ml'
      + '<span class="dz-pct">' + Math.round((cups / 8) * 100) + '%</span></div>';
    html += '</div>';

    /* 체중 카드는 뷰티 맨 위 '체중 상태'로 옮겼어요 (2026-12-15) */
    html += '</div>';

    html += '</section>';
    return html;
  }

  function fastDaysTextNow(ms, goalMs, preset) {
    var t = fmtDaysHours(ms) + ' 지났어요';
    if (goalMs) {
      if (ms >= goalMs) t += ' · ' + preset.label + ' 목표 넘었어요 🎉';
      else t += ' · 목표까지 ' + fmtDaysHours(goalMs - ms);
    }
    return t;
  }

  /* 최근 7일 단식 기록 — 날짜별로 마친 단식 + 지금 진행 중인 시간 */
  function fastWeek() {
    var out = [];
    var wd = ['일', '월', '화', '수', '목', '금', '토'];
    var hist = dietOf().fast.history || {};
    var now = new Date();
    var running = dietOf().fast.startAt > 0;
    var todayMin = running ? Math.floor(fastElapsedMs() / 60000) : 0;
    for (var i = 6; i >= 0; i--) {
      var d = addDays(now, -i);
      var k = dayKey(d);
      var min = Number(hist[k]) || 0;
      if (i === 0 && todayMin > 0) min = Math.max(min, todayMin);
      out.push({ key: k, min: min, day: wd[d.getDay()], today: i === 0 });
    }
    return out;
  }
  function fastGraphHtml() {
    var list = fastWeek();
    var max = 16 * 60;   /* 기준선 16시간 — 그보다 길면 그래프가 꽂하도록 */
    list.forEach(function (r) { if (r.min > max) max = r.min; });
    var html = '<div class="sleep-graph fast-graph" role="img" aria-label="최근 7일 단식 시간 그래프">';
    list.forEach(function (r) {
      var pct = r.min ? Math.max(4, Math.min(100, (r.min / max) * 100)) : 0;
      var label = r.min ? (r.min >= 60 ? (Math.round((r.min / 60) * 10) / 10) + 'h' : r.min + 'm') : '–';
      html += '<div class="sg-col' + (r.min ? '' : ' empty') + (r.today ? ' today' : '') + '">';
      html += '<span class="sg-val">' + label + '</span>';
      html += '<span class="sg-barwrap"><span class="sg-bar" style="height:' + pct.toFixed(1) + '%"></span></span>';
      html += '<span class="sg-day">' + esc(r.day) + '</span>';
      html += '</div>';
    });
    html += '</div>';
    html += '<div class="fast-graph-foot">' + (fastWeek().some(function (r) { return r.min > 0; })
      ? '최근 7일 중 ' + fastWeek().filter(function (r) { return r.min > 0; }).length + '일 단식했어요'
      : '') + '</div>';
    return html;
  }

  function fastHistoryAdd(ms, endAt) {
    var d = dietOf();
    if (!(ms > 0)) return;
    var k = dayKey(new Date(Number(endAt) || Date.now()));
    var min = Math.min(7 * 1440, Math.round(ms / 60000));
    if (min < 1) return;
    d.fast.history[k] = Math.max(Number(d.fast.history[k]) || 0, min);
  }

  function paintDietZone() {
    var host = $('#diet-zone');
    if (host) host.innerHTML = dietZoneHtml();
  }

  var fastTick = null;
  function fastLoopEnsure() {
    var running = dietOf().fast.startAt > 0;
    if (running) {
      if (!fastTick) fastTick = window.setInterval(paintFastClock, 1000);
    } else if (fastTick) {
      window.clearInterval(fastTick);
      fastTick = null;
    }
  }
  function paintFastClock() {
    var timeEl = $('#diet-fast-time');
    if (!timeEl) { fastLoopEnsure(); return; }
    var ms = fastElapsedMs();
    var preset = fastPreset();
    var goalMs = preset.hours ? preset.hours * 3600000 : 0;
    timeEl.textContent = fmtFastClock(ms);
    var daysEl = $('#diet-fast-days');
    if (daysEl) daysEl.textContent = fastDaysTextNow(ms, goalMs, preset);
    var fill = $('#diet-fast-fill');
    if (fill) {
      var pct = goalMs ? Math.min(100, (ms / goalMs) * 100) : Math.min(100, (ms / 86400000) * 100);
      fill.style.width = pct.toFixed(2) + '%';
    }
  }

  /* 종료 버튼 — 실수로 끄지 않게 꾹(약 0.5초) 눌러야 확인 모달이 떠요 */
  var fastHold = { raf: null, t0: 0, btn: null };
  function fastHoldStart(btn) {
    if (!btn || dietOf().fast.startAt <= 0) return;
    fastHoldCancel();
    fastHold.btn = btn;
    fastHold.t0 = Date.now();
    btn.classList.add('holding');
    var fill = btn.querySelector('.dz-end-fill');
    var dur = 520;
    function step() {
      if (!fastHold.btn) return;
      var p = Math.min(1, (Date.now() - fastHold.t0) / dur);
      if (fill) fill.style.width = (p * 100) + '%';
      if (p >= 1) { fastHoldDone(); return; }
      fastHold.raf = window.requestAnimationFrame(step);
    }
    step();
  }
  function fastHoldCancel() {
    if (fastHold.raf) { window.cancelAnimationFrame(fastHold.raf); fastHold.raf = null; }
    if (fastHold.btn) {
      fastHold.btn.classList.remove('holding');
      var fill = fastHold.btn.querySelector('.dz-end-fill');
      if (fill) fill.style.width = '0%';
    }
    fastHold.btn = null;
  }
  function fastHoldDone() {
    var btn = fastHold.btn;
    fastHoldCancel();
    if (btn) btn.classList.remove('holding');
    try { if (navigator.vibrate) navigator.vibrate(28); } catch (e) { /* 무시 */ }
    askFastEnd();
  }
  function askFastEnd() {
    if (dietOf().fast.startAt <= 0) return;
    askConfirm({
      text: '단식을 종료하시겠습니까?',
      ok: '종료',
      cancel: '취소',
      tone: 'danger',
      ico: '⏳',
      onOk: function () {
        var d = dietOf();
        var ms = fastElapsedMs();
        var endAt = Date.now();
        fastHistoryAdd(ms, endAt);
        d.last = { ms: ms, startAt: d.fast.startAt, endAt: endAt, preset: d.fast.preset };
        d.fast.startAt = 0;
        d.fast.preset = 'free';
        save();
        paintDietZone();
        fastLoopEnsure();
        toast('단식을 마쳤어요 · ' + fmtDaysHours(ms));
      }
    });
  }

  function stepRow(step, index, section, extraClass, tag) {
    var html = '<li class="row step-row' + (extraClass ? ' ' + extraClass : '') + '" data-step-id="' + esc(step.id) + '" data-section="' + esc(section) + '">';
    html += '<span class="step-num">' + (index + 1) + '</span>';
    html += '<div class="row-main"><span class="row-text">' + esc(step.product) + '</span>';
    if (step.note) html += '<span class="row-note">' + esc(step.note) + '</span>';
    if (tag) html += '<span class="tag">' + esc(tag) + '</span>';
    html += '</div>';
    html += '<button class="icon-btn" data-act="edit-step" data-id="' + step.id + '" data-section="' + section + '" aria-label="' + esc(step.product) + ' 수정">✎</button>';
    html += mvBtns('step', step.id, section);
    html += '</li>';
    return html;
  }

  function renderBeauty() {
    var parts = {};

    /* 수면·단식 타이머는 챌린지 탭으로 옮겼어요 (2026-12-20) — 뷰티에는 화장품·피부 체크·물만 */

    /* 그 아래 다이어트 존 — 따로 다시 그려서 다른 칸을 건드리지 않아요 */
    parts.diet = '<div id="diet-zone">' + dietZoneHtml() + '</div>';

    /* 오늘 피부 체크 — 5개를 고르면 보유 화장품 종류·성분으로 오늘 모닝·나이트가 나와요 */
    parts.routine = skinCardHtml();

    var products = '<details class="products"><summary>보유 화장품 ' + state.products.length + '종</summary>';
    products += '<div class="prod-list">';
    state.products.forEach(function (p) {
      var act = prodActives(p);
      products += '<div class="prod-row" data-product="' + esc(p.id) + '">'
        + '<div class="prod-body"><span class="prod-name">' + esc(p.name) + '</span>'
        + '<span class="prod-meta"><em class="prod-kind">' + esc(prodKind(p)) + '</em>'
        + (act ? '<span class="prod-act">' + esc(act) + '</span>' : '')
        + (p.memo ? '<span class="prod-memo">' + esc(p.memo) + '</span>' : '')
        + '</span></div>'
        + '<button class="icon-btn" data-act="edit-product" data-id="' + p.id + '" aria-label="' + esc(p.name) + ' 수정">✎</button>'
        + mvBtns('product', p.id)
        + '</div>';
    });
    products += '</div>';
    products += '<div style="padding:0 12px 12px"><button class="sec-add" data-act="add-product">＋ 화장품 추가</button></div>';
    products += '</details>';
    parts.products = products;

    paintRoom('2', parts);
  }

  /* 주의사항 — 오늘 피부 체크 날짜 옆 버튼을 누르면 열리는 팝업 */
  var cautionSheetOn = false;
  /* 주의사항 — 지금 보유 화장품 목록에 실제로 있는 제품만 보고 만들어요.
     목록에서 빼면 다음에 열 때 바로 사라지고, 새로 넣으면 성분에 맞게 붙어요. */
  function cautionNameList(list, max) {
    var names = list.map(function (p) { return p.name; });
    if (names.length <= max) return names.join(', ');
    return names.slice(0, max).join(', ') + ' 외 ' + (names.length - max) + '종';
  }
  function cautionRows() {
    var list = (state.products || []).filter(function (p) { return p && p.name; });
    var ofKind = function (k) { return list.filter(function (p) { return prodKind(p) === k; }); };
    var ofTag = function (tag) { return list.filter(function (p) { return prodTags(p)[tag]; }); };
    var rows = [];

    /* 각질·AHA·BHA·PHA — 주 2~3회 밤에만 */
    var exfo = ofTag('exfo');
    exfo.forEach(function (p) {
      rows.push({
        product: p.name + ' — 주 2~3회 밤에만',
        note: '각질·모공 케어라 매일 쓰지 않고, 그날은 토너 대신 밤에 한 번만 발라요'
      });
    });
    if (exfo.length) {
      rows.push({
        product: '각질 케어한 다음 날 아침엔 선크림 필수',
        note: '각질을 정돈한 뒤엔 자외선에 예민해져요'
      });
    }

    /* 크림 1회 1종 */
    var creams = ofKind('크림');
    if (creams.length > 1) {
      rows.push({
        product: '크림은 하루 딱 1종만 (지금 크림 ' + creams.length + '종)',
        note: '복합성은 크림을 겹쳐 바르면 모공이 막히고 T존 트러블이 올라와요'
      });
    }

    /* 미백·톤업 기능성 겹치지 않게 */
    var brights = ofTag('bright');
    if (brights.length > 1) {
      rows.push({
        product: '미백·톤업은 같은 날 1개만 — ' + cautionNameList(brights, 2),
        note: '기능성은 겹쳐 바르면 자극이 올라와요'
      });
    }

    /* 무거운 크림은 목까지 */
    var necks = list.filter(function (p) { return prodTags(p).neck; });
    if (necks.length) {
      rows.push({
        product: '무거운 크림은 목까지 — ' + cautionNameList(necks, 2),
        note: '목주름 케어를 겸해 얼굴 T존보다 목에 더 듬뿍 발라 소진해요'
      });
    }

    /* 미스트는 1단계 대용·수시로 */
    var mists = ofKind('미스트');
    if (mists.length) {
      rows.push({
        product: '미스트는 토너 대신 1단계, 또는 수시로 — ' + cautionNameList(mists, 2),
        note: '뿌린 뒤엔 손으로 누르지 말고 그대로 흡수 · 미스트만 쓴 날은 크림 1종으로 꼭 덮어요'
      });
    }

    /* T존·U존 양 조절 */
    rows.push({
      product: 'T존과 U존 양 조절하기',
      note: '번들거리는 이마·코는 스치듯 바르고, 건조한 볼 위주로 보습하기'
    });
    return rows;
  }
  function cautionRowsHtml() {
    var rows = cautionRows();
    /* 사용자가 직접 넣은 줄은 그대로 아래에 남겨요 (기본으로 깔려 있던 옛 줄만 빼요) */
    var own = ((state.cosmetics && state.cosmetics.caution) || []).filter(function (s) {
      return s && s.product && !/^c[1-9]$/.test(String(s.id || ''));
    });
    var html = '<ul class="list caution-list">';
    rows.forEach(function (r) {
      html += '<li class="row">'
        + '<div class="row-main"><span class="row-text">' + esc(r.product) + '</span>'
        + (r.note ? '<span class="row-note">' + esc(r.note) + '</span>' : '') + '</div>'
        + '</li>';
    });
    own.forEach(function (step) {
      html += '<li class="row">'
        + '<div class="row-main"><span class="row-text">' + esc(step.product) + '</span>'
        + (step.note ? '<span class="row-note">' + esc(step.note) + '</span>' : '') + '</div>'
        + '<button class="icon-btn" data-act="edit-step" data-id="' + esc(step.id) + '" data-section="caution" aria-label="' + esc(step.product) + ' 수정">✎</button>'
        + '</li>';
    });
    html += '</ul>';
    html += '<div class="caution-foot"><button class="sec-add" data-act="add-step" data-section="caution">＋ 추가</button></div>';
    return html;
  }
  function openCautionSheet() {
    cautionSheetOn = true;
    openSheet({ title: '주의사항', body: cautionRowsHtml(), hideActions: true });
  }

  /* ---------------------------------------------------------
     11. 3번 방 메모장
  --------------------------------------------------------- */

  /* ---------------------------------------------------------
     11-1. AI 연결 — 제미나이 1·2 · Groq (키는 이 폰 브라우저에만)
  --------------------------------------------------------- */
  var GEMINI_KEY_STORE = 'pastel-desk-gemini-key-v1';
  var GEMINI_KEY2_STORE = 'pastel-desk-gemini-key-2-v1';
  var GROQ_KEY_STORE = 'pastel-desk-groq-key-v1';
  /* 새 키는 AQ.(AI Studio 인증 키·Vertex Express) 또는 AIza...(옛 표준 키)로 시작해요.
     같은 키라도 발급 경로에 따라 연결 주소가 달라서 callGemini가 두 곳을 다 시도해요. */
  /* 2026년 12월 기준으로 무료 키에서 자주 통하는 모델부터.
     정식 flash 모델을 먼저 부르고, 경량(lite) 모델은 앞이 다 막혔을 때만 마지막 예비로 둬요.
     (2026-12-01부터 gemini-2.5-flash는 gemini-3.5-flash-lite로 자동 연결돼서 뒤로 내렸어요.) 실제로 이 키가 쓸 수 있는 모델은
     아래 discoverGeminiModels가 구글 ListModels로 확인해서 이 목록을 대신해요. */
  var GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-flash-latest', 'gemini-3-flash-preview', 'gemini-2.5-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.1-flash-lite'];
  /* 2026-12-08 — 제품리뷰(제품·SEO 분석)·글감분석처럼 머리를 써야 하는 한 단계만 이 순서로 먼저 불러요
     (판단이 긴 모델은 pro 부터. 없거나 느리면 아래 GEMINI_MODELS의 flash로 자동으로 내려와요) */
  var GEMINI_SMART_MODELS = ['gemini-2.5-pro', 'gemini-3-pro-preview', 'gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-2.5-flash'];
  var GEMINI_LIST_URL = 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=100';
  /* 텍스트 대화에 못 쓰는 모델(임베딩·이미지·영상·음성 등)은 목록에서 걸러요 */
  var GEMINI_MODEL_SKIP = ['embedding', 'imagen', 'veo', 'tts', 'audio', 'native-audio', 'image', 'robotics', 'computer-use'];
  /* Groq — OpenAI 호환 주소라 messages 배열을 그대로 보내요. 무료 티어에서 잘 도는 70b부터 */
  var GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
  var GROQ_MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
  /* ListModels로 찾은 목록 — 이 탭이 열려 있는 동안만 기억해요 (폰에는 저장하지 않음) */
  var geminiDiscovery = { stamp: '', models: null, pending: null, pendingStamp: '', failStamp: '', failAt: 0 };
  var geminiActiveModels = GEMINI_MODELS.slice();
  /* 이 세션에서 404(모델 없음)로 확인된 모델 — 다음 단계들이 같은 없는 모델을 다시 찌르지 않게 */
  var geminiDeadModels = {};
  function geminiMarkDead(model) {
    if (!model) return;
    geminiDeadModels[model] = true;
    var at = geminiActiveModels.indexOf(model);
    if (at >= 0 && geminiActiveModels.length > 1) geminiActiveModels.splice(at, 1);
  }
  var geminiModelUsed = '';
  var aiProviderUsed = '';   /* 마지막으로 답한 키 — 제미나이 1·제미나이 2·Groq */
  var aiModelUsed = '';
  var GEMINI_KEY_PLACEHOLDER = "AQ. 또는 AIza...";
  var GEMINI_TRUNC_WARN = "… 축약본 말고 Copy key로 전체를 복사해 주세요";

  /* 키는 저장 이름만 다르고 읽고 쓰는 방식은 같아요 */
  function readStoredKey(name) {
    try { return cleanGeminiKey(window.localStorage.getItem(name) || ''); } catch (e) { return ''; }
  }
  function writeStoredKey(name, k) {
    try { window.localStorage.setItem(name, cleanGeminiKey(k)); } catch (e) { /* 무시 */ }
  }
  function removeStoredKey(name) {
    try { window.localStorage.removeItem(name); } catch (e) { /* 무시 */ }
  }
  function getGeminiKey() { return readStoredKey(GEMINI_KEY_STORE); }
  function getGeminiKey2() { return readStoredKey(GEMINI_KEY2_STORE); }
  function getGroqKey() { return readStoredKey(GROQ_KEY_STORE); }
  function setGeminiKey(k) { writeStoredKey(GEMINI_KEY_STORE, k); }
  function resetAiCheck() {
    geminiCheck = { state: '', text: '' };
    geminiDiscovery = { stamp: '', models: null, pending: null, pendingStamp: '', failStamp: '', failAt: 0 };
    geminiActiveModels = GEMINI_MODELS.slice();
    geminiDeadModels = {};
    geminiModelUsed = '';
    aiProviderUsed = '';
    aiModelUsed = '';
  }
  function clearGeminiKey() {
    removeStoredKey(GEMINI_KEY_STORE);
    resetAiCheck();
  }

  /* 🔑 팝업에 놓는 두 칸 — 시도 순서도 이 순서예요 */
  var AI_SLOTS = [
    { id: 'g1', store: GEMINI_KEY_STORE, kind: 'gemini', label: '제미나이 1', placeholder: GEMINI_KEY_PLACEHOLDER },
    { id: 'g2', store: GEMINI_KEY2_STORE, kind: 'gemini', label: '제미나이 2', placeholder: '예비 구글 키 (AQ. 또는 AIza...)' }
  ];
  function aiSlot(id) {
    for (var i = 0; i < AI_SLOTS.length; i++) { if (AI_SLOTS[i].id === id) return AI_SLOTS[i]; }
    return null;
  }
  function aiKeyFor(id) {
    var s = aiSlot(id);
    return s ? readStoredKey(s.store) : '';
  }
  /* 등록된 키만, 제미나이 1 → 제미나이 2 → Groq 순서로 */
  function aiKeys() {
    var out = [];
    AI_SLOTS.forEach(function (s) {
      var k = readStoredKey(s.store);
      if (k) out.push({ slot: s, key: k });
    });
    return out;
  }
  /* 직원별 주의사항(diy.botNotes) — 그 직원이 AI 일을 할 때 맨 앞에서 무조건 지킴 */
  function botNoteOf(code) {
    var d = diyState();
    var v = (d && d.botNotes && code) ? d.botNotes[code] : '';
    return String(v == null ? '' : v).replace(/\r/g, '').trim().slice(0, 600);
  }
  /* 프롬프트 앞에 붙이는 한 덩이 — 없으면 빈 글자 */
  function botNoteBlock(code) {
    var t = botNoteOf(code);
    return t ? ('[사원 주의사항 — 무조건 지킬 것]\n' + t) : '';
  }
  /* 그 봇이 고른 칸을 먼저, 나머지는 뒤에 — 칸에 키가 없으면 그냥 뒤 칸부터 */
  function aiKeysFor(slotId) {
    var list = aiKeys();
    if (!slotId) return list;
    var first = [], rest = [];
    list.forEach(function (it) { (it.slot.id === slotId ? first : rest).push(it); });
    return first.concat(rest);
  }
  /* 붙여 넣은 값의 앞뒤 공백·줄바꿈·따옴표를 걷어내요 */
  function cleanGeminiKey(k) {
    return String(k == null ? '' : k).replace(/[\s\u200b]+/g, '').replace(/^["'`]+|[`"']+$/g, '');
  }
  function keyLooksTruncated(k) {
    var s = String(k || '');
    return s.indexOf('…') >= 0 || s.indexOf('...') >= 0;
  }
  /* 저장하기 전에 걸러야 할 문제를 한국어로 (없으면 빈 문자열) */
  function geminiKeyProblem(k) {
    var s = cleanGeminiKey(k);
    if (!s) return 'API 키를 붙여 넣어 주세요';
    if (keyLooksTruncated(s)) return GEMINI_TRUNC_WARN;
    if (s.length < 20) return '키가 너무 짧아요 · 상세 화면의 Copy key로 전체 키를 복사해 주세요';
    return '';
  }
  function keyMask(k) {
    var s = cleanGeminiKey(k);
    if (!s) return '';
    if (s.length <= 10) return s.slice(0, 2) + '••••';
    return s.slice(0, 6) + '••••••' + s.slice(-4);
  }
  function groqKeyProblem(k) {
    var s = cleanGeminiKey(k);
    if (!s) return 'Groq 키를 붙여 넣어 주세요';
    if (keyLooksTruncated(s)) return 'Groq 키 전체를 다시 복사해 주세요';
    if (s.indexOf('gsk_') !== 0) return 'Groq 키는 gsk_로 시작해요';
    if (s.length < 20) return 'Groq 키가 너무 짧아요 · 콘솔에서 Copy 해 주세요';
    return '';
  }
  function aiOn() { return aiKeys().length > 0; }

  /* 저장한 키가 실제로 구글에서 통하는지 한 번 찔러 보는 상태 */
  var geminiCheck = { state: '', text: '' };

  /* ---- 오늘 사용량 (이 폰 브라우저에서만, 자정에 세로 시작) ----
     · calls — 오늘 전체 호출 수
     · slots — 제미나이 1·2 칸별 호출 수 (픽셀룸 창문 사용량1·2에 써요)
     · over  — 그 칸이 429(한도 초과)를 받은 날 → 100% */
  var USAGE_KEY = 'pastel-desk-ai-usage-v1';
  var GEMINI_DAY_CAP = 200;   /* 칸 하나당 하루 기준치(추정) — 넘으면 100% */
  function usageToday() {
    var raw = null;
    try { raw = JSON.parse(window.localStorage.getItem(USAGE_KEY) || 'null'); } catch (e) { raw = null; }
    var t = todayKey();
    if (!raw || raw.date !== t) raw = { date: t, calls: 0, bots: {}, slots: {}, over: {} };
    if (!raw.bots || typeof raw.bots !== 'object') raw.bots = {};
    if (!raw.slots || typeof raw.slots !== 'object') raw.slots = {};
    if (!raw.over || typeof raw.over !== 'object') raw.over = {};
    /* 2026-12-08 이전의 429 표시는 100%로 고정되던 값이라 한 번 지우고 다시 세요 */
    if (Number(raw.overV) < 2) {
      raw.over = {};
      raw.overV = 2;
      try { window.localStorage.setItem(USAGE_KEY, JSON.stringify(raw)); } catch (e) { /* 무시 */ }
    }
    return raw;
  }
  function saveUsage(u) {
    try { window.localStorage.setItem(USAGE_KEY, JSON.stringify(u)); } catch (e) { /* 무시 */ }
  }
  function bumpCall(slotId) {
    var u = usageToday();
    u.calls = Number(u.calls || 0) + 1;
    if (slotId) u.slots[slotId] = Number(u.slots[slotId] || 0) + 1;
    saveUsage(u);
    try { aiUsageWatch(slotId); } catch (e) { /* 무시 */ }
    try { if (window.KH && KH.paintUsageWins) KH.paintUsageWins(); } catch (e) { /* 무시 */ }
  }
  /* 429 본문이 '하루 한도'를 말할 때만 그 칸을 오늘 100%로 (분당 제한은 잠깐이라 100%로 두지 않아요) */
  function geminiDailyQuota(err) {
    var t = String((err && (err.detail || err.message)) || '');
    if (!t) return false;
    return /per\s*day|perday|daily|일일|하루|day\s*quota/i.test(t);
  }
  function clearSlotOver(slotId) {
    if (!slotId) return;
    var u = usageToday();
    if (!u.over[slotId]) return;
    delete u.over[slotId];
    saveUsage(u);
    try { if (window.KH && KH.paintUsageWins) KH.paintUsageWins(); } catch (e) { /* 무시 */ }
    try { if (window.KH && KH.paintTopBar) KH.paintTopBar(); } catch (e2) { /* 무시 */ }
  }
  /* 429를 받은 칸은 오늘 100%로 */
  function markSlotOver(slotId) {
    if (!slotId) return;
    var u = usageToday();
    u.over[slotId] = 1;
    saveUsage(u);
    try { aiUsageWatch(slotId, true); } catch (e) { /* 무시 */ }
    try { if (window.KH && KH.paintUsageWins) KH.paintUsageWins(); } catch (e) { /* 무시 */ }
  }
  function aiUsagePct(slotId) {
    var u = usageToday();
    var n = Number(u.slots[slotId] || 0);
    var pct = n ? Math.max(1, Math.min(99, Math.round((n / GEMINI_DAY_CAP) * 100))) : 0;
    /* 그 칸이 오늘 일일 한도를 넘겨 429를 받았을 때만 100% — 다시 성공하면 풀려요 */
    if (u.over[slotId]) return 100;
    return pct;
  }
  function aiUsageText(slotId) {
    var p = aiUsagePct(slotId);
    return (p < 10 ? '0' : '') + p + '%';
  }
  /* 90%를 넘거나 429가 나면 버그봇이 개인톡으로 보고 */
  function aiUsageWatch(slotId, over) {
    if (!slotId) return;
    var pct = aiUsagePct(slotId);
    if (!over && pct < 90) return;
    var label = slotId === 'g1' ? '사용량1 (제미나이 1)' : (slotId === 'g2' ? '사용량2 (제미나이 2)' : slotId);
    try { if (window.KH && KH.aiUsageReport) KH.aiUsageReport(label, pct, !!over); } catch (e) { /* 무시 */ }
  }

  /* 🔑 팝업 — 제미나이 1 · 제미나이 2 두 칸 */
  function aiKeyRowHtml(s) {
    var key = readStoredKey(s.store);
    var ph = key ? keyMask(key) : s.placeholder;
    return '<div class="ai-row">'
      + '<span class="ai-row-lb">' + esc(s.label) + '</span>'
      + '<input id="ai-key-' + s.id + '" type="password" placeholder="' + esc(ph) + '" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="' + esc(s.label) + ' API 키">'
      + '<button type="button" class="ai-x' + (key ? '' : ' off') + '" data-act="clear-key" data-which="' + s.id + '" aria-label="' + esc(s.label) + ' 키 지우기">✕</button>'
      + '</div>';
  }

  function aiKeyPanel() {
    var keys = aiKeys();
    var used = usageToday();
    var html = '<div class="ai-card key-panel' + (keys.length ? ' on' : '') + '">';
    html += '<div class="ai-head"><span class="ai-title">🔑 AI 키'
      + ' <span class="ai-badge' + (keys.length ? ' on' : '') + '">' + (keys.length ? keys.length + '개 연결' : '연결 안 됨') + '</span></span>';
    html += '<button class="kp-close" data-act="toggle-key" aria-label="설정 접기">✕</button></div>';
    html += '<form class="ai-keys" id="ai-key-form" autocomplete="off">';
    AI_SLOTS.forEach(function (s) { html += aiKeyRowHtml(s); });
    html += '<div class="ai-row-btns">'
      + '<button type="submit">저장</button>'
      + '<button type="button" class="ghost" data-act="check-key"' + (keys.length ? '' : ' disabled') + '>연결 확인</button>'
      + '</div>';
    html += '</form>';
    if (geminiCheck.state === 'wait') html += '<p class="ai-check">연결해 보는 중…</p>';
    if (geminiCheck.state === 'ok') html += '<p class="ai-ok">✓ ' + esc(geminiCheck.text) + '</p>';
    if (geminiCheck.state === 'fail') html += '<p class="ai-warn">' + esc(geminiCheck.text) + '</p>';
    html += '<p class="ai-usage">오늘 AI 호출 <b>' + Number(used.calls || 0) + '회</b></p>';
    html += '<p class="ai-links"><a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">구글 AI 스튜디오 ↗</a></p>';
    html += '</div>';
    return html;
  }

  function geminiEndpoints(model, key) {
    var enc = encodeURIComponent(key);
    var studio = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent';
    var vertex = 'https://aiplatform.googleapis.com/v1/publishers/google/models/' + model + ':generateContent';
    return {
      /* 주소에는 key를 넣지 않고 헤더(x-goog-api-key)로만 — 둘 다 보내면 인증이 겹쳐 400이 나요 */
      studio: studio,
      studioQuery: studio + '?key=' + enc,
      vertex: vertex,
      vertexQuery: vertex + '?key=' + enc
    };
  }

  /* 에러 응답 JSON의 error.message / error.status를 그대로 꺼내요 */
  function geminiResponseError(res) {
    return res.text().then(function (raw) {
      var detail = '';
      var code = '';
      try {
        var o = JSON.parse(raw || '{}');
        if (o && o.error) {
          detail = String(o.error.message || '').trim();
          code = String(o.error.status || '').trim();
        }
      } catch (e) {
        detail = String(raw || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      }
      var err = new Error('HTTP ' + res.status + (code ? ' ' + code : '') + (detail ? ': ' + detail : ''));
      err.status = res.status;
      err.code = code;
      err.detail = detail;
      return err;
    });
  }

  /* 사용자에게 보일 실제 원인 요약 (예: 제미나이 1 · 무료 한도 초과(429)) */
  function geminiErrorText(err) {
    var status = err && err.status;
    var detail = String((err && err.detail) || '').replace(/\s+/g, ' ').trim();
    if (detail.length > 120) detail = detail.slice(0, 117) + '…';
    var msg = String((err && err.message) || '');
    var why;
    if (status === 400 || status === 401) why = '키가 잘렸거나 잘못됨(' + status + ')';
    else if (status === 403) why = '권한·결제 설정 필요(403)';
    else if (status === 404) why = '이 모델을 지금은 쓸 수 없음(404)';
    else if (status === 429) why = '무료 한도 초과(429) · 잠시 뒤 다시';
    else if (status >= 500) why = '서버가 잠시 불안정(' + status + ')';
    else if (err && err.timeout) why = '응답이 없어 그만 기다렸어요(시간 초과)';
    else if (msg === 'no-key') why = 'AI 키가 저장되어 있지 않음';
    else if (/^empty/.test(msg)) why = '빈 답을 줌(안전 필터일 수 있어요)';
    else if (/^all-failed/.test(msg)) why = '모든 모델·주소에서 응답이 없음';
    else why = '인터넷 연결이나 브라우저 차단을 확인해 주세요';
    /* 어느 칸의 키가 막혔는지 앞에 붙여요 (여러 키를 쓰니 원인을 바로 알게) */
    var who = String((err && err.provider) || '').trim();
    return (who ? who + ' · ' : '') + why + (detail ? ' · ' + detail : '') + (err && err.allTried ? ' · ' + err.allTried + ' 모두 실패' : '');
  }

  /* ---------------- 쓸 수 있는 제미나이 모델 자동 찾기 (ListModels) ---------------- */

  /* 키가 바뀌었는지 알아보는 표식 — 키 자체를 들고 다니지 않게 앞뒤 몇 글자만 */
  function geminiKeyStamp(key) {
    var s = String(key || '');
    return s.length + ':' + s.slice(0, 3) + ':' + s.slice(-6);
  }

  /* 모델 이름의 우선순위 — 작을수록 먼저 시도.
     정식 flash를 먼저(그 안에서는 새 버전 먼저), 경량(lite)은 마지막 예비로 뒤에 두고, pro는 맨 뒤. */
  function geminiModelRank(name) {
    var n = String(name || '').replace(/^models\//, '').toLowerCase();
    if (!n || n.indexOf('gemini') < 0) return -1;
    if (GEMINI_MODEL_SKIP.some(function (w) { return n.indexOf(w) >= 0; })) return -1;
    if (!/flash|lite|pro/.test(n)) return -1;
    /* 100번대(정식 flash) → 200번대(lite 예비) → 300번대(pro) */
    var lite = n.indexOf('lite') >= 0;
    var base = lite ? 200 : 100;
    /* 같은 종류라면 새 세대 먼저 — 'gemini-3.8-flash'처럼 번호를 읽어 3.8 > 3.5 > 2.5 순으로 */
    var mv = n.match(/gemini-(\d+)\.(\d+)-flash/);
    if (mv) return base + Math.max(1, 90 - (Number(mv[1]) * 10 + Number(mv[2])));
    if (/gemini-\d+-flash/.test(n)) return base + 62;  /* 번호가 하나짜리인 이름(3-flash 등) */
    if (n.indexOf('flash-lite-latest') >= 0) return base + 70;
    if (n.indexOf('flash-latest') >= 0) return base + 80;
    if (n.indexOf('flash') >= 0) return base + 90;
    if (n.indexOf('lite') >= 0) return base + 95;
    if (n.indexOf('pro') >= 0) return 300;
    return -1;
  }

  function geminiModelLess(a, b) {
    var ra = geminiModelRank(a);
    var rb = geminiModelRank(b);
    if (ra !== rb) return ra - rb;
    /* 같은 등급이면 정식(미리보기·실험판이 아닌) 이름을 먼저 */
    var pa = /preview|exp|thinking/.test(a) ? 1 : 0;
    var pb = /preview|exp|thinking/.test(b) ? 1 : 0;
    if (pa !== pb) return pa - pb;
    if (a === b) return 0;
    return a < b ? 1 : -1; /* 이름이 큰(새 버전) 쪽 먼저 */
  }

  /* ListModels 응답에서 지금 대화에 쓸 수 있는 텍스트 모델만 골라내요 */
  function pickGeminiModels(json) {
    var items = (json && json.models) || [];
    var names = [];
    items.forEach(function (m) {
      if (!m) return;
      var methods = m.supportedGenerationMethods || [];
      if (methods.indexOf('generateContent') < 0) return;
      var n = String(m.name || '').replace(/^models\//, '');
      if (geminiModelRank(n) < 0) return;
      if (names.indexOf(n) < 0) names.push(n);
    });
    names.sort(geminiModelLess);
    return names;
  }

  function geminiListUrl(pageToken) {
    return GEMINI_LIST_URL + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');
  }

  /* 목록 한 장 — 헤더 키 하나로, 안 되면 쿼리 키 하나로만 (인증이 겹치지 않게) */
  function geminiListPage(url, key) {
    function get(u, mode) {
      var opt = { method: 'GET' };
      if (mode === 'header') opt.headers = { 'x-goog-api-key': key };
      return fetch(u, opt).then(function (res) {
        if (!res.ok) return geminiResponseError(res).then(function (err) { throw err; });
        return res.json();
      });
    }
    return get(url, 'header').catch(function (err) {
      /* 한도 초과·서버 오류는 키 전달 방식 문제가 아니에요 */
      if (err && (err.status === 429 || err.status >= 500)) throw err;
      return get(url + '&key=' + encodeURIComponent(key), 'query');
    });
  }

  /* 이 키로 지금 쓸 수 있는 모델을 구글에 물어봐요. 한 탭에서 한 번만 물어보고 메모리에 기억해 둬요.
     목록을 못 받아도 대화는 기본 목록으로 계속 시도해요 (빈 배열로 끝남). */
  function discoverGeminiModels(key) {
    key = key || getGeminiKey();
    if (!key) return Promise.resolve([]);
    var stamp = geminiKeyStamp(key);
    if (geminiDiscovery.models && geminiDiscovery.stamp === stamp) return Promise.resolve(geminiDiscovery.models);
    if (geminiDiscovery.pending && geminiDiscovery.pendingStamp === stamp) return geminiDiscovery.pending;
    /* 방금 실패했으면 1분은 다시 물어보지 않아요 */
    if (geminiDiscovery.failStamp === stamp && (Date.now() - geminiDiscovery.failAt) < 60000) return Promise.resolve([]);

    var names = [];
    var pages = 0;
    function page(token) {
      return geminiListPage(geminiListUrl(token), key).then(function (json) {
        pickGeminiModels(json).forEach(function (n) { if (names.indexOf(n) < 0) names.push(n); });
        pages += 1;
        var next = json && json.nextPageToken;
        /* 보통 한 장이면 끝나지만, 나뉘어 오면 세 장까지 따라가요 */
        if (next && pages < 3) return page(next);
        names.sort(geminiModelLess);
        return names;
      });
    }

    var p = page('').then(function (list) {
      geminiDiscovery.pending = null;
      geminiDiscovery.pendingStamp = '';
      if (!list.length) {
        geminiDiscovery.failStamp = stamp;
        geminiDiscovery.failAt = Date.now();
        return [];
      }
      geminiDiscovery.stamp = stamp;
      geminiDiscovery.models = list;
      geminiActiveModels = list;
      geminiDiscovery.failStamp = '';
      geminiDiscovery.failAt = 0;
      return list;
    }).catch(function () {
      geminiDiscovery.pending = null;
      geminiDiscovery.pendingStamp = '';
      geminiDiscovery.failStamp = stamp;
      geminiDiscovery.failAt = Date.now();
      return [];
    });

    geminiDiscovery.pending = p;
    geminiDiscovery.pendingStamp = stamp;
    return p;
  }

  /* 등록한 키로 가벼운 확인 호출을 해 봐요 (사용량 카운터에는 넣지 않음) */
  function checkGeminiKey() {
    if (!aiOn()) { resetAiCheck(); refreshAI(); return; }
    geminiCheck = { state: 'wait', text: '' };
    refreshAI();
    return callGemini('연결 확인용이야. 아주 짧게 한 마디만 해.', [], '연결 확인', { quiet: true })
      .then(function () {
        var who = aiProviderUsed || 'AI';
        geminiCheck = { state: 'ok', text: who + ' 연결 확인됨' + (aiModelUsed ? ' · ' + aiModelUsed : '') };
        refreshAI();
        toast(who + ' 연결 확인됐어요 ✓');
      }).catch(function (err) {
        geminiCheck = { state: 'fail', text: geminiErrorText(err) };
        refreshAI();
        toast('키 확인 실패 · ' + geminiErrorText(err));
      });
  }

  /* 응답이 오지 않을 때 그만 기다리기 — opts.timeoutMs(예: 90초)를 주면
     그 시간이 지나면 요청을 끊고 'timeout' 오류로 끝내요 (진행중...에서 멈추지 않게) */
  function withCallTimeout(make, ms) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var ctl = null;
      try { if (typeof AbortController !== 'undefined') ctl = new AbortController(); } catch (e) { ctl = null; }
      var timer = window.setTimeout(function () {
        if (done) return;
        done = true;
        try { if (ctl && ctl.abort) ctl.abort(); } catch (e2) { /* 무시 */ }
        var err = new Error('timeout');
        err.timeout = true;
        reject(err);
      }, ms);
      var p;
      try { p = make(ctl ? ctl.signal : null); } catch (e3) { p = Promise.reject(e3); }
      (p || Promise.reject(new Error('all-failed'))).then(function (v) {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        resolve(v);
      }, function (err) {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        reject(err);
      });
    });
  }

  /* 저장된 키를 제미나이 1 → 제미나이 2 → Groq 순서로 시도하고,
     한도·오류·빈 답이면 다음 키로 자동으로 넘어가요. */
  function callGemini(systemText, history, userText, opts) {
    opts = opts || {};
    var ms = Number(opts.timeoutMs) || 0;
    if (ms > 0) {
      return withCallTimeout(function (signal) {
        var o = {};
        for (var k0 in opts) { if (Object.prototype.hasOwnProperty.call(opts, k0)) o[k0] = opts[k0]; }
        delete o.timeoutMs;
        if (signal) o._signal = signal;
        return callGeminiEachKey(systemText, history, userText, o);
      }, ms);
    }
    return callGeminiEachKey(systemText, history, userText, opts);
  }

  function callGeminiEachKey(systemText, history, userText, opts) {
    var list = aiKeysFor(opts.ai);
    if (!list.length) return Promise.reject(new Error('no-key'));
    var firstErr = null;

    function attempt(i) {
      if (i >= list.length) {
        var err = firstErr || new Error('all-failed');
        if (list.length > 1) err.allTried = list.map(function (it) { return it.slot.label; }).join('·');
        /* 2026-12-15 — AI 호출 자체가 실패하면 버그봇이 케톡으로 바로 알려요 (중지·시간 초과는 빼요) */
        try {
          if (!opts.silent && err && !err.aborted && !err.timeout && list.some(function (it) { return it.slot.kind !== 'groq'; })) {
            khBug('AI 오류', geminiErrorText(err), (opts && opts.slot ? String(opts.slot) : '제미나이') + ' · ' + (err.allTried || ''));
          }
        } catch (e) { /* 무시 */ }
        return Promise.reject(err);
      }
      var item = list[i];
      var o2 = {};
      for (var k0 in opts) { if (Object.prototype.hasOwnProperty.call(opts, k0)) o2[k0] = opts[k0]; }
      o2.slot = item.slot.id;
      var run = item.slot.kind === 'groq'
        ? callGroq(item.key, systemText, history, userText, o2)
        : callGeminiWithKey(item.key, systemText, history, userText, o2);
      return run.then(function (text) {
        aiProviderUsed = item.slot.label;
        clearSlotOver(item.slot.id);
        return text;
      }).catch(function (err) {
        /* 중지·시간 초과로 멈춘 작업은 다음 키로 이어 가지 않아요 */
        if (err && err.aborted) throw err;
        if (err && !err.provider) err.provider = item.slot.label;
        if (!firstErr) firstErr = err;
        return attempt(i + 1);
      });
    }
    return attempt(0);
  }
  /* 제미나이 키 하나로 호출 — 404(모델 없음)면 그 키로 쓸 수 있는 모델을 찾아 한 번 더 */
  function callGeminiWithKey(key, systemText, history, userText, opts) {
    opts = opts || {};
    return callGeminiRun(key, systemText, history, userText, opts).catch(function (err) {
      var missing = err && (err.status === 404 || err.code === 'NOT_FOUND');
      if (!missing) throw err;
      return discoverGeminiModels(key).then(function (list) {
        if (!list || !list.length) throw err;
        var again = {};
        for (var k in opts) { if (Object.prototype.hasOwnProperty.call(opts, k)) again[k] = opts[k]; }
        again._found = true;
        return callGeminiRun(key, systemText, history, userText, again);
      });
    });
  }

  /* ---------- Groq (OpenAI 호환) ---------- */
  function groqResponseError(res) {
    return res.text().then(function (raw) {
      var detail = '', code = '';
      try {
        var o = JSON.parse(raw || '{}');
        if (o && o.error) {
          detail = String(o.error.message || '').trim();
          code = String(o.error.code || o.error.type || '').trim();
        }
      } catch (e) {
        detail = String(raw || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      }
      var err = new Error('HTTP ' + res.status + (code ? ' ' + code : '') + (detail ? ': ' + detail : ''));
      err.status = res.status;
      err.code = code;
      err.detail = detail;
      return err;
    });
  }

  function callGroq(key, systemText, history, userText, opts) {
    opts = opts || {};
    if (!opts.quiet) bumpCall(opts.slot);
    var messages = [];
    if (String(systemText || '').trim()) messages.push({ role: 'system', content: String(systemText) });
    (history || []).slice(-8).forEach(function (m) {
      messages.push({ role: m.role === 'model' ? 'assistant' : 'user', content: String(m.text || '') });
    });
    messages.push({ role: 'user', content: String(userText || '') });
    var temp = typeof opts.temperature === 'number' ? opts.temperature : 0.95;
    var lastErr = null;

    function post(model) {
      var payload = {
        model: model,
        messages: messages,
        temperature: Math.max(0, Math.min(2, temp)),
        top_p: 0.95,
        max_tokens: Math.max(16, Number(opts.maxTokens) || 300)
      };
      return fetch(GROQ_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
        body: JSON.stringify(payload),
        signal: opts._signal || undefined
      }).then(function (res) {
        if (!res.ok) return groqResponseError(res).then(function (err) { throw err; });
        return res.json();
      }).then(function (json) {
        var c = json && json.choices && json.choices[0];
        var text = String((c && c.message && c.message.content) || '').trim();
        if (!text) throw new Error('empty');
        aiModelUsed = model;
        return text;
      });
    }

    /* 모델이 내려간 경우(404·400 model_decommissioned)만 다음 모델로, 429·401은 그대로 넘겨요 */
    function tryModel(i) {
      if (i >= GROQ_MODELS.length) return Promise.reject(lastErr || new Error('all-failed'));
      return post(GROQ_MODELS[i]).catch(function (err) {
        lastErr = err;
        var gone = err && (err.status === 404 || (err.status === 400 && /decommission|not found|does not exist|invalid model/i.test(String(err.detail || err.code || ''))));
        if (gone) return tryModel(i + 1);
        throw err;
      });
    }
    return tryModel(0);
  }

  function callGeminiRun(key, systemText, history, userText, opts) {
    opts = opts || {};
    /* 이 키로 부른 횟수 — 모델·주소를 여러 번 시도해도 한 번만 세요 */
    if (!opts.quiet) bumpCall(opts.slot);
    var contents = (history || []).slice(-8).map(function (m) {
      return { role: m.role === 'model' ? 'model' : 'user', parts: [{ text: String(m.text || '') }] };
    });
    contents.push({ role: 'user', parts: [{ text: String(userText || '') }] });
    /* 사진(블로그 기획서·상품 사진)을 함께 보낼 때 — 제미나이 Vision(inlineData) */
    if (opts.image && opts.image.data) {
      contents[contents.length - 1].parts.push({
        inlineData: { mimeType: String(opts.image.mime || 'image/jpeg'), data: String(opts.image.data) }
      });
    }
    var payload = {
      systemInstruction: { parts: [{ text: String(systemText || '') }] },
      contents: contents,
      /* 기본 답변은 260자라 300토큰이면 충분해요 — 짧을수록 빨리 끝나요.
         정원 단톡방처럼 16명분을 한 번에 받을 때는 opts.maxTokens로 늘려요. */
      generationConfig: {
        temperature: typeof opts.temperature === 'number' ? opts.temperature : 0.95,
        topP: 0.95,
        maxOutputTokens: Number(opts.maxTokens) || 300
      }
    };
    /* 빠른 단계(opts.fast)나 Pro가 느려 Flash로 내려온 경우(opts.fastOnFallback)에는
       thinking을 꺼서 몇 초 안에 답하게 해요.
       thinkingConfig·responseMimeType을 안 받는 키·모델이면 400이 나므로,
       그때는 그 칸만 빼고 같은 모델을 한 번 더 불러요. */
    var thinkingOff = {};   /* 400을 받은 모델은 그 모델만 thinkingConfig를 빼요 */
    var jsonOff = false;
    /* 이 모델에 thinkingBudget 0을 붙일까 — Pro는 그대로 두고 Flash만 꺼요 */
    function wantNoThink(model) {
      var m = String(model || '');
      if (!m || thinkingOff[m]) return false;
      if (opts.fast && /^gemini-2\.5/.test(m)) return true;
      if (opts.fastOnFallback && !/pro/i.test(m)) return true;
      return false;
    }
    function bodyFor(model) {
      var gen = payload.generationConfig;
      var out = {
        temperature: gen.temperature,
        topP: gen.topP,
        maxOutputTokens: gen.maxOutputTokens
      };
      if (opts.json && !jsonOff) out.responseMimeType = 'application/json';
      if (wantNoThink(model)) out.thinkingConfig = { thinkingBudget: 0 };
      return JSON.stringify({ systemInstruction: payload.systemInstruction, contents: payload.contents, generationConfig: out });
    }
    var body = bodyFor('');
    var lastErr = null;
    var studioErr = null; /* AI Studio가 준 원래 에러 — Vertex 에러로 덮어쓰지 않아요 */

    /* 중지·바깥 시간 초과로 끝난 요청 — 다시 시도하지 않고 그대로 멈춰요 */
    function abortErr() {
      var e = new Error('aborted');
      e.aborted = true;
      e.stop = true;
      return e;
    }

    /* mode 'header'면 x-goog-api-key 하나만, 'query'면 주소의 ?key= 하나만
       요청 하나에 따로 시간을 걸어, 응답 없이 매달리면 그 요청만 끊고 다음 모델·키로 넘어가요.
       바깥(opts._signal: 단계 90초·중지)이 끊기면 같이 끊기고, 그때는 재시도 없이 멈춰요. */
    function post(url, mode, bodyStr) {
      var headers = { 'Content-Type': 'application/json' };
      if (mode === 'header') headers['x-goog-api-key'] = key;
      var outer = opts._signal || null;
      if (outer && outer.aborted) return Promise.reject(abortErr());
      var ctl = null;
      try { if (typeof AbortController !== 'undefined') ctl = new AbortController(); } catch (e0) { ctl = null; }
      /* 빠른 단계는 30초, 보통 45초, 머리를 쓰는 분석은 한 모델에 55초,
         초안·검수처럼 답이 긴 단계는 80초까지 (넘으면 다음 모델로 내려와요) */
      var perMs = opts.fast ? 30000 : 45000;
      if (opts.smart) perMs = Number(opts.perModelMs) || 55000;
      else if (!opts.fast && Number(opts.maxTokens) >= 4000) perMs = 80000;
      var timer = 0;
      var timedOut = false;
      var onOuter = null;
      if (ctl && outer) {
        onOuter = function () { try { ctl.abort(); } catch (e1) { /* 무시 */ } };
        try { outer.addEventListener('abort', onOuter); } catch (e2) { onOuter = null; }
      }
      if (ctl) {
        timer = window.setTimeout(function () {
          timedOut = true;
          try { ctl.abort(); } catch (e3) { /* 무시 */ }
        }, perMs);
      }
      function unwatch() {
        if (timer) { window.clearTimeout(timer); timer = 0; }
        if (outer && onOuter) {
          try { outer.removeEventListener('abort', onOuter); } catch (e4) { /* 무시 */ }
          onOuter = null;
        }
      }
      return fetch(url, {
        method: 'POST', headers: headers, body: bodyStr || body,
        signal: ctl ? ctl.signal : (outer || undefined)
      }).then(function (res) {
        if (!res.ok) {
          return geminiResponseError(res).then(function (err) { throw err; });
        }
        return res.json();
      }).then(function (json) {
        unwatch();
        return json;
      }).catch(function (err) {
        unwatch();
        if (outer && outer.aborted && !timedOut) throw abortErr();
        if (timedOut || (err && err.name === 'AbortError')) {
          var te = new Error('timeout');
          te.timeout = true;
          te.status = 408;
          throw te;
        }
        throw err;
      });
    }

    function readReply(json) {
      var c = json && json.candidates && json.candidates[0];
      var parts = (c && c.content && c.content.parts) || [];
      var text = parts.map(function (p) { return p.text || ''; }).join('').trim();
      if (!text) {
        var why = (json && json.promptFeedback && json.promptFeedback.blockReason) || '';
        var err = new Error(why ? 'empty:' + why : 'empty');
        err.block = why;
        throw err;
      }
      return text;
    }

    /* 같은 주소를 헤더 키 하나 → 쿼리 키 하나 순서로만 시도해요 (키가 두 번 실리지 않게) */
    function postKeyOnly(url, urlQuery, bodyStr) {
      return post(url, 'header', bodyStr).catch(function (err) {
        lastErr = err;
        if (err && err.status === 429 && !/pro/.test(String(tryingModel || '')) && geminiDailyQuota(err)) markSlotOver(opts.slot);
        /* 중지·시간 초과는 주소를 바꿔 다시 해도 같아요 — 바로 다음 모델·키로 넘겨요 */
        if (err && (err.aborted || err.timeout)) throw err;
        /* 한도 초과(429)·서버 오류(5xx)·모델 없음(404)은 키 방식 문제가 아니라 쿼리로 다시 해도 같아요 */
        if (err && (err.status === 429 || err.status === 404 || err.status >= 500)) throw err;
        return post(urlQuery, 'query', bodyStr);
      });
    }

    /* 지금 시도할 모델 목록 — 이 세션에서 404로 확인된 모델은 빼요 (없으면 GEMINI_MODELS 기준)
       · 2026-12-15 — opts.fast 로 명시한 몇 칸 말고는 pro 부터 부르고, 없거나 느리면 flash로 내려와요
       · opts.proOnce 는 pro 모델을 한 번만 불러요 (글감처럼 빨리 답이 필요한 칸) */
    var tryingModel = '';
    function liveModels() {
      var base = geminiActiveModels.length ? geminiActiveModels : GEMINI_MODELS;
      if (opts.smart || !opts.fast) {
        var smart = [];
        var src = opts.proOnce ? GEMINI_SMART_MODELS.slice(0, 1) : GEMINI_SMART_MODELS;
        src.forEach(function (m) { if (smart.indexOf(m) < 0) smart.push(m); });
        base.forEach(function (m) { if (smart.indexOf(m) < 0) smart.push(m); });
        base = smart;
      }
      var list = [];
      for (var n = 0; n < base.length; n++) { if (!geminiDeadModels[base[n]]) list.push(base[n]); }
      return list;
    }

    /* 한 모델을 AI Studio → (키·권한 문제면) Vertex Express 순서로 시도하고, 안 되면 다음 모델 */
    function tryModel(i, stage) {
      var models = liveModels();
      if (i >= models.length) return Promise.reject(studioErr || lastErr || new Error('all-failed'));
      var model = models[i];
      tryingModel = model;
      var ep = geminiEndpoints(model, key);
      var okReply = function (json) { geminiModelUsed = model; aiModelUsed = model; return readReply(json); };

      if (stage === 'vertex') {
        return postKeyOnly(ep.vertex, ep.vertexQuery, bodyFor(model)).then(okReply).catch(function (err) {
          if (err && err.aborted) throw err;
          lastErr = err;
          /* thinkingConfig를 못 받는 주소면 그 칸만 빼고 이 모델을 한 번 더 */
          if (err && err.status === 400 && wantNoThink(model)) {
            thinkingOff[model] = 1;
            return tryModel(i, 'vertex');
          }
          /* Vertex까지 실패해도 화면에는 AI Studio가 준 원래 에러를 보여 줘요 */
          if (studioErr) throw studioErr;
          return tryModel(i + 1, 'studio');
        });
      }

      return postKeyOnly(ep.studio, ep.studioQuery, bodyFor(model)).then(okReply).catch(function (err) {
        if (err && err.aborted) throw err;
        lastErr = err;
        studioErr = err;
        /* 없는 모델(404)이면 목록에서 빼서 다음 단계가 같은 모델을 다시 찌르지 않게 해요 */
        if (err && (err.status === 404 || err.code === 'NOT_FOUND')) {
          geminiMarkDead(model);
          return tryModel(i, 'studio');
        }
        /* thinkingConfig·responseMimeType을 못 받는 경우(400) — 그 칸만 빼고 이 모델을 한 번 더 */
        if (err && err.status === 400 && (wantNoThink(model) || (opts.json && !jsonOff))) {
          if (wantNoThink(model)) thinkingOff[model] = 1;
          if (opts.json && !jsonOff) jsonOff = true;
          return tryModel(i, 'studio');
        }
        /* 400·401·403은 키 자체 문제라 모델을 바꿔도 같아요 — Vertex Express를 한 번 더 */
        var keyIssue = err && (err.status === 400 || err.status === 401 || err.status === 403);
        /* 빈 답(안전 필터)은 주소 문제가 아니에요 */
        var blocked = err && (err.block || /^empty/.test(String(err.message || '')));
        if (blocked) return tryModel(i + 1, 'studio');
        /* 상태 코드 없이 끊기면(헤더/CORS)도 다른 주소로 한 번 */
        if (keyIssue || !(err && err.status)) return tryModel(i, 'vertex');
        return tryModel(i + 1, 'studio');
      });
    }
    return tryModel(0, 'studio');
  }

  /* ---------------------------------------------------------
     12. 성 앞 정원 — 16마리 MBTI 비서봇 단톡방
  --------------------------------------------------------- */
  var Mbti = window.MbtiCore;
  var gardenKeyOpen = false;
  var mbtiBusy = false;
  var mbtiReveal = null;
  var mbtiDraft = '';

  /* 비서봇 16마리 정보는 평소엔 접어 두고, 헤더의 '비서봇' 버튼으로 펼쳐요 */
  var GARDEN_BOTS_KEY = 'kk-garden-bots-v1';
  var gardenBotsOpen = null;
  function botsOpen() {
    if (gardenBotsOpen !== null) return gardenBotsOpen;
    var v = null;
    try { v = window.localStorage.getItem(GARDEN_BOTS_KEY); } catch (e) { v = null; }
    gardenBotsOpen = (v === '1');
    return gardenBotsOpen;
  }
  function setBotsOpen(on) {
    gardenBotsOpen = !!on;
    try { window.localStorage.setItem(GARDEN_BOTS_KEY, on ? '1' : '0'); } catch (e) { /* 무시 */ }
  }

  function voteKey(v) {
    return v === '찬성' ? 'yes' : (v === '반대' ? 'no' : 'hold');
  }

  function mbtiBot(code) {
    var c = String(code || '').toUpperCase();
    /* MBTI 16마리 밖의 직원 — 시스템 오류 감시 인턴 · 화장품 담당 신입 · 사진→텍스트 사원 · 사용자가 만든 사원 */
    if (EXTRA_BOTS[c]) return EXTRA_BOTS[c];
    var cb = customBots()[c];
    if (cb) {
      return {
        mbti: c, name: cb.name || c, base: cb.base || '#cfe0f2',
        trait: cb.trait || '사용자가 새로 채운 사원입니다.'
      };
    }
    return (Mbti && Mbti.byMbti(c)) || { mbti: String(code || ''), name: '', base: '#cccccc', trait: '' };
  }

  /* 사용자가 새로 채운 사원(diy.customBots) — 코드 → { name, base, dept, rank, role } */
  function customBots() {
    var d = diyState();
    if (!d.customBots || typeof d.customBots !== 'object') d.customBots = {};
    return d.customBots;
  }

  var EXTRA_BOTS = {
    BUG: {
      mbti: 'BUG', name: '버그봇', base: '#c7c2e8',
      trait: '앱에서 나는 오류를 지켜보는 인턴입니다. 화면·저장·동기화에서 문제가 생기면 바로 개인톡으로 보고합니다.'
    },
    /* 뷰티 부서 화장품 담당 신입 — 보유 화장품의 종류·성분을 보고 오늘 루틴을 골라 줘요 */
    COCO: {
      mbti: 'COCO', name: '코코', base: '#f2b9c8',
      trait: '뷰티 부서에 새로 온 화장품 담당 신입입니다. 보유 화장품의 종류와 성분을 하나하나 살펴 매일 피부 상태에 맞는 모닝·나이트 루틴을 골라 드립니다. 화장품을 새로 사 오시면 종류·성분까지 같이 적어 두는 걸 좋아합니다.'
    },
    /* 블로그 부서 — 사진·기획서 캐처를 글자로 넘기는 사원 */
    GLOW: {
      mbti: 'GLOW', name: '글빛이', base: '#cfe4f7',
      trait: '블로그 부서에서 사진을 글로 바꾸는 사원입니다. 상품 사진·기획서 캐처를 받으면 글자·상품 정보·특징을 빠짐없이 읽어 정리해 다음 사원에게 넘깁니다. "사진에서 읽은 내용은" 같은 말투로 차분하게 짚어 줍니다.'
    }
  };

  /* 비서봇 이름 — 사용자가 꾹 눌러 바꾼 이름(diy.botNames)을 먼저 써요.
     ISFJ는 고정지출·구독 담당이라 기본 이름을 '알뜰이'로 불러요. */
  var BOT_NAME_DEFAULT = { ISFJ: '알뜰이', ENTP: '리스트머니', BUG: '버그봇', COCO: '코코', GLOW: '글빛이' };
  function botDefaultName(code) {
    return BOT_NAME_DEFAULT[code] || mbtiBot(code).name || String(code || '');
  }
  function botName(code) {
    var d = diyState();
    if (!d.botNames || typeof d.botNames !== 'object') d.botNames = {};
    var custom = String(d.botNames[code] || '').replace(/\s+/g, ' ').trim();
    if (custom) return custom.slice(0, 12);
    return botDefaultName(code);
  }

  /* 16마리 중 실제로 맡은 일이 있는 봇 — 나머지는 쉬는 봇('백수')이에요
     · 가계부 3마리 + 오늘의 아이디어 게시판을 맡은 4마리 */
  var BOT_ROLES = {
    ISTJ: '가계부 상태 요약',
    ISFJ: '고정지출·구독 관리',
    ENTJ: '절약·소비 분석',
    ESFP: 'WORK 팀장',
    ENTP: '금액 집계',
    COCO: '화장품 담당 (신입)',
    GLOW: '사진 → 텍스트 변환'
  };
  function ideaBotRoles() {
    var store = ideaStore();
    var list = store ? store.items : dailyIdeas();
    var out = {};
    (list || []).forEach(function (it) {
      if (!it || !it.mbti || !it.cat) return;
      if (!out[it.mbti]) out[it.mbti] = it.cat;
    });
    return out;
  }
  function botRoleMine(code) {
    var d = diyState();
    var mine = String((d.botRoles && d.botRoles[code]) || '').replace(/\s+/g, ' ').trim();
    return mine ? mine.slice(0, 30) : '';
  }
  function botRole(code) {
    var mine = botRoleMine(code);
    if (mine) return mine;
    var cb = customBots()[code];
    if (cb && cb.role) return String(cb.role).slice(0, 30);
    if (BOT_ROLES[code]) return BOT_ROLES[code];
    var idea = ideaBotRoles()[code];
    return idea || '백수';
  }

  /* 봇 이름이 바뀌면 이름을 쓰는 모든 화면을 한 번에 다시 그려요 */
  /* 케로홀딩스 오늘 보고서를 최신 데이터로 다시 써요 (결재 전·재보고만) */
  function holdingReportsChanged() {
    try { if (window.KH && KH.refreshHoldingReports) KH.refreshHoldingReports(); } catch (e) { /* 무시 */ }
  }

  function botNamesChanged() {
    try { renderVero(); } catch (e) { /* 무시 */ }
    try { if (currentRoom === '8') renderRoom8(); } catch (e) { /* 무시 */ }
    try { if (ledgerEl && !ledgerEl.hidden) renderLedger(); } catch (e) { /* 무시 */ }
    try { if (currentRoom === '3') renderWork(); } catch (e) { /* 무시 */ }
    try { refreshTopics(); } catch (e) { /* 무시 */ }
    try { if (window.KH && KH.refreshPeople) KH.refreshPeople(); } catch (e) { /* 무시 */ }
  }

  function openBotRename(code) {
    var bot = mbtiBot(code);
    var cur = botName(code);
    openSheet({
      title: code + ' 이름 고치기',
      fields: [
        { name: 'name', label: '이름', type: 'text', value: cur, placeholder: '예) ' + (BOT_NAME_DEFAULT[code] || bot.name || '이름') }
      ],
      onSubmit: function (v) {
        var d = diyState();
        if (!d.botNames || typeof d.botNames !== 'object') d.botNames = {};
        var name = String(v.name || '').replace(/\s+/g, ' ').trim().slice(0, 12);
        if (name && name !== (BOT_NAME_DEFAULT[code] || bot.name)) d.botNames[code] = name;
        else delete d.botNames[code];
        save();
        botNamesChanged();
        toast(name ? code + ' 이름을 ' + name + '으로 바꿨어요' : '이름을 처음 이름으로 돌렸어요');
      },
      onDelete: function () {
        /* 2026-12-15 — '처음 이름' 대신 '대화 지우기' — 그 직원과의 케톡만 비워요 */
        try {
          if (window.KH && KH.clearBotChat) { KH.clearBotChat(code, { keepSheet: true }); return; }
        } catch (e) { /* 무시 */ }
        toast('대화를 지웠어요');
      },
      deleteLabel: '대화 지우기',
      deleteText: botName(code) + '와의 케톡 대화를 모두 지울까요?'
    });
  }

  function mbtiAvatar(bot, suffix) {
    var t = Mbti.tone(bot);
    return dropletSvg({ id: 'm' + bot.mbti, base: bot.base, light: t.light }, suffix);
  }

  /* ---- 말풍선 ---- */
  function tgBubble(m, animate) {
    if (!m || !m.role) return '';
    var cls = animate ? ' in' : '';
    if (m.role === 'me') {
      return '<div class="tg-msg me' + cls + '">'
        + '<span class="tg-who">나</span>'
        + '<div class="tg-bubble">' + esc(m.text) + '</div></div>';
    }
    if (m.role === 'sys') return tgSys(m);
    var bot = mbtiBot(m.mbti);
    var t = Mbti.tone(bot);
    var vk = voteKey(m.vote);
    return '<div class="tg-msg bot' + cls + '">'
      + '<span class="tg-avatar" style="background:' + t.light + '">' + mbtiAvatar(bot, esc(m.id || bot.mbti)) + '</span>'
      + '<div class="tg-body">'
      + '<span class="tg-name" style="color:' + t.deep + '">[' + esc(m.mbti) + ' ' + esc(botName(m.mbti)) + ']'
      + ' <i class="tg-vote ' + vk + '">' + esc(m.vote) + '</i></span>'
      + '<div class="tg-bubble ' + vk + '">(' + esc(m.vote) + ') ' + esc(m.text) + '</div>'
      + '</div></div>';
  }

  function tgSys(m) {
    var cls = m.kind === 'error' ? ' error' : (m.kind === 'done' ? ' done' : '');
    var actions = '';
    if (m.kind === 'fallback') {
      actions = '<div class="tg-sys-actions">'
        + '<button data-act="toggle-key">🔑 키 연결하기</button>'
        + '<button data-act="copy-pickle">피클에게 복사하기</button></div>';
    } else if (m.kind === 'error') {
      actions = '<div class="tg-sys-actions">'
        + '<button data-act="retry-round">다시 시도</button>'
        + '<button data-act="toggle-key">🔑 키 확인</button>'
        + '<button data-act="copy-pickle">피클에게 복사하기</button></div>';
    }
    return '<div class="tg-sys' + cls + '"><p>' + esc(m.text) + '</p>' + actions + '</div>';
  }

  /* ---- 멤버 바: 16마리 아바타를 한눈에 — 맡은 일과 이름을 함께 ---- */
  function memberGridHtml() {
    var html = '<div class="mbr-grid" aria-label="16마리 MBTI 비서봇">';
    Mbti.BOTS.forEach(function (b) {
      var t = Mbti.tone(b);
      var role = botRole(b.mbti);
      var rest = role === '백수';
      var nm = botName(b.mbti);
      html += '<button type="button" class="mbr' + (rest ? ' rest' : '') + '" data-bot="' + esc(b.mbti) + '"'
        + ' title="' + esc(b.mbti + ' ' + nm + ' · ' + role + ' · 꾹 누르면 이름을 바꿔요') + '"'
        + ' aria-label="' + esc(b.mbti + ' ' + nm + ' · ' + role + ' · 꾹 누르면 이름 고치기') + '">'
        + '<span class="mbr-face" style="background:' + t.light + '">' + mbtiAvatar(b, 'mb') + '</span>'
        + '<span class="mbr-name" style="color:' + t.deep + '">' + esc(nm) + '</span>'
        + '<span class="mbr-code">' + esc(b.mbti) + '</span>'
        + '<span class="mbr-role' + (rest ? ' rest' : '') + '">' + esc(role) + '</span>'
        + '</button>';
    });
    html += '</div>';
    html += '<p class="mbr-hint">각 봇을 꾹 누르면 이름을 바꿀 수 있어요. 맡은 일이 없는 봇은 백수예요 🐾</p>';
    return html;
  }

  /* 비서봇 카드를 약 350ms 꾹 누르면 이름 고치기 창이 열려요 */
  var botPress = null;
  function botPressCancel() {
    if (!botPress) return;
    window.clearTimeout(botPress.timer);
    if (botPress.el && botPress.el.classList) botPress.el.classList.remove('pressing');
    botPress = null;
  }
  document.addEventListener('pointerdown', function (e) {
    var card = e.target && e.target.closest ? e.target.closest('.mbr[data-bot]') : null;
    if (!card) return;
    if (e.button !== undefined && e.button > 0) return;
    botPressCancel();
    botPress = {
      el: card, x: e.clientX, y: e.clientY, code: card.getAttribute('data-bot'),
      timer: window.setTimeout(function () {
        var c = botPress;
        botPress = null;
        if (!c) return;
        if (c.el && c.el.classList) c.el.classList.remove('pressing');
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        openBotRename(c.code);
      }, HOLD_MS)
    };
    card.classList.add('pressing');
  });
  document.addEventListener('pointermove', function (e) {
    if (!botPress) return;
    if (Math.abs(e.clientX - botPress.x) > 10 || Math.abs(e.clientY - botPress.y) > 10) botPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', botPressCancel);
  document.addEventListener('pointercancel', botPressCancel);

  /* 2026-12-15 — 정원 단톡방·실시간 투표 집계는 없앴어요 (케톡이 그 자리를 맡아요) */

  function tgScroll(smooth) {
    var el = $('#tg-chat');
    if (!el) return;
    try { el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }); }
    catch (e) { el.scrollTop = el.scrollHeight; }
  }

  /* ---------------------------------------------------------
     정원 · 오늘의 아이디어 게시판
     - 날짜(YYYY-MM-DD) 시드로 매일 다른 3마리 봇·3개 아이디어
     - 제미나이 키가 있으면 '✨ AI로 새 아이디어 받기'로 그자리에서 새로
  --------------------------------------------------------- */
  var ideaBusy = false;

  var IDEA_POOL = [
    /* 블로그·클립 글감 */
    { cat: '블로그 글감', text: '오늘 마신 물을 시간별로 적어 두고 ‘하루 물 기록’으로 묶어 보세요. 사진 몇 장이면 충분해요.' },
    { cat: '블로그 글감', text: '요즘 자주 쓰는 물건 하나를 골라 ‘3개월 써 본 솔직 후기’로 써 보세요. 클립 30초짜리로도 좋아요.' },
    { cat: '블로그 글감', text: '산책길에서 만난 계절 풍경 세 장으로 ‘12월의 길’ 짧은 글을 써 보시면 좋겠어요.' },
    { cat: '블로그 글감', text: '자주 받는 질문을 하나 골라 ‘초보가 가장 많이 묻는 것’ 형식으로 정리하면 검색에 오래 남아요.' },
    { cat: '블로그 글감', text: '‘오늘 실패한 요리’ 같은 솔직한 실패담은 반응이 오래 갑니다. 한 편 써 두시면 어떨까요.' },
    { cat: '블로그 글감', text: '지난달 글 중 조회가 좋았던 글을 골라 같은 주제로 두 번째 편을 써 보세요. 검색 흐름을 이어가기 좋아요.' },
    { cat: '블로그 글감', text: '계절이 바뀌는 지금, ‘12월에 꼭 챙기는 것 다섯 가지’ 체크리스트를 글로 만들면 저장이 많이 됩니다.' },
    { cat: '블로그 글감', text: '클립으로 15초짜리 ‘아침 루틴’을 찍어 보세요. 손만 나와도 충분히 좋은 소재가 됩니다.' },

    /* 생활 팁 */
    { cat: '생활 팁', text: '현관에 작은 바구니 하나를 두고 나갈 때 챙길 것만 담아 보세요. 아침이 3분은 가벼워져요.' },
    { cat: '생활 팁', text: '충전기와 케이블을 한 곳에 모아 두면 찾는 시간이 줄어요. 작은 서랍 하나면 됩니다.' },
    { cat: '생활 팁', text: '냉장고 문에 ‘이번 주에 먹을 것’ 다섯 개만 적어 붙여 보세요. 장 보기가 훨씬 쉬워져요.' },
    { cat: '생활 팁', text: '세탁 전에 주머니를 한 번 뒤지는 습관만 들어도 옷이 오래 갑니다.' },
    { cat: '생활 팁', text: '겨울엔 실내 습도가 40% 아래로 떨어지기 쉬워요. 실내에 빨래를 한 번 널어 두는 것만으로도 도움이 됩니다.' },
    { cat: '생활 팁', text: '휴대폰 알림은 하루 한 번, 정해진 시간에만 확인해 보세요. 집중이 눈에 띄게 달라집니다.' },
    { cat: '생활 팁', text: '나갈 때 드는 가방을 하나만 정해 두면 준비가 훨씬 빨라져요.' },

    /* 반려견 케어 */
    { cat: '반려견 케어', text: '산책 다녀온 뒤 발만이라도 미지근한 물로 닦아 주면 겨울 염화칼슘 자극을 줄일 수 있어요.' },
    { cat: '반려견 케어', text: '겨울엔 물그릇이 차가워지기 쉬워요. 하루 두 번 물 온도를 손으로 확인해 주세요.' },
    { cat: '반려견 케어', text: '장난감을 한 번에 다 주지 말고 세 개만 꺼내 두고 일주일에 한 번 바꿔 주면 흥미가 오래 갑니다.' },
    { cat: '반려견 케어', text: '산책 후 발바닥 패드를 한 번씩 살피는 루틴을 만들어 두세요. 갈라짐을 일찍 찾을 수 있어요.' },
    { cat: '반려견 케어', text: '추운 날엔 산책 시간을 짧게 나눠 두 번 다녀오는 편이 몸에 부담이 적어요.' },
    { cat: '반려견 케어', text: '빗이나 미용 도구를 쓰고 나면 바로 한 번 닦아 두면 다음에 쓰기 편합니다.' },
    { cat: '반려견 케어', text: '겨울철엔 잠자리에 얇은 담요를 한 장 더 깔아 주면 관절이 편안해요.' },

    /* 소소한 루틴 */
    { cat: '루틴 추천', text: '자기 전 5분만 내일 입을 옷을 꺼내 두세요. 아침이 훨씬 조용해집니다.' },
    { cat: '루틴 추천', text: '하루 끝에 잘한 일 세 줄을 적어 보세요. 한 달이면 마음이 달라집니다.' },
    { cat: '루틴 추천', text: '일어나서 물 한 잔, 그다음 창문 열기. 이 순서를 고정해 보세요.' },
    { cat: '루틴 추천', text: '주말에 15분만 정해 두고 ‘아무것도 안 하는 시간’을 가져 보세요.' },
    { cat: '루틴 추천', text: '하루 한 번은 밖을 10분만 걸어 보세요. 생각이 정리되는 시간이 됩니다.' },
    { cat: '루틴 추천', text: '잠들기 전 휴대폰을 손 닿지 않는 곳에 두는 것만으로 잠이 달라져요.' },
    { cat: '루틴 추천', text: '일주일에 한 번, 책상 위만 5분 동안 비워 보세요.' },

    /* 자기계발 */
    { cat: '자기계발', text: '요즘 관심 가는 것 하나를 골라 하루 10분만 읽어 보세요. 한 달이면 꽤 쌓입니다.' },
    { cat: '자기계발', text: '배우고 싶은 것을 ‘이번 주에 할 한 가지’로 아주 작게 쪼개 보세요.' },
    { cat: '자기계발', text: '잘하는 사람의 글을 하나 골라 문장 구조만 베껴 써 보세요. 쓰기가 빨라집니다.' },
    { cat: '자기계발', text: '새로 배운 것을 누군가에게 세 문장으로 설명해 보세요. 남는 게 달라집니다.' },
    { cat: '자기계발', text: '한 달에 한 번, 하고 싶은 일 목록을 다시 읽고 하나만 지워 보세요. 마음이 가벼워져요.' },
    { cat: '자기계발', text: '오늘 산 것 중 하나를 골라 왜 샀는지 적어 보세요. 소비 습관이 보입니다.' },
    { cat: '자기계발', text: '15분 타이머를 켜고 가장 미룬 일에 먼저 손을 대 보세요.' }
  ];

  function hashNum(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function seededRand(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pickDistinct(list, count, rand) {
    var pool = list.slice();
    var out = [];
    while (pool.length && out.length < count) {
      var i = Math.floor(rand() * pool.length);
      if (i >= pool.length) i = pool.length - 1;
      out.push(pool.splice(i, 1)[0]);
    }
    return out;
  }
  /* 날짜가 같으면 항상 같은 4개 (생활 팁 2 · 루틴 추천 2) */
  var IDEA_MIX = [
    { cat: '생활 팁', n: 2 },
    { cat: '루틴 추천', n: 2 }
  ];
  var IDEA_TOTAL = 4;
  function ideaCats() {
    var order = [];
    var byCat = {};
    IDEA_POOL.forEach(function (it) {
      if (!byCat[it.cat]) { byCat[it.cat] = []; order.push(it.cat); }
      byCat[it.cat].push(it);
    });
    return { order: order, byCat: byCat };
  }
  function dailyIdeas() {
    var rand = seededRand(hashNum('idea-' + currentDay));
    /* 시드의 낮은 자리가 비슷해도 결과가 몰리지 않게 앞 값을 몇 번 버려요 */
    rand(); rand(); rand();
    var bots = pickDistinct(Mbti.BOTS, IDEA_TOTAL, rand);
    var meta = ideaCats();
    var out = [];
    var bi = 0;
    IDEA_MIX.forEach(function (mix) {
      var list = meta.byCat[mix.cat] || [];
      pickDistinct(list, mix.n, rand).forEach(function (it) {
        var b = bots[bi % bots.length] || Mbti.BOTS[0];
        bi++;
        out.push({ mbti: b.mbti, cat: it.cat, idea: it.text });
      });
    });
    return out;
  }
  function ideaStore() {
    var s = state.ideaBoard;
    if (!s || typeof s !== 'object' || s.date !== currentDay) return null;
    if (!Array.isArray(s.items)) return null;
    /* 예전에 저장된 블로그 글감·9개 게시판도 생활 팁·루틴 추천 4개만 보여 줘요 */
    var list = s.items.filter(function (it) {
      return it && it.cat !== '블로그 글감';
    }).slice(0, IDEA_TOTAL);
    if (list.length < IDEA_TOTAL) return null;
    return { date: s.date, at: s.at, items: list };
  }

  function ideaBoardHtml() {
    var ai = ideaStore();
    var list = ai ? ai.items : dailyIdeas();
    var html = '';
    html += '<h2 class="sec-title idea-head">💡 오늘의 아이디어 게시판'
      + (ai ? '<small>AI가 ' + esc(ai.at || '') + '에 새로</small>' : '') + '</h2>';
    html += '<div class="idea-board">';
    list.forEach(function (it, i) {
      var bot = mbtiBot(it.mbti);
      var t = Mbti.tone(bot);
      html += '<div class="idea-item">';
      html += '<span class="idea-avatar" style="background:' + t.light + '">' + mbtiAvatar(bot, 'idea' + i) + '</span>';
      html += '<div class="idea-body">';
      html += '<span class="idea-who"><b style="color:' + t.deep + '">' + esc(it.mbti) + ' ' + esc(bot.name || '') + '</b>';
      if (it.cat) html += '<i class="idea-cat">' + esc(it.cat) + '</i>';
      html += '</span>';
      html += '<p class="idea-text">' + esc(it.idea) + '</p>';
      html += '</div></div>';
    });
    if (aiOn()) {
      html += '<div class="idea-foot">';
      html += '<button class="idea-ai" data-act="ai-ideas"' + (ideaBusy ? ' disabled' : '') + '>'
        + (ideaBusy ? '✨ 아이디어 짓는 중…' : '✨ AI로 새 아이디어 받기') + '</button>';
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     정원 · 블로그 글감 추천 — 매일 4마리 봇이 질문형 주제를 권해요
     · 카드를 꾹 누르면(약 470ms) 3번방 '반려견 글감'에 등록
  --------------------------------------------------------- */
  var topicBusy = false;

  var TOPIC_POOL = [
    { q: '강아지는 작년에 본 친척도 기억할까요?', s: '명절에 모이는 친척들, 과연 강아지는 기억할까?' },
    { q: '강아지는 꿈을 꿀까요?', s: '자다가 다리를 파닥이는 케로는 무슨 꿈을 꿀까?' },
    { q: '강아지는 시간을 어떻게 느낄까요?', s: '산책 시간을 어떻게 그렇게 정확히 아는 걸까?' },
    { q: '강아지는 거울 속 자신을 알아볼까요?', s: '거울 앞에 서면 짖는 건 무슨 이유일까?' },
    { q: '강아지는 사람 말을 몇 마디나 알아들을까요?', s: '산책 · 간식 · 안돼, 진짜 아는 단어는 몇 개일까?' },
    { q: '강아지도 질투를 느낄까요?', s: '다른 강아지에게 애정을 줄 때 케로가 다가오는 이유는?' },
    { q: '강아지는 왜 발을 오래 핥을까요?', s: '자기 전에 발을 핥는 습관, 그냥 두어도 될까?' },
    { q: '강아지는 추위를 얼마나 탈까요?', s: '겨울 산책, 몇 분이 베로에게 적당할까?' },
    { q: '강아지는 왜 하울링을 할까요?', s: '혼자 있을 때 나는 소리, 외로움의 신호일까?' },
    { q: '말티즈는 왜 유난히 사람을 좋아할까요?', s: '베로가 낯선 사람에게도 꼬리를 흔드는 이유는?' },
    { q: '강아지 산책은 하루 몇 번이 좋을까요?', s: '6kg 케로에게 맞는 산책 시간과 횟수는?' },
    { q: '강아지는 왜 같은 길로만 가려고 할까요?', s: '산책 코스가 늘 정해져 있는 데에는 이유가 있을까?' },
    { q: '강아지가 밥을 안 먹을 때 뭘 살펴야 할까요?', s: '사료를 남기는 날, 그냥 넘겨도 괜찮을까?' },
    { q: '강아지도 감기에 걸릴까요?', s: '재채기를 하루에 몇 번 하면 병원에 가야 할까?' },
    { q: '강아지의 1년은 사람의 몇 년일까요?', s: '나이가 드는 속도, 우리 아이는 몇 살일까?' },
    { q: '강아지는 헤어질 때 서운함을 느낄까요?', s: '외출 준비만 해도 눈치채는 건 어떻게 알까?' },
    { q: '강아지에게도 진짜 취향이 있을까요?', s: '닭고기만 보면 달려드는 이유는 뭘까?' },
    { q: '강아지는 왜 높은 곳을 무서워할까요?', s: '소파에 올라갈 때만 망설이는 이유가 있을까?' },
    { q: '강아지는 잠을 몇 시간 자야 할까요?', s: '하루 14시간을 자도 정상인 걸까?' },
    { q: '강아지는 왜 같은 자리 냄새를 오래 맡을까요?', s: '산책길 같은 자리를 몇 번씩 맡는 이유는?' },
    { q: '강아지에게 사람 음식은 왜 위험할까요?', s: '양파 · 초콜릿, 얼마나 조심해야 할까?' },
    { q: '강아지는 미용 후 기분이 달라질까요?', s: '미용하고 나면 유난히 신나 보이는 이유는?' },
    { q: '강아지와 눈을 맞추면 무슨 일이 생길까요?', s: '눈을 피하는 강아지도 있을까?' },
    { q: '강아지는 사람 많은 곳에서 행복할까요?', s: '애견카페, 즐거운 곳일까 스트레스일까?' },
    { q: '강아지가 짖는 건 무슨 뜻일까요?', s: '초인종 소리에만 유난히 짖는 이유는?' },
    { q: '강아지는 왜 이불을 파고들까요?', s: '잠자리에서 빙글빙글 도는 습관의 정체는?' },
    { q: '강아지와 함께 살면 정말 건강해질까요?', s: '산책 때문에 생기는 생활 변화에는 뭐가 있을까?' },
    { q: '강아지는 노화를 어떻게 보여줄까요?', s: '흰 털이 늘고 걸음이 느려지면 어디를 봐야 할까?' },
    { q: '같이 산 지 1년, 강아지는 어떻게 변할까요?', s: '처음보다 얼굴이 달라 보이는 이유는 뭘까?' },
    { q: '강아지는 주인을 어떻게 알아볼까요?', s: '냄새일까, 목소리일까, 아니면 걸음소리일까?' }
  ];

  function blogTopicStore() {
    /* 2026-12-15 — 정원 글감(blogTopics)은 없앴어요. 저장된 글감이 없으니 늘 오늘의 기본 글감을 써요 */
    return null;
  }
  function dailyBlogTopics() {
    var rand = seededRand(hashNum('topic-' + currentDay));
    rand(); rand();
    var bots = pickDistinct(Mbti.BOTS, 3, rand);
    var picks = pickDistinct(TOPIC_POOL, 3, rand);
    return picks.map(function (t, i) {
      var b = bots[i] || Mbti.BOTS[0];
      return { mbti: b.mbti, q: t.q, s: t.s };
    });
  }
  function blogTopicsBodyHtml() {
    var ai = blogTopicStore();
    var list = ai ? ai.items.slice(0, 3) : dailyBlogTopics();
    var html = '';
    html += '<div class="topic-board">';
    list.forEach(function (it, i) {
      var bot = mbtiBot(it.mbti);
      var t = Mbti.tone(bot);
      var line = topicLine(it);
      html += '<article class="topic-card" data-press="topic" data-q="' + esc(line) + '" role="button" tabindex="0"'
        + ' aria-label="' + esc(line) + '">';
      html += '<span class="topic-avatar" style="background:' + t.light + '">' + mbtiAvatar(bot, 'tp' + i) + '</span>';
      html += '<div class="topic-body">';
      html += '<span class="topic-who" style="color:' + t.deep + '">' + esc(it.mbti) + ' ' + esc(botName(it.mbti)) + '</span>';
      html += '<p class="topic-q">' + esc(line) + '</p>';
      html += '</div></article>';
    });
    if (aiOn()) {
      html += '<div class="idea-foot">';
      html += '<button class="idea-ai topic-ai" data-act="ai-topics"' + (topicBusy ? ' disabled' : '') + '>'
        + (topicBusy ? '✨ 질문 짓는 중…' : '✨ 새 질문 글감 받기') + '</button>';
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  /* 3번 방 블로그 글감 추천 접기·펴기 — 제목 오른쪽 ‘AI’ 칸으로 토글 (기본은 접힘) */
  var BLOG_OPEN_KEY = 'kk-blog-topics-open-v1';
  var blogOpenMemo = null;
  function blogTopicsOpen() {
    if (blogOpenMemo !== null) return blogOpenMemo;
    var v = null;
    try { v = window.localStorage.getItem(BLOG_OPEN_KEY); } catch (e) { v = null; }
    blogOpenMemo = (v === '1');
    return blogOpenMemo;
  }
  function setBlogTopicsOpen(on) {
    blogOpenMemo = !!on;
    try { window.localStorage.setItem(BLOG_OPEN_KEY, on ? '1' : '0'); } catch (e) { /* 무시 */ }
  }
  function blogTopicsCardHtml() {
    var on = blogTopicsOpen();
    var html = '<div class="sec-title topic-head"><span class="topic-head-name">✍🏼 블로그 글감 추천</span>'
      + '<button type="button" class="topic-ai-chip' + (on ? ' on' : '') + '" data-act="topics-toggle"'
      + ' aria-expanded="' + (on ? 'true' : 'false') + '" aria-label="블로그 글감 추천 ' + (on ? '접기' : '펼치기') + ' · AI">AI</button>'
      + '</div>';
    if (on) html += blogTopicsBodyHtml();
    else html += '<p class="topic-closed">AI 글감 3개가 숨어 있어요 · 오른쪽 <b>AI</b>를 누르면 펼쳐져요</p>';
    return html;
  }
  /* 3번 방 헤더 AI 버튼 — 블로그 글감 추천을 모달 시트로 띄워요 */
  /* ---------------------------------------------------------
     N — 3번 방 실시간 인기 검색어 · 반려동물 검색 (카드 넘기기)
     · Google Trends 한국 RSS를 CORS 프록시로 읽고,
       실패하면 캐시 → 참고용 목록 순서로 보여 줘요.
  --------------------------------------------------------- */
  var TREND_KEY = 'kk-trends-v1';
  var TREND_FRESH_MS = 20 * 60 * 1000;
  var TREND_PET_RE = /(강아지|고양이|반려|애견|멍|냥|동물|펫|사료|산책|유기견|보호소|dog|cat|pet)/i;
  var TREND_REF = [
    '날씨', '내일 날씨', '부산 날씨', '미세먼지', '환율', '로또 당첨번호', '프로야구 순위',
    '축구 국가대표', '주식 시장', '금리', '부동산 시세', '전기요금', '기름값', '신작 영화',
    '넷플릭스 신작', '드라마 추천', '맛집', '여행지 추천', '연말정산', '크리스마스'
  ];
  var TREND_PET_PICKS = [
    '강아지 사료 추천', '강아지 배변패드', '강아지 미용', '반려견 보험', '강아지 예방접종',
    '심장사상충약', '강아지 기침', '고양이 모래', '펫드라이룸', '강아지 산책',
    '반려동물 등록', '강아지 옷', '강아지 간식', '동물병원', '강아지 목욕',
    '펫보험 비교', '강아지 훈련', '반려견 유치원', '강아지 알레르기', '고양이 사료'
  ];
  var trendState = { items: [], pet: [], at: 0, source: '', loading: false, note: '', slide: 0 };

  function trendCacheLoad() {
    try {
      var raw = window.localStorage.getItem(TREND_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !Array.isArray(o.items) || !o.items.length) return null;
      return o;
    } catch (e) { return null; }
  }
  function trendCacheSave() {
    try {
      window.localStorage.setItem(TREND_KEY, JSON.stringify({ at: trendState.at, items: trendState.items }));
    } catch (e) { /* 무시 */ }
  }
  function trendTimeText(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function trendPetList(items) {
    var out = [], seen = {};
    items.forEach(function (it) {
      var t = String(it.title || '').trim();
      if (!t || seen[t] || !TREND_PET_RE.test(t)) return;
      seen[t] = true;
      out.push({ title: t, live: true });
    });
    TREND_PET_PICKS.forEach(function (t) {
      if (seen[t]) return;
      seen[t] = true;
      out.push({ title: t, live: false });
    });
    return out.slice(0, 20);
  }
  function trendApply(items, source, saveCache) {
    var out = [], seen = {};
    items.forEach(function (it) {
      var t = String((it && it.title) || it || '').replace(/\s+/g, ' ').trim();
      if (!t || seen[t]) return;
      seen[t] = true;
      out.push({ title: t, traffic: String((it && it.traffic) || '') });
    });
    trendState.items = out.slice(0, 20);
    trendState.at = Date.now();
    trendState.source = source;
    trendState.pet = trendPetList(trendState.items);
    if (saveCache !== false) trendCacheSave();
    paintTrends();
  }
  function trendParseJson(j) {
    return ((j && j.items) || []).map(function (it) {
      return { title: it.title, traffic: '' };
    }).filter(function (it) { return it.title; });
  }
  function trendParseXml(txt) {
    try {
      var doc = new DOMParser().parseFromString(String(txt || ''), 'text/xml');
      var nodes = doc.querySelectorAll('item');
      var out = [];
      for (var i = 0; i < nodes.length; i++) {
        var t = nodes[i].querySelector('title');
        if (t && t.textContent) out.push({ title: t.textContent.trim(), traffic: '' });
      }
      return out;
    } catch (e) { return []; }
  }
  function trendFetchUrl(url, ms) {
    return new Promise(function (resolve, reject) {
      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = window.setTimeout(function () {
        if (ctrl) { try { ctrl.abort(); } catch (e) { /* 무시 */ } }
        reject(new Error('timeout'));
      }, ms || 8000);
      fetch(url, ctrl ? { signal: ctrl.signal, cache: 'no-store' } : { cache: 'no-store' })
        .then(function (r) {
          if (!r.ok) throw new Error('http ' + r.status);
          return r.text();
        })
        .then(function (txt) { window.clearTimeout(timer); resolve(txt); })
        .catch(function (e) { window.clearTimeout(timer); reject(e); });
    });
  }
  function trendFetch() {
    if (trendState.loading) { paintTrends(); return; }
    trendState.loading = true;
    trendState.note = '';
    paintTrends();
    var rss = 'https://trends.google.co.kr/trending/rss?geo=KR';
    var tries = [
      { url: 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(rss) + '&count=20', json: true },
      { url: 'https://api.allorigins.win/raw?url=' + encodeURIComponent(rss), json: false },
      { url: 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(rss), json: false }
    ];
    var i = 0;
    function done() {
      trendState.loading = false;
      var cache = trendCacheLoad();
      if (cache && cache.items && cache.items.length) {
        trendApply(cache.items, '지난 조회 ' + trendTimeText(cache.at), false);
        trendState.note = '지금은 새로 받아오지 못해 ' + trendTimeText(cache.at) + '에 받아 둔 목록을 보여 드려요.';
        paintTrends();
      } else {
        trendApply(TREND_REF, '참고용 목록', false);
        trendState.note = '인터넷에서 실시간 목록을 받아오지 못해 참고용 목록을 보여 드려요. ↻를 눌러 다시 시도해 보세요.';
        paintTrends();
      }
    }
    function next() {
      if (i >= tries.length) { done(); return; }
      var spec = tries[i++];
      trendFetchUrl(spec.url, 8000).then(function (txt) {
        var items = spec.json ? trendParseJson((function () { try { return JSON.parse(txt); } catch (e) { return null; } })()) : trendParseXml(txt);
        if (!items.length) throw new Error('empty');
        trendState.loading = false;
        trendState.note = '';
        trendApply(items, '실시간 · Google Trends 한국', true);
      }).catch(function () {
        window.setTimeout(next, 120);
      });
    }
    next();
  }
  function trendRowsHtml(list, petMode) {
    if (!list.length) return '<p class="tr-empty">목록이 비어 있어요. ↻를 눌러 다시 받아와 주세요.</p>';
    var html = '<ol class="tr-list">';
    list.forEach(function (it, i) {
      html += '<li class="tr-row">'
        + '<span class="tr-rank' + (i < 3 ? ' top' : '') + '">' + (i + 1) + '</span>'
        + '<span class="tr-title">' + esc(it.title) + '</span>'
        + (petMode && it.live ? '<span class="tr-chip">실시간</span>' : '')
        + (it.traffic ? '<span class="tr-meta">' + esc(it.traffic) + '</span>' : '')
        + '</li>';
    });
    html += '</ol>';
    return html;
  }
  function paintTrends() {
    var track = $('#trend-track');
    if (!track) return;
    var loading = trendState.loading;
    var listA = loading ? [] : trendState.items;
    var listB = loading ? [] : trendState.pet;
    var src = loading ? '불러오는 중…' : (trendState.source || '참고용 목록');
    var html = '';
    html += '<section class="trend-slide" data-slide="0" aria-label="실시간 인기 검색어 TOP 20">'
      + '<div class="tr-head"><b>1 · 실시간 인기 검색어</b><span>TOP 20</span></div>'
      + (loading ? '<p class="tr-loading">구글 트렌드에서 받아오는 중이에요…</p>' : trendRowsHtml(listA, false))
      + '</section>';
    html += '<section class="trend-slide" data-slide="1" aria-label="반려동물 관련 검색 TOP 20">'
      + '<div class="tr-head"><b>2 · 반려동물 관련 검색</b><span>TOP 20</span></div>'
      + (loading ? '<p class="tr-loading">반려동물 검색을 정리하는 중이에요…</p>' : trendRowsHtml(listB, true))
      + '<p class="tr-tip">🔥 실시간은 오늘 구글 트렌드에 오른 반려동물 검색이고, 나머지는 자주 찾는 검색을 모은 참고 목록이에요.</p>'
      + '</section>';
    track.innerHTML = html;
    track.scrollLeft = trendState.slide * track.clientWidth;
    var pg = $('#trend-page');
    if (pg) pg.textContent = (trendState.slide + 1) + ' / 2';
    var note = $('#trend-note');
    if (note) {
      var base = '출처: ' + src + (trendState.at ? ' · ' + trendTimeText(trendState.at) + ' 조회' : '');
      note.textContent = (trendState.note ? trendState.note + ' ' : '') + base;
    }
  }
  function trendGo(i) {
    var track = $('#trend-track');
    if (!track) return;
    trendState.slide = (i === 1) ? 1 : 0;
    try { track.scrollTo({ left: trendState.slide * track.clientWidth, behavior: 'smooth' }); }
    catch (e) { track.scrollLeft = trendState.slide * track.clientWidth; }
    var pg = $('#trend-page');
    if (pg) pg.textContent = (trendState.slide + 1) + ' / 2';
  }
  /* 좌우로 밀어 카드 넘기면 쪽 표시도 따라가요 */
  (function () {
    var track = $('#trend-track');
    if (!track) return;
    var timer = null;
    track.addEventListener('scroll', function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        var w = track.clientWidth || 1;
        var i = Math.round(track.scrollLeft / w);
        trendState.slide = i >= 1 ? 1 : 0;
        var pg = $('#trend-page');
        if (pg) pg.textContent = (trendState.slide + 1) + ' / 2';
      }, 90);
    }, { passive: true });
  })();
  function openTrends() {
    var el = $('#trend-pop');
    if (!el) return;
    var wasHidden = el.hidden;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    paintTrends();
    if (wasHidden) ovPush('trends');
    var cache = trendCacheLoad();
    if (!trendState.items.length) {
      if (cache && cache.items && cache.items.length) trendApply(cache.items, '지난 조회 ' + trendTimeText(cache.at), false);
      trendFetch();
    } else if (Date.now() - trendState.at > TREND_FRESH_MS) {
      trendFetch();
    }
  }
  function hideTrends() {
    var el = $('#trend-pop');
    if (el) el.hidden = true;
    var sheetOpen = !!(sheet && !sheet.hidden);
    var passOpen = !!(passportEl && !passportEl.hidden);
    var ledgerOpen = !!(ledgerEl && !ledgerEl.hidden);
    document.body.style.overflow = (sheetOpen || passOpen || ledgerOpen) ? 'hidden' : '';
  }
  function closeTrends() {
    var top = ovStack[ovStack.length - 1];
    if (top && top.kind === 'trends') { ovPopTop(); return; }
    hideTrends();
  }

  function openTopicsSheet() {
    openSheet({
      title: '✍🏼 블로그 글감 추천',
      body: '<div class="topics-sheet">' + blogTopicsBodyHtml() + '</div>',
      hideActions: true,
      topics: true
    });
  }
  function refreshTopics() {
    if (currentRoom === '3') renderWork();
    if (veroOpen()) renderVero();
    /* 글감 팝업이 열려 있으면 내용도 바로 새로 그려요 */
    if (activeSheet && activeSheet.topics) {
      var body = $('#sheet-body');
      if (body) body.innerHTML = '<div class="topics-sheet">' + blogTopicsBodyHtml() + '</div>';
    }
  }

  /* ---- 3번방 '반려견 글감' 칸과 연결 ---- */
  /* 소제목·메모를 나누지 않고 한 줄 질문형 문장으로 보여 주고, 그 한 줄을 그대로 등록해요 */
  function topicLine(it) {
    var q = String(it && it.q || '').replace(/\s+/g, ' ').trim();
    var s = String(it && it.s || '').replace(/\s+/g, ' ').trim();
    if (!s || s === q) return q;
    return q + ' ' + s;
  }
  function blogTopicNote(create) {
    var list = state.workNotes || [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].title || '').indexOf('반려견') >= 0) return list[i];
    }
    if (!create) return null;
    var note = defaultWorkNote('반려견 글감');
    state.workNotes.push(note);
    return note;
  }
  function addBlogTopic(q) {
    var text = String(q || '').trim();
    if (!text) return;
    var note = blogTopicNote(true);
    if (!Array.isArray(note.items)) note.items = [];
    var already = note.items.some(function (it) { return it && String(it.text || '').trim() === text; });
    if (already) {
      toast("이미 3번방 '반려견 글감'에 있어요");
      return;
    }
    note.items.push({ id: uid('it-'), text: text });
    setWnOpen(note.id, true);
    save();
    toast("3번방 '반려견 글감'에 등록했어요!");
  }
  function askBlogTopic(q) {
    askConfirm({
      text: "3번방 '반려견 글감'에 등록할까요?",
      ok: '등록',
      cancel: '취소',
      ico: '🐾',
      onOk: function () { addBlogTopic(q); }
    });
  }

  function topicSystemPrompt() {
    var lines = Mbti.BOTS.map(function (b) { return '- ' + b.mbti + ' ' + b.name + ': ' + b.trait; });
    return '너는 "케로왕국" 정원의 반려견 블로그 담당 비서봇들이다.\n'
      + '케로베로네 블로그에 올릴 새 글감 3개를 질문형으로 낸다.\n'
      + '아래 16명 중 서로 다른 3명이 각자 성격과 말투로 질문을 하나씩 낸다.\n\n'
      + '[16마리]\n' + lines.join('\n') + '\n\n'
      + '[절대 규칙]\n'
      + '1. 모든 말은 정중한 한국어 존대말로 쓴다. 반말은 금지한다.\n'
      + '2. 제목(q)은 반드시 질문형 한 문장으로 쓴다. (예: 강아지는 작년에 본 친척도 기억할까요?)\n'
      + '3. 한 줄 설명(s)도 질문으로, 제목을 살짝 풀어 쓴다. 40자 안팎.\n'
      + '4. 반려견 · 강아지와 함께 사는 사람이 궁금해할 만한 현실적인 주제만 낸다.\n'
      + '5. 세 질문은 서로 다른 주제로 고른다.\n'
      + '6. 인사말·설명·코드블록 없이 JSON 배열만 출력한다.\n\n'
      + '[출력 형식]\n'
      + '[{"mbti":"ENFP","q":"...?","s":"...?"}, {"mbti":"ISTJ","q":"...?","s":"...?"}]';
  }
  function requestBlogTopics() {
    if (topicBusy) return;
    if (!aiOn()) {
      gardenKeyOpen = true;
      openBriefing();
      toast('AI 키를 연결하면 새 질문 글감을 지어 드려요');
      return;
    }
    topicBusy = true;
    refreshTopics();
    callGemini(topicSystemPrompt(), [], '오늘(' + todayLabel() + ')의 블로그 글감 추천에 올릴 질문형 글감 3개를 부탁드립니다.', { maxTokens: 900, temperature: 1.0 })
      .then(function (raw) {
        var arr = Mbti.extractArray(raw);
        var seen = {};
        var items = [];
        arr.forEach(function (o) {
          if (!o || typeof o !== 'object') return;
          var code = String(o.mbti || o.MBTI || o.type || '').toUpperCase().replace(/[^A-Z]/g, '');
          var bot = Mbti.byMbti(code);
          if (!bot || seen[bot.mbti]) return;
          var q = String(o.q || o.title || o.question || '').replace(/\s+/g, ' ').trim();
          if (!q) return;
          if (q.length > 90) q = q.slice(0, 87) + '…';
          var s = String(o.s || o.sub || o.desc || '').replace(/\s+/g, ' ').trim().slice(0, 90);
          seen[bot.mbti] = true;
          items.push({ mbti: bot.mbti, q: q, s: s });
        });
        topicBusy = false;
        if (items.length < 3) {
          dailyBlogTopics().forEach(function (d) {
            if (items.length >= 3) return;
            items.push(d);
          });
        }
        refreshTopics();
        toast('✨ 새 질문 글감 3개를 받았어요');
      })
      .catch(function (err) {
        topicBusy = false;
        refreshTopics();
        toast('글감을 받지 못했어요 · ' + geminiErrorText(err));
      });
  }

  function ideaSystemPrompt() {
    var lines = Mbti.BOTS.map(function (b) { return '- ' + b.mbti + ' ' + b.name + ': ' + b.trait; });
    return '너는 "케로왕국" 성 앞 정원의 16마리 MBTI 비서봇이다.\n'
      + '정원 아이디어 게시판에 올릴 새 아이디어를 낸다.\n'
      + '아래 16명 중 서로 다른 4명이 각자 성격과 말투로 아이디어를 하나씩 낸다.\n\n'
      + '[16마리]\n' + lines.join('\n') + '\n\n'
      + '[절대 규칙]\n'
      + '1. 모든 말은 정중한 한국어 존대말(해요체·하십시오체)로 쓴다. 반말은 금지한다.\n'
      + '2. 사용자를 부르는 호칭은 네 아이디어 중 많아야 한 번만 "대표님"으로 자연스럽게 쓰고, 나머지는 호칭 없이 본문으로 말한다. 매 문장을 "대표님,"으로 시작하지 않는다.\n'
      + '3. 주제는 정확히 이 두 가지로 나눈다: 생활 팁 2개, 루틴 추천 2개 (총 4개).\n'
      + '4. 주제에서 벗어난 딴소리는 쓰지 않는다. 실제로 오늘 바로 해 볼 수 있는 현실적이고 구체적인 아이디어만 쓴다.\n'
      + '5. 아이디어는 1~2문장, 90자 안팎으로 짧게 쓴다.\n'
      + '6. 각 봇의 MBTI 성격이 말투에 드러나게 쓴다.\n'
      + '7. 인사말·설명·코드블록 없이 JSON 배열만 출력한다.\n\n'
      + '[출력 형식]\n'
      + '[{"mbti":"ENFP","cat":"생활 팁","idea":"..."}, {"mbti":"ISTJ","cat":"루틴 추천","idea":"..."}]';
  }

  function requestIdeas() {
    if (ideaBusy) return;
    if (!aiOn()) {
      gardenKeyOpen = true;
      openBriefing();
      toast('AI 키를 연결하면 새 아이디어를 지어 드려요');
      return;
    }
    ideaBusy = true;
    renderVero();
    callGemini(ideaSystemPrompt(), [], '오늘(' + todayLabel() + ')의 아이디어 게시판에 올릴 새 아이디어 4개를 부탁드립니다.', { maxTokens: 1200, temperature: 1.0 })
      .then(function (raw) {
        var arr = Mbti.extractArray(raw);
        var seen = {};
        var items = [];
        arr.forEach(function (o) {
          if (!o || typeof o !== 'object') return;
          var code = String(o.mbti || o.MBTI || o.type || '').toUpperCase().replace(/[^A-Z]/g, '');
          var bot = Mbti.byMbti(code);
          if (!bot || seen[bot.mbti]) return;
          var text = String(o.idea || o.text || o.content || o.suggestion || '').replace(/\s+/g, ' ').trim();
          if (!text) return;
          if (text.length > 200) text = text.slice(0, 197) + '…';
          text = text.replace(/^대표님\s*[,，]\s*/, '');
          seen[bot.mbti] = true;
          items.push({ mbti: bot.mbti, cat: String(o.cat || o.category || '아이디어').slice(0, 14), idea: text });
        });
        if (items.length < IDEA_TOTAL) {
          dailyIdeas().forEach(function (d) {
            if (items.length >= IDEA_TOTAL || seen[d.mbti]) return;
            seen[d.mbti] = true;
            items.push(d);
          });
        }
        ideaBusy = false;
        if (!items.length) {
          toast('아이디어를 받지 못했어요 · 잠시 뒤 다시 눌러 주세요');
          renderVero();
          return;
        }
        state.ideaBoard = { date: currentDay, at: nowStamp(), items: items.slice(0, IDEA_TOTAL) };
        save();
        renderVero();
        toast('✨ 새 아이디어 ' + Math.min(items.length, IDEA_TOTAL) + '개를 받았어요');
      })
      .catch(function (err) {
        ideaBusy = false;
        renderVero();
        toast('아이디어를 받지 못했어요 · ' + geminiErrorText(err));
      });
  }

  /* 헤더 버튼 패널은 베로 비서실 맨 위에서 열려요 — 열 때 시트도 함께 위로 */
  function gardenToTop() {
    var sc = $('.vero-sheet .briefing-body') || $('#briefing-body');
    if (sc && sc.scrollTo) {
      try { sc.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { sc.scrollTop = 0; }
    }
  }

  /* 2026-12-15 — 정원 단톡방은 없어지고 케톡(KH.renderTalk)만 그려요 */
  function renderVero() {
    if (window.KH && KH.renderTalk) { KH.renderTalk(); return; }
  }

  function refreshAI() {
    if (veroOpen()) renderVero();
  }


  /* ---------------------------------------------------------
     13. 화면 이동 · 창모드 히스토리
  --------------------------------------------------------- */
  /* 창모드(달력 날짜 창 · 편집 시트)를 열면 히스토리에 한 칸 쌓아 두고,
     휴대폰 뒤로가기(popstate)를 누르면 방을 나가지 않고 열린 창부터 닫아요. */
  var ovSeq = 0;
  var ovStack = [];
  var pendingPop = 0;

  /* ---------------------------------------------------------
     뒤로가기 가드 — 앱 밖으로 바로 나가지 않게
     · 기본 칸(guard)을 하나 쌓아 둔 뒤로가기를 가로채요
     · 열린 것(≡ 메뉴 · 팝업 · 창)이 있으면 그것만 닫고 다시 쌓아요
     · 아무것도 없을 때: 휴데이면 '한 번 더 누르면 종료' 안내, 2초 안에 한 번 더면 나가요
       PC(넓은 화면·마우스)는 항상 칸을 다시 쌓아 창이 꺼지지 않게 해요
  --------------------------------------------------------- */
  var BACK_GUARD = { kkGuard: 1 };
  var backGuardAt = 0;
  function backGuardArm() {
    try { window.history.pushState(BACK_GUARD, ''); } catch (e) { /* file:// 등 */ }
  }
  function backGuardIsPopped() {
    /* 뒤로가기로 내려온 자리가 우리 바닥(base)이면 앱 밖으로 나갈 자리예요 */
    var s = window.history.state;
    return !s || !!s.kkBase;
  }
  function backGuardRe(popped) {
    if (popped) backGuardArm();
  }
  /* PC·마우스 환경이면 앱을 끄지 않고 칸만 다시 쌓아요 */
  function backGuardKeepAlive() {
    var wide = (window.innerWidth || 0) >= 900;
    var fine = false;
    try { fine = !!(window.matchMedia && window.matchMedia('(pointer:fine)').matches); } catch (e) { fine = false; }
    return wide || fine;
  }
  function kkMenuIsOpen() {
    try { if (!kkMenuEl) kkMenuEl = document.getElementById('kk-drawer'); } catch (e) { /* 무시 */ }
    return !!(kkMenuEl && !kkMenuEl.hidden);
  }
  /* 뒤로가기로 창만 닫았을 때는 화면(방)을 그대로 두고 주소만 되돌려요 */
  var hashSuppress = 0;
  function routeHashNow() {
    var t = currentRoom || 'home';
    return t === 'home' ? '#/' : '#/room/' + t;
  }
  function keepRouteUrl() {
    var want = routeHashNow();
    if (window.location.hash === want) return;
    try { window.history.replaceState({ kkBase: 1 }, '', want); } catch (e) { return; }
    hashSuppress = 1;
  }

  function ovPush(kind) {
    ovSeq++;
    ovStack.push({ id: ovSeq, kind: kind });
    try { window.history.pushState({ pastelSheet: ovSeq }, ''); } catch (e) { /* file:// 등 */ }
  }

  /* 케톡 대화방을 열 때도 히스토리에 한 칸 — 뒤로가기가 방을 건드리지 않고 대화방부터 닫혀요 */
  function ovPushTalk() {
    var top = ovStack[ovStack.length - 1];
    if (top && top.kind === 'talk') return;
    ovPush('talk');
  }
  /* 화면에서 대화방을 닫았을 때는 그 칸도 같이 걷어내요 */
  function ovDropTalk() {
    var top = ovStack[ovStack.length - 1];
    if (!top || top.kind !== 'talk') return false;
    ovStack.pop();
    pendingPop++;
    try { window.history.back(); } catch (e) { pendingPop--; }
    return true;
  }

  function ovCloseLayer(kind) {
    if (kind === 'day') hideDayModal();
    else if (kind === 'passport') hidePassport();
    else if (kind === 'ledger') hideLedger();
    else if (kind === 'briefing') hideBriefing();
    else if (kind === 'diyedit') applyEditMode(false);
    else if (kind === 'chpop') hideChPop();
    else if (kind === 'tmdetail') hideTmDetail();
    else if (kind === 'tmedit') hideTmEdit();
    else if (kind === 'clkalarm') hideClkAlarm();
    else if (kind === 'trends') hideTrends();
    else if (kind === 'gsearch') hideGsearch();
    else if (kind === 'talk') { try { if (window.KH && KH.talkBackChat) KH.talkBackChat(); } catch (e) { /* 무시 */ } }
    else hideSheet();
  }

  function ovPopTop() {
    var top = ovStack[ovStack.length - 1];
    if (!top) return false;
    ovStack.pop();
    ovCloseLayer(top.kind);
    if (window.history.state && window.history.state.pastelSheet === top.id) {
      pendingPop++;
      try { window.history.back(); } catch (e) { pendingPop--; }
    }
    return true;
  }

  function handlePopState() {
    if (pendingPop > 0) { pendingPop--; return; }
    var guardPopped = backGuardIsPopped();
    /* 체험단 상세·드롭다운이 열려 있으면 그것만 닫아요 */
    if (kcBackClose()) { keepRouteUrl(); backGuardRe(guardPopped); return; }
    /* ≡ 메뉴이 열려 있으면 메뉴만 닫아요 (메뉴를 열 때도 칸을 쌓아 두지만, 없으면 여기서 받아요) */
    if (kkMenuIsOpen()) {
      kkMenuClose();
      keepRouteUrl();
      backGuardRe(guardPopped);
      return;
    }
    /* 오른쪽 팝업칸이 열려 있으면 팝업만 닫아요 */
    if (kkPopIsOpen()) {
      kkPopClose();
      keepRouteUrl();
      backGuardRe(guardPopped);
      return;
    }
    var top = ovStack[ovStack.length - 1];
    var brief = document.getElementById('briefing');
    var briefOpen = !!(brief && !brief.hidden);
    if (top) keepRouteUrl();
    /* 케톡이 열려 있으면, 밑에 깔린 방·해시 라우터보다 케톡 안쪽 층을 먼저 닫아요
       (창 → 대화방 → 목록 → 케톡 순서) */
    if (briefOpen && window.KH && KH.talkBackInner) {
      var closed = '';
      try { closed = KH.talkBackInner() || ''; } catch (e) { closed = ''; }
      if (closed === 'sheet') {
        /* 창만 닫았어요 — 방금 쓴 히스토리 칸은 다시 채워 둬요 */
        try { window.history.pushState({ pastelSheet: top ? top.id : ovSeq }, ''); } catch (e) { /* 무시 */ }
        return;
      }
      if (closed === 'chat') {
        if (top && top.kind === 'talk') ovStack.pop();
        return;
      }
    }
    if (top && !(window.history.state && window.history.state.pastelSheet === top.id)) {
      /* 우리가 쌓은 칸을 하나 되돌렸어요 — 그 층만 닫아요 */
      ovStack.pop();
      ovCloseLayer(top.kind);
      return;
    }
    if (top) {
      /* 더 아래 칸이 사라졌어요 — 맨 위 층만 닫고 히스토리 칸은 다시 채워요 */
      ovStack.pop();
      ovCloseLayer(top.kind);
      try { window.history.pushState({ pastelSheet: top.id }, ''); } catch (e) { /* 무시 */ }
      return;
    }
    /* 스택이 어긋난 채 케톡이 남아 있으면 방을 건드리지 않고 케톡부터 닫아요 */
    if (briefOpen) { hideBriefing(); keepRouteUrl(); backGuardRe(guardPopped); return; }
    /* 쌓아 둔 칸이 사라졌어요 — 여기가 앱 밖인지 가르는 자리 */
    if (guardPopped) {
      if (currentRoom !== 'home') {
        go('home', false);
        backGuardArm();
        return;
      }
      var nowMsPop = Date.now();
      if (!backGuardKeepAlive() && nowMsPop - backGuardAt < 2000) {
        /* 2초 안의 두 번째 뒤로가기 — 그대로 나가요 */
        backGuardAt = 0;
        return;
      }
      backGuardAt = nowMsPop;
      toast('한 번 더 누르면 종료돼요');
      backGuardArm();
      return;
    }
    routeFromHash();
  }

  function go(target, push) {
    var t = String(target);
    /* 없앤 정원·구름방 주소는 하늘로, 숨긴 방도 하늘로 돌려보내요 */
    if (t === 'garden') t = 'home';
    if (diyState().hiddenRooms.indexOf(t) >= 0) t = 'home';
    var isCustom = t.indexOf('rc-') === 0;
    var viewId = t === 'home' ? 'home' : (isCustom ? 'room-custom' : 'room-' + t);
    var view = document.getElementById(viewId);
    if (!view) {
      t = 'home';
      viewId = 'home';
      view = document.getElementById('home');
    }
    if (!view) return;
    /* 방을 옮기면 열려 있던 ≡ 팝업은 닫아요 */
    if (typeof kkPopIsOpen === 'function' && kkPopIsOpen()) kkPopClose();
    /* 커스텀 방(챌린지 등)의 헤더 ≡ 는 currentRoom 을 보고 그려요 —
       방을 그리기 전에 먼저 바꿔야 ≡ 가 비어 버리지 않아요. */
    currentRoom = t;
    paintRoomById(t);
    $all('.view').forEach(function (v) { v.classList.remove('active'); });
    view.classList.add('active');
    document.body.setAttribute('data-view', t);
    /* 팝업칸이 곧 화면이라 하늘로 돌아오면 비우지 않고 기본 칸을 다시 열어요 */
    if (t === 'home' && typeof kkPopOpen === 'function' && typeof kkPopIsOpen === 'function' && !kkPopIsOpen()) {
      try { kkPopOpen(diyState().wing === 'office' ? 'work-boss' : 'room:1'); } catch (e) { /* 무시 */ }
    }
    if (diyMode.on) paintRoomTools();
    if (t === 'home') { worldMeasure(); worldPlace(); worldStart(); }
    else worldStop();
    window.scrollTo(0, 0);
    if (push !== false) {
      var h = t === 'home' ? '#/' : '#/room/' + t;
      try {
        if (window.location.hash !== h) window.history.pushState(null, '', h);
      } catch (e) { /* file:// 등 */ }
    }
  }

  function routeFromHash() {
    var h = window.location.hash || '';
    var m = h.match(/^#\/room\/([0-9A-Za-z_-]+)$/);
    if (m) go(m[1], false);
    else go('home', false);
  }

  /* ---------------------------------------------------------
     13-1. 메인 🔍 통합 검색 — 여덟 방의 기록을 한 번에
  --------------------------------------------------------- */
  var gsEl = null;
  var gsQuery = '';

  function gsHoldingRoomId() {
    var d = diyState();
    for (var i = 0; i < d.order.length; i++) {
      var id = d.order[i];
      if (KH.isHoldingName && KH.isHoldingName(roomMeta(id).title)) return id;
    }
    return '';
  }

  /* 방마다 적어 둔 기록을 검색 후보로 모아요 */
  function gsCollect() {
    var out = [];
    var d = diyState();
    var titleCache = {};
    function add(rid, kind, text, meta) {
      var t = String(text || '').replace(/\s+/g, ' ').trim();
      if (!t || !rid) return;
      if (rid !== 'pp' && rid !== '3' && isRoomHidden(rid)) return;
      if (!titleCache[rid]) titleCache[rid] = (rid === 'pp') ? '댕댕이수첩' : roomMeta(rid).title;
      out.push({ rid: rid, room: titleCache[rid], kind: kind, text: t.slice(0, 120), meta: String(meta || '').slice(0, 60) });
    }
    /* 1번 DAILY */
    (state.tasks || []).forEach(function (x) { add('1', '할 일', x.text, x.note); });
    (state.routines || []).forEach(function (x) { add('1', '루틴', x.title, x.note); });
    (state.specials || []).forEach(function (x) { add('1', '특별한 일정', x.title, x.start ? md(x.start) : ''); });
    (state.calendarNotes || []).forEach(function (x) { add('1', '달력 기록', x.title, [x.start ? md(x.start) : '', x.note].filter(Boolean).join(' · ')); });
    (state.ddays || []).forEach(function (x) { add('1', 'D-DAY', x.title, x.date ? md(x.date) : ''); });
    /* 2번 BEAUTY */
    (state.products || []).forEach(function (p) { add('2', '보유 화장품', p.name, p.role); });
    ['morning', 'night'].forEach(function (k) {
      var steps = (state.cosmetics && state.cosmetics[k]) || [];
      var label = k === 'morning' ? '모닝 루틴' : '나이트 루틴';
      steps.forEach(function (s) { add('2', label, s.product || s.title || '', s.note || s.text || ''); });
    });
    /* 주의사항은 지금 보유 화장품으로 만든 줄 + 직접 넣은 줄 */
    cautionRows().forEach(function (r) { add('2', '피부 주의', r.product, r.note); });
    ((state.cosmetics && state.cosmetics.caution) || []).forEach(function (s) {
      if (s && !/^c[1-9]$/.test(String(s.id || ''))) add('2', '피부 주의', s.product || '', s.note || '');
    });
    /* 3번 WORK */
    (state.phrases || []).forEach(function (p) { add('3', '자주 쓰는 문구', p.text); });
    (state.prompts || []).forEach(function (p) {
      add('3', '프롬포트', prmTitle(p), String(p.text || '').replace(/\s+/g, ' '));
    });
    (state.workList || []).forEach(function (it) { add('3', '리스트', it.text, [it.due ? md(it.due) : '', it.done ? '완료' : ''].filter(Boolean).join(' · ')); });
    (state.workNotes || []).forEach(function (n) {
      add('3', n.title || '메모', n.text);
      (n.items || []).forEach(function (it) { add('3', n.title || '메모', it.text); });
    });
    /* 4번 WOW */
    (state.memos || []).forEach(function (m) {
      add('4', m.title || '메모장', m.text);
      (m.items || []).forEach(function (it) { add('4', m.title || '메모장', it.text); });
    });
    /* 8번 가계부 */
    ledgerOf().items.forEach(function (it) {
      add('8', '가계부', it.text, [it.date ? md(it.date) : '', wonText(it.amount), it.type === 'income' ? '수입' : (it.type === 'saving' ? '저금' : (it.type === 'saving_out' ? '출금' : '지출'))].filter(Boolean).join(' · '));
    });
    ledgerFixedList().forEach(function (f) { add('8', '고정지출', f.name, wonText(f.amount) + ' · ' + fixedDayText(f)); });
    /* 케로홀딩스 — 쇼핑·소모품·스터디·펫케어 (일기는 2026-12-20 데일리 화면에서 없앴어요) */
    var h = state.holding;
    if (h && typeof h === 'object') {
      var holdRid = { '살 것': '8', '산 것': '8', '소모품': '8', '스터디': '1', '식단': '2', '펫케어': 'pp' };
      var holdAdd = function (kind, text, meta) { add(holdRid[kind] || '1', kind, text, meta); };
      var shop = h.shop || {};
      (shop.want || []).forEach(function (w) { holdAdd('살 것', w.text, Number(w.price) > 0 ? wonText(w.price) : '가격 미정'); });
      (shop.bought || []).forEach(function (b) {
        var lk = (typeof b.like === 'boolean') ? b.like : ((Number(b.stars) || 3) >= 4 && !b.noRebuy);
        holdAdd('산 것', b.text, [String(b.brand || '').trim(), Number(b.price) > 0 ? wonText(b.price) : '', lk ? '좋아' : '싫어'].filter(Boolean).join(' · '));
      });
      (shop.consumables || []).forEach(function (c) {
        var cyc = Number(c.cycle) || 30;
        var last = String(c.last || '');
        var next = /^\d{4}-\d{2}-\d{2}$/.test(last) ? dayKey(addDays(parseKey(last), cyc)) : '';
        var gap = next ? diffDays(todayKey(), next) : null;
        holdAdd('소모품', c.text, cyc + '일 주기 · ' + (gap === null ? '' : (gap === 0 ? '오늘 교체' : (gap > 0 ? 'D-' + gap : 'D+' + (-gap) + ' 지남'))));
      });
      (h.study || []).forEach(function (s) { holdAdd('스터디', s.name, [s.type, s.date ? md(s.date) : ''].filter(Boolean).join(' · ')); });
      (h.meals || []).forEach(function (m) { holdAdd('식단', m.text, m.date ? md(m.date) : ''); });
      var dog = h.dog || {};
      (dog.weights || []).forEach(function (w) {
        var t = [];
        if (w.kero !== undefined && w.kero !== null) t.push('케로 ' + w.kero + 'kg');
        if (w.bero !== undefined && w.bero !== null) t.push('베로 ' + w.bero + 'kg');
        if (!t.length && w.kg !== undefined && w.kg !== null) t.push('케로 ' + w.kg + 'kg');
        if (t.length) holdAdd('펫케어', '체중 ' + t.join(' · '), w.date ? md(w.date) : '');
      });
      (dog.checks || []).forEach(function (c) { holdAdd('펫케어', '건강 체크 ' + c.state, c.date ? md(c.date) : ''); });
    }
    /* 댕댕이수첩 */
    var pp = state.petPassport || {};
    ['kero', 'vero', 'peanut'].forEach(function (pid) {
      var p = pp[pid];
      if (!p) return;
      add('pp', '댕댕이수첩', p.name, [p.breed, p.note, p.memo].filter(Boolean).join(' · '), 'passport');
    });
    /* 챌린지 방 · 직접 붙인 칸 */
    d.order.forEach(function (rid) {
      var title = roomMeta(rid).title;
      if (/챌린지/.test(title) && state.challenge) {
        (state.challenge.goals || []).forEach(function (g) { add(rid, '목표', g.title, g.text); });
        (state.challenge.items || []).forEach(function (it) { add(rid, '챌린지', it.name); });
      }
      var meta = (d.rooms && d.rooms[rid]) || {};
      (meta.custom || []).forEach(function (cb) {
        if (!cb) return;
        if (cb.type === 'memo') add(rid, cb.title || '메모장', cb.text);
        if (cb.type === 'check') (cb.items || []).forEach(function (it) { add(rid, cb.title || '체크리스트', it.text); });
        if (cb.type === 'link') add(rid, cb.title || '링크', cb.label, cb.url);
      });
    });
    /* 댕댕이수첩은 방이 아니라 창모드로 열어요 */
    out.forEach(function (r) { if (r.rid === 'pp') r.open = 'passport'; });
    return out;
  }

  function gsRows(q) {
    var all = gsCollect();
    if (!q) return all.slice(0, 8);
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    var hit = [];
    for (var i = 0; i < all.length; i++) {
      var r = all[i];
      var hay = (r.room + ' ' + r.kind + ' ' + r.text + ' ' + r.meta).toLowerCase();
      var ok = true;
      for (var j = 0; j < words.length; j++) {
        if (hay.indexOf(words[j]) < 0) { ok = false; break; }
      }
      if (ok) hit.push(r);
      if (hit.length >= 80) break;
    }
    return hit;
  }

  function paintGsearch() {
    var listEl = $('#gsearch-list');
    var metaEl = $('#gsearch-meta');
    if (!listEl) return;
    var q = String(gsQuery || '').trim();
    var rows = gsRows(q);
    var html = '';
    if (!rows.length) {
      html = '<p class="gs-empty">' + (q ? '찾는 기록이 없어요' : '방 이름이나 적어 둔 내용을 찾아드려요') + '</p>';
    } else {
      rows.forEach(function (r) {
        html += '<button type="button" class="gs-row" data-act="gs-go" data-rid="' + esc(r.rid) + '" data-kind="' + esc(r.kind) + '"' + (r.open ? ' data-open="' + esc(r.open) + '"' : '') + '>'
          + '<span class="gs-room">' + esc(r.room) + '</span>'
          + '<span class="gs-main"><b>' + esc(r.text) + '</b>'
          + '<em>' + esc(r.kind) + (r.meta ? ' · ' + esc(r.meta) : '') + '</em></span>'
          + '<span class="gs-go" aria-hidden="true">›</span></button>';
      });
    }
    listEl.innerHTML = html;
    if (metaEl) metaEl.textContent = q ? '‘' + q + '’ · ' + rows.length + '개' : '방 이름이나 적어 둔 내용을 찾아드려요';
  }

  function openGsearch() {
    if (!gsEl) gsEl = $('#gsearch');
    if (!gsEl) return;
    var wasHidden = gsEl.hidden;
    gsEl.hidden = false;
    document.body.style.overflow = 'hidden';
    gsQuery = '';
    var inp = $('#gsearch-input');
    if (inp) { inp.value = ''; }
    paintGsearch();
    if (wasHidden) ovPush('gsearch');
  }
  function hideGsearch() {
    if (!gsEl) gsEl = $('#gsearch');
    if (gsEl) gsEl.hidden = true;
    document.body.style.overflow = (sheet && !sheet.hidden) ? 'hidden' : '';
  }
  function closeGsearch() {
    var top = ovStack[ovStack.length - 1];
    if (top && top.kind === 'gsearch') { ovPopTop(); return; }
    hideGsearch();
  }
  function gsGo(rid, open, kind) {
    /* ⓧ를 눌러 닫는 게 아니라, 검색 창 자리(히스토리 칸)를 그 방으로 바꿔요
       — history.back()과 방 이동이 겹쳐 튕기지 않게 */
    var top = ovStack[ovStack.length - 1];
    /* 2026-12-15 — 프롬포트는 오피스 팝업으로 열어요 */
    if (kind === '프롬포트') {
      if (top && top.kind === 'gsearch') { ovStack.pop(); hideGsearch(); } else { closeGsearch(); }
      setWing('office');
      kkPopOpen('work-prompts');
      return;
    }
    if (top && top.kind === 'gsearch') {
      ovStack.pop();
      hideGsearch();
      if (open === 'passport') { openPassport(); return; }
      if (!rid) return;
      try { window.history.replaceState(null, '', '#/room/' + rid); } catch (e) { /* file:// 등 */ }
      go(rid, false);
    } else {
      closeGsearch();
      if (open === 'passport') { openPassport(); return; }
      if (!rid) return;
      go(rid);
    }
    /* 2026-12-22 — 자주 쓰는 문구는 하우스 > 메모 맨 위로 옮겼어요 */
    if (kind === '자주 쓰는 문구' || kind === '알림') {
      try { window.history.replaceState(null, '', '#/'); } catch (eH) { /* file:// 등 */ }
      go('home', false);
      if (wingNow() !== 'house') setWing('house');
      kkPopOpen('room:4');
      return;
    }
    /* 케로홀딩스 기록은 그 부서 서랍을 바로 펼쳐 줘요 */
    var tabMap = { '살 것': 'want', '산 것': 'bought', '소모품': 'cons' };
    if (tabMap[kind]) {
      window.setTimeout(function () {
        try { if (KH.openHoldingDrawer) KH.openHoldingDrawer('finance', tabMap[kind]); } catch (e) { /* 무시 */ }
      }, 80);
    }
  }

  /* ---------------------------------------------------------
     14. 편집 시트
  --------------------------------------------------------- */
  var sheet = $('#sheet');
  var sheetForm = $('#sheet-form');
  var sheetTitle = $('#sheet-title');
  var sheetBodyEl = $('#sheet-body');
  var sheetActions = $('#sheet-actions');
  var sheetTopEl = $('#sheet-top');
  var activeSheet = null;

  function fieldHtml(f) {
    if (f.type === 'check') {
      return '<div class="field check"><input type="checkbox" id="f-' + f.name + '" name="' + f.name + '"' +
        (f.value ? ' checked' : '') + '><label for="f-' + f.name + '">' + esc(f.label) + '</label></div>';
    }
    var inner = '';
    if (f.type === 'textarea') {
      inner = '<textarea' + (f.tall ? ' class="kk-ta-tall"' : '') + ' name="' + f.name + '" placeholder="' + esc(f.placeholder || '') + '">' + esc(f.value) + '</textarea>';
    } else if (f.type === 'password') {
      inner = '<input type="password" name="' + f.name + '" value="' + esc(f.value) + '" placeholder="' + esc(f.placeholder || '') + '" autocomplete="off" spellcheck="false">';
    } else if (f.type === 'date') {
      inner = '<input type="date" name="' + f.name + '" value="' + esc(f.value) + '">';
    } else if (f.type === 'time') {
      inner = '<input type="time" name="' + f.name + '" value="' + esc(f.value) + '">';
    } else if (f.type === 'select') {
      inner = '<select name="' + f.name + '">' + (f.options || []).map(function (o) {
        return '<option value="' + esc(o.value) + '"' + (String(f.value) === String(o.value) ? ' selected' : '') + '>' + esc(o.label) + '</option>';
      }).join('') + '</select>';
    } else if (f.type === 'suggest') {
      inner = '<input type="text" name="' + f.name + '" value="' + esc(f.value) + '" placeholder="' + esc(f.placeholder || '') + '" data-plat-pick="1" autocomplete="off" spellcheck="false">';
    } else if (f.type === 'product') {
      var picks = '<div class="prod-pick" hidden>';
      (state.products || []).forEach(function (p) {
        var act = prodActives(p);
        picks += '<button type="button" class="pp-item" data-act="pp-take" data-v="' + esc(p.name) + '">'
          + '<b>' + esc(p.name) + '</b>'
          + '<em>' + esc(prodKind(p)) + (act ? ' · ' + esc(act) : '') + '</em></button>';
      });
      picks += '</div>';
      inner = '<input type="text" name="' + f.name + '" value="' + esc(f.value) + '" placeholder="' + esc(f.placeholder || '') + '" data-prod-input="1" autocomplete="off" spellcheck="false">'
        + picks
        + '<button type="button" class="prod-pick-btn" data-act="pp-open">보유 화장품에서 고르기</button>';
    } else {
      inner = '<input type="text" name="' + f.name + '" value="' + esc(f.value) + '" placeholder="' + esc(f.placeholder || '') + '">';
    }
    var hint = f.hint ? '<div class="hint">' + esc(f.hint) + '</div>' : '';
    return '<div class="field"><label>' + esc(f.label) + '</label>' + inner + hint + '</div>';
  }

  function openSheet(opts) {
    var wasHidden = sheet.hidden;
    activeSheet = opts;
    sheetTitle.textContent = opts.title || '수정';
    /* 2026-12-20 — 글이 길어도 가리지 않게 키우는 팝업(문구 수정 등) */
    var tallSheet = !!opts.tall || !!(opts.fields || []).some(function (f) { return f && f.tall; });
    if (sheet) sheet.classList.toggle('kk-sheet-tall', tallSheet);
    if (sheetForm) sheetForm.classList.toggle('kk-sheet-tall', tallSheet);
    /* 오른쪽 위 작은 버튼(예: 방 편집 연필) — 팝업마다 비워 두어 이전 팝업 버튼이 남지 않게 */
    if (sheetTopEl) sheetTopEl.innerHTML = opts.topAction || '';
    if (opts.body !== undefined) sheetBodyEl.innerHTML = opts.body;
    else sheetBodyEl.innerHTML = (opts.fields || []).map(fieldHtml).join('');
    var buttons = '';
    if (!opts.hideActions) {
      if (opts.onDelete) buttons += '<button type="button" class="btn danger" data-act="sheet-delete">' + esc(opts.deleteLabel || '삭제') + '</button>';
      buttons += '<button type="button" class="btn ghost" data-act="close-sheet">취소</button>';
      buttons += '<button type="submit" class="btn primary">저장</button>';
    } else {
      buttons += '<button type="button" class="btn ghost" data-act="close-sheet">닫기</button>';
    }
    sheetActions.innerHTML = buttons;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    if (wasHidden) ovPush('sheet');
    /* 입력칸 자동 포커스는 쓰지 않아요 — 팝업이 열릴 때 키패드가 따라 올라오지 않게
       (사용자가 입력칸을 직접 톡 누를 때만 키패드가 뜨게) */
  }

  function hideSheet() {
    sheet.hidden = true;
    sheet.style.zIndex = '';
    activeSheet = null;
    cautionSheetOn = false;
    var dayOpen = !!(daySheetDate && daySheet && !daySheet.hidden);
    var passOpen = !!(passportEl && !passportEl.hidden);
    var ledgerOpen = !!(ledgerEl && !ledgerEl.hidden);
    var briefOpen = !!(briefingEl && !briefingEl.hidden);
    var gsOpen = !!(gsEl && !gsEl.hidden);
    document.body.style.overflow = (dayOpen || passOpen || ledgerOpen || briefOpen || gsOpen) ? 'hidden' : '';
  }

  function closeSheet() {
    var top = ovStack[ovStack.length - 1];
    if (top && top.kind === 'sheet') { ovPopTop(); return; }
    hideSheet();
  }

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /* ---------------------------------------------------------
     15. 복사 · 토스트
  --------------------------------------------------------- */
  var toastTimer = null;
  function toast(text) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = text;
    el.hidden = false;
    el.classList.add('show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove('show');
      el.hidden = true;
    }, 2200);
  }

  /* ------ 앱 안 확인 모달 (브라우저 confirm 대신) ------ */
  var kkAsk = null;
  function askConfirm(opts) {
    opts = opts || {};
    var el = $('#kk-confirm');
    if (!el) { if (typeof opts.onOk === 'function') opts.onOk(); return; }
    kkAsk = opts;
    var textEl = $('#kk-confirm-text');
    var okEl = $('#kk-confirm-ok');
    var noEl = $('#kk-confirm-cancel');
    var icoEl = el.querySelector('.kcc-ico');
    if (textEl) textEl.textContent = opts.text || '계속할까요?';
    if (okEl) {
      okEl.textContent = opts.ok || '확인';
      okEl.className = 'kcc-ok' + (opts.tone === 'danger' ? ' danger' : '');
    }
    if (noEl) noEl.textContent = opts.cancel || '취소';
    if (icoEl) icoEl.textContent = opts.ico || '✔';
    el.hidden = false;
    window.setTimeout(function () { try { if (okEl) okEl.focus(); } catch (e) { /* 무시 */ } }, 60);
  }
  function closeAsk(ok) {
    var el = $('#kk-confirm');
    if (el) el.hidden = true;
    var cb = kkAsk ? (ok ? kkAsk.onOk : kkAsk.onCancel) : null;
    kkAsk = null;
    if (typeof cb === 'function') cb();
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* 무시 */ }
    document.body.removeChild(ta);
  }

  function copyText(text, msg) {
    function ok() { toast(msg || '복사했어요 · 피클에게 붙여 넣어 주세요'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(function () {
        fallbackCopy(text); ok();
      });
    } else {
      fallbackCopy(text); ok();
    }
  }

  /* ---------------------------------------------------------
     15-1. 특별한 일정 편집 시트 (DAILY 목록 · 달력 공용)
  --------------------------------------------------------- */
  function openSpecialSheet(target) {
    openSheet({
      title: target ? '특별한 일정 수정' : '특별한 일정 추가',
      fields: [
        { name: 'title', label: '일정 이름', type: 'text', value: target ? target.title : '', placeholder: '예) 강아지들 구충제 먹이기' },
        { name: 'start', label: '시작일', type: 'date', value: target ? (target.start || '') : currentDay },
        { name: 'end', label: '끝나는 날 (선택)', type: 'date', value: target ? (target.end || '') : '' },
        { name: 'repeatMonths', label: '반복', type: 'select', value: target ? String(target.repeatMonths || 0) : '0', options: [
          { value: '0', label: '반복 없음' }, { value: '1', label: '1개월마다' }, { value: '2', label: '2개월마다' },
          { value: '3', label: '3개월마다' }, { value: '6', label: '6개월마다' }, { value: '12', label: '1년마다' }
        ] },
        { name: 'showCal', label: '달력에 표시', type: 'check', value: target ? (target.showOnCalendar !== false) : true },
        { name: 'time', label: '시간 (선택)', type: 'time', value: target ? (target.time || '') : '' },
        { name: 'alarm', label: '알림 시각 (선택)', type: 'time', value: target ? (target.alarm || '') : '', hint: '예) 오후 4시 일정에 3:58 알림' },
        { name: 'note', label: '메모 (선택)', type: 'textarea', value: target ? (target.note || '') : '' }
      ],
      onSubmit: function (v) {
        if (!v.title.trim()) return;
        var data = {
          title: v.title.trim(), start: v.start, end: v.end || v.start,
          repeatMonths: Number(v.repeatMonths) || 0, time: v.time || '', alarm: v.alarm || '',
          note: v.note.trim(), showOnCalendar: v.showCal !== false
        };
        if (target) {
          target.title = data.title; target.start = data.start; target.end = data.end;
          target.repeatMonths = data.repeatMonths; target.time = data.time; target.alarm = data.alarm;
          target.note = data.note; target.showOnCalendar = data.showOnCalendar;
        } else {
          state.specials.push({
            id: uid('s-'), title: data.title, start: data.start, end: data.end,
            repeatMonths: data.repeatMonths, time: data.time, alarm: data.alarm,
            note: data.note, done: false, showOnCalendar: data.showOnCalendar
          });
        }
        save(); rerender();
      },
      onDelete: target ? function () {
        state.specials = state.specials.filter(function (x) { return x.id !== target.id; });
        save(); rerender();
      } : null
    });
  }

  /* ---------------------------------------------------------
     16. 이벤트
  --------------------------------------------------------- */
  function rerender() {
    renderHome();
    renderRoom1();
    renderBeauty();
    if (currentRoom === '3') renderWork();
    if (currentRoom === '4') renderMemoRoom();
    if (currentRoom === '5') renderNew();
    if (currentRoom === '7') renderRoom7();
    if (currentRoom === '8') renderRoom8();
    if (currentRoom && currentRoom.indexOf('rc-') === 0) renderCustomRoom(currentRoom);
    if (veroOpen()) renderVero();
    if (daySheetDate && daySheet && !daySheet.hidden) renderDayModal();
    /* 2026-12-20 — ≡ 루틴 탭이 열려 있으면 내용도 바로 다시 그려요 */
    if (kkPopKind === 'routine') { try { paintRoutineTab(); } catch (eRt) { /* 무시 */ } }
    /* 2026-12-23 — 데일리 > 운세 탭이 열려 있으면 오늘의 운세·사주도 바로 다시 그려요 */
    if (kkPopKind === 'fortune') { try { paintFortuneTab(); } catch (eFt) { /* 무시 */ } }
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');
    var d = day();

    switch (act) {
      case 'room':
        go(el.getAttribute('data-room'));
        break;
      case 'nav':
        if (diyMode.on && el.classList.contains('back')) { setEditMode(false); break; }
        go(el.getAttribute('data-to'));
        break;
      case 'wing':
        setWing(el.getAttribute('data-wing'));
        break;
      case 'close-sheet':
        closeSheet();
        break;
      /* ---- DIY 편집 ---- */
      case 'room-edit-toggle':
        setEditMode(!diyMode.on);
        break;
      case 'topics-toggle':
        setBlogTopicsOpen(!blogTopicsOpen());
        renderWork();
        break;
      /* ---- 챌린지 방 ---- */
      case 'ch-goal':
        openChGoal(Number(el.getAttribute('data-i')) || 0);
        break;
      case 'ch-add':
        chItemSheet('');
        break;
      case 'ch-edit':
        chItemSheet(el.getAttribute('data-id'));
        break;
      case 'ch-today': {
        var chId = el.getAttribute('data-id');
        var chIt = null;
        challengeState().items.forEach(function (x) { if (x.id === chId) chIt = x; });
        openChPop(chId, chIt ? chToday(chIt) : chDayIndex(currentDay));
        break;
      }
      case 'ch-cell':
        openChPop(el.getAttribute('data-id'), Number(el.getAttribute('data-day')));
        break;
      case 'ch-set':
        chSetState(el.getAttribute('data-state') || '');
        break;
      case 'ch-pop-close':
        closeChPop();
        break;
      /* ---- 데일리 > 목표(구슬) · 운세(사주·뽑기) (2026-12-23) ---- */
      case 'goal-add':
        goalAddFromInput();
        break;
      case 'goal-shake':
        goalShake();
        break;
      case 'goal-pick':
        goalPick(el.getAttribute('data-id'));
        break;
      case 'goal-inc':
        goalInc(el.getAttribute('data-id'));
        break;
      case 'goal-edit':
        openGoalSheet(el.getAttribute('data-id'));
        break;
      case 'goal-del': {
        var gdelId = el.getAttribute('data-id');
        var gdel = null;
        ((state.bucketGoals && state.bucketGoals.items) || []).forEach(function (x) { if (x.id === gdelId) gdel = x; });
        if (!gdel) break;
        askConfirm({
          text: '"' + gdel.title + '" 구슬을 지울까요?',
          ok: '지우기', tone: 'danger', ico: '🗑',
          onOk: function () { removeGoal(gdel.id); }
        });
        break;
      }
      case 'goal-icon-pick': {
        var gip = el.getAttribute('data-icon') || '';
        var ghid = sheetForm ? sheetForm.querySelector('input[name="icon"]') : null;
        if (ghid) ghid.value = gip;
        if (el.parentNode) {
          Array.prototype.forEach.call(el.parentNode.querySelectorAll('.goal-ico-pick'), function (b) { b.classList.toggle('on', b === el); });
        }
        break;
      }
      case 'fortune-card':
        fortuneCardTap(el.getAttribute('data-i'));
        break;
      case 'fortune-redraw':
        fortuneDrawAskGemini(true);
        break;
      /* ---- 챌린지 탭: 전자시계 알람 · 5종 타이머 (2026-12-20) ---- */
      case 'clk-preset': {
        var clkSec = Number(el.getAttribute('data-sec')) || 0;
        var clkA = clkOf();
        clkA.endsAt = 0;
        clkA.setMs = clkSec * 1000;
        clkA.remainMs = clkSec * 1000;
        save();
        tmPaintClock();
        tmTickEnsure();
        break;
      }
      case 'clk-start': {
        var clkA2 = clkOf();
        if (clkA2.endsAt > 0) break;
        clkInputsToState();
        var clkMs = clkA2.remainMs > 0 ? clkA2.remainMs : clkA2.setMs;
        if (!(clkMs > 0)) { toast('시간을 먼저 맞춰 주세요'); break; }
        alarmEnsureAudio();
        clkA2.setMs = clkMs;
        clkA2.remainMs = clkMs;
        clkA2.endsAt = Date.now() + clkMs;
        try { timersOf().stats.alarmStarts = (Number(timersOf().stats.alarmStarts) || 0) + 1; } catch (eSt1) { /* 무시 */ }
        save();
        tmPaintClock();
        tmTickEnsure();
        break;
      }
      case 'clk-pause': {
        var clkA3 = clkOf();
        if (!(clkA3.endsAt > 0)) break;
        clkA3.remainMs = Math.max(0, clkA3.endsAt - Date.now());
        clkA3.endsAt = 0;
        save();
        tmPaintClock();
        tmTickEnsure();
        break;
      }
      case 'clk-reset': {
        var clkA4 = clkOf();
        clkA4.endsAt = 0;
        clkA4.remainMs = clkA4.setMs;
        save();
        tmPaintClock();
        tmTickEnsure();
        break;
      }
      case 'clk-sound': {
        var clkA5 = clkOf();
        clkA5.sound = !clkA5.sound;
        if (clkA5.sound) alarmEnsureAudio();
        save();
        tmPaintClock();
        break;
      }
      case 'clk-alarm-close':
        closeClkAlarm();
        break;
      case 'tm-open': {
        if (Date.now() < tmSuppressUntil) { tmSuppressUntil = 0; break; }
        tmToggleDetail(el.getAttribute('data-tm'));
        break;
      }
      case 'tm-edit':
        openTmEdit(el.getAttribute('data-tm'));
        break;
      case 'tm-start':
        tmStart(el.getAttribute('data-tm'));
        break;
      case 'tm-pause':
        tmPause(el.getAttribute('data-tm'));
        break;
      case 'tm-stop':
        tmStop(el.getAttribute('data-tm'));
        break;
      case 'tm-detail-close':
        tmCloseDetail();
        break;
      case 'tmd-view':
        tmDetail.view = el.getAttribute('data-view') || 'day';
        tmDetail.sel = -1;
        paintTmDetail();
        break;
      case 'tmd-nav':
        tmDetailShift(Number(el.getAttribute('data-d')) || 0);
        tmDetail.sel = -1;
        paintTmDetail();
        break;
      case 'tmd-bar': {
        var tmdI = Number(el.getAttribute('data-i'));
        if (!isFinite(tmdI)) break;
        tmDetail.sel = (tmDetail.sel === tmdI) ? -1 : tmdI;
        paintTmDetail();
        break;
      }
      case 'tm-edit-close':
        closeTmEdit();
        break;
      case 'tme-name-save':
        tmEditSaveName();
        break;
      case 'tme-save-cur':
        tmEditSaveCur(el.closest ? el.closest('.tme-row') : null);
        break;
      case 'tme-del-cur':
        tmEditDelCur();
        break;
      case 'tme-save-rec':
        tmEditSaveRec(el.closest ? el.closest('.tme-row') : null);
        break;
      case 'tme-del-rec':
        tmEditDelRec(el.closest ? el.closest('.tme-row') : null);
        break;
      case 'ch-swatch': {
        var swRow = el.parentNode;
        if (swRow) {
          $all('.ch-sw', swRow).forEach(function (b) { b.classList.toggle('on', b === el); });
          var hid = swRow.parentNode ? swRow.parentNode.querySelector('input[name="color"]') : null;
          if (hid) hid.value = el.getAttribute('data-color');
        }
        break;
      }
      case 'item-up':
        moveItem(el.getAttribute('data-kind'), el.getAttribute('data-id'), el.getAttribute('data-sub'), -1);
        break;
      case 'item-down':
        moveItem(el.getAttribute('data-kind'), el.getAttribute('data-id'), el.getAttribute('data-sub'), 1);
        break;
      case 'room-restore': {
        var ridR = el.getAttribute('data-id');
        setRoomHidden(ridR, false);
        renderWorldObjects();
        paintHiddenRoomsButton();
        var rowEl = el.closest ? el.closest('.hid-row') : null;
        if (rowEl && rowEl.parentNode) rowEl.parentNode.removeChild(rowEl);
        var listEl = $('#sheet-body .hid-list');
        if (listEl && !listEl.querySelector('.hid-row')) closeSheet();
        toast('방을 다시 메인에 올렸어요');
        break;
      }
      case 'diy-hidden-rooms':
        hiddenRoomsSheet();
        break;
      case 'diy-add-room':
        addRoomSheet();
        break;
      case 'diy-save-main':
        saveMainLayout();
        break;
      case 'diy-done-main':
        setEditMode(false);
        break;
      case 'open-topics':
        openTopicsSheet();
        break;
      case 'open-trends':
        openTrends();
        break;
      case 'trend-close':
        closeTrends();
        break;
      case 'trend-refresh':
        trendFetch();
        break;
      case 'trend-prev':
        trendGo(0);
        break;
      case 'trend-next':
        trendGo(1);
        break;
      case 'open-peanut':
        openPeanut();
        break;
      case 'obj-open': {
        var openId = el.getAttribute('data-obj');
        closeSheet();
        go(openId);
        break;
      }
      case 'diy-reset-main':
        resetMainPositions();
        break;
      case 'obj-color':
        pickObjColor(el);
        break;
      case 'diy-add-block':
        addBlockSheet(el.getAttribute('data-room'));
        break;
      case 'diy-room-meta':
        roomMetaSheet(el.getAttribute('data-room'));
        break;
      case 'diy-hidden-blocks':
        blkHiddenSheet(el.getAttribute('data-room') === 'custom' ? currentRoom : el.getAttribute('data-room'));
        break;
      case 'blk-up':
        blkMove(el.getAttribute('data-room'), el.getAttribute('data-key'), -1);
        break;
      case 'blk-down':
        blkMove(el.getAttribute('data-room'), el.getAttribute('data-key'), 1);
        break;
      case 'blk-rename':
        blkRename(el.getAttribute('data-room'), el.getAttribute('data-key'));
        break;
      case 'blk-hide':
        blkSet(el.getAttribute('data-room'), el.getAttribute('data-key'), { hide: true });
        toast('숨겼어요');
        break;
      case 'blk-show':
        blkSet(el.getAttribute('data-room'), el.getAttribute('data-key'), { hide: false });
        toast('다시 보이게 했어요');
        break;
      case 'blk-del':
        blkDel(el.getAttribute('data-room'), el.getAttribute('data-key'));
        break;
      case 'cb-new':
        if (CB_ADD_TYPES.indexOf(el.getAttribute('data-type')) < 0) break;   /* 메모장·체크리스트만 */
        newCustomBlock(el.getAttribute('data-room'), el.getAttribute('data-type'));
        break;
      case 'cb-memo-edit':
        cbMemoEdit(el.getAttribute('data-key'));
        break;
      case 'cb-memo-toggle': {
        var box = el.closest('.cb-memo-box');
        var willOpen = box ? box.classList.contains('closed') : false;
        if (box) box.classList.toggle('closed', !willOpen);
        el.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        el.setAttribute('aria-label', willOpen ? '메모 접기' : '메모 펼치기');
        var chev = el.querySelector('.cbm-chev');
        if (chev) chev.textContent = willOpen ? '▾' : '▸';
        setCbMemoOpen(el.getAttribute('data-key'), willOpen);
        break;
      }
      case 'cb-item-add':
        cbItemAdd(el.getAttribute('data-key'));
        break;
      case 'cb-item-toggle':
        cbItemToggle(el.getAttribute('data-key'), el.getAttribute('data-item'));
        break;
      case 'cb-item-del':
        cbItemDel(el.getAttribute('data-key'), el.getAttribute('data-item'));
        break;
      case 'cb-cnt':
        cbCount(el.getAttribute('data-key'), Number(el.getAttribute('data-d')) || 1);
        break;
      case 'cb-reset':
        cbReset(el.getAttribute('data-key'));
        break;
      case 'cb-timer-start':
        cbTimerToggle(el.getAttribute('data-key'));
        break;
      case 'cb-timer-reset':
        cbTimerReset(el.getAttribute('data-key'));
        break;
      case 'cb-timer-set':
        cbTimerSet(el.getAttribute('data-key'));
        break;
      case 'cb-link-edit':
        cbLinkEdit(el.getAttribute('data-key'));
        break;

      /* ---- 메인 🔍 통합 검색 ---- */
      case 'open-gsearch':
        openGsearch();
        break;
      case 'close-gsearch':
        closeGsearch();
        break;
      case 'gs-go':
        gsGo(el.getAttribute('data-rid'), el.getAttribute('data-open'), el.getAttribute('data-kind'));
        break;

      /* ---- 케로베로 수첩 ---- */
      case 'open-passport':
        openPassport();
        break;
      case 'close-passport':
        closePassport();
        break;
      case 'pp-edit':
        openPetEdit(el.getAttribute('data-pet'));
        break;

      /* ---- 가계부 수첩 ---- */
      case 'open-ledger':
        openLedger();
        break;
      case 'close-ledger':
        closeLedger();
        break;
      case 'ledger-prev':
        ledgerShift(-1);
        break;
      case 'ledger-next':
        ledgerShift(1);
        break;
      case 'ledger-mode-year':
        ledgerSetMode('year');
        break;
      case 'ledger-mode-month':
        ledgerSetMode('month');
        break;
      case 'ledger-mode-day':
        ledgerSetMode('day');
        break;
      case 'ledger-all-toggle':
        ledgerAll = !ledgerAll;
        ledgerMode = 'day';
        renderLedger();
        break;
      case 'ledger-yr':
        ledgerPickYear(el.getAttribute('data-year'));
        break;
      case 'ledger-mo':
        ledgerPickMonth(el.getAttribute('data-month'));
        break;
      case 'ledger-day':
        ledgerPickDay(el.getAttribute('data-date'));
        break;
      case 'ledger-chip': {
        var chipForm = $('#ledger-form');
        if (!chipForm) break;
        var chipText = chipForm.querySelector('[name=text]');
        var chipType = chipForm.querySelector('[name=type]');
        var chipAmt = chipForm.querySelector('[name=amount]');
        var chipTy = el.getAttribute('data-type');
        if (chipText) chipText.value = el.getAttribute('data-chip') || '';
        if (chipType && chipTy) chipType.value = chipTy;
        if (chipAmt) { try { chipAmt.focus(); } catch (eChip) { /* 무시 */ } }
        break;
      }
      case 'ledger-balance-edit':
        openLedgerBalanceSheet();
        break;
      case 'ledger-del':
        ledgerDelete(el.getAttribute('data-id'));
        break;
      case 'ledger-edit':
        ledgerEdit(el.getAttribute('data-id'));
        break;
      case 'ledger-fixed-open':
        openLedgerFixed();
        break;
      case 'ledger-debt-open':
        openLedgerDebtPop();
        break;
      /* 방 ≡ — 담당 비서봇 업무 브리핑 팝업 */
      case 'room-brief': {
        var rbRoom = el.getAttribute('data-room') || currentRoom;
        if (rbRoom === 'custom') rbRoom = currentRoom;
        if (window.KH && KH.openRoomBrief) KH.openRoomBrief(rbRoom);
        break;
      }
      /* 브리핑 팝업에서 바로 방 편집으로 */
      case 'room-brief-edit': {
        var reRoom = el.getAttribute('data-room') || currentRoom;
        if (reRoom === 'custom') reRoom = currentRoom;
        closeSheet();
        window.setTimeout(function () { setEditMode(true); }, 80);
        break;
      }
      case 'ledger-fixed-new':
        ledgerFixedItemSheet('');
        break;
      case 'ledger-fixed-edit':
        ledgerFixedItemSheet(el.getAttribute('data-id'));
        break;
      case 'ledger-fixed-del':
        ledgerFixedDelete(el.getAttribute('data-id'));
        break;
      case 'ledger-budget':
        openBudgetSheet();
        break;

      /* ---- 입구 베로 · 오늘의 브리핑 ---- */
      case 'open-briefing':
        openBriefing();
        break;
      case 'close-briefing':
        closeBriefing();
        break;

      /* ---- 2026-12-20 — 칭호 획득·승진 축하 배너 ---- */
      case 'ttc-open': {
        ttCelebHide();
        try {
          if (window.KH && KH.showTitles) KH.showTitles();
          else openBriefing();
        } catch (eTtO) { /* 무시 */ }
        break;
      }
      case 'ttc-close': {
        ttCelebHide();
        break;
      }

      /* ---- 앱 안 확인 모달 ---- */
      case 'ask-ok':
        closeAsk(true);
        break;
      case 'ask-cancel':
        closeAsk(false);
        break;

      /* ---- 구름방 수면 타이머 ---- */
      case 'sleep-start':
        sleepStart();
        break;
      case 'sleep-wake':
        sleepWake();
        break;

      /* ---- 2번 방 다이어트 존 ---- */
      case 'fast-start': {
        var fastPresetKey = el.getAttribute('data-preset') || 'free';
        var fd = dietOf();
        fd.fast.startAt = Date.now();
        fd.fast.preset = fastPresetKey;
        if (!fd.fast.history || typeof fd.fast.history !== 'object') fd.fast.history = {};
        save();
        paintDietZone();
        fastLoopEnsure();
        toast('단식을 시작했어요 · 폰을 꺼도 이어서 세요');
        break;
      }
      case 'diet-water': {
        var cupIdx = Number(el.getAttribute('data-i'));
        var cupNow = waterToday();
        waterSet(cupNow === cupIdx + 1 ? cupIdx : cupIdx + 1);
        save();
        paintDietZone();
        break;
      }

      /* ---- 3번 방 접이식 메모 칸 ---- */
      case 'wn-hr-add': {
        var hrNote = defaultWorkNote('구분선');
        hrNote.hr = true;
        state.workNotes.push(hrNote);
        save();
        renderWork();
        break;
      }
      case 'wn-add': {
        openSheet({
          title: '메모 칸 추가',
          fields: [
            { name: 'title', label: '칸 이름', type: 'text', value: '', placeholder: '예) 제목 아이디어' },
            { name: 'text', label: '첫 글 (선택)', type: 'textarea', value: '', placeholder: '자유롭게 적어 두세요. 나중에 ✎로 고칠 수 있어요.', tall: true }
          ],
          onSubmit: function (v) {
            var title = String(v.title || '').trim();
            if (!title) { toast('칸 이름을 적어 주세요'); return; }
            var note = defaultWorkNote(title.slice(0, 24));
            note.text = String(v.text || '').replace(/\r/g, '');
            state.workNotes.push(note);
            save();
            renderWork();
            toast('메모 칸을 만들었어요');
          }
        });
        break;
      }
      case 'wn-edit': {
        var wnEdit = workNoteById(id);
        if (!wnEdit) break;
        openSheet({
          title: '메모 칸 수정',
          fields: [
            { name: 'title', label: '칸 이름', type: 'text', value: wnEdit.title },
            { name: 'text', label: '내용', type: 'textarea', value: wnEdit.text, placeholder: '줄바꿈도 그대로 남아요', tall: true }
          ],
          onSubmit: function (v) {
            var t = String(v.title || '').trim();
            if (!t) { toast('칸 이름을 적어 주세요'); return; }
            wnEdit.title = t.slice(0, 24);
            wnEdit.text = String(v.text || '').replace(/\r/g, '');
            save();
            renderWork();
          }
        });
        break;
      }
      case 'wn-del': {
        var wnGone = workNoteById(id);
        if (!wnGone) break;
        askConfirm({
          text: '"' + wnGone.title + '" 칸을 지울까요?',
          ok: '지우기',
          tone: 'danger',
          ico: '🗑',
          onOk: function () {
            state.workNotes = state.workNotes.filter(function (x) { return x.id !== wnGone.id; });
            delete wnDraft[wnGone.id];
            save();
            renderWork();
            toast('메모 칸을 지웠어요');
          }
        });
        break;
      }
      case 'wn-item-add': {
        var wnAdd = workNoteById(id);
        if (!wnAdd) break;
        var wnText = String(wnDraft[wnAdd.id] || '').trim();
        if (!wnText) {
          toast('넣을 항목을 먼저 적어 주세요');
          break;
        }
        wnAdd.items.push({ id: uid('wni-'), text: wnText });
        wnDraft[wnAdd.id] = '';
        setWnOpen(wnAdd.id, true);
        save();
        renderWork();
        break;
      }
      case 'wn-item-edit': {
        var wnEditNote = workNoteById(id);
        if (!wnEditNote) break;
        var wnItemId = el.getAttribute('data-item');
        var wnItem = findById(wnEditNote.items, wnItemId);
        if (!wnItem) break;
        openSheet({
          title: '항목 수정',
          fields: [{ name: 'text', label: '항목', type: 'text', value: wnItem.text }],
          onSubmit: function (v) {
            var t = String(v.text || '').trim();
            if (!t) return;
            wnItem.text = t;
            save();
            renderWork();
          },
          onDelete: function () {
            wnEditNote.items = wnEditNote.items.filter(function (x) { return x.id !== wnItemId; });
            save();
            renderWork();
          }
        });
        break;
      }
      case 'wn-item-del': {
        var wnDelNote = workNoteById(id);
        if (!wnDelNote) break;
        var wnDelId = el.getAttribute('data-item');
        wnDelNote.items = wnDelNote.items.filter(function (x) { return x.id !== wnDelId; });
        setWnOpen(wnDelNote.id, true);
        save();
        renderWork();
        break;
      }
      case 'wn-item-copy': {
        /* 글감 소재·메모 칸은 복사 버튼을 두지 않아요 (예전 화면 호환용) */
        break;
      }

      /* ---- DAILY: 월간 달력 ---- */
      case 'cal-prev':
        calShift(-1);
        break;
      case 'cal-next':
        calShift(1);
        break;
      case 'cal-today': {
        var nd = new Date();
        calYear = nd.getFullYear();
        calMonth = nd.getMonth();
        renderRoom1();
        break;
      }
      case 'cal-day':
        openDayModal(el.getAttribute('data-date'));
        break;
      case 'day-close':
        closeDayModal();
        break;
      case 'cal-note-add':
        dayFormMode = 'add';
        dayFormId = null;
        renderDayModal();
        focusDayForm();
        break;
      case 'cal-note-cancel':
        resetDayForm();
        renderDayModal();
        break;
      case 'cal-note-edit': {
        var cn = calNoteById(id);
        if (!cn) break;
        dayFormMode = 'edit';
        dayFormId = id;
        renderDayModal();
        focusDayForm();
        break;
      }
      case 'cal-note-del': {
        var cn2 = calNoteById(id);
        if (!cn2) break;
        if (window.confirm('"' + cn2.title + '" 기록을 지울까요?')) {
          state.calendarNotes = state.calendarNotes.filter(function (x) { return x.id !== id; });
          resetDayForm();
          save();
          rerender();
        }
        break;
      }
      case 'cal-special-edit': {
        var csp = findById(state.specials, id);
        if (csp) openSpecialSheet(csp);
        break;
      }
      case 'cal-special-del': {
        var csp2 = findById(state.specials, id);
        if (!csp2) break;
        if (window.confirm('특별한 일정에서 "' + csp2.title + '"을(를) 지울까요?')) {
          state.specials = state.specials.filter(function (x) { return x.id !== id; });
          save();
          rerender();
        }
        break;
      }

      /* ---- DAILY: 네모 네 칸 ---- */
      case 'toggle-quad': {
        if (d.quads[id]) delete d.quads[id];
        else d.quads[id] = true;
        save(); renderRoom1();
        break;
      }
      case 'edit-quad': {
        var quad = findById(state.quads, id);
        if (!quad) break;
        openSheet({
          title: 'POINT',
          fields: [
            { name: 'text', label: '제목', type: 'text', value: quad.text, placeholder: '예) 물 2L' },
            { name: 'note', label: '리스트 내용 (한 줄에 하나씩, 선택)', type: 'textarea', value: quad.note || '', placeholder: '예)\n오전 한 잔\n오후 한 잔' }
          ],
          onSubmit: function (v) {
            quad.text = v.text.trim() || '내용';
            quad.note = String(v.note || '').replace(/\r/g, '').trim();
            save(); renderRoom1();
          }
        });
        break;
      }

      /* ---- DAILY: D-DAY 세 칸 ---- */
      case 'edit-dday':
        openDdaySheet(Number(el.getAttribute('data-index')));
        break;
      case 'dday-pick': {
        var pickCell = state.ddays[Number(el.getAttribute('data-index'))];
        if (!pickCell) break;
        pickCell.title = String(el.getAttribute('data-title') || '').trim();
        var pickDate = String(el.getAttribute('data-date') || '');
        pickCell.date = /^\d{4}-\d{2}-\d{2}$/.test(pickDate) ? pickDate : '';
        save(); renderRoom1();
        closeSheet();
        toast('D-DAY에 담았어요');
        break;
      }
      case 'dday-builtin': {
        var dbRes = ddayToggleBuiltin(el.getAttribute('data-title') || '', el.getAttribute('data-date') || '');
        if (dbRes === 'on') { toast('D-DAY에 담았어요'); rerender(); }
        else if (dbRes === 'off') { toast('D-DAY에서 뺐어요'); rerender(); }
        else if (dbRes === 'full') toast('D-DAY 세 칸이 가득 찼어요');
        break;
      }

      case 'toggle-sns': {
        if (d.sns[id]) delete d.sns[id];
        else d.sns[id] = true;
        save(); renderWork();
        break;
      }
      case 'add-phrase': {
        openSheet({
          title: '문구 추가',
          tall: true,
          fields: [
            { name: 'text', label: '문구', type: 'textarea', value: '', placeholder: '자주 쓰는 문구를 적어 두세요', tall: true }
          ],
          onSubmit: function (v) {
            if (!v.text.trim()) return;
            state.phrases.push({ id: uid('ph-'), text: v.text.trim() });
            save(); repaintPhraseViews();
          }
        });
        break;
      }
      case 'edit-phrase': {
        var phrase = findById(state.phrases, id);
        if (!phrase) break;
        openSheet({
          title: '문구 수정',
          tall: true,
          fields: [
            { name: 'text', label: '문구', type: 'textarea', value: phrase.text, tall: true }
          ],
          onSubmit: function (v) {
            if (!v.text.trim()) return;
            phrase.text = v.text.trim();
            save(); repaintPhraseViews();
          },
          onDelete: function () {
            state.phrases = state.phrases.filter(function (x) { return x.id !== phrase.id; });
            save(); repaintPhraseViews();
          }
        });
        break;
      }
      case 'copy-phrase': {
        var ph = findById(state.phrases, id);
        if (ph) copyText(ph.text, '문구를 복사했어요 · 붙여 넣기만 하면 돼요');
        break;
      }
      /* 오피스 리스트 맨 위 '문구' — state.phrases와 무관한 독립 문구 목록 */
      case 'office-memo-add':
        openOfficeMemoSheet('');
        break;
      case 'edit-office-memo':
        openOfficeMemoSheet(id || '');
        break;
      case 'del-office-memo': {
        var omDel = officeMemoItem(id);
        if (!omDel) break;
        state.officeListMemo = officeMemoList().filter(function (x) { return x.id !== omDel.id; });
        save();
        phraseTopRepaint();
        break;
      }
      case 'copy-office-memo': {
        var omItem = id ? officeMemoItem(id) : null;
        var officeMemo = omItem ? omItem.text : officeMemoList().map(function (x) { return x.text; }).join('\n\n');
        if (!String(officeMemo || '').trim()) { toast('문구가 비어 있어요'); break; }
        copyText(officeMemo, '문구를 복사했어요 · 붙여 넣기만 하면 돼요');
        break;
      }
      /* ---- 오피스 상단바 '프롬포트' ---- */
      case 'prompt-new':
        openPromptSheet('');
        break;
      case 'prompt-edit':
        openPromptSheet(id);
        break;
      case 'prompt-copy': {
        var prompt = findById(promptsOf(), id);
        if (!prompt) break;
        var promptBody = prmText(prompt);
        if (!promptBody.trim()) { toast('복사할 내용이 없어요'); break; }
        copyText(promptBody, '프롬포트를 복사했어요 · 붙여 넣기만 하면 돼요');
        break;
      }
      case 'prompt-q-clear': {
        prmQuery = '';
        var prmInp = $('#prm-search');
        if (prmInp) { prmInp.value = ''; prmInp.focus(); }
        prmPaint();
        break;
      }
      case 'prompt-filter': {
        var nextFilter = el.getAttribute('data-v') || '전체';
        prmCat = (nextFilter === '전체' || PRM_CATS.indexOf(nextFilter) >= 0) ? nextFilter : '전체';
        prmPaint();
        break;
      }
      case 'prompt-cat': {
        var prmGrp = el.parentNode;
        if (prmGrp) Array.prototype.forEach.call(prmGrp.querySelectorAll('.prm-chip'), function (b) { b.classList.remove('on'); });
        el.classList.add('on');
        var prmHidden = prmGrp && prmGrp.parentNode ? prmGrp.parentNode.querySelector('input[type="hidden"][name="cat"]') : null;
        if (prmHidden) prmHidden.value = el.getAttribute('data-v') || '기타';
        break;
      }
      /* ---- WORK: 리스트 (할 일 · 기한) ---- */
      case 'wl-search-clear': {
        workSearch = '';
        var searchEl = $('#work-list-search');
        if (searchEl) { searchEl.value = ''; }
        paintWorkResults();
        break;
      }
      case 'wl-toggle': {
        var wl = findById(state.workList || [], id);
        if (!wl) break;
        wl.done = !wl.done;
        wl.checkedAt = wl.done ? todayKey() : '';
        save(); renderWork();
        if (wl.done) toast('다음 날 자동으로 지워질게요');
        break;
      }
      case 'wl-del': {
        state.workList = (state.workList || []).filter(function (x) { return x.id !== id; });
        save();
        /* 임의로 지운 리스트는 워크집계에서도 같이 빠져요 (완료 후 다음 날 자동 삭제와는 달라요) */
        try { if (window.KH && KH.workEntryDrop) KH.workEntryDrop(id); } catch (e) { /* 무시 */ }
        renderWork();
        toast('리스트와 워크집계에서 지웠어요');
        break;
      }
      case 'wl-due': {
        var wlDue = findById(state.workList || [], id);
        if (!wlDue) break;
        var wlEnds = workWeekEnd();
        var quick = [
          { label: '오늘', val: todayKey() },
          { label: '내일', val: dayKey(addDays(new Date(), 1)) },
          { label: '이번 주 일요일', val: wlEnds.sunday },
          { label: '기한 없음', val: '' }
        ];
        var quickHtml = '';
        quick.forEach(function (q) {
          quickHtml += '<button type="button" class="wl-quick-btn' + (String(wlDue.due || '') === q.val ? ' on' : '') + '"'
            + ' data-act="wl-due-set" data-id="' + esc(wlDue.id) + '" data-due="' + esc(q.val) + '">' + q.label + '</button>';
        });
        openSheet({
          title: '기한 바꾸기',
          body: '<p class="sheet-lead">' + esc(wlDue.text) + '</p>'
            + '<div class="wl-quick">' + quickHtml + '</div>'
            + '<div class="field"><label>날짜</label><input type="date" name="due" value="' + esc(wlDue.due || '') + '"></div>'
            + '<p class="hint">날짜를 비우고 저장하면 기한 없는 리스트(다음 리스트)로 가요.</p>',
          onSubmit: function (v) {
            var vd = String(v.due || '');
            wlDue.due = /^\d{4}-\d{2}-\d{2}$/.test(vd) ? vd : '';
            save();
            try { if (window.KH && KH.workSyncNow) KH.workSyncNow(); } catch (e) { /* 무시 */ }
            renderWork();
            toast(wlDue.due ? '기한을 ' + md(wlDue.due) + '로 바꿨어요' : '기한을 지웠어요');
          }
        });
        break;
      }
      case 'wl-edit': {
        openWorkEdit(id);
        break;
      }
      /* 기획서 고르기 칩 — 콘텐츠 유형 · 원고 분량 */
      case 'plan-pick': {
        var pName = el.getAttribute('data-name');
        var pVal = el.getAttribute('data-v') || '';
        var pForm = el.closest ? el.closest('form') : null;
        var group = el.parentNode;
        if (group) Array.prototype.forEach.call(group.querySelectorAll('.plan-chip'), function (b) {
          var on = b === el;
          b.classList.toggle('on', on);
          if (b.setAttribute) b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (pForm) {
          var hid = pForm.querySelector('input[name="' + pName + '"]');
          if (hid) hid.value = pVal;
        }
        break;
      }
      /* 리스트 등록 폼의 가이드라인 메모장 접기·펴기 */
      case 'wl-guide-toggle': {
        workDraft.guideOpen = !workDraft.guideOpen;
        renderWork();
        var gEl = $('#work-list-form [name=guideline]');
        if (workDraft.guideOpen && gEl) { try { gEl.focus(); } catch (e) { /* 무시 */ } }
        break;
      }
      case 'wl-due-set': {
        var wlPick = findById(state.workList || [], id);
        if (!wlPick) break;
        var pickDue = String(el.getAttribute('data-due') || '');
        wlPick.due = /^\d{4}-\d{2}-\d{2}$/.test(pickDue) ? pickDue : '';
        save(); closeSheet(); renderWork();
        toast(wlPick.due ? '기한을 ' + md(wlPick.due) + '로 바꿨어요' : '기한을 지웠어요');
        break;
      }

      /* ---- 4번 방 메모장 (일반 메모장 · 체크리스트) ---- */
      case 'add-memo': {
        openMemoTypeSheet();
        break;
      }
      case 'memo-create': {
        var memoType = el.getAttribute('data-type');
        if (memoType === 'hr') { closeSheet(); addMemoDivider(); break; }
        openMemoCreateSheet(memoType === 'check' ? 'check' : 'note');
        break;
      }
      case 'delete-memo': {
        var gone = findById(state.memos, id);
        if (!gone) break;
        if (gone.type === 'hr') {
          state.memos = state.memos.filter(function (x) { return x.id !== gone.id; });
          delete memoOpen[gone.id];
          save(); renderMemoRoom();
          toast('구분선을 지웠어요');
          break;
        }
        if (!window.confirm('"' + gone.title + '" 메모장을 지울까요?')) break;
        state.memos = state.memos.filter(function (x) { return x.id !== gone.id; });
        delete memoOpen[gone.id];
        delete memoDraft[gone.id];
        save(); renderMemoRoom();
        toast('메모장을 지웠어요');
        break;
      }
      case 'edit-memo': {
        var memo = findById(state.memos, id);
        if (!memo) break;
        var isCheck = memo.type === 'check';
        openSheet({
          title: isCheck ? '체크리스트 제목 수정' : '메모장 수정',
          fields: isCheck ? [
            { name: 'title', label: '제목', type: 'text', value: memo.title, placeholder: '예) 장바구니' }
          ] : [
            { name: 'title', label: '제목', type: 'text', value: memo.title, placeholder: '예) 메모장 1' },
            { name: 'text', label: '메모 내용', type: 'textarea', value: memo.text, placeholder: '자유롭게 적어 두세요. 줄바꿈도 그대로 남아요.', tall: true }
          ],
          onSubmit: function (v) {
            memo.title = String(v.title || '').trim() || (isCheck ? '체크리스트' : '메모장');
            if (!isCheck) memo.text = String(v.text || '').replace(/\r/g, '');
            memoOpen[memo.id] = true;
            save(); renderMemoRoom();
          }
        });
        break;
      }
      case 'memo-check': {
        var mCheck = findById(state.memos, id);
        if (!mCheck || !Array.isArray(mCheck.items)) break;
        var itemId = el.getAttribute('data-item');
        mCheck.items.forEach(function (it) { if (it.id === itemId) it.done = !it.done; });
        memoOpen[mCheck.id] = true;
        save(); renderMemoRoom();
        break;
      }
      case 'memo-item-del': {
        var mDel = findById(state.memos, id);
        if (!mDel || !Array.isArray(mDel.items)) break;
        var delId = el.getAttribute('data-item');
        mDel.items = mDel.items.filter(function (it) { return it.id !== delId; });
        memoOpen[mDel.id] = true;
        save(); renderMemoRoom();
        break;
      }
      case 'memo-item-edit': {
        var mEdit = findById(state.memos, id);
        if (!mEdit || !Array.isArray(mEdit.items)) break;
        var editItemId = el.getAttribute('data-item');
        var editItem = findById(mEdit.items, editItemId);
        if (!editItem) break;
        openSheet({
          title: '항목 수정',
          fields: [
            { name: 'text', label: '항목', type: 'text', value: editItem.text }
          ],
          onSubmit: function (v) {
            var t = String(v.text || '').trim();
            if (t) editItem.text = t;
            memoOpen[mEdit.id] = true;
            save(); renderMemoRoom();
          },
          onDelete: function () {
            mEdit.items = mEdit.items.filter(function (x) { return x.id !== editItemId; });
            memoOpen[mEdit.id] = true;
            save(); renderMemoRoom();
          }
        });
        break;
      }
      case 'memo-item-hr': {
        var mHr = findById(state.memos, id);
        if (!mHr || !Array.isArray(mHr.items)) break;
        mHr.items.push({ id: uid('ci-'), text: '', done: false, divider: true });
        memoOpen[mHr.id] = true;
        save(); renderMemoRoom();
        toast('구분선을 넣었어요 · ⋮⋮ 로 옮길 수 있어요');
        break;
      }
      case 'memo-item-add': {
        addMemoItem(id);
        break;
      }

      /* ---- 정원 단톡방 ---- */
      case 'toggle-bots':
        setBotsOpen(!botsOpen());
        renderVero();
        if (botsOpen()) gardenToTop();
        break;
      case 'toggle-key':
        gardenKeyOpen = !gardenKeyOpen;
        renderVero();
        if (gardenKeyOpen) gardenToTop();
        break;
      case 'toggle-sync':
        gist.panelOpen = !gist.panelOpen;
        renderVero();
        if (gist.panelOpen) gardenToTop();
        break;
      case 'gist-push':
        /* 상단 ↑ 저장과 완전히 같은 길 — 기기에 저장하고 Gist에 올려요 */
        gistSaveNow();
        break;
      case 'gist-pull':
        gistPullAsk();
        break;
      case 'open-backup':
        openBackupSheet();
        break;
      case 'backup-copy':
        copyText(backupJson(), '데이터를 복사했어요 · 메모장이나 메일에 붙여 두세요');
        break;
      case 'backup-restore-form':
        openBackupRestoreSheet();
        break;
      case 'backup-restore': {
        var ta = $('#backup-json');
        restoreBackup(ta ? ta.value : '');
        break;
      }
      case 'auto-bk-restore': {
        var autoAt = Number(el.getAttribute('data-at')) || 0;
        askConfirm({
          text: '이 자동 백업으로 되돌릴까요? 지금 데이터는 덮어써요.',
          ok: '복구', cancel: '취소', ico: '☁️',
          onOk: function () { autoBkRestore(autoAt); }
        });
        break;
      }
      case 'gist-disconnect':
        if (window.confirm('이 기기에서 동기화 연결을 해제할까요? Gist에 저장된 내용은 지워지지 않아요.')) gistDisconnect();
        break;
      case 'ai-ideas':
        requestIdeas();
        break;
      case 'ai-topics':
        requestBlogTopics();
        break;

      /* ---- AI 키 (제미나이 1 · 2) ---- */
      case 'clear-key': {
        var whichSlot = aiSlot(el.getAttribute('data-which') || '');
        if (!whichSlot) break;
        if (window.confirm(whichSlot.label + ' 키를 지울까요?')) {
          removeStoredKey(whichSlot.store);
          resetAiCheck();
          toast(whichSlot.label + ' 키를 지웠어요');
          refreshAI();
        }
        break;
      }
      case 'check-key':
        checkGeminiKey();
        break;

      /* ---- 데일리 '체크' 칸 ---- */
      case 'dcheck-fold': {
        var dcWillOpen = !dailyCheckOpen();
        setDailyCheckOpen(dcWillOpen);
        var dcHost = el.closest ? (el.closest('.diy-block') || el.parentNode) : el.parentNode;
        var dcBody = dcHost ? dcHost.querySelector('.dc-body') : null;
        if (dcBody) {
          if (dcWillOpen) dcBody.removeAttribute('hidden');
          else dcBody.setAttribute('hidden', '');
        }
        el.setAttribute('aria-expanded', dcWillOpen ? 'true' : 'false');
        el.setAttribute('aria-label', '체크 ' + (dcWillOpen ? '접기' : '펼치기'));
        var dcChev = el.querySelector('.dc-chev');
        if (dcChev) dcChev.textContent = dcWillOpen ? '\u25be' : '\u25b8';
        break;
      }
      /* ---- 2026-12-20 — 공용 접이식 카드(특별한 일정·이번 주 루틴·모닝·나이트·샤워) ---- */
      case 'fold-toggle': {
        var fKey = el.getAttribute('data-fold') || '';
        if (!fKey) break;
        var fWillOpen = !foldOpen(fKey);
        setFoldOpen(fKey, fWillOpen);
        var fBodies = document.querySelectorAll('.dc-body[data-fold-body="' + fKey + '"]');
        Array.prototype.forEach.call(fBodies, function (fb) {
          if (fWillOpen) fb.removeAttribute('hidden');
          else fb.setAttribute('hidden', '');
        });
        var fBtns = document.querySelectorAll('[data-act="fold-toggle"][data-fold="' + fKey + '"]');
        Array.prototype.forEach.call(fBtns, function (bt) {
          bt.setAttribute('aria-expanded', fWillOpen ? 'true' : 'false');
          var fNameEl = bt.querySelector('.dc-name');
          bt.setAttribute('aria-label', (fNameEl ? fNameEl.textContent : '') + ' ' + (fWillOpen ? '접기' : '펼치기'));
          var fChev = bt.querySelector('.dc-chev');
          if (fChev) fChev.textContent = fWillOpen ? '\u25be' : '\u25b8';
        });
        break;
      }
      case 'dcheck-add': {
        openSheet({
          title: '체크 추가',
          fields: [{ name: 'text', label: '할 일', type: 'text', value: '', placeholder: '예) 세탁기 돌리기' }],
          onSubmit: function (v) {
            var text = String(v.text || '').replace(/\s+/g, ' ').trim();
            if (!text) return;
            dailyChecksState().items.push({ id: uid('dc-'), text: text.slice(0, 120), done: false });
            setDailyCheckOpen(true);
            save(); renderRoom1();
          }
        });
        break;
      }
      case 'dcheck-check': {
        var dcIt = findById(dailyChecksState().items, id);
        if (!dcIt) break;
        dcIt.done = !dcIt.done;
        save(); renderRoom1();
        break;
      }
      case 'dcheck-edit': {
        var dcEdit = findById(dailyChecksState().items, id);
        if (!dcEdit) break;
        openSheet({
          title: '체크 수정',
          fields: [{ name: 'text', label: '할 일', type: 'text', value: dcEdit.text }],
          onSubmit: function (v) {
            var t = String(v.text || '').replace(/\s+/g, ' ').trim();
            if (t) dcEdit.text = t.slice(0, 120);
            save(); renderRoom1();
          },
          onDelete: function () {
            dailyChecksState().items = dailyChecksState().items.filter(function (x) { return x.id !== id; });
            save(); renderRoom1();
          }
        });
        break;
      }
      case 'dcheck-del': {
        dailyChecksState().items = dailyChecksState().items.filter(function (x) { return x.id !== id; });
        save(); renderRoom1();
        toast('지웠어요');
        break;
      }

      case 'toggle-task': {
        var taskGroup = routineGroupOf(el.getAttribute('data-group'));
        var task = findById(routineItems(taskGroup), id);
        if (!task) break;
        var taskDoneMap = routineDoneMap(taskGroup);
        if (taskDoneMap[id]) delete taskDoneMap[id];
        else taskDoneMap[id] = true;
        save(); rerender();
        break;
      }
      case 'add-task': {
        var addGroup = routineGroupOf(el.getAttribute('data-group'));
        openSheet({
          title: addGroup === 'morning' ? '할 일 추가' : routineGroupLabel(addGroup) + ' 할 일 추가',
          fields: [
            { name: 'text', label: '할 일', type: 'text', value: '', placeholder: '예) 저녁 9시 이후 물만 마시기' },
            { name: 'note', label: '메모 (선택)', type: 'text', value: '', placeholder: '작게 적어 둘 내용' }
          ],
          onSubmit: function (v) {
            if (!v.text.trim()) return;
            routineItems(addGroup).push({ id: uid('t-'), text: v.text.trim(), note: v.note.trim() });
            save(); rerender();
          }
        });
        break;
      }
      case 'edit-task': {
        var editGroup = routineGroupOf(el.getAttribute('data-group'));
        var t = findById(routineItems(editGroup), id);
        if (!t) break;
        openSheet({
          title: '할 일 수정',
          fields: [
            { name: 'text', label: '할 일', type: 'text', value: t.text },
            { name: 'note', label: '메모 (선택)', type: 'text', value: t.note || '' }
          ],
          onSubmit: function (v) {
            if (!v.text.trim()) return;
            t.text = v.text.trim();
            t.note = v.note.trim();
            save(); rerender();
          },
          onDelete: function () {
            var editArr = routineItems(editGroup);
            var nextArr = editArr.filter(function (x) { return x.id !== t.id; });
            if (editGroup === 'morning') state.tasks = nextArr;
            else routineTasksState()[editGroup] = nextArr;
            save(); rerender();
          }
        });
        break;
      }
      /* ---- 오피스 > 일정: 오늘의 업로드 5개 달력 ---- */
      case 'uc-prev':
        ucShiftMonth(-1);
        paintUploadCal();
        break;
      case 'uc-next':
        ucShiftMonth(1);
        paintUploadCal();
        break;
      case 'uc-today': {
        var ucNow = new Date();
        ucYear = ucNow.getFullYear();
        ucMonth = ucNow.getMonth();
        paintUploadCal();
        break;
      }
      case 'uc-day': {
        var uCh = el.getAttribute('data-ch');
        var uDate = el.getAttribute('data-date');
        if (UC_KEYS.indexOf(uCh) < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(String(uDate || ''))) break;
        var uCur = ucCount(uploadCalState().days[uDate], uCh);
        if (uCh === 'blog') ucSetCount(uDate, 'blog', uCur >= UC_TAP_MAX ? 0 : uCur + 1);
        else ucSetCount(uDate, uCh, uCur ? 0 : 1);
        save();
        paintUploadCal();
        break;
      }
      case 'uc-edit':
        openUploadCalSheet();
        break;
      case 'toggle-routine': {
        var w = weekStore(true);
        if (w[id]) delete w[id];
        else w[id] = true;
        if (d.routines[id]) delete d.routines[id];
        save(); rerender();
        break;
      }
      case 'add-routine': {
        openSheet({
          title: '요일 루틴 추가',
          fields: [
            { name: 'title', label: '루틴 이름', type: 'text', value: '', placeholder: '예) 화요일 청소데이' },
            { name: 'weekday', label: '요일', type: 'select', value: '1', options: [
              { value: '1', label: '월요일' }, { value: '2', label: '화요일' }, { value: '3', label: '수요일' },
              { value: '4', label: '목요일' }, { value: '5', label: '금요일' }, { value: '6', label: '토요일' },
              { value: '0', label: '일요일' }
            ] },
            { name: 'note', label: '메모 (선택)', type: 'text', value: '' },
            { name: 'everyOtherWeek', label: '2주에 한 번만 (격주)', type: 'check', value: false }
          ],
          onSubmit: function (v) {
            if (!v.title.trim()) return;
            state.routines.push({
              id: uid('r-'), title: v.title.trim(), weekday: Number(v.weekday),
              note: v.note.trim(), everyOtherWeek: !!v.everyOtherWeek
            });
            save(); rerender();
          }
        });
        break;
      }
      case 'edit-routine': {
        var r = findById(state.routines, id);
        if (!r) break;
        openSheet({
          title: '요일 루틴 수정',
          fields: [
            { name: 'title', label: '루틴 이름', type: 'text', value: r.title },
            { name: 'weekday', label: '요일', type: 'select', value: String(r.weekday), options: [
              { value: '1', label: '월요일' }, { value: '2', label: '화요일' }, { value: '3', label: '수요일' },
              { value: '4', label: '목요일' }, { value: '5', label: '금요일' }, { value: '6', label: '토요일' },
              { value: '0', label: '일요일' }
            ] },
            { name: 'note', label: '메모 (선택)', type: 'text', value: r.note || '' },
            { name: 'everyOtherWeek', label: '2주에 한 번만 (격주)', type: 'check', value: !!r.everyOtherWeek }
          ],
          onSubmit: function (v) {
            if (!v.title.trim()) return;
            r.title = v.title.trim();
            r.weekday = Number(v.weekday);
            r.note = v.note.trim();
            r.everyOtherWeek = !!v.everyOtherWeek;
            save(); rerender();
          },
          onDelete: function () {
            state.routines = state.routines.filter(function (x) { return x.id !== r.id; });
            save(); rerender();
          }
        });
        break;
      }
      case 'toggle-special': {
        var sp = findById(state.specials, id);
        if (!sp) break;
        /* 주기가 있는 펫케어 일정 — 다음 예정을 주기만큼 밀고 펫케어센터와 같이 맞춰요 */
        if (sp.repeatMonths) {
          var gapM = Math.round(Number(sp.repeatMonths)) || 0;
          if (!gapM) break;
          var anchorDay = parseKey(sp.start || todayKey()).getDate();
          var nextKey = addMonthsKey(todayKey(), gapM, anchorDay);
          sp.start = nextKey;
          sp.end = nextKey;
          sp.done = false;
          save(); rerender();
          if (passportEl && !passportEl.hidden) renderPassport();
          try { if (window.KH && KH.paintDeptPanels) KH.paintDeptPanels(); } catch (e) { /* 무시 */ }
          try { if (window.KH && KH.refreshHoldingReports) KH.refreshHoldingReports(); } catch (e) { /* 무시 */ }
          toast(sp.title + ' 완료 · 다음 ' + md(nextKey));
          break;
        }
        sp.done = !sp.done;
        save(); rerender();
        break;
      }
      /* 데일리 소모품 줄의 교체완료 — 마지막 교체일이 오늘로 바뀌고 다음 주기로 다시 세요 */
      case 'cons-done': {
        var cid = el.getAttribute('data-id');
        var hsC = state.holding;
        if (!hsC || !hsC.shop || !Array.isArray(hsC.shop.consumables)) break;
        var hitC = null;
        hsC.shop.consumables.forEach(function (c) { if (c && String(c.id) === String(cid)) hitC = c; });
        if (!hitC) break;
        hitC.last = todayKey();
        if (hsC.consPing && typeof hsC.consPing === 'object' && hsC.consPing[hitC.id]) delete hsC.consPing[hitC.id];
        save(); rerender();
        try { if (window.KH && KH.paintDeptPanels) KH.paintDeptPanels(); } catch (e) { /* 무시 */ }
        try { if (window.KH && KH.refreshHoldingReports) KH.refreshHoldingReports(); } catch (e) { /* 무시 */ }
        var cycC = Math.round(Number(hitC.cycle)) || 30;
        toast(hitC.text + ' 교체 완료 · 다음 ' + md(dayKey(addDays(parseKey(hitC.last), cycC))));
        break;
      }
      case 'toggle-special-cal': {
        var spCal = findById(state.specials, id);
        if (!spCal) break;
        spCal.showOnCalendar = spCal.showOnCalendar === false;
        save(); rerender();
        toast(spCal.showOnCalendar ? '달력에 표시할게요' : '달력에서는 숨길게요 · 일정 목록에는 그대로 있어요');
        break;
      }
      case 'add-special':
        openSpecialSheet(null);
        break;
      case 'edit-special': {
        var targetSp = findById(state.specials, id);
        if (targetSp) openSpecialSheet(targetSp);
        break;
      }

      case 'caution-open':
        openCautionSheet();
        break;

      case 'add-step': {
        var sec = el.getAttribute('data-section');
        var label = sec === 'caution' ? '조심할 점' : '제품';
        var backCaution = cautionSheetOn;
        openSheet({
          title: '단계 추가',
          fields: [
            { name: 'product', label: label, type: sec === 'caution' ? 'text' : 'product', value: '' },
            { name: 'note', label: '메모 (선택)', type: 'text', value: '' }
          ],
          onSubmit: function (v) {
            if (!v.product.trim()) return;
            state.cosmetics[sec].push({ id: uid('c-'), product: v.product.trim(), note: v.note.trim() });
            save(); renderBeauty();
            if (backCaution) openCautionSheet();
          }
        });
        break;
      }
      case 'edit-step': {
        var sec2 = el.getAttribute('data-section');
        var step = findById(state.cosmetics[sec2] || [], id);
        if (!step) break;
        var backCaution2 = cautionSheetOn;
        openSheet({
          title: '단계 수정',
          fields: [
            { name: 'product', label: sec2 === 'caution' ? '조심할 점' : '제품', type: sec2 === 'caution' ? 'text' : 'product', value: step.product },
            { name: 'note', label: '메모 (선택)', type: 'text', value: step.note || '' }
          ],
          onSubmit: function (v) {
            if (!v.product.trim()) return;
            step.product = v.product.trim();
            step.note = v.note.trim();
            save(); renderBeauty();
            if (backCaution2) openCautionSheet();
          },
          onDelete: function () {
            state.cosmetics[sec2] = state.cosmetics[sec2].filter(function (x) { return x.id !== step.id; });
            save(); renderBeauty();
            if (backCaution2) window.setTimeout(openCautionSheet, 0);
          }
        });
        break;
      }

      case 'add-product':
        openProductSheet(null);
        break;
      case 'edit-product': {
        var prodEdit = findById(state.products, id);
        if (!prodEdit) break;
        openProductSheet(prodEdit);
        break;
      }

      /* ---- 오늘 밤 크림 후보 [등록] · 스페셜 케어 ---- */
      case 'cream-setup':
        openCreamSetup();
        break;
      case 'add-extra':
        openExtraSheet(null);
        break;
      case 'edit-extra': {
        var exEdit = null;
        nightExtras().forEach(function (x) { if (x.id === id) exEdit = x; });
        if (exEdit) openExtraSheet(exEdit);
        break;
      }
      case 'toggle-extra': {
        var exOne = null;
        nightExtras().forEach(function (x) { if (x.id === id) exOne = x; });
        if (exOne) extraToggle(exOne);
        break;
      }

      /* ---- 오늘 피부 체크 ---- */
      case 'skin-set':
        skinSet(el.getAttribute('data-k'), el.getAttribute('data-v'));
        break;

      /* ---- 화장품 고르기 (시트 안 제품명 입력칸) ---- */
      case 'pp-open': {
        var ppField = el.closest('.field');
        var ppList = ppField ? ppField.querySelector('.prod-pick') : null;
        if (ppList) ppList.hidden = !ppList.hidden;
        break;
      }
      case 'pp-take': {
        var ppF = el.closest('.field');
        var ppInput = ppF ? ppF.querySelector('[data-prod-input]') : null;
        var ppDrop = ppF ? ppF.querySelector('.prod-pick') : null;
        if (ppInput) ppInput.value = el.getAttribute('data-v') || '';
        if (ppDrop) ppDrop.hidden = true;
        break;
      }

      /* ---- 화장품 등록 시트의 종류·성분·언제 칩 ---- */
      case 'pf-kind':
      case 'pf-when': {
        var pfGroup = el.parentNode;
        Array.prototype.forEach.call(pfGroup.querySelectorAll('.pf-chip'), function (b) { b.classList.remove('on'); });
        el.classList.add('on');
        var hidden = pfGroup.parentNode ? pfGroup.parentNode.querySelector('input[type="hidden"]') : null;
        if (hidden) hidden.value = el.getAttribute('data-v') || '';
        break;
      }
      case 'pf-active': {
        var actField = el.closest('.field');
        var actInput = actField ? actField.querySelector('input[name="actives"]') : null;
        if (!actInput) break;
        var add = el.getAttribute('data-v') || '';
        var cur = String(actInput.value || '');
        var parts = cur.split('·').map(function (x) { return x.trim(); }).filter(Boolean);
        if (parts.indexOf(add) >= 0) parts = parts.filter(function (x) { return x !== add; });
        else parts.push(add);
        actInput.value = parts.join(' · ');
        el.classList.toggle('on', parts.indexOf(add) >= 0);
        break;
      }

      case 'reload-fortune':
        toast('새 소식을 받아 오는 중이에요…');
        loadFortune(true);
        refreshNewLive(true, function (ok) {
          if (ok) toast('날씨 · 뉴스 새로 받았어요');
          else toast('새 소식을 못 받았어요 · 잠시 뒤 다시');
        });
        break;

      case 'sheet-delete': {
        if (!activeSheet || !activeSheet.onDelete) break;
        var sheetDel = activeSheet.onDelete;
        askConfirm({
          text: activeSheet.deleteText || '삭제할까요?',
          ok: '삭제',
          tone: 'danger',
          ico: '🗑',
          onOk: function () { sheetDel(); closeSheet(); }
        });
        break;
      }
      default:
        break;
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form) return;
    if (form.id === 'ledger-form') {
      e.preventDefault();
      ledgerAdd(form);
      holdingReportsChanged();
      return;
    }
    if (form.id === 'day-note-form') {
      e.preventDefault();
      if (!daySheetDate) return;
      var titleEl = form.querySelector('[name=title]');
      var noteEl = form.querySelector('[name=note]');
      var startEl = form.querySelector('[name=start]');
      var endEl = form.querySelector('[name=end]');
      var colorEl = form.querySelector('[name=color]:checked');
      var customWrap = form.querySelector('.swatch-custom');
      var customInput = form.querySelector('#day-note-color-pick');
      var repeatEl = form.querySelector('[name=repeat]:checked');
      var title = titleEl ? String(titleEl.value || '').trim() : '';
      var memo = noteEl ? String(noteEl.value || '').trim() : '';
      var start = startEl ? String(startEl.value || '') : daySheetDate;
      var end = endEl ? String(endEl.value || '') : '';
      var color = colorEl ? colorEl.value : CAL_DEFAULT_COLOR;
      if (customWrap && customWrap.getAttribute('data-custom') === '1' && customInput) color = normCalColor(customInput.value);
      var repeat = repeatEl ? normCalRepeat(repeatEl.value) : 'none';
      if (!title) {
        toast('제목을 적어 주세요');
        return;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) {
        toast('시작일을 골라 주세요');
        return;
      }
      if (!end) end = start;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(end)) end = start;
      if (end < start) {
        toast('종료일이 시작일보다 빨라요');
        return;
      }
      /* 종료일은 시작일 다음 날부터 — 종료일을 비우면 그대로 하루 일정 */
      if (end !== start && end < dayKey(addDays(parseKey(start), 1))) {
        toast('종료일은 시작일 다음 날부터 고를 수 있어요');
        return;
      }
      color = normCalColor(color);

      var wasEdit = dayFormMode === 'edit' && !!calNoteById(dayFormId);
      if (wasEdit) {
        var editNote = calNoteById(dayFormId);
        editNote.title = title;
        editNote.note = memo;
        editNote.start = start;
        editNote.end = end;
        editNote.color = color;
        editNote.repeat = repeat;
        delete editNote.emoji;
      } else {
        state.calendarNotes.push({
          id: uid('cn-'), title: title, note: memo, start: start, end: end, color: color, repeat: repeat
        });
      }
      resetDayForm();
      save();
      rerender();
      toast(wasEdit ? '기록을 고쳤어요' : '달력에 기록했어요');
      return;
    }
    if (form.id === 'diet-weight-form') {
      e.preventDefault();
      var kgEl = form.querySelector('[name=kg]');
      var goalEl = form.querySelector('[name=goal]');
      var kgVal = parseFloat(String(kgEl ? kgEl.value : '').replace(',', '.'));
      var goalVal = parseFloat(String(goalEl ? goalEl.value : '').replace(',', '.'));
      var dd = dietOf();
      var detOpen = null;
      try { detOpen = form.closest('details'); } catch (e0) { detOpen = null; }
      var wasOpen = !!(detOpen && detOpen.open);
      if (isFinite(goalVal) && goalVal > 0 && goalVal < 300) dd.goal = Math.round(goalVal * 10) / 10;
      else if (!String(goalEl ? goalEl.value : '').trim()) dd.goal = 0;
      if (isFinite(kgVal) && kgVal > 0 && kgVal < 300) {
        weighSet(todayKey(), kgVal);
        save();
        paintDietZone();
        try { if (window.KH && KH.refreshPop) KH.refreshPop(); } catch (e5) { /* 무시 */ }
        try {
          var detAgain = document.querySelector('.pt-weight');
          if (detAgain) detAgain.open = wasOpen;
        } catch (e7) { /* 무시 */ }
        toast('오늘 체중을 ' + f1(kgVal) + 'kg으로 적었어요');
      } else {
        save();
        paintDietZone();
        try { if (window.KH && KH.refreshPop) KH.refreshPop(); } catch (e6) { /* 무시 */ }
        try {
          var detAgain2 = document.querySelector('.pt-weight');
          if (detAgain2) detAgain2.open = wasOpen;
        } catch (e8) { /* 무시 */ }
        toast(dd.goal ? '목표 체중을 ' + f1(dd.goal) + 'kg으로 저장했어요' : '체중을 적어 주세요');
      }
      return;
    }
    if (form.id === 'work-list-form') {
      e.preventDefault();
      workDraftExpire(); /* 1시간이 지났으면 기한 칸도 비우고 시작해요 */
      var wlPlatEl = form.querySelector('[name=platform]');
      var wlAmountEl = form.querySelector('[name=amount]');
      var wlTitleEl = form.querySelector('[name=title]');
      var wlCatEl = form.querySelector('[name=category]');
      var wlDueEl = form.querySelector('[name=due]');
      var wlInstaEl = form.querySelector('[name=insta]');
      var wlBlogEl = form.querySelector('[name=blog]');
      var wlGuideEl = form.querySelector('[name=guideline]');
      var wlInsta = !!(wlInstaEl && wlInstaEl.checked);
      var wlBlog = wlBlogEl ? !!wlBlogEl.checked : !wlInsta;
      var wlPlat = wlPlatEl ? String(wlPlatEl.value || '').replace(/\s+/g, ' ').trim().slice(0, 14) : '';
      var wlTitle = wlTitleEl ? String(wlTitleEl.value || '').replace(/\s+/g, ' ').trim().slice(0, 60) : '';
      var wlCategory = wlCatEl ? String(wlCatEl.value || '').replace(/\s+/g, ' ').trim().slice(0, 30) : '';
      var wlAmount = workAmountValue(wlAmountEl ? wlAmountEl.value : '');
      var wlDue = wlDueEl ? String(wlDueEl.value || '') : '';
      var wlGuide = wlGuideEl ? String(wlGuideEl.value || '').replace(/\r/g, '').trim().slice(0, 2000) : '';
      if (!wlTitle && wlCategory) { wlTitle = wlCategory; wlCategory = ''; }
      if (!wlTitle) {
        toast('제품명을 먼저 적어 주세요');
        return;
      }
      if (wlDue && !/^\d{4}-\d{2}-\d{2}$/.test(wlDue)) wlDue = '';
      if (!Array.isArray(state.workList)) state.workList = [];
      state.workList.push({
        id: uid('wl-'),
        platform: wlPlat,
        category: wlCategory,
        title: wlTitle,
        amount: wlAmount,
        insta: wlInsta,
        blog: wlBlog,
        guideline: wlGuide,
        text: workTextOf({ platform: wlPlat, title: wlTitle, amount: wlAmount }),
        due: wlDue, done: false, checkedAt: '', created: Date.now()
      });
      workDraft.platform = '';
      workDraft.amount = '';
      workDraft.category = '';
      workDraft.title = '';
      workDraft.insta = false;
      workDraft.blog = true;
      workDraft.guideline = '';
      /* 고른 기한은 그대로 남겨 연달아 등록할 수 있게 해요 (1시간 뒤 자동으로 비워짐) */
      if (workDraft.due) workDraft.dueAt = Date.now();
      save(); renderWork();
      toast(wlDue ? '리스트에 등록했어요 · 기한 빠른 순으로 놓을게요' : '리스트에 등록했어요 · 기한이 없어 맨 뒤에 있어요');
      return;
    }
    if (form.id === 'ai-key-form') {
      e.preventDefault();
      var picked = [];
      var bad = '';
      AI_SLOTS.forEach(function (s) {
        var inp = $('#ai-key-' + s.id);
        var v = cleanGeminiKey(inp ? inp.value : '');
        if (!v) return;   /* 빈 칸은 지금 키를 그대로 둬요 */
        var problem = s.kind === 'groq' ? groqKeyProblem(v) : geminiKeyProblem(v);
        if (problem && !bad) bad = s.label + ' · ' + problem;
        if (!problem) picked.push({ slot: s, key: v });
      });
      if (bad) { toast(bad); return; }
      if (!picked.length) { toast('바뀐 키가 없어요 · 저장할 칸에 키를 붙여 넣어 주세요'); return; }
      picked.forEach(function (it) { writeStoredKey(it.slot.store, it.key); });
      resetAiCheck();
      toast(picked.length + '개 키를 저장했어요 · 이 폰에만');
      refreshAI();
      checkGeminiKey();
      return;
    }
    if (form.id === 'gist-form') {
      e.preventDefault();
      var gistInput = $('#gist-token-input');
      gistConnect(gistInput ? gistInput.value : '');
      return;
    }
  });

  document.addEventListener('change', function (e) {
    var el = e.target.closest ? e.target.closest('[data-change]') : null;
    if (!el) return;
    var act = el.getAttribute('data-change');
    if (act === 'cream') {
      day().cream = el.value;
      save(); renderBeauty();
    }
  });

  /* 단톡방 입력 중인 글은 다시 그려도 남겨 둡니다 */
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'mbti-input') mbtiDraft = e.target.value;
  });

  /* 3번 방 메모 칸 — 적던 한 줄은 다시 그려도 남아 있게 */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var wnId = el.getAttribute('data-wn-input');
    if (wnId) wnDraft[wnId] = el.value;
  });

  /* 3번 방 메모 칸을 펼친 상태도 기억해요 (소재 칸의 글 메모 카드 포함) */
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d && d.tagName === 'DETAILS' && d.classList.contains('wn-card')) {
      var wnTxtId = d.getAttribute('data-wn-txt');
      if (wnTxtId) { setWnOpen('txt:' + wnTxtId, d.open); return; }
      var wnId = d.getAttribute('data-wn');
      if (wnId) setWnOpen(wnId, d.open);
    }
  }, true);

  /* 체크리스트에 적던 항목도 다시 그려도 남아 있게 */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var memoId = el.getAttribute('data-memo-input');
    if (memoId) memoDraft[memoId] = el.value;
  });

  /* 기록 폼: 시작일을 바꾸면 종료일은 '새 시작일 다음 날'부터 고를 수 있게 바로 맞춰요 */
  function syncDayNoteEndMin() {
    var startEl = $('#day-note-start');
    var endEl = $('#day-note-end');
    if (!startEl || !endEl) return;
    var sv = String(startEl.value || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(sv)) { endEl.removeAttribute('min'); return; }
    var next = dayKey(addDays(parseKey(sv), 1));
    endEl.setAttribute('min', next);
    /* 이미 고른 종료일이 새 시작일 다음 날보다 앞이면 그날로 옮겨 둬요 */
    if (endEl.value && endEl.value < next) endEl.value = next;
  }
  ['input', 'change'].forEach(function (evName) {
    document.addEventListener(evName, function (e) {
      var el = e.target;
      if (!el || el.id !== 'day-note-start') return;
      syncDayNoteEndMin();
    });
  });

  /* 기록 폼: 직접 고른 색(+)을 쓰면 칸칸이 선택은 풀리고, 칸칸이를 다시 고르면 직접 색은 꺼져요 */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.id !== 'day-note-color-pick') return;
    var wrap = el.closest ? el.closest('.swatch-custom') : null;
    var grid = el.closest ? el.closest('.swatch-grid') : null;
    if (wrap) {
      wrap.setAttribute('data-custom', '1');
      wrap.classList.add('on');
      wrap.style.background = el.value;
    }
    if (grid) {
      $all('input[name=color]', grid).forEach(function (r) { r.checked = false; });
    }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || el.type !== 'radio' || el.name !== 'color') return;
    var form = el.form;
    if (!form || form.id !== 'day-note-form') return;
    var wrap = form.querySelector('.swatch-custom');
    if (wrap) {
      wrap.setAttribute('data-custom', '0');
      wrap.classList.remove('on');
    }
  });

  /* 리스트에 적던 글과 기한은 다시 그려도 남아 있게 · 기한은 고른 시각을 적어 둬요 */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var form = el.form;
    if (!form || form.id !== 'work-list-form') return;
    if (el.name === 'platform') workDraft.platform = el.value;
    else if (el.name === 'amount') workDraft.amount = el.value;
    else if (el.name === 'category') workDraft.category = el.value;
    else if (el.name === 'title') workDraft.title = el.value;
    else if (el.name === 'insta') workDraft.insta = !!el.checked;
    else if (el.name === 'blog') workDraft.blog = !!el.checked;
    else if (el.name === 'guideline') workDraft.guideline = el.value;
    else if (el.name === 'due') { workDraft.due = el.value; workDraft.dueAt = Date.now(); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.form || el.form.id !== 'work-list-form') return;
    if (el.name === 'insta') { workDraft.insta = !!el.checked; return; }
    if (el.name === 'blog') { workDraft.blog = !!el.checked; return; }
    if (el.name !== 'due') return;
    workDraft.due = el.value;
    workDraft.dueAt = Date.now();
  });

  /* 3번 방 리스트 검색 — 글자를 칠 때마다 결과 영역(#work-list-results)만 다시 그려요.
     입력칸은 건드리지 않으므로 포커스가 남고 한글 조합도 끊기지 않아요. */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.id !== 'work-list-search') return;
    workSearch = el.value;
    if (e.isComposing) return; /* 조합 중에는 조합이 끝난 뒤 다시 그려요 */
    paintWorkResults();
  });
  document.addEventListener('compositionend', function (e) {
    var el = e.target;
    if (!el || el.id !== 'work-list-search') return;
    workSearch = el.value;
    paintWorkResults();
  });

  /* 메인 통합 검색 — 글자를 칠 때마다 결과만 다시 그려요 */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.id !== 'gsearch-input') return;
    gsQuery = el.value;
    if (e.isComposing) return;
    paintGsearch();
  });
  document.addEventListener('compositionend', function (e) {
    var el = e.target;
    if (!el || el.id !== 'gsearch-input') return;
    gsQuery = el.value;
    paintGsearch();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (gsEl && !gsEl.hidden) closeGsearch();
  });

  /* 체크리스트 항목 입력창에서 Enter → 항목 추가 */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !e.target || !e.target.getAttribute) return;
    var memoId = e.target.getAttribute('data-memo-input');
    if (!memoId) return;
    e.preventDefault();
    if (memoDraft[memoId] === undefined) memoDraft[memoId] = e.target.value;
    addMemoItem(memoId);
  });

  /* 메모장을 펼친 상태도 기억해요 · 3번 방 문구 접힘도 기억해요 */
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (!d || d.tagName !== 'DETAILS') return;
    if (d.classList.contains('memo-board')) {
      var memoId = d.getAttribute('data-memo');
      if (memoId) memoOpen[memoId] = d.open;
    } else if (d.classList.contains('phrase-acc')) {
      if (d.classList.contains('wn-card')) return;
      if (d.getAttribute('data-card') === 'phrases') setPhrasesOpen(d.open);
    }
  }, true);

  /* 3번 방 문구 머리줄의 ＋ 추가를 눌러도 접히지 않고 추가만 되게 */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('.phrase-acc > summary [data-act]') : null;
    if (el) e.preventDefault();
  }, true);

  /* 커스텀 체크리스트 — 적던 한 줄은 다시 그려도 남아 있게 */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var cbId = el.getAttribute('data-cbtext');
    if (cbId) cbDrafts[cbId] = el.value;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var cbId = el.getAttribute('data-cbtext');
    if (!cbId) return;
    e.preventDefault();
    cbItemAdd(cbId);
  });

  if (sheetForm) {
    sheetForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!activeSheet) return;
      var values = {};
      $all('[name]', sheetForm).forEach(function (el) {
        values[el.name] = el.type === 'checkbox' ? el.checked : el.value;
      });
      var fn = activeSheet.onSubmit;
      closeSheet();
      if (fn) fn(values);
    });
  }

  /* 시트의 제품명 입력칸 — 누르면 보유 화장품 목록이 열리고, 치면 걸러져요 */
  function prodDropOf(node) {
    var field = node && node.closest ? node.closest('.field') : null;
    return field ? field.querySelector('.prod-pick') : null;
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute || !t.getAttribute('data-prod-input')) return;
    var drop = prodDropOf(t);
    if (!drop || !drop.hidden) return;
    Array.prototype.forEach.call(drop.querySelectorAll('.pp-item'), function (b) { b.hidden = false; });
    drop.hidden = false;
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute || !t.getAttribute('data-prod-input')) return;
    var drop = prodDropOf(t);
    if (!drop) return;
    drop.hidden = false;
    var q = String(t.value || '').replace(/\s+/g, '').toLowerCase();
    Array.prototype.forEach.call(drop.querySelectorAll('.pp-item'), function (b) {
      var hay = String(b.textContent || '').replace(/\s+/g, '').toLowerCase();
      b.hidden = !!q && hay.indexOf(q) < 0;
    });
  });

  /* 창모드에서 키패드가 올라와도 입력칸이 가리지 않게 가운데로
     · 버튼·목록에 초점이 가면 화면이 튀어서 입력칸(input·textarea·select)만
     · 케톡 창(.vero-wrap)은 스크롤을 스스로 지키니 건너뛰어요 */
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('.sheet-wrap')) return;
    if (t.closest('.vero-wrap')) return;
    if (!/^(INPUT|TEXTAREA|SELECT)$/.test(String(t.tagName || '').toUpperCase())) return;
    window.setTimeout(function () {
      try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      catch (err) { try { t.scrollIntoView(); } catch (e2) { /* 무시 */ } }
    }, 260);
  });

  /* 다이어트 존 — 종료 버튼을 꾹 누르면(0.5초) 확인 모달이 떠요 */
  function fastEndBtn(e) {
    if (!e.target || !e.target.closest) return null;
    return e.target.closest('[data-press="fast-end"]');
  }
  document.addEventListener('pointerdown', function (e) {
    var btn = fastEndBtn(e);
    if (!btn) return;
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    fastHoldStart(btn);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (evName) {
    document.addEventListener(evName, function (e) {
      var btn = fastEndBtn(e);
      if (btn || fastHold.btn) fastHoldCancel();
    });
  });

  window.addEventListener('popstate', handlePopState);
  window.addEventListener('hashchange', function () {
    if (pendingPop > 0) return;
    if (hashSuppress) { hashSuppress = 0; return; }
    routeFromHash();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var confirmEl = $('#kk-confirm');
    if (confirmEl && !confirmEl.hidden) { closeAsk(false); return; }
    var chPopOpen = chPopEl();
    if (chPopOpen && !chPopOpen.hidden) { closeChPop(); return; }
    if (passportEl && !passportEl.hidden && !(activeSheet)) { closePassport(); return; }
    if (daySheetDate && daySheet && !daySheet.hidden) closeDayModal();
    else if (activeSheet) closeSheet();
  });

  /* 꾹 누르기 버튼은 키보드로도 쓸 수 있게 — Enter·Space면 바로 확인 모달 */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    var btn = fastEndBtn(e);
    if (!btn) return;
    e.preventDefault();
    askFastEnd();
  });

  /* 정원 블로그 글감 카드 — 꾹 누르면(약 470ms) 3번방 '반려견 글감' 등록 확인 */
  function topicCardEl(e) {
    if (!e.target || !e.target.closest) return null;
    return e.target.closest('[data-press="topic"]');
  }
  var topicHold = { timer: null, el: null, x: 0, y: 0 };
  function topicHoldCancel() {
    if (topicHold.timer) { window.clearTimeout(topicHold.timer); topicHold.timer = null; }
    if (topicHold.el) topicHold.el.classList.remove('holding');
    topicHold.el = null;
  }
  function topicHoldStart(card, e) {
    topicHoldCancel();
    topicHold.el = card;
    topicHold.x = Number(e.clientX) || 0;
    topicHold.y = Number(e.clientY) || 0;
    card.classList.add('holding');
    topicHold.timer = window.setTimeout(function () {
      var q = card.getAttribute('data-q') || '';
      topicHoldCancel();
      try { if (navigator.vibrate) navigator.vibrate(22); } catch (err) { /* 무시 */ }
      if (q) askBlogTopic(q);
    }, 470);
  }
  document.addEventListener('pointerdown', function (e) {
    var card = topicCardEl(e);
    if (!card) return;
    if (e.button !== undefined && e.button !== 0) return;
    topicHoldStart(card, e);
  });
  document.addEventListener('pointermove', function (e) {
    if (!topicHold.el) return;
    var dx = Math.abs((Number(e.clientX) || 0) - topicHold.x);
    var dy = Math.abs((Number(e.clientY) || 0) - topicHold.y);
    if (dx > 12 || dy > 12) topicHoldCancel();
  });
  ['pointerup', 'pointercancel'].forEach(function (evName) {
    document.addEventListener(evName, function () { if (topicHold.el) topicHoldCancel(); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    var card = topicCardEl(e);
    if (!card) return;
    e.preventDefault();
    var q = card.getAttribute('data-q') || '';
    if (q) askBlogTopic(q);
  });

  /* ---------------------------------------------------------
     17. 자정 리셋 · 날짜 감시
  --------------------------------------------------------- */
  var midnightTimer = null;

  function checkDayChange() {
    var k = todayKey();
    if (k !== currentDay) {
      currentDay = k;
      day();
      purgeWorkList();
      save();
      /* 자정을 넘기면 가계부 달력의 오늘 표시·날짜별 지출도 새로 그려요 */
      ledgerDayFocus = todayKey();
      rerender();
      ensureNewLiveToday();
      if (ledgerEl && !ledgerEl.hidden) renderLedger();
    }
  }

  function scheduleMidnight() {
    if (midnightTimer) window.clearTimeout(midnightTimer);
    var now = new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    next.setDate(next.getDate() + 1);
    next.setMilliseconds(1200);
    var ms = next - now;
    midnightTimer = window.setTimeout(function () {
      checkDayChange();
      scheduleMidnight();
    }, Math.max(1500, Math.min(ms, 2147483000)));
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) checkDayChange();
  });
  window.addEventListener('focus', checkDayChange);

  /* ---------------------------------------------------------
     18. ☁️ 기기 동기화 — GitHub 비공개(Secret) Gist
     · 토큰은 이 기기의 localStorage에만 두고, 페이지·저장소에는 절대 넣지 않아요.
     · 데이터도 비공개 Gist에만 올라가고, 토큰 없는 사람은 볼 수 없어요.
  --------------------------------------------------------- */
  var GIST_FILE = 'kerokingdom-sync-data.json';
  var GIST_DESC = 'kerokingdom sync data';
  var GIST_TOKEN_KEY = 'kk-gist-token-v1';
  var GIST_ID_KEY = 'kk-gist-id-v1';
  var GIST_LOGIN_KEY = 'kk-gist-login-v1';
  var GIST_STAMP_KEY = 'kk-gist-local-stamp-v1';
  var GIST_AT_KEY = 'kk-gist-synced-at-v1';
  /* Gist 서버가 매긴 revision(updated_at) — 이 기기가 마지막으로 맞춘 원격 상태.
     기기 시계끼리 비교하지 않고 서버 시각으로만 비교해요. */
  var GIST_BASE_KEY = 'kk-gist-base-v1';
  /* 마지막으로 Gist와 맞춘 내용의 지문 — 곁저장(읽음·날짜 넘김)으로 "내가 고쳤다"가 되지 않게 */
  var GIST_SIG_KEY = 'kk-gist-sig-v1';
  /* 이 기기에서 방금 저장한 내용을 지키는 시각 — 이 시각 전에는 자동으로 원격 내용을 앉히지 않아요 */
  var GIST_KEEP_KEY = 'kk-gist-keep-local-v1';
  var GIST_KEEP_LOCAL_MS = 10 * 60 * 1000;
  /* 내가 고친 뒤 이 시간 동안은 자동으로 원격 내용을 앉히지 않아요 */
  var GIST_EDIT_GUARD_MS = 3 * 60 * 1000;
  var GIST_API = 'https://api.github.com';
  var GIST_TOKEN_URL = 'https://github.com/settings/tokens/new?scopes=gist&description=kerokingdom-sync';
  /* 기기 사이에 옮기는 값 — 단톡방 대화(mbtiChat)는 이 기기에만 남겨요 */
  var SYNC_KEYS = ['tasks', 'dailyChecks', 'routineUpload', 'routineTasks', 'routineSeeded261220', 'routines', 'specials', 'products', 'cosmetics', 'days', 'weeks',
    'quads', 'ddays', 'ddayOrder', 'phrases', 'officeListMemo', 'alarms', 'prompts', 'wnOrder', 'memos', 'calendarNotes', 'workList', 'anchor', 'quoteIndex', 'ideaBoard',
    'workNotes', 'migratedWorkNotes', 'petPassport', 'diet', 'migratedBeautyV4', 'sleep', 'timers', 'ledger', 'ledgerBots', 'diy', 'challenge', 'holding',
    'bucketGoals', 'fortuneDraw',
    'titles', 'migratedChallenge261220', 'uploadCal', 'uploadCalSeeded261222',
    'nightCreams', 'nightExtras', 'extraUse', 'skinCheck', 'skinLog', 'migratedNesipic', 'migratedProdInfo', 'migratedMist261217',
    'migratedV2', 'migratedXmas2026', 'migratedChecklists', 'migratedManualOrder', 'officeV2'];
  /* 사용량(USAGE_KEY)은 이 기기가 오늘 부른 횟수라 기기마다 따로 세요 — 동기화하지 않아요 */

  var gist = {
    token: '', id: '', login: '', stamp: '', at: '', base: '', checkedAt: 0,
    panelOpen: false, busy: false, applying: false, pushing: false, pushAgain: false, pushPromise: null, saveBusy: false,
    /* dirty — 이 기기에서 고쳤는데 아직 Gist에 안 올라간 상태.
       올리기 전에는 Gist 내용으로 이 기기를 절대 덮어쓰지 않아요. */
    dirty: false, dirtyAt: 0, flushedAt: 0, baseSig: '', checkedAt: 0, graceUntil: 0,
    keepLocalUntil: 0, localSavedAt: 0, bootNoiseSig: '',
    state: '', text: '', timer: null
  };

  function gistLoadCfg() {
    try {
      gist.token = window.localStorage.getItem(GIST_TOKEN_KEY) || '';
      gist.id = window.localStorage.getItem(GIST_ID_KEY) || '';
      gist.login = window.localStorage.getItem(GIST_LOGIN_KEY) || '';
      gist.stamp = window.localStorage.getItem(GIST_STAMP_KEY) || '';
      gist.at = window.localStorage.getItem(GIST_AT_KEY) || '';
      gist.base = window.localStorage.getItem(GIST_BASE_KEY) || '';
      gist.baseSig = window.localStorage.getItem(GIST_SIG_KEY) || '';
      gist.keepLocalUntil = Number(window.localStorage.getItem(GIST_KEEP_KEY)) || 0;
    } catch (e) { /* 무시 */ }
  }
  function gistSaveCfg() {
    try {
      var LS = window.localStorage;
      if (gist.token) LS.setItem(GIST_TOKEN_KEY, gist.token); else LS.removeItem(GIST_TOKEN_KEY);
      if (gist.id) LS.setItem(GIST_ID_KEY, gist.id); else LS.removeItem(GIST_ID_KEY);
      if (gist.login) LS.setItem(GIST_LOGIN_KEY, gist.login); else LS.removeItem(GIST_LOGIN_KEY);
      if (gist.stamp) LS.setItem(GIST_STAMP_KEY, gist.stamp); else LS.removeItem(GIST_STAMP_KEY);
      if (gist.at) LS.setItem(GIST_AT_KEY, gist.at); else LS.removeItem(GIST_AT_KEY);
      if (gist.base) LS.setItem(GIST_BASE_KEY, gist.base); else LS.removeItem(GIST_BASE_KEY);
      /* 지문(baseSig)보다 먼저 적어 둬요 — 지문이 커서 저장 공간이 모자라도 이 값은 남게 */
      if (gist.keepLocalUntil) LS.setItem(GIST_KEEP_KEY, String(gist.keepLocalUntil)); else LS.removeItem(GIST_KEEP_KEY);
      if (gist.baseSig) LS.setItem(GIST_SIG_KEY, gist.baseSig); else LS.removeItem(GIST_SIG_KEY);
    } catch (e) { /* 무시 */ }
  }
  function gistOn() { return !!(gist.token && gist.id); }

  function gistHttpError(status, msg) {
    var m = String(msg || '');
    if (status === 401) return '토큰이 올바르지 않아요 · 새 토큰을 다시 넣어 주세요';
    if (status === 403) {
      return m.toLowerCase().indexOf('rate limit') >= 0
        ? 'GitHub 요청 한도를 넘었어요 · 조금 뒤 다시 시도해 주세요'
        : '권한이 없어요 · 토큰에 gist 권한이 들어 있는지 확인해 주세요';
    }
    if (status === 404) return 'Gist를 찾을 수 없어요 · 지워졌다면 연결을 해제하고 다시 연결해 주세요';
    if (status === 422) return 'Gist 저장이 거부됐어요 · 잠시 뒤 다시 시도해 주세요';
    return (m || 'GitHub에서 오류가 났어요') + ' (' + status + ')';
  }

  /* 오류 인턴에게 알려요 — holding.js가 없거나 아직 안 떴으면 그냥 넘어가요 */
  function khBug(source, message, where) {
    try { if (window.KH && KH.reportBug) KH.reportBug({ source: source, message: message, where: where }); } catch (e) { /* 무시 */ }
  }

  /* 2026-12-15 — 케로왕국 전체의 시스템 오류(window.onerror · unhandledrejection)를
     버그봇 개인톡으로 바로 보내요. 같은 오류가 몰려도 holding 쪽에서 15초·10분 기준으로 묶어요. */
  window.addEventListener('error', function (e) {
    try {
      var msg = String((e && e.message) || '');
      if (!msg || /ResizeObserver loop|Script error\.?$/i.test(msg)) return;
      var file = String((e && e.filename) || '');
      var where = file ? (file.split('/').pop() + (e.lineno ? ':' + e.lineno : '')) : '화면';
      khBug('화면 오류', msg, where);
    } catch (x) { /* 무시 */ }
  });
  window.addEventListener('unhandledrejection', function (e) {
    try {
      var r = e && e.reason;
      var msg = String((r && (r.message || r)) || '');
      if (!msg) return;
      if (r && (r.aborted || r.timeout)) return;          /* 중지·시간 초과는 오류가 아니에요 */
      if (/no-key|all-failed|^empty/.test(msg)) return;    /* 키 없음·빈 답은 버그봇 쪽에서 따로 처리해요 */
      khBug('약속 오류', msg, String((r && r.provider) || '앱'));
    } catch (x) { /* 무시 */ }
  });

  function gistApi(path, opts) {    opts = opts || {};
    var headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + gist.token,
      'X-GitHub-Api-Version': '2022-11-28'
    };
    if (opts.body) headers['Content-Type'] = 'application/json';
    return fetch(GIST_API + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      cache: 'no-store'
    }).then(function (res) {
      if (res.ok) return res.json();
      return res.text().then(function (raw) {
        var msg = '';
        try { msg = JSON.parse(raw || '{}').message || ''; } catch (e) { msg = ''; }
        var err = new Error(gistHttpError(res.status, msg));
        err.status = res.status;
        throw err;
      });
    });
  }

  /* 2026-12-22 — 체험단 × 숨김 목록(kero_camp_hidden:<key>)도 Gist로 옮겨요
     · payload.campHidden = 키 배열(정렬·중복 제거) · 기기끼리 합집합(union)으로만 더해요 (덮어써서 지우지 않아요) */
  var GIST_CAMP_HIDDEN_PREFIX = 'kero_camp_hidden:';
  function gistCampHiddenLocal() {
    var out = [], seen = {};
    try {
      var LS = window.localStorage;
      for (var i = 0; i < LS.length; i++) {
        var k = LS.key(i);
        if (!k || k.indexOf(GIST_CAMP_HIDDEN_PREFIX) !== 0) continue;
        var key = k.slice(GIST_CAMP_HIDDEN_PREFIX.length);
        if (!key || seen[key] || LS.getItem(k) !== '1') continue;
        seen[key] = 1; out.push(key);
      }
    } catch (e) { /* 무시 */ }
    out.sort();
    return out;
  }
  function gistCampHiddenUnion(a, b) {
    var seen = {}, out = [];
    (Array.isArray(a) ? a : []).concat(Array.isArray(b) ? b : []).forEach(function (v) {
      var s = String(v == null ? '' : v).trim();
      if (!s || seen[s]) return;
      seen[s] = 1; out.push(s);
    });
    out.sort();
    return out;
  }
  /* 원격·합집합 목록을 이 기기 숨김에 더해요 — 기존 로컬 숨김은 절대 지우지 않고, 새로 더한 키 수를 돌려줘요 */
  function gistCampHiddenApply(list) {
    var added = 0;
    (Array.isArray(list) ? list : []).forEach(function (v) {
      var s = String(v == null ? '' : v).trim();
      if (!s) return;
      try {
        if (window.localStorage.getItem(GIST_CAMP_HIDDEN_PREFIX + s) !== '1') {
          window.localStorage.setItem(GIST_CAMP_HIDDEN_PREFIX + s, '1');
          added++;
        }
      } catch (e) { /* 무시 */ }
    });
    return added;
  }
  /* 원격 Gist에 이미 들어 있는 campHidden — 못 읽으면 null (이 기기 목록만으로 올려요) */
  function gistRemoteCampHidden() {
    return gistFetchMeta().then(function (out) {
      var p = out && out.payload;
      return (p && Array.isArray(p.campHidden)) ? p.campHidden : [];
    }).catch(function () { return null; });
  }
  function gistPayload(stamp, campHidden) {
    var data = {};
    /* null은 "아직 안 만든 칸"이지 "지운 칸"이 아니에요 — 다른 기기의 내용을 지우지 않게 빼요 */
    SYNC_KEYS.forEach(function (k) { if (state[k] !== undefined && state[k] !== null) data[k] = state[k]; });
    return { app: 'kerokingdom', version: 1, updatedAt: stamp || new Date().toISOString(), data: data,
      campHidden: gistCampHiddenUnion(gistCampHiddenLocal(), campHidden || []) };
  }
  function gistStampOf(g) { return String((g && (g.updated_at || g.updatedAt)) || ''); }
  /* 지금 이 기기의 데이터만(시각 빼고) 글자로 — 마지막으로 맞춘 내용과 같은지 비교할 때 써요
     · 대화 읽음(readAt)·안 읽음 배지·봇 알림 기록은 '곁저장'이라 빼요.
       폰에서 케톡을 읽기만 해도 이 기기가 '고쳤다'고 판단해 남의 새 내용을 덮어쓰면 안 되니까요. */
  function gistDataJson() {
    try { return gistDataSigOf(gistPayload('').data || {}); } catch (e) { return ''; }
  }
  function gistDataSigOf(data) {
    try {
      var d = data || {};
      var h = d.holding;
      if (h && typeof h === 'object') {
        var c = {};
        Object.keys(h).forEach(function (k) { c[k] = h[k]; });
        delete c.readAt; delete c.unread; delete c.aiSeen; delete c.bugSeen;
        d.holding = c;
      }
      return JSON.stringify(d);
    } catch (e) { return ''; }
  }
  /* 정말로 바뀐 게 있는가 — 읽음 표시·날짜 넘김 같은 곁저장으로만 "내가 고쳤다"가 되지 않게 */
  function gistLocalUnchanged() {
    if (!gist.baseSig) return false;
    var cur = gistDataJson();
    return !!cur && cur === gist.baseSig;
  }

  /* 원격 내용을 이 기기에 앉히고 다시 그려요 (로컬 저장 → 다시 읽어 정리)
     · force 가 아니면 작업 중·입력 중·방금 저장한 뒤에는 절대 앉히지 않아요.
       (내가 저장한 것이 원격의 엇갈린 내용으로 덮어써지지 않게) */
  function gistApplyRemote(payload, rev, force) {
    if (!force) {
      if (gistWorkBusy()) return false;
      if (gistUserTyping()) return false;
      if (gist.keepLocalUntil && Date.now() < gist.keepLocalUntil) return false;
    }
    var data = (payload && payload.data) || {};
    /* 체험단 × 숨김 목록(campHidden) — 원격 목록을 이 기기에 합집합으로 더해요 (이 기기 숨김은 그대로) */
    try { gistCampHiddenApply((payload && payload.campHidden) || []); } catch (eCH) { /* 무시 */ }
    var remoteMigrated = !!data.migratedBeautyV4;
    var holdBefore = state.holding;
    /* 받은 칸만 갈아 끼워요 — null·빠진 칸은 이 기기 것을 그대로 둡니다 */
    SYNC_KEYS.forEach(function (k) { if (data[k] !== undefined && data[k] !== null) state[k] = data[k]; });
    /* 읽음 표시는 이 기기가 더 최근에 읽었으면 그대로 둬요 */
    mergeHoldingReadAt(state.holding, holdBefore);
    /* 예전 형식으로 올라간 동기화본도 한 번은 새 14종·루틴으로 맞춰요
       · 올라와 있는 사본에 migratedBeautyV4 표시가 없거나 이 기기가 아직이면
         내용 비교 없이 무조건 갈아 끼워요. (한 번 맞추면 표시가 동기화돼요) */
    if (!remoteMigrated || !state.migratedBeautyV4) applyBeautyV4(state);
    /* 예전 동기화본(글감 소재가 4번 방에 있던 시절)을 불러오면 3번 방으로 한 번 더 옮겨요 */
    if (!data.migratedWorkNotes) state.migratedWorkNotes = false;
    gist.applying = true;
    ttCelebMute++;
    try {
      save();
      state = loadState();
    } finally {
      ttCelebMute--;
      gist.applying = false;
    }
    currentDay = todayKey();
    day();
    /* 다른 기기에서 올린 동기화본에 아직 오피스 합치기가 없으면 한 번 더 */
    if (!(data['officeV2'])) officeTabMigrate(true);
    rerender();
    /* 가계부·CALCULATE 서랍처럼 방 안에서 따로 그리는 화면도 바로 새 값으로 */
    try { if (window.KH && KH.paintDeptPanels) KH.paintDeptPanels(); } catch (e) { /* 무시 */ }
    if (rev) gist.base = String(rev);
    gist.dirty = false;
    var rs = String((payload && payload.updatedAt) || '');
    if (rs) { gist.at = rs; gist.stamp = rs; }
    gist.baseSig = gistDataJson();
    gist.graceUntil = Date.now() + 6000;
    gist.bootNoiseSig = '';
    gistSaveCfg();
    /* 받은 내용을 화면 곳곳에 바로 다시 그려요 (팝업·상단바·케톡까지) */
    try { if (typeof kkPopRepaint === 'function') kkPopRepaint(); } catch (e4) { /* 무시 */ }
    /* 체험단 탭이 열려 있으면 숨김 목록을 반영해 바로 다시 그려요 */
    try { if (kkPopKind === 'work-camp') kkPopRender(); } catch (e4b) { /* 무시 */ }
    try { if (window.KH && KH.paintTopBar) KH.paintTopBar(); } catch (e5) { /* 무시 */ }
    try { if (window.KH && KH.paintUsageWins) KH.paintUsageWins(); } catch (e6) { /* 무시 */ }
    try { if (window.KH && KH.renderTalk) KH.renderTalk(); } catch (e7) { /* 무시 */ }
    try { owCatsPaint(); } catch (e8) { /* 무시 */ }
    return true;
  }

  /* 이 기기가 마지막으로 맞춘 상태와 다른 원격 상태면 "새 내용"이에요
     · base가 있으면 Gist 서버 revision으로만 비교 (기기 시계 차이 무관)
     · 이 업데이트 전에 맞춰 둔 기기는 마지막으로 본 updatedAt과 비교 */
  function gistRemoteIsNew(out) {
    var rev = String((out && out.rev) || '');
    if (gist.base && rev) return rev !== gist.base;
    var remote = String((out && out.payload && out.payload.updatedAt) || '');
    if (!gist.at) return true;
    return remote !== gist.at;
  }
  /* 이 기기에 아직 안 올라간, Gist보다 새 수정이 있는지 (앱을 다시 열어도 지키도록 시각으로 비교) */
  function gistLocalIsNewer(out) {
    var local = String(gist.stamp || '');
    var remote = String((out && out.payload && out.payload.updatedAt) || '');
    if (!local || !remote) return false;
    return local > remote;
  }

  /* Gist 한 번 읽기 — 내용과 서버 revision을 같이 돌려줘요 (캐시는 무조건 건너뜀) */
  function gistFetchMeta() {
    return gistApi('/gists/' + gist.id + '?_=' + Date.now()).then(function (g) {
      var file = g && g.files ? g.files[GIST_FILE] : null;
      if (!file) throw new Error('동기화 파일(' + GIST_FILE + ')이 없어요');
      var rev = gistStampOf(g);
      if (file.content && !file.truncated) return { payload: JSON.parse(file.content), rev: rev };
      if (!file.raw_url) throw new Error('Gist 내용을 읽지 못했어요');
      var raw = file.raw_url + (file.raw_url.indexOf('?') < 0 ? '?' : '&') + '_=' + Date.now();
      return fetch(raw, { cache: 'no-store' }).then(function (res) {
        if (!res.ok) throw new Error('Gist 내용을 읽지 못했어요 (' + res.status + ')');
        return res.text();
      }).then(function (txt) { return { payload: JSON.parse(txt), rev: rev }; });
    }).then(function (out) {
      if (!out.payload || typeof out.payload !== 'object' || !out.payload.data) throw new Error('동기화 파일 형식이 달라요');
      return out;
    });
  }
  function gistFetchPayload() {
    return gistFetchMeta().then(function (out) { return out.payload; });
  }

  /* 2026-12-17 — 없앤 냉장고가 Gist에 남긴 파일(kerokingdom-fridge-*)을
     ↑ 저장이 끝난 뒤 조용히 한 번 지워요. 동기화 본체(kerokingdom-sync-data.json)는 건드리지 않아요.
     · 본체 저장이 먼저 끝난 다음에 따로 지우므로, 이 정리가 실패해도 저장은 그대로 남아요. */
  var GIST_FRIDGE_CLEAR_KEY = 'kk-fridge-gist-cleared-v1';
  function gistFridgeCleared() {
    try { return window.localStorage.getItem(GIST_FRIDGE_CLEAR_KEY) === '1'; } catch (e0) { return true; }
  }
  function gistFridgeClearMark() {
    try { window.localStorage.setItem(GIST_FRIDGE_CLEAR_KEY, '1'); } catch (e1) { /* 무시 */ }
  }
  function gistFridgeClearRemote() {
    if (gistFridgeCleared() || !gistOn()) return;
    gistApi('/gists/' + gist.id + '?_=' + Date.now()).then(function (g) {
      var names = Object.keys((g && g.files) || {}).filter(function (n) {
        return String(n).indexOf('kerokingdom-fridge-') === 0;
      });
      if (!names.length) { gistFridgeClearMark(); return; }
      var files = {};
      names.forEach(function (n) { files[n] = null; });
      return gistApi('/gists/' + gist.id, { method: 'PATCH', body: { files: files } }).then(function () {
        gistFridgeClearMark();
      });
    }).catch(function () { /* 다음 저장 때 다시 */ });
  }

  function gistPush(silent) {
    if (!gistOn()) return Promise.resolve(false);
    /* 저장이 겹치지 않게 — 올리는 중에 또 바뀌면 끝난 뒤 한 번 더 올려요 */
    if (gist.pushing) { gist.pushAgain = true; return Promise.resolve(false); }
    gist.pushing = true;
    if (!silent) {
      gist.busy = true;
      gist.state = 'wait';
      gist.text = '비공개 Gist에 저장하는 중…';
      renderGistPanel();
    }
    var stamp = new Date().toISOString();
    /* 올리기 전에 원격의 campHidden을 먼저 읽어 이 기기 목록과 합집합으로 합쳐요
       — 다른 기기에서 숨긴 것을 이 기기 저장이 덮어써서 날리지 않게 */
    var pr = gistRemoteCampHidden().then(function (remoteHidden) {
      var mergedHidden = gistCampHiddenUnion(gistCampHiddenLocal(), remoteHidden || []);
      var body = { description: GIST_DESC, files: {} };
      var sentContent = '';
      var sentSig = '';
      try {
        var sentPayload = gistPayload(stamp, mergedHidden);
        sentContent = JSON.stringify(sentPayload);
        sentSig = gistDataSigOf(sentPayload.data);
      } catch (e0) { sentContent = ''; sentSig = ''; }
      body.files[GIST_FILE] = { content: sentContent };
      return gistApi('/gists/' + gist.id, { method: 'PATCH', body: body }).then(function (g) {
      gist.pushing = false;
      gist.dirty = false;
      gist.stamp = stamp;
      gist.at = stamp;
      /* 방금 올린 revision을 이 기기의 기준으로 — 다음에 제 것을 다시 내려받지 않게 */
      var rev = gistStampOf(g);
      if (rev) gist.base = rev;
      /* 방금 올린 내용을 기준으로 적어 둬요 — 올리는 사이 더 고쳤으면 다시 dirty */
      try { gist.baseSig = sentSig || gistDataJson(); } catch (e9) { /* 무시 */ }
      gist.checkedAt = Date.now();
      gist.dirty = false;
      /* 방금 저장한 내용은 10분 동안 이 기기가 우선이에요 — 원격의 엇갈린 내용으로 덮어쓰지 않아요 */
      gist.keepLocalUntil = Date.now() + GIST_KEEP_LOCAL_MS;
      gist.localSavedAt = Date.now();
      gistSaveCfg();
      try { if (gistSigCheck()) gist.dirty = true; } catch (e10) { /* 무시 */ }
      gistSaveCfg();
      gist.busy = false;
      gist.state = 'ok';
      gist.text = '비공개 Gist에 저장했어요 · ' + gistClock(stamp);
      renderGistPanel();
      if (!silent) toast('☁️ Gist에 저장했어요');
      /* 합집합으로 올린 숨김 목록을 이 기기에도 반영해요 (원격에만 있던 키) */
      try {
        if (gistCampHiddenApply(mergedHidden) && kkPopKind === 'work-camp') kkPopRender();
      } catch (eCH2) { /* 무시 */ }
      /* 본체 저장이 끝난 뒤에만 냉장고 흔적을 지워요 — 실패해도 방금 저장은 그대로 */
      try { gistFridgeClearRemote(); } catch (eF) { /* 무시 */ }
      if (gist.pushAgain) { gist.pushAgain = false; gistPush(true); }
      return true;
    });
    }).catch(function (err) {
      gist.pushing = false;
      gist.busy = false;
      gist.pushAgain = false;
      /* 연결이 잠깐 끊긴 것(Failed to fetch·타임아웃·5xx)은 오류로 보고하지 않고
         조용히 한 번 더 시도해요. 그래도 안 되면 그때 인턴에게 알려요. */
      if (gistTransient(err)) {
        gist.state = 'wait';
        gist.text = '연결을 기다리는 중 · 다음에 다시 올려요';
        renderGistPanel();
        return false;
      }
      gist.state = 'fail';
      gist.text = gistTroubleText(err);
      renderGistPanel();
      if (!silent) toast(gist.text);
      khBug('동기화', gist.text, 'Gist 저장');
      return false;
    });
    /* 지금 올라가는 중인 약속 — 상단 '저장'이 끝나기를 기다릴 때 써요 */
    gist.pushPromise = pr;
    pr.then(function () { if (gist.pushPromise === pr) gist.pushPromise = null; });
    return pr;
  }

  /* 앱이 화면에 없거나(hidden) 오프라인이면 fetch 를 보내지 않아요 —
     모바일에서 앱을 내리면 'Failed to fetch' 가 나기 때문이에요. */
  function gistPaused() {
    try { if (document.visibilityState === 'hidden') return true; } catch (e) { /* 무시 */ }
    try { if (navigator.onLine === false) return true; } catch (e) { /* 무시 */ }
    return false;
  }
  /* 연결 문제로 다시 해 볼 만한 오류인지 (상태 코드가 없으면 네트워크 오류) */
  function gistTransient(err) {
    var st = err && err.status;
    if (!st) return true;
    return st === 408 || st === 429 || st >= 500;
  }
  function gistTroubleText(err) {
    var msg = (err && err.message) || '동기화에 실패했어요';
    if (!(err && err.status)) return msg + ' · 연결을 확인해 주세요';
    return msg;
  }
  /* 2026-12-17 — 자동으로 맞추던 길은 모두 없앴어요.
     Gist와 주고받는 것은 상단 ↑ 저장(올리기)·↓ 내려받기 두 버튼을 직접 눌렀을 때뿐이에요.
     (앱 열기·화면 복귀·1시간 간격·창 닫기에서는 아무것도 하지 않아요) */

  /* 돌고 있는 작업(워크 파이프라인)이 있으면 Gist 내용으로 화면·상태를 갈아 끼우지 않아요
     — 갈아 끼우면 진행 중인 단계 결과가 사라져요 */
  function gistWorkBusy() {
    try {
      if (window._wkBusy) return true;
      if (window.KH && KH.workBusy && KH.workBusy()) return true;
    } catch (e) { /* 무시 */ }
    return false;
  }

  /* 글자를 치고 있으면 화면을 다시 그리지 않아요 (입력하던 값이 날아가요) */
  function gistUserTyping() {
    try {
      var el = document.activeElement;
      if (!el || !el.tagName) return false;
      var tag = String(el.tagName).toUpperCase();
      if (tag === 'INPUT') {
        var t = String(el.type || 'text').toLowerCase();
        return t !== 'checkbox' && t !== 'radio' && t !== 'button' && t !== 'submit' && t !== 'file' && t !== 'range';
      }
      return tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable === true;
    } catch (e) { return false; }
  }
  function gistHoldOff() { return gistWorkBusy() || gistUserTyping(); }

  function gistQueuePush() {
    /* 2026-12-17 — Gist로 저절로 올리지 않아요. 예약만 비워 둡니다 (올리기는 상단 ↑ 저장). */
    if (gist.timer) { window.clearTimeout(gist.timer); gist.timer = null; }
  }

  /* 자리 옮기기처럼 바로 굳혀야 하는 저장 — 이 기기에만 바로 저장해요 (Gist는 ↑ 저장에서) */
  function kkSaveLayout() {
    save();
  }

  /* 저장할 때마다 — 이 기기에 저장하고, 올릴 것이 있다고 표시만 해 둬요 (Gist로는 ↑ 저장에서)
     · 2026-12-08: 진짜 내용이 바뀌었는지(지문 비교)를 보고 dirty를 정해요.
       앱을 열며 생기는 곁저장(오늘 날짜 칸 만들기·읽음 표시)은 dirty가 아니에요. */
  var gistSigT = 0;
  function gistLocalChanged() {
    if (gist.applying) return;
    gist.stamp = new Date().toISOString();
    gist.localSavedAt = Date.now();
    try { window.localStorage.setItem(GIST_STAMP_KEY, gist.stamp); } catch (e) { /* 무시 */ }
    gistSigSoon();
    if (!gistOn()) return;
    gistQueuePush();
  }
  function gistSigSoon() {
    if (gistSigT) return;
    gistSigT = window.setTimeout(function () {
      gistSigT = 0;
      try { gistSigCheck(); } catch (e) { /* 무시 */ }
    }, 700);
  }
  /* 지금 내용과 마지막으로 맞춘 내용을 비교해 dirty를 정해요 */
  function gistSigCheck() {
    var cur = gistDataJson();
    if (!cur) return false;
    /* 앱을 열거나 Gist 내용을 받은 직후 — 화면을 그리며 채우는 기본값(오늘 칸·부서 이름 등)은
       '내가 고친 것'이 아니에요. 처음 한 번은 지금 상태를 기준으로 적어 두고,
       그 뒤에 바뀐 게 있으면 내가 고친 것으로 봐요 (접속 직후 수정이 묻히지 않게). */
    if (gist.graceUntil && Date.now() < gist.graceUntil) {
      if (!gist.bootNoiseSig) gist.bootNoiseSig = cur;
      if (cur === gist.bootNoiseSig) {
        gist.baseSig = cur;
        gistSaveCfg();
        return false;
      }
      if (!gist.dirty) { gist.dirty = true; gist.dirtyAt = Date.now(); }
      return true;
    }
    if (!gist.baseSig) {
      /* 처음 한 번은 지금 상태를 기준으로 적어 둬요 */
      gist.baseSig = cur;
      gistSaveCfg();
      return false;
    }
    if (cur === gist.baseSig) return false;
    if (!gist.dirty) { gist.dirty = true; gist.dirtyAt = Date.now(); }
    /* 방금 내가 고친 내용이 원격의 엇갈린 내용으로 덮어써지지 않도록 잠깐 지켜 줘요 */
    gist.keepLocalUntil = Math.max(Number(gist.keepLocalUntil) || 0, Date.now() + GIST_EDIT_GUARD_MS);
    gistSaveCfg();
    return true;
  }
  /* 아직 Gist로 안 올라간 진짜 수정이 있는가 */
  function gistHasUnpushed() {
    try { gistSigCheck(); } catch (e) { /* 무시 */ }
    return !gistLocalUnchanged();
  }

  /* Ctrl+S · Cmd+S — 브라우저의 '페이지 저장' 창 대신 수동 저장을 해요 */
  document.addEventListener('keydown', function (e) {
    if (!e || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (String(e.key || '').toLowerCase() !== 's') return;
    try { e.preventDefault(); } catch (e2) { /* 무시 */ }
    gistSaveNow();
  });

  /* 상단 '저장' 버튼의 진행 표시 — 다시 그려진 버튼까지 함께 켜고 꺼요 */
  function gistSaveBusy(on) {
    gist.saveBusy = !!on;
    try {
      var btns = document.querySelectorAll('.po-save-btn');
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('is-busy', !!on);
        if (on) { btns[i].setAttribute('aria-busy', 'true'); btns[i].disabled = true; }
        else { btns[i].removeAttribute('aria-busy'); btns[i].disabled = false; }
      }
    } catch (e) { /* 무시 */ }
  }
  /* 이미 Gist로 올라가는 중이면 그것이 끝나기를 기다렸다가, 지금 이 기기 내용으로 한 번 더 올려요
     · 상단 '저장'은 최신 변경이 실제로 PATCH 된 뒤에 완료를 알려야 해요 */
  function gistPushLatest(silent) {
    return new Promise(function (resolve) {
      function go() {
        if (!gistOn()) { resolve(false); return; }
        if (gist.pushing) {
          var pr = gist.pushPromise;
          if (pr && typeof pr.then === 'function') {
            pr.then(function () { window.setTimeout(go, 0); }, function () { window.setTimeout(go, 0); });
          } else {
            window.setTimeout(go, 60);
          }
          return;
        }
        gistPush(silent).then(function (ok) { resolve(!!ok); }, function () { resolve(false); });
      }
      go();
    });
  }

  /* 수동 저장 — 상단 '저장' 버튼 · 기기에 먼저 저장하고 Gist에도 바로 올려요
     · 저장한 뒤 10분 동안은 이 기기 내용이 우선이에요 (자동으로 원격에 덮어쓰지 않아요)
     · 백그라운드 저장이 진행 중이면 끝난 뒤 최신 내용으로 한 번 더 올려요 */
  var gistSaveSeq = 0;
  function gistSaveNow() {
    try { save(); } catch (e) { /* 무시 */ }
    if (!gistOn()) { toast('저장했어요 · 이 기기에만 저장돼요'); return; }
    /* × 숨김 자동 저장 예약이 있으면 취소 — 이 저장이 지금 숨김까지 한 번에 올려요 */
    try { if (kcGistT) { window.clearTimeout(kcGistT); kcGistT = 0; } } catch (eC) { /* 무시 */ }
    gist.lastAutoAt = Date.now();
    gist.keepLocalUntil = Date.now() + GIST_KEEP_LOCAL_MS;
    gist.localSavedAt = Date.now();
    gistSaveCfg();
    gistSaveSeq += 1;
    var mySeq = gistSaveSeq;
    gistSaveBusy(true);
    toast('Gist에 저장하는 중…');
    gistPushLatest(true).then(function (ok) {
      if (gistSaveSeq !== mySeq) return; /* 그사이 또 눌렀으면 마지막 요청이 마무리해요 */
      gistSaveBusy(false);
      if (ok) { gist.state = 'ok'; gist.text = '비공개 Gist에 저장했어요 · ' + gistClock(gist.at); }
      renderGistPanel();
      toast(ok ? '☁️ Gist에 저장했어요' : '이 기기에 저장했어요 · Gist는 나중에 다시');
    });
  }

  /* GIST에서 내려받기 — 원격 내용을 무조건 이 기기에 덮어써요 (사용자가 직접 누를 때) */
  function gistPull() {
    if (!gistOn()) return;
    gist.busy = true;
    gist.state = 'wait';
    gist.text = 'Gist 내용을 내려받는 중…';
    renderGistPanel();
    gistFetchMeta().then(function (out) {
      gistApplyRemote(out.payload, out.rev, true);
      gist.busy = false;
      gist.state = 'ok';
      gist.text = 'Gist 내용으로 이 기기를 맞춰어요 · ' + gistClock(gist.at);
      renderGistPanel();
      if (veroOpen()) renderVero();
      toast('☁️ Gist 내용을 내려받았어요');
    }).catch(function (err) {
      gist.busy = false;
      gist.state = 'fail';
      gist.text = err.message || 'Gist를 읽지 못했어요';
      renderGistPanel();
      toast(gist.text);
      khBug('동기화', gist.text, 'Gist 내려받기');
    });
  }

  /* 상단 'Gist에서 내려받기' 버튼 — 앱 안 확인 모달을 거쳐 원격 내용으로 이 기기를 덮어써요 */
  function gistPullAsk() {
    if (!gistOn()) { toast('Gist 동기화가 꺼져 있어요'); return; }
    askConfirm({
      text: '이 기기의 내용을 Gist에 저장된 내용으로 덮어쓸까요? 이 기기에서 아직 올리지 않은 수정은 사라져요.',
      ok: '내려받기', cancel: '취소', ico: '☁️',
      onOk: function () { gistPull(); }
    });
  }

  function gistConnect(token) {
    var t = String(token || '').trim();
    if (!t) { toast('토큰을 먼저 붙여 넣어 주세요'); return; }
    gist.token = t;
    gist.busy = true;
    gist.state = 'wait';
    gist.text = 'GitHub에 연결하는 중…';
    renderGistPanel();
    gistApi('/user').then(function (u) {
      gist.login = u && u.login ? u.login : '';
      gistSaveCfg();
      return gistApi('/gists?per_page=100');
    }).then(function (list) {
      var found = null;
      (list || []).forEach(function (g) {
        if (found || !g || !g.files) return;
        if (g.files[GIST_FILE]) found = g;
      });
      if (found) {
        gist.id = found.id;
        gistSaveCfg();
        return gistFetchMeta().then(function (out) {
          /* 연결만 해요 — 저절로 받아오거나 올리지 않아요 (받기는 ↓, 올리기는 ↑) */
          gist.base = String(out.rev || gist.base || '');
          gistSaveCfg();
          gist.state = 'ok';
          gist.text = '연결됐어요 · 내려받기는 ↓, 올리기는 ↑';
          return null;
        });
      }
      /* 파일이 있는 비공개 Gist가 없으면 새로 만들어요 */
      var stamp = new Date().toISOString();
      var body = { description: GIST_DESC, public: false, files: {} };
      body.files[GIST_FILE] = { content: JSON.stringify(gistPayload(stamp)) };
      return gistApi('/gists', { method: 'POST', body: body }).then(function (made) {
        gist.id = made.id;
        gist.stamp = stamp;
        gist.at = stamp;
        var rev = gistStampOf(made);
        if (rev) gist.base = rev;
        gistSaveCfg();
        gist.state = 'ok';
        gist.text = '새 비공개 Gist를 만들고 이 기기의 내용을 올렸어요 · ' + gistClock(stamp);
        toast('☁️ 비공개 Gist를 만들었어요');
      });
    }).then(function () {
      gist.busy = false;
      renderGistPanel();
      if (veroOpen()) renderVero();
    }).catch(function (err) {
      gist.busy = false;
      gist.state = 'fail';
      gist.text = err.message || '연결하지 못했어요';
      if (err && err.status === 401) gist.token = '';
      gistSaveCfg();
      renderGistPanel();
      if (veroOpen()) renderVero();
      toast(gist.text);
    });
  }

  function gistDisconnect() {
    gist.token = '';
    gist.id = '';
    gist.login = '';
    gist.at = '';
    gist.base = '';
    gist.state = '';
    gist.text = '';
    if (gist.timer) { window.clearTimeout(gist.timer); gist.timer = null; }
    gistSaveCfg();
    renderGistPanel();
    if (veroOpen()) renderVero();
    toast('이 기기에서 동기화 연결만 해제했어요 · Gist는 그대로 있어요');
  }

  /* 앱을 열 때 — 설정만 읽고 화면을 바로 그려요. Gist에는 다녀오지 않아요 (올리기·내려받기는 ↑·↓ 버튼으로만) */
  function gistBoot() {
    gistLoadCfg();
    gist.graceUntil = Date.now() + 6000;
    gist.bootNoiseSig = '';
    if (!gistOn()) return;
    gist.state = 'ok';
    gist.text = gist.at ? '마지막 저장 ' + gistClock(gist.at) : '';
    renderGistPanel();
  }

  /* ↻ 새로고침 — 이 기기 내용을 Gist에 올리고 화면을 다시 그려요.
     · 2026-12-09 — 여기서 Gist 내용을 내려받아 덮어쓰지 않아요.
       새로고침을 눌렀는데 저장한 내용이 사라지는 일이 없도록, 내려받기는 ‘Gist에서 내려받기’로만 해요. */
  function kkRefreshNow() {
    try { save(); } catch (e) { /* 무시 */ }
    if (gistOn()) {
      gist.checkedAt = 0;
      gist.lastAutoAt = Date.now();
      gist.keepLocalUntil = Date.now() + GIST_KEEP_LOCAL_MS;
      gistSaveCfg();
      gistPush(true).then(function () {
        try { rerender(); } catch (e) { /* 무시 */ }
        try { if (window.KH && KH.refreshPop) KH.refreshPop(); } catch (e2) { /* 무시 */ }
      });
      toast('새로고침 · 이 기기 내용으로 다시 그렸어요');
      return;
    }
    toast('새로고침 중…');
    window.setTimeout(function () { try { window.location.reload(); } catch (e) { /* 무시 */ } }, 160);
  }

  /* ---------------------------------------------------------
     18-0. ☁️ 최근 자동 백업 — 앱을 열거나 바뀐 뒤 하루 한 번, 최근 2장만 이 기기에 남겨요
     · 백업은 기록 전체를 통째로 담아서 5장만 쌓여도 기기 저장(5MB)을 다 먹었어요
     · 그래서 2장으로 줄이고, 두 장을 합친 크기에도 선을 둬요
  --------------------------------------------------------- */
  var KK_AUTO_KEY = 'kk-auto-backups';
  var MAX_AUTO_BK = 2;
  /* 이 기기에 남기는 자동 백업은 이틀까지만 — 그보다 오래된 건 지워요 */
  var KK_AUTO_KEEP_MS = 48 * 3600 * 1000;
  /* 백업이 저장 공간을 다 먹어 원래 기록 저장을 막지 않도록 전체 크기에도 선을 둬요 */
  var KK_AUTO_BUDGET = 500000;
  var autoBkTimer = null;
  var autoBkGuardOk = false;   /* 이번 판에서 이미 정리했나 — 저장할 때마다 다시 읽지 않게 */
  var autoBkPruneT = 0;

  function autoBkList() {
    try {
      var arr = JSON.parse(window.localStorage.getItem(KK_AUTO_KEY) || '[]');
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (x) { return x && x.json && typeof x.json === 'string'; });
    } catch (e) { return []; }
  }
  function autoBkBytes(s) {
    try { return new TextEncoder().encode(s).length; } catch (e) { return String(s || '').length; }
  }
  /* 최근 MAX_AUTO_BK장 안에서, 이틀이 지난 백업은 빼고, 합친 글자 수가 KK_AUTO_BUDGET을 넘지 않게 잘라요 */
  function autoBkTrim(list) {
    var now = Date.now();
    var out = (list || []).filter(function (x) {
      if (!x || !x.json || typeof x.json !== 'string') return false;
      var at = Number(x.at);
      if (!isFinite(at) || !at) return false;
      return (now - at) <= KK_AUTO_KEEP_MS;
    }).slice(0, MAX_AUTO_BK);
    var total = out.reduce(function (a, x) { return a + String((x && x.json) || '').length; }, 0);
    while (out.length > 1 && total > KK_AUTO_BUDGET) {
      var gone = out.pop();
      total -= String((gone && gone.json) || '').length;
    }
    return out;
  }
  /* 이미 쌓여 있던 백업을 2장으로 줄여요 — 앱을 열 때·저장할 때 한 번씩 */
  function autoBkPrune() {
    autoBkGuardOk = true;
    var raw = null;
    try { raw = window.localStorage.getItem(KK_AUTO_KEY); } catch (e) { return 0; }
    if (!raw) return 0;
    var list = autoBkList();
    var kept = autoBkTrim(list);
    if (kept.length === list.length) return 0;
    try {
      window.localStorage.setItem(KK_AUTO_KEY, JSON.stringify(kept));
    } catch (e2) {
      /* 자리가 없어 못 줄이면 가장 최근 한 장만 남겨 보고, 그것도 안 되면 비워요 */
      try { window.localStorage.setItem(KK_AUTO_KEY, JSON.stringify(kept.slice(0, 1))); }
      catch (e3) { try { window.localStorage.removeItem(KK_AUTO_KEY); } catch (e4) { /* 무시 */ } }
    }
    return list.length - kept.length;
  }
  function autoBkPruneSoon() {
    if (autoBkGuardOk || autoBkPruneT) return;
    autoBkPruneT = window.setTimeout(function () {
      autoBkPruneT = 0;
      try { autoBkPrune(); } catch (e) { /* 무시 */ }
    }, 4000);
  }
  /* 버그봇 용량 카드의 '백업 정리' — 오래된 백업을 지우고 비운 크기를 돌려줘요 */
  function autoBkClean(keepNewest) {
    autoBkGuardOk = true;
    var list = autoBkList();
    var keep = keepNewest ? list.slice(0, 1) : [];
    var freed = 0;
    for (var i = keep.length; i < list.length; i++) {
      freed += String((list[i] && list[i].json) || '').length * 2;   /* 기기 저장은 글자당 2바이트 */
    }
    try {
      if (keep.length) window.localStorage.setItem(KK_AUTO_KEY, JSON.stringify(keep));
      else window.localStorage.removeItem(KK_AUTO_KEY);
    } catch (e) {
      try { window.localStorage.removeItem(KK_AUTO_KEY); } catch (e2) { /* 무시 */ }
    }
    return { removed: list.length - keep.length, freed: freed };
  }
  function autoBkRun(force) {
    var list = autoBkList();
    var t = todayKey();
    if (!force && list.length && String(list[0].day) === t) return false;
    var json;
    try { json = JSON.stringify(state); } catch (e) { return false; }
    if (!json) return false;
    var entry = { at: Date.now(), day: t, size: autoBkBytes(json), json: json };
    if (list.length && list[0].json === json) {
      list[0].at = entry.at;
      list[0].day = t;
      list[0].size = entry.size;
    } else {
      list.unshift(entry);
    }
    list = autoBkTrim(list);
    autoBkGuardOk = false;   /* 새로 한 장 남겼으니 다음 저장 때 한 번 더 확인 */
    while (list.length) {
      try { window.localStorage.setItem(KK_AUTO_KEY, JSON.stringify(list)); return true; }
      catch (e) { list.pop(); }
    }
    return false;
  }
  function autoBkSoon() {
    if (autoBkTimer) return;
    var list = autoBkList();
    if (list.length && String(list[0].day) === todayKey()) return;
    autoBkTimer = window.setTimeout(function () { autoBkTimer = null; autoBkRun(false); }, 90000);
  }
  function autoBkSizeText(n) {
    var kb = Math.max(1, Math.round(Number(n) / 1024));
    return kb + 'KB';
  }
  function autoBkPanelHtml() {
    var list = autoBkList();
    var html = '<div class="auto-bk">';
    html += '<div class="auto-bk-h"><b>자동 백업</b><span>' + list.length + '</span></div>';
    if (!list.length) {
      html += '<p class="auto-bk-empty">없어요</p>';
    } else {
      list.forEach(function (x) {
        html += '<div class="auto-bk-row">'
          + '<span class="auto-bk-when">' + esc(gistClock(new Date(Number(x.at) || Date.now()).toISOString())) + '</span>'
          + '<span class="auto-bk-size">' + autoBkSizeText(x.size) + '</span>'
          + '<button type="button" class="auto-bk-btn" data-act="auto-bk-restore" data-at="' + esc(String(x.at)) + '">복구</button>'
          + '</div>';
      });
    }
    html += '</div>';
    return html;
  }
  function autoBkRestore(at) {
    var hit = null;
    autoBkList().forEach(function (x) { if (String(x.at) === String(at)) hit = x; });
    if (!hit) { toast('백업을 찾지 못했어요'); return; }
    autoBkRun(true); /* 되돌리기 전 지금 상태도 한 장 남겨 둬요 */
    var data = null;
    try { data = JSON.parse(hit.json); } catch (e) { data = null; }
    if (!data || typeof data !== 'object') { toast('백업을 읽지 못했어요'); return; }
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) { toast('저장 공간이 부족해 복구하지 못했어요'); return; }
    state = loadState();
    currentDay = todayKey();
    day();
    save();
    rerender();
    try { if (window.KH && KH.rerender) KH.rerender(); } catch (e) { /* 무시 */ }
    toast('자동 백업으로 되돌렸어요');
  }
  /* 앱을 열 때 — 예전에 5장까지 쌓인 백업이 있으면 바로 2장으로 줄여요 */
  try { autoBkPrune(); } catch (e0) { /* 무시 */ }

  function gistClock(stamp) {
    var d = new Date(stamp);
    if (!stamp || isNaN(d.getTime())) return '';
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function gistMask(t) {
    if (!t) return '';
    if (t.length <= 10) return t.slice(0, 2) + '••••';
    return t.slice(0, 4) + '••••••' + t.slice(-4);
  }

  function gistPanelHtml() {
    var on = gistOn();
    var html = '<div class="ai-card gist-panel' + (on ? ' on' : '') + '">';
    html += '<div class="ai-head"><span class="ai-title">☁️ 기기 동기화'
      + ' <span class="ai-badge' + (on ? ' on' : '') + '">' + (on ? '연결됨' : '연결 안 됨') + '</span></span>';
    html += '<button class="kp-close" data-act="toggle-sync" aria-label="동기화 설정 접기">✕</button></div>';
    if (on) {
      html += '<p class="ai-masked">' + esc((gist.login ? gist.login + ' · ' : '') + gistMask(gist.token))
        + ' <span class="ai-keylen">Gist …' + esc(String(gist.id).slice(-6)) + '</span></p>';
      if (gist.busy) html += '<p class="ai-check">' + esc(gist.text || '동기화하는 중…') + '</p>';
      else if (gist.state === 'ok') html += '<p class="ai-ok">✓ ' + esc(gist.text || '연결됐어요') + '</p>';
      else if (gist.state === 'fail') html += '<p class="ai-warn">' + esc(gist.text) + '</p>';
      html += '<p class="ai-usage">마지막 동기화 <b>' + esc(gist.at ? gistClock(gist.at) : '아직 없음') + '</b></p>';
      html += '<div class="ai-actions">';
      html += '<button class="ai-btn ghost" data-act="gist-push"' + (gist.busy ? ' disabled' : '') + '>이 기기 내용 올리기</button>';
      html += '<button class="ai-btn ghost" data-act="gist-pull"' + (gist.busy ? ' disabled' : '') + '>Gist에서 내려받기</button>';
      html += '</div>';
      html += '<div class="ai-actions"><button class="ai-btn backup" data-act="open-backup">📋 백업하기</button>'
        + '<button class="ai-btn danger" data-act="gist-disconnect">연결 해제</button></div>';
      html += '<p class="ai-note">올리기와 내려받기는 상단 ↑·↓ 버튼이나 위의 두 버튼을 직접 눌렀을 때만 움직여요. 앱을 열거나 화면을 바꿔도 저절로 올리거나 내려받지 않아요. 단톡방 대화는 이 기기에만 남겨요. 토큰은 이 기기(브라우저 localStorage)에만 있어요.</p>';
    } else {
      html += '<form class="ai-form" id="gist-form">'
        + '<input id="gist-token-input" type="password" placeholder="ghp_… · gist 권한만 있는 토큰" autocomplete="off" spellcheck="false" aria-label="GitHub 개인 토큰">'
        + '<button type="submit">연결</button></form>';
      html += '<p class="ai-keyhint">토큰은 이 기기(브라우저 localStorage)에만 저장되고 공개 저장소·페이지에는 절대 올라가지 않아요. 토큰이 없는 사람은 이 앱의 데이터를 볼 수 없어요.</p>';
      html += '<div class="ai-actions"><a class="ai-btn ghost gist-token-link" href="' + GIST_TOKEN_URL + '" target="_blank" rel="noopener">gist 토큰 만들기 ↗</a></div>';
      html += '<div class="ai-actions"><button class="ai-btn backup" data-act="open-backup">📋 백업하기</button></div>';
      html += '<p class="ai-note">백업은 연결 없이도 쓸 수 있어요. ‘📋 백업하기’에서 데이터를 복사해 두거나 붙여넣어 되살릴 수 있어요.</p>';
      html += '<p class="ai-note">연결하면 내 계정에서 ‘' + GIST_FILE + '’ 파일이 들어 있는 비공개 Gist를 찾아 쓰고, 없으면 새 비공개 Gist를 만들어요. 연결만으로는 아무것도 받아오거나 올리지 않아요 — 받기는 ↓, 올리기는 ↑.</p>';
    }
    html += autoBkPanelHtml();
    html += '</div>';
    return html;
  }

  function renderGistPanel() {
    if (!gist.panelOpen || !veroOpen()) return;
    var host = $('#gist-panel-host');
    if (host) host.innerHTML = gistPanelHtml();
  }

  /* ---------------------------------------------------------
     18-1. 📋 백업 · 복원 — GitHub 연결과 상관없이 이 기기 데이터를 통째로
     · 백업 JSON은 이 브라우저(localStorage) 안에서만 만들어지고 어디로도 보내지 않아요.
  --------------------------------------------------------- */
  function backupJson() {
    return JSON.stringify({
      app: 'kerokingdom', kind: 'backup', version: 1,
      exportedAt: new Date().toISOString(), data: state
    }, null, 2);
  }

  function openBackupSheet() {
    openSheet({
      title: '📋 백업 · 복원',
      hideActions: true,
      body: '<p class="sheet-lead">이 기기의 체크·메모·달력·리스트를 통째로 백업해 두고, 나중에 그대로 되살릴 수 있어요. GitHub 연결과 상관없이 쓸 수 있고, 만든 백업은 어디로도 보내지 않아요.</p>'
        + '<div class="backup-actions">'
        + '<button type="button" class="backup-btn copy" data-act="backup-copy">데이터 복사하기</button>'
        + '<button type="button" class="backup-btn restore" data-act="backup-restore-form">데이터 붙여넣어 복원</button>'
        + '</div>'
        + '<p class="ai-note">복사한 글은 메모장·메일·카톡 나에게 보내기 어디든 붙여 두세요. 되살릴 때는 ‘데이터 붙여넣어 복원’에 그 글을 그대로 붙여 넣으면 돼요.</p>'
    });
  }

  function openBackupRestoreSheet() {
    openSheet({
      title: '데이터 붙여넣어 복원',
      hideActions: true,
      body: '<p class="sheet-lead">백업해 둔 JSON 글을 아래에 붙여 넣고 ‘복원하기’를 눌러 주세요. 지금 이 기기의 데이터는 백업 내용으로 바뀌어요.</p>'
        + '<div class="field"><label>백업 데이터 (JSON)</label>'
        + '<textarea name="backup" id="backup-json" rows="7" spellcheck="false" autocapitalize="off" placeholder="여기에 백업 JSON을 붙여 넣으세요"></textarea></div>'
        + '<div class="backup-actions">'
        + '<button type="button" class="backup-btn restore" data-act="backup-restore">복원하기</button>'
        + '<button type="button" class="backup-btn ghost" data-act="open-backup">돌아가기</button>'
        + '</div>'
    });
  }

  function restoreBackup(text) {
    var raw = String(text || '').trim();
    if (!raw) { toast('붙여 넣은 백업이 없어요'); return; }
    var parsed = null;
    try { parsed = JSON.parse(raw); } catch (e) { toast('백업 JSON을 읽지 못했어요 · 글 전체를 그대로 붙여 넣어 주세요'); return; }
    var data = (parsed && typeof parsed === 'object')
      ? ((parsed.data && typeof parsed.data === 'object') ? parsed.data : parsed)
      : null;
    var KNOWN = ['tasks', 'dailyChecks', 'routineUpload', 'routineTasks', 'routineSeeded261220', 'routines', 'specials', 'products', 'cosmetics', 'days', 'weeks',
      'quads', 'ddays', 'phrases', 'officeListMemo', 'uploadCal', 'alarms', 'prompts', 'wnOrder', 'memos', 'calendarNotes', 'workList', 'anchor',
      'quoteIndex', 'ideaBoard', 'workNotes', 'petPassport', 'diet', 'ledger', 'sleep', 'diy', 'ledgerBots',
      'nightCreams', 'nightExtras', 'extraUse', 'skinCheck', 'skinLog', 'timers', 'titles', 'challenge', 'holding',
      'bucketGoals', 'fortuneDraw', 'uploadCal', 'uploadCalSeeded261222', 'migratedChallenge261220'];
    var looksRight = !!data && KNOWN.some(function (k) { return data[k] !== undefined; });
    if (!looksRight) { toast('이 앱의 백업 파일이 아니에요'); return; }
    if (!window.confirm('이 기기의 데이터를 백업 내용으로 바꿀까요? 지금 데이터는 덮어써요.')) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      toast('저장 공간이 부족해 복원하지 못했어요');
      return;
    }
    state = loadState();
    currentDay = todayKey();
    day();
    ttCelebMute++;
    try { save(); } finally { ttCelebMute--; }
    closeSheet();
    rerender();
    toast('📋 백업에서 복원했어요');
  }

  /* ---------------------------------------------------------
     18.5 첫 입장 잠금 — salt를 붙인 SHA-256 값만 비교해요
        · 비밀번호 원문은 코드·저장소·커밋 어디에도 두지 않습니다.
        · 한 번 통과한 기기는 localStorage('kk-lock-v1') 기록으로 바로 입장해요.
  --------------------------------------------------------- */
  var KK_LOCK_KEY = 'kk-lock-v1';
  var KK_LOCK_SALT = 'kerokingdom:';
  var KK_LOCK_HASH = '392758b8949d1677f5dbc8381a8493e2d895d8590d6c9c2c3d8a646c44d2c46e';

  function kkUtf8Bytes(str) {
    var out = [], i, c, c2, cp;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 0x80) {
        out.push(c);
      } else if (c < 0x800) {
        out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        c2 = str.charCodeAt(++i);
        cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      } else {
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      }
    }
    return out;
  }

  function kkHex(bytes) {
    var s = '', i, b;
    for (i = 0; i < bytes.length; i++) {
      b = bytes[i] & 255;
      s += (b < 16 ? '0' : '') + b.toString(16);
    }
    return s;
  }

  /* crypto.subtle을 못 쓰는 브라우저를 위한 순수 JS SHA-256 폴백 */
  function kkSha256Fallback(str) {
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var bytes = kkUtf8Bytes(str);
    var bitLen = bytes.length * 8;
    var i, off, w = [], a, b, c, d, e, f, g, h, s0, s1, t1, t2, ch, maj;

    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }

    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    bytes.push(0, 0, 0, 0, (bitLen >>> 24) & 255, (bitLen >>> 16) & 255, (bitLen >>> 8) & 255, bitLen & 255);

    for (off = 0; off < bytes.length; off += 64) {
      for (i = 0; i < 16; i++) {
        w[i] = (bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3];
      }
      for (i = 16; i < 64; i++) {
        s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }

      a = H[0]; b = H[1]; c = H[2]; d = H[3]; e = H[4]; f = H[5]; g = H[6]; h = H[7];
      for (i = 0; i < 64; i++) {
        s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        ch = (e & f) ^ (~e & g);
        t1 = (h + s1 + ch + K[i] + w[i]) | 0;
        s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        maj = (a & b) ^ (a & c) ^ (b & c);
        t2 = (s0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }

    var out = [];
    for (i = 0; i < 8; i++) {
      out.push((H[i] >>> 24) & 255, (H[i] >>> 16) & 255, (H[i] >>> 8) & 255, H[i] & 255);
    }
    return kkHex(out);
  }

  function kkHashInput(value) {
    var text = KK_LOCK_SALT + value;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        return window.crypto.subtle.digest('SHA-256', new window.TextEncoder().encode(text))
          .then(function (buf) { return kkHex(new Uint8Array(buf)); })
          .catch(function () { return kkSha256Fallback(text); });
      } catch (e) { /* 아래 폴백으로 */ }
    }
    return Promise.resolve(kkSha256Fallback(text));
  }

  function kkLockBoot() {
    var lock = document.getElementById('kk-lock');
    var root = document.documentElement;
    var saved = null;
    if (!lock) return;

    try { saved = window.localStorage.getItem(KK_LOCK_KEY); } catch (e) { saved = null; }

    if (saved === KK_LOCK_HASH) {
      root.classList.remove('kk-locked');
      root.classList.add('kk-unlocked');
      lock.setAttribute('aria-hidden', 'true');
      return;
    }

    root.classList.remove('kk-unlocked');
    root.classList.add('kk-locked');

    var form = document.getElementById('kk-lock-form');
    var input = document.getElementById('kk-lock-input');
    var card = document.getElementById('kk-lock-card');
    var msg = document.getElementById('kk-lock-msg');
    var busy = false;

    function focusInput() {
      try { input.focus({ preventScroll: true }); } catch (e) { try { input.focus(); } catch (e2) { /* 무시 */ } }
    }
    /* 잠금 화면이 뜰 때 키패드를 저절로 올리지 않아요 — 입력칸을 톡 누르면 열려요 */

    function nope(text) {
      msg.textContent = text;
      input.classList.add('kk-bad');
      input.value = '';
      card.classList.remove('kk-shake');
      void card.offsetWidth;
      card.classList.add('kk-shake');
      setTimeout(focusInput, 60);
    }

    input.addEventListener('input', function () {
      input.classList.remove('kk-bad');
      if (msg.textContent) msg.textContent = '';
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var value = (input.value || '').trim();
      if (busy) return;
      if (!value) { nope('비밀번호를 입력해 주세요'); return; }
      busy = true;
      kkHashInput(value).then(function (hex) {
        busy = false;
        if (hex === KK_LOCK_HASH) {
          try { window.localStorage.setItem(KK_LOCK_KEY, KK_LOCK_HASH); } catch (e) { /* 저장 못 해도 이번엔 열어 줘요 */ }
          msg.textContent = '';
          input.value = '';
          root.classList.remove('kk-locked');
          root.classList.add('kk-unlocked');
          lock.setAttribute('aria-hidden', 'true');
        } else {
          nope('비밀번호가 맞지 않아요');
        }
      }).catch(function () {
        busy = false;
        nope('확인하지 못했어요. 다시 눌러 주세요');
      });
    });
  }

  /* ---------------------------------------------------------
     21. 🧸 DIY — 뽀숑 솜인형 별 · 방 블록 편집
  --------------------------------------------------------- */
  var diyMode = { on: false };

  function defaultDiy() {
    var objects = {};
    OBJ_ORDER.forEach(function (id) {
      var d = OBJ_DEFAULTS[id];
      objects[id] = { name: d.name, color: d.color, x: d.x, y: d.y, size: d.size, kind: d.kind };
    });
    var pets = {};
    PET_IDS.forEach(function (pid) {
      pets[pid] = { x: PET_DEFAULTS[pid].x, y: PET_DEFAULTS[pid].y };
    });
    return {
      v: 5, order: OBJ_ORDER.slice(), objects: objects, customRooms: [], rooms: {}, hiddenRooms: [],
      pets: pets, botNames: {}, botLooks: {}, botRanks: {}, botDepts: {}, botRoles: {}, botNotes: {}, wing: 'house',
      botGone: {}, deletedBots: {}, customBots: {}, botWings: {}, hiddenLooks: {},
      menuOrder: { office: [], house: [] }, workLastDue: ''
    };
  }

  function diyState() {
    if (!state.diy || typeof state.diy !== 'object') state.diy = defaultDiy();
    var d = state.diy;
    if (!Array.isArray(d.order)) d.order = OBJ_ORDER.slice();
    if (!d.objects || typeof d.objects !== 'object') d.objects = defaultDiy().objects;
    if (!Array.isArray(d.customRooms)) d.customRooms = [];
    if (!Array.isArray(d.hiddenRooms)) d.hiddenRooms = [];
    if (!d.rooms || typeof d.rooms !== 'object') d.rooms = {};
    if (typeof d.v !== 'number') d.v = 2;
    /* 없앤 구름방·정원은 순서에서도, 옛 저장본의 빈 방 기록에서도 걷어내요 */
    var customIds = {};
    d.customRooms.forEach(function (r) { if (r && r.id) customIds[r.id] = true; });
    d.order = d.order.filter(function (id) {
      return typeof id === 'string' && (OBJ_DEFAULTS[id] || customIds[id]);
    });
    ['garden', '6'].forEach(function (gone) { if (!OBJ_DEFAULTS[gone] && !customIds[gone]) delete d.objects[gone]; });
    /* 예전 저장본 정리 — 2번 방 수면 타이머는 맨 위, 3번 방 글감 추천은 문구 다음에 */
    if (d.v < 3) {
      var r2 = d.rooms['2'];
      if (r2 && Array.isArray(r2.seq)) {
        r2.seq = r2.seq.filter(function (k) { return k !== 'sleep'; });
        r2.seq.unshift('sleep');
      }
      var r3 = d.rooms['3'];
      if (r3 && Array.isArray(r3.seq)) {
        r3.seq = r3.seq.filter(function (k) { return k !== 'topics'; });
        var at = r3.seq.indexOf('phrases');
        if (at < 0) r3.seq.push('topics');
        else r3.seq.splice(at + 1, 0, 'topics');
      }
      d.v = 3;
    }
    /* v5 — 댕댕이수첩은 메인의 땅콩이 별을 눌러 열리고, 7번 방은 빈 방으로 비워 둬요.
       7번 방에 직접 붙인 DIY 칸(custom)은 그대로 남아요. */
    if (d.v < 5) {
      var r7m = d.rooms['7'];
      if (r7m && typeof r7m === 'object') {
        delete r7m.blocks;
        delete r7m.seq;
      }
      var o7 = d.objects['7'];
      if (o7 && o7.name === '케로베로 수첩') o7.name = '빈 방';
      d.v = 5;
    }
    if (!d.pets || typeof d.pets !== 'object') {
      d.pets = {};
      PET_IDS.forEach(function (pid) {
        d.pets[pid] = { x: PET_DEFAULTS[pid].x, y: PET_DEFAULTS[pid].y };
      });
    }
    PET_IDS.forEach(function (pid) {
      if (!d.pets[pid] || typeof d.pets[pid] !== 'object') {
        d.pets[pid] = { x: PET_DEFAULTS[pid].x, y: PET_DEFAULTS[pid].y };
      }
    });
    /* '저장'해 둔 기준 배치 — 없거나 깨졌으면 비워 둬요 */
    if (d.savedLayout && typeof d.savedLayout !== 'object') d.savedLayout = null;
    /* 사용자가 꾹 눌러 바꾼 비서봇 이름 */
    if (!d.botNames || typeof d.botNames !== 'object') d.botNames = {};
    /* 목록에서 뻔 사원 — botGone 이 원래 이름이고, 예전에 deletedBots 로 적힌 저장본도 함께 읽어요 */
    if (!d.botGone || typeof d.botGone !== 'object') d.botGone = {};
    if (!d.deletedBots || typeof d.deletedBots !== 'object') d.deletedBots = {};
    Object.keys(d.deletedBots).forEach(function (k) { if (d.deletedBots[k]) d.botGone[k] = 1; });
    Object.keys(d.botGone).forEach(function (k) { if (d.botGone[k]) d.deletedBots[k] = 1; });
    /* 사용자가 새로 채운 사원 */
    if (!d.customBots || typeof d.customBots !== 'object') d.customBots = {};
    if (!d.botWings || typeof d.botWings !== 'object') d.botWings = {};
    if (!d.hiddenLooks || typeof d.hiddenLooks !== 'object') d.hiddenLooks = {};
    /* 2026-12-06 — DAILY 안의 메모장(📌)은 팝업에서만 숨겨요. 글은 지우지 않아요.
       방 편집 → 숨긴 블록에서 언제든 다시 보이게 할 수 있어요. */
    if (!d.dailyMemoHideV1) {
      var r1m = d.rooms['1'];
      if (r1m && Array.isArray(r1m.custom)) {
        r1m.custom.forEach(function (cb) { if (cb && cb.type === 'memo') cb.hide = true; });
      }
      d.dailyMemoHideV1 = true;
    }
    /* 2026-12-06 — DAILY 안에 숨겨 두었던 📌 메모 블록은 내용을 메모 칸으로 옮겼으니 지워요.
       처음 한 번만, 제목이 📌 인 메모 블록만 지워서 새로 만든 메모는 건드리지 않아요. */
    if (!d.dailyPinRemoveV1) {
      var r1p = d.rooms['1'];
      if (r1p && Array.isArray(r1p.custom)) {
        r1p.custom = r1p.custom.filter(function (cb) {
          if (!cb || cb.type !== 'memo') return true;
          var t = String(cb.title || '').trim();
          return !(t === '📌' || t === '📌 메모');
        });
      }
      d.dailyPinRemoveV1 = true;
    }
    /* 2026-12-07 — 직원 외형: 픽셀 152종 → 동물 77종 → 동물 44종. 예전 번호는 새 번호로 한 번만 옮겨요 */
    if (!d.botLooks || typeof d.botLooks !== 'object') d.botLooks = {};
    if (!d.botLooksPet44V1) {
      Object.keys(d.botLooks).forEach(function (code) {
        var n = Math.round(Number(d.botLooks[code]));
        if (isFinite(n) && n >= 1) d.botLooks[code] = ((n - 1) % 44) + 1;
        else delete d.botLooks[code];
      });
      d.botLooksPet44V1 = true;
    } else {
      Object.keys(d.botLooks).forEach(function (code) {
        var n = Math.round(Number(d.botLooks[code]));
        if (isFinite(n) && n >= 1) d.botLooks[code] = ((n - 1) % 44 + 44) % 44 + 1;
        else delete d.botLooks[code];
      });
    }
    /* 2026-12-07 — 직급은 쓰지 않아요 (사용자가 적어 둔 직급 값도 한 번만 비워요) */
    if (!d.rankGoneV1) { d.botRanks = {}; d.rankGoneV1 = true; }
    if (!d.botRanks || typeof d.botRanks !== 'object') d.botRanks = {};
    /* 2026-12-06 — 직원이 옮긴 부서 */
    if (!d.botDepts || typeof d.botDepts !== 'object') d.botDepts = {};
    /* 2026-12-15 — 직원별 개별 AI 지정(botAis)은 없앴어요 */
    delete d.botAis; delete d.botAiAutoV1;
    /* 2026-12-07 — 사용자가 고친 맡은 업무(불러오기·새로고침에서 날아가지 않게) */
    if (!d.botRoles || typeof d.botRoles !== 'object') d.botRoles = {};
    /* 직원별 주의사항 — 그 직원이 AI 일을 할 때 프롬프트 맨 앞에서 무조건 지켜요 */
    if (!d.botNotes || typeof d.botNotes !== 'object') d.botNotes = {};
    /* ≡ 메뉴 카테고리 순서 (하우스·오피스 따로) */
    if (!d.menuOrder || typeof d.menuOrder !== 'object') d.menuOrder = {};
    ['office', 'house'].forEach(function (k) {
      if (!Array.isArray(d.menuOrder[k])) d.menuOrder[k] = [];
    });
    /* 2026-12-17 — 없앤 냉장고 탭이 저장돼 있으면 하우스로 */
    if (d.wing !== 'office') d.wing = 'house';
    return d;
  }

  function normalizeDiy(src) {
    var base = defaultDiy();
    if (!src || typeof src !== 'object') return base;
    /* v2 저장본은 방 안 칸 순서를 한 번 다듬어야 해요 (diyState가 처리) */
    base.v = src.v >= 5 ? 5 : (src.v === 4 ? 4 : (src.v === 3 ? 3 : 2));
    if (Array.isArray(src.order)) {
      var order = [];
      src.order.forEach(function (id) {
        if (typeof id === 'string' && order.indexOf(id) < 0) order.push(id);
      });
      base.order = order;
    }
    if (src.objects && typeof src.objects === 'object') {
      OBJ_ORDER.forEach(function (id) {
        var s = src.objects[id];
        if (!s || typeof s !== 'object') return;
        var b = base.objects[id];
        if (typeof s.name === 'string' && s.name.trim()) b.name = s.name.slice(0, 16);
        if (/^#[0-9a-fA-F]{6}$/.test(String(s.color || ''))) b.color = s.color;
        if (isFinite(Number(s.x))) b.x = Math.max(2, Math.min(98, Math.round(Number(s.x) * 10) / 10));
        if (isFinite(Number(s.y))) b.y = Math.max(2, Math.min(98, Math.round(Number(s.y) * 10) / 10));
        /* 예전 3D 좌표(lon·lat)는 쓰지 않아요 — 새 2D 기본 자리를 그대로 써요 */
        if (isFinite(Number(s.size)) && Number(s.size) > 0.4 && Number(s.size) < 2.2) b.size = Number(s.size);
      });
    }
    if (Array.isArray(src.customRooms)) {
      src.customRooms.forEach(function (r) {
        if (!r || typeof r !== 'object' || typeof r.id !== 'string') return;
        if (r.id.indexOf('rc-') !== 0) return;
        base.customRooms.push({
          id: r.id,
          name: (typeof r.name === 'string' && r.name.trim()) ? r.name.slice(0, 16) : '새 방',
          color: /^#[0-9a-fA-F]{6}$/.test(String(r.color || '')) ? r.color : STAR_COLORS[0],
          x: isFinite(Number(r.x)) ? Math.max(2, Math.min(98, Math.round(Number(r.x) * 10) / 10)) : 50,
          y: isFinite(Number(r.y)) ? Math.max(2, Math.min(98, Math.round(Number(r.y) * 10) / 10)) : 40,
          size: 1, kind: 'star'
        });
      });
    }
    if (Array.isArray(src.hiddenRooms)) {
      src.hiddenRooms.forEach(function (id) {
        if (typeof id === 'string' && base.hiddenRooms.indexOf(id) < 0) base.hiddenRooms.push(id);
      });
    }
    if (src.pets && typeof src.pets === 'object') {
      PET_IDS.forEach(function (pid) {
        var sp = src.pets[pid];
        if (!sp || typeof sp !== 'object') return;
        if (isFinite(Number(sp.x))) base.pets[pid].x = Math.max(2, Math.min(98, Math.round(Number(sp.x) * 10) / 10));
        if (isFinite(Number(sp.y))) base.pets[pid].y = Math.max(2, Math.min(98, Math.round(Number(sp.y) * 10) / 10));
      });
    }
    /* '저장'한 기준 배치도 기기 동기화·백업에 함께 실어요 */
    if (src.savedLayout && typeof src.savedLayout === 'object') {
      var sl = { at: Number(src.savedLayout.at) || 0, objects: {}, pets: {} };
      var slo = src.savedLayout.objects;
      if (slo && typeof slo === 'object') {
        Object.keys(slo).forEach(function (id) {
          var s = slo[id];
          if (!s || typeof s !== 'object') return;
          if (!isFinite(Number(s.x)) || !isFinite(Number(s.y))) return;
          sl.objects[id] = {
            x: Math.max(2, Math.min(98, Math.round(Number(s.x) * 10) / 10)),
            y: Math.max(2, Math.min(98, Math.round(Number(s.y) * 10) / 10)),
            size: (isFinite(Number(s.size)) && Number(s.size) > 0.4 && Number(s.size) < 2.2) ? Number(s.size) : 1
          };
        });
      }
      var slp = src.savedLayout.pets;
      if (slp && typeof slp === 'object') {
        PET_IDS.forEach(function (pid) {
          var s = slp[pid];
          if (!s || typeof s !== 'object') return;
          if (!isFinite(Number(s.x)) || !isFinite(Number(s.y))) return;
          sl.pets[pid] = {
            x: Math.max(2, Math.min(98, Math.round(Number(s.x) * 10) / 10)),
            y: Math.max(2, Math.min(98, Math.round(Number(s.y) * 10) / 10))
          };
        });
      }
      if (Object.keys(sl.objects).length || Object.keys(sl.pets).length) base.savedLayout = sl;
    }
    if (src.rooms && typeof src.rooms === 'object') {
      Object.keys(src.rooms).forEach(function (rid) {
        var r = src.rooms[rid];
        if (!r || typeof r !== 'object') return;
        var out = { blocks: [], custom: [] };
        if (typeof r.title === 'string' && r.title.trim()) out.title = r.title.slice(0, 18);
        if (/^#[0-9a-fA-F]{6}$/.test(String(r.color || ''))) out.color = r.color;
        if (Array.isArray(r.seq)) {
          out.seq = [];
          r.seq.forEach(function (k) { if (typeof k === 'string' && out.seq.indexOf(k) < 0) out.seq.push(k); });
        }
        if (Array.isArray(r.blocks)) {
          r.blocks.forEach(function (b) {
            if (!b || typeof b.key !== 'string') return;
            out.blocks.push({
              key: b.key, hide: !!b.hide,
              title: (typeof b.title === 'string' && b.title.trim()) ? b.title.slice(0, 20) : ''
            });
          });
        }
        if (Array.isArray(r.custom)) {
          r.custom.forEach(function (cb) {
            if (!cb || typeof cb !== 'object' || typeof cb.id !== 'string') return;
            out.custom.push(normalizeCustomBlock(cb));
          });
        }
        base.rooms[rid] = out;
      });
    }
    /* 꾹 눌러 바꾼 비서봇 이름도 기기 동기화·백업에 함께 실어요 */
    if (src.botNames && typeof src.botNames === 'object') {
      Object.keys(src.botNames).forEach(function (code) {
        var nm = String(src.botNames[code] || '').replace(/\s+/g, ' ').trim().slice(0, 12);
        if (nm) base.botNames[code] = nm;
      });
    }
    /* 직원 외형·직급도 함께 동기화해요 */
    if (src.botLooks && typeof src.botLooks === 'object') {
      Object.keys(src.botLooks).forEach(function (code) {
        var n = Math.round(Number(src.botLooks[code]));
        if (isFinite(n) && n >= 1 && n <= 9999) base.botLooks[code] = ((n - 1) % 44) + 1;
      });
    }
    if (src.botRanks && typeof src.botRanks === 'object') {
      Object.keys(src.botRanks).forEach(function (code) {
        var rk = String(src.botRanks[code] || '').replace(/\s+/g, ' ').trim().slice(0, 10);
        if (rk) base.botRanks[code] = rk;
      });
    }
    /* 직원별 부서 선택도 기기 동기화·백업에 함께 실어요 */
    if (src.botDepts && typeof src.botDepts === 'object') {
      Object.keys(src.botDepts).forEach(function (code) {
        var dp = String(src.botDepts[code] || '').replace(/\s+/g, '').slice(0, 12);
        if (dp) base.botDepts[code] = dp;
      });
    }
    if (src.botNotes && typeof src.botNotes === 'object') {
      Object.keys(src.botNotes).forEach(function (code) {
        var n = String(src.botNotes[code] == null ? '' : src.botNotes[code]).replace(/\r/g, '').trim().slice(0, 600);
        if (code && n) base.botNotes[code] = n;
      });
    }
    /* 사용자가 고친 맡은 업무 — 새로고침·Gist·백업 복원에서도 그대로 남게 꼭 함께 실어요 */
    if (src.botRoles && typeof src.botRoles === 'object') {
      Object.keys(src.botRoles).forEach(function (code) {
        var role = String(src.botRoles[code] == null ? '' : src.botRoles[code]).replace(/\s+/g, ' ').trim().slice(0, 30);
        if (code && role) base.botRoles[code] = role;
      });
    }
    /* 뻔 사원(botGone·deletedBots) — Gist에서 받아도 지운 사원이 되살아나지 않게 꼭 함께 실어요 */
    ['botGone', 'deletedBots'].forEach(function (field) {
      var src2 = src[field];
      if (!src2 || typeof src2 !== 'object') return;
      Object.keys(src2).forEach(function (code) {
        if (!code || !src2[code]) return;
        base.botGone[code] = 1;
        base.deletedBots[code] = 1;
      });
    });
    /* 사용자가 새로 채운 사원도 기기 동기화·백업에 함께 실어요 */
    if (src.customBots && typeof src.customBots === 'object') {
      Object.keys(src.customBots).forEach(function (code) {
        var cb = src.customBots[code];
        if (!cb || typeof cb !== 'object' || !code) return;
        base.customBots[code] = {
          name: String(cb.name || '').replace(/\s+/g, ' ').trim().slice(0, 12) || '새 사원',
          base: /^#[0-9a-fA-F]{6}$/.test(String(cb.base || '')) ? cb.base : '#dce8f8',
          dept: (function (dp) {
            return ['finance', 'beauty', 'daily', 'dog', 'office', 'news', 'work', 'intern', 'blog'].indexOf(dp) >= 0 ? dp : 'work';
          })(String(cb.dept || '')),
          rank: String(cb.rank || '사원').slice(0, 10),
          role: String(cb.role || '').replace(/\s+/g, ' ').trim().slice(0, 30)
        };
      });
    }
    /* 사원이 사는 탭(하우스·오피스)과 숨긴 외형도 함께 */
    ['botWings', 'hiddenLooks'].forEach(function (field) {
      var s3 = src[field];
      if (!s3 || typeof s3 !== 'object') return;
      Object.keys(s3).forEach(function (k) {
        if (!k) return;
        if (field === 'botWings') { if (s3[k] === 'office' || s3[k] === 'house') base.botWings[k] = s3[k]; }
        else if (s3[k]) base.hiddenLooks[k] = 1;
      });
    });
    ['glowDeptV1', 'wingMoveV2', 'dailyMemoHideV1', 'dailyPinRemoveV1', 'bossDeskMoved', 'poTipMoved'].forEach(function (f) {
      if (src[f]) base[f] = true;
    });
    if (src.menuOrder && typeof src.menuOrder === 'object') {
      ['office', 'house'].forEach(function (k) {
        var arr = src.menuOrder[k];
        if (!Array.isArray(arr)) return;
        arr.forEach(function (id) {
          if (typeof id === 'string' && id && base.menuOrder[k].indexOf(id) < 0) base.menuOrder[k].push(id.slice(0, 24));
        });
      });
    }
    if (src.wing === 'office') base.wing = src.wing;
    /* 새 리스트의 마지막 기간 — 새로고침·동기화·백업에도 함께 실어요 */
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(src.workLastDue || ''))) base.workLastDue = String(src.workLastDue);
    return base;
  }

  function normalizeCustomBlock(cb) {
    var type = 'memo';
    for (var i = 0; i < CB_TYPES.length; i++) if (CB_TYPES[i].key === cb.type) type = cb.type;
    var out = {
      id: cb.id, type: type,
      hide: !!cb.hide,
      title: (typeof cb.title === 'string' && cb.title.trim()) ? cb.title.slice(0, 20) : cbLabel(type),
      text: typeof cb.text === 'string' ? cb.text : '',
      items: [], count: Number(cb.count) || 0,
      minutes: Number(cb.minutes) > 0 ? Math.min(600, Math.round(Number(cb.minutes))) : 25,
      left: Number(cb.left) >= 0 ? Math.round(Number(cb.left)) : 0,
      endAt: Number(cb.endAt) || 0,
      url: typeof cb.url === 'string' ? cb.url : '',
      label: typeof cb.label === 'string' ? cb.label : ''
    };
    if (Array.isArray(cb.items)) {
      cb.items.forEach(function (it, j) {
        if (!it || typeof it !== 'object') return;
        out.items.push({ id: it.id || (cb.id + '-i' + j), text: String(it.text || ''), done: !!it.done });
      });
    }
    return out;
  }

  function cbLabel(type) {
    for (var i = 0; i < CB_TYPES.length; i++) if (CB_TYPES[i].key === type) return CB_TYPES[i].label;
    return '칸';
  }

  function objOf(id) {
    var d = diyState();
    if (d.objects[id]) return d.objects[id];
    for (var i = 0; i < d.customRooms.length; i++) if (d.customRooms[i].id === id) return d.customRooms[i];
    return null;
  }

  function diyRoom(roomId) {
    var d = diyState();
    if (!d.rooms[roomId] || typeof d.rooms[roomId] !== 'object') d.rooms[roomId] = { blocks: [], custom: [] };
    var r = d.rooms[roomId];
    if (!Array.isArray(r.blocks)) r.blocks = [];
    if (!Array.isArray(r.custom)) r.custom = [];
    var defs = ROOM_BLOCKS[roomId] || [];
    var known = {};
    defs.forEach(function (b) { known[b.key] = true; });
    r.blocks = r.blocks.filter(function (b) { return b && known[b.key]; });
    defs.forEach(function (b) {
      var has = false;
      r.blocks.forEach(function (x) { if (x.key === b.key) has = true; });
      if (!has) r.blocks.push({ key: b.key, hide: false, title: '' });
    });
    /* 화면에 놓이는 차례 — 기본 블록과 내가 붙인 블록을 함께 기억해요 */
    if (!Array.isArray(r.seq)) r.seq = [];
    var valid = {};
    r.blocks.forEach(function (b) { valid[b.key] = true; });
    r.custom.forEach(function (cb) { valid[cb.id] = true; });
    r.seq = r.seq.filter(function (k) { return valid[k]; });
    r.blocks.forEach(function (b) {
      if (r.seq.indexOf(b.key) >= 0) return;
      /* 2026-12-10 — 데일리의 '체크' 칸이 처음 생길 때 '매일 할 일' 바로 위에 오게 */
      if (roomId === '1' && b.key === 'checks') {
        var atCheck = r.seq.indexOf('tasks');
        if (atCheck >= 0) { r.seq.splice(atCheck, 0, b.key); return; }
      }
      r.seq.push(b.key);
    });
    r.custom.forEach(function (cb) { if (r.seq.indexOf(cb.id) < 0) r.seq.push(cb.id); });
    return r;
  }

  function isRoomHidden(id) {
    return diyState().hiddenRooms.indexOf(id) >= 0;
  }
  function setRoomHidden(id, hide) {
    var d = diyState();
    d.hiddenRooms = d.hiddenRooms.filter(function (x) { return x !== id; });
    if (hide) d.hiddenRooms.push(id);
    save();
  }

  function roomMeta(roomId) {
    var r = diyRoom(roomId);
    var o = objOf(roomId);
    var base = ROOM_DEFS[roomId];
    if (!base) {
      var room = null;
      diyState().customRooms.forEach(function (x) { if (x.id === roomId) room = x; });
      base = { title: room ? room.name : '새 방', color: room ? room.color : '#e2d8ff' };
    }
    /* 메인의 별 이름·색이 방의 제목·테마를 그대로 정해요 (한 곳에서 고치면 둘 다 바뀜) */
    return {
      title: (o && o.name) || r.title || base.title,
      color: (o && o.color) || r.color || base.color
    };
  }

  /* ---------- 색 계산 ---------- */
  function hexToRgb(h) {
    var s = String(h || '').replace('#', '');
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return { r: 255, g: 220, b: 235 };
    var n = parseInt(s, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function rgbHex(r, g, b) {
    function h2(v) {
      v = Math.max(0, Math.min(255, Math.round(v)));
      return (v < 16 ? '0' : '') + v.toString(16);
    }
    return '#' + h2(r) + h2(g) + h2(b);
  }
  function mixHex(a, b, t) {
    var A = hexToRgb(a), B = hexToRgb(b);
    return rgbHex(A.r + (B.r - A.r) * t, A.g + (B.g - A.g) * t, A.b + (B.b - A.b) * t);
  }
  function applyRoomTheme(el, color) {
    if (!el) return;
    var c = /^#[0-9a-fA-F]{6}$/.test(String(color || '')) ? color : '#e2d8ff';
    var ink = mixHex(c, '#3a3048', 0.70);
    var rgb = hexToRgb(ink);
    var crgb = hexToRgb(c);
    el.style.setProperty('--room-a', mixHex(c, '#ffffff', 0.60));
    el.style.setProperty('--room-b', mixHex(c, '#ffffff', 0.90));
    el.style.setProperty('--room-deep', ink);
    el.style.setProperty('--room-soft', mixHex(c, '#ffffff', 0.28));
    el.style.setProperty('--room-line', 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',0.20)');
    /* 방 안 카드도 순백 대신 — 방 색을 아주 옅게 섞은 파스텔 화이트 + 은은한 테두리 */
    el.style.setProperty('--card', mixHex(c, '#ffffff', 0.955));
    el.style.setProperty('--card-2', mixHex(c, '#ffffff', 0.90));
    el.style.setProperty('--card-line', 'rgba(' + crgb.r + ',' + crgb.g + ',' + crgb.b + ',0.20)');
  }

  /* ---------- 손그림 통통 파스텔 일러스트 (매트 + 한 톤 진한 외곽선) ---------- */
  var svgSeq = 0;
  var STAR_D = 'M67.3 20.3L77.8 36.6C78.4 37.5 79.9 38.8 81.0 39.3L98.1 46.8C101.7 48.4 102.7 52.6 100.3 55.6L88.7 70.3C88.0 71.2 87.3 73.1 87.2 74.2L85.7 93.8C85.4 97.6 81.8 99.9 78.2 98.5L60.0 91.2C58.9 90.8 56.9 90.6 55.8 90.9L37.7 94.7C33.9 95.5 30.6 92.7 30.7 88.8L31.3 70.3C31.3 69.2 30.8 67.2 30.2 66.3L20.1 49.6C18.1 46.4 19.7 42.4 23.4 41.5L42.2 36.5C43.3 36.2 45.1 35.2 45.8 34.3L58.4 19.7C61.0 16.8 65.2 17.1 67.3 20.3Z';
  var STAR_GLINT = 'M49.8 41.9L59.3 27.6L60.2 26.9L61.1 26.5L62.1 26.3L63.1 26.4L64.0 26.8L64.9 27.5L65.6 28.4L72.7 43.5';

  /* 색 하나로 매트 파스텔 몸통 · 외곽선 · 음영을 함께 만들어요 */
  function matteSet(color, fallback) {
    var c = /^#[0-9a-fA-F]{6}$/.test(String(color || '')) ? color : fallback;
    return {
      base: c,
      body: mixHex(c, '#ffffff', 0.17),
      lite: mixHex(c, '#ffffff', 0.55),
      shade: mixHex(c, '#7a6a92', 0.24),
      ink: mixHex(c, '#4c3f5e', 0.44),
      pale: mixHex(c, '#ffffff', 0.74)
    };
  }

  function plushStarSvg(color) {
    svgSeq++;
    var t = matteSet(color, '#ffb3cd');
    var g = 'ps' + svgSeq;
    return '<svg class="plush-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false">'
      + '<defs>'
      + '<linearGradient id="' + g + '" x1=".26" y1=".02" x2=".74" y2="1">'
      + '<stop offset="0" stop-color="' + t.lite + '"/>'
      + '<stop offset=".42" stop-color="' + t.body + '"/>'
      + '<stop offset="1" stop-color="' + t.base + '"/>'
      + '</linearGradient>'
      + '<radialGradient id="' + g + 's" cx="50%" cy="88%" r="60%">'
      + '<stop offset="0" stop-color="' + t.shade + '" stop-opacity=".30"/>'
      + '<stop offset=".72" stop-color="' + t.shade + '" stop-opacity=".06"/>'
      + '<stop offset="1" stop-color="' + t.shade + '" stop-opacity="0"/>'
      + '</radialGradient>'
      + '</defs>'
      + '<path d="' + STAR_D + '" fill="url(#' + g + ')"/>'
      + '<path d="' + STAR_D + '" fill="url(#' + g + 's)"/>'
      + '<path d="' + STAR_D + '" fill="none" stroke="' + t.ink + '" stroke-width="2.3"'
      + ' stroke-linejoin="round" stroke-linecap="round"/>'
      + '<path d="' + STAR_GLINT + '" fill="none" stroke="' + t.pale + '" stroke-width="2.6"'
      + ' stroke-linejoin="round" stroke-linecap="round" opacity=".62"/>'
      + '</svg>';
  }

  function plushCloverSvg(color) {
    svgSeq++;
    var t = matteSet(color, '#93dfb4');
    var g = 'pc' + svgSeq;
    var leaf = 'M0 4 C-15 -2 -23 -14 -17 -24 C-11 -32 -3 -26 0 -18 C3 -26 11 -32 17 -24 C23 -14 15 -2 0 4 Z';
    var leafs = '<path d="' + leaf + '" transform="rotate(0) translate(0 -22)"/>'
      + '<path d="' + leaf + '" transform="rotate(90) translate(0 -22)"/>'
      + '<path d="' + leaf + '" transform="rotate(180) translate(0 -22)"/>'
      + '<path d="' + leaf + '" transform="rotate(270) translate(0 -22)"/>';
    return '<svg class="plush-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false">'
      + '<defs>'
      + '<linearGradient id="' + g + '" x1=".28" y1=".04" x2=".72" y2="1">'
      + '<stop offset="0" stop-color="' + t.body + '"/>'
      + '<stop offset=".5" stop-color="' + t.body + '"/>'
      + '<stop offset="1" stop-color="' + t.base + '"/>'
      + '</linearGradient>'
      + '<radialGradient id="' + g + 's" cx="50%" cy="84%" r="58%">'
      + '<stop offset="0" stop-color="' + t.shade + '" stop-opacity=".26"/>'
      + '<stop offset="1" stop-color="' + t.shade + '" stop-opacity="0"/>'
      + '</radialGradient>'
      + '</defs>'
      + '<path d="M60 62c-1.4 14 .6 24 6.6 33" fill="none" stroke="' + t.ink + '" stroke-width="2.2"'
      + ' stroke-linecap="round" opacity=".55"/>'
      + '<g transform="translate(60 57)">'
      + '<g stroke="' + t.ink + '" stroke-width="5" stroke-linejoin="round" fill="' + t.ink + '">' + leafs + '</g>'
      + '<g fill="url(#' + g + ')">' + leafs + '</g>'
      + '<g fill="url(#' + g + 's)">' + leafs + '</g>'
      + '<g fill="none" stroke="' + t.pale + '" stroke-width="2.4" stroke-linecap="round" opacity=".38">'
      + '<path d="M-5.4 -39.4C-8.6 -43.4 -11 -47.6 -10.6 -51"/>'
      + '<path d="M-39.4 -5.4C-43.4 -8.6 -47.6 -11 -51 -10.6"/>'
      + '</g>'
      + '<circle r="3.8" fill="' + t.ink + '" opacity=".42"/>'
      + '</g>'
      + '</svg>';
  }

  function plushCloudSvg(color) {
    svgSeq++;
    var t = matteSet(color, '#dcefff');
    var g = 'pd' + svgSeq;
    var puffs = '<circle cx="44" cy="58" r="22"/><circle cx="72" cy="44" r="26"/>'
      + '<circle cx="96" cy="58" r="21"/><rect x="23" y="50" width="87" height="31" rx="15.5"/>';
    return '<svg class="plush-art" viewBox="0 0 132 104" aria-hidden="true" focusable="false">'
      + '<defs>'
      + '<linearGradient id="' + g + '" x1=".3" y1=".02" x2=".7" y2="1">'
      + '<stop offset="0" stop-color="#ffffff"/>'
      + '<stop offset=".5" stop-color="' + t.body + '"/>'
      + '<stop offset="1" stop-color="' + t.base + '"/>'
      + '</linearGradient>'
      + '<radialGradient id="' + g + 's" cx="50%" cy="86%" r="60%">'
      + '<stop offset="0" stop-color="' + t.shade + '" stop-opacity=".22"/>'
      + '<stop offset="1" stop-color="' + t.shade + '" stop-opacity="0"/>'
      + '</radialGradient>'
      + '</defs>'
      + '<g stroke="' + t.ink + '" stroke-width="4.4" fill="' + t.ink + '" stroke-linejoin="round">' + puffs + '</g>'
      + '<g fill="url(#' + g + ')">' + puffs + '</g>'
      + '<g fill="url(#' + g + 's)">' + puffs + '</g>'
      + '<g fill="none" stroke="' + t.ink + '" stroke-width="1.7" stroke-linecap="round" opacity=".4">'
      + '<path d="M40 74c-2.6 5.4-2.2 10.6 1.2 14.6"/>'
      + '<path d="M99 68c2.6 5.4 2.2 10.6-1.2 14.6"/>'
      + '</g>'
      + '</svg>';
  }

  /* ---------- 방 안 블록 그리기 ---------- */
  function blockToolsHtml(roomId, key) {
    if (!diyMode.on) return '';
    var a = ' data-room="' + esc(roomId) + '" data-key="' + esc(key) + '"';
    return '<div class="blk-tools">'
      + '<button type="button" data-act="blk-up"' + a + ' aria-label="위로">↑</button>'
      + '<button type="button" data-act="blk-down"' + a + ' aria-label="아래로">↓</button>'
      + '<button type="button" data-act="blk-rename"' + a + ' aria-label="이름 수정">✎</button>'
      + '<button type="button" data-act="blk-hide"' + a + ' aria-label="숨기기">👁</button>'
      + '<button type="button" data-act="blk-del"' + a + ' aria-label="삭제">✕</button>'
      + '</div>';
  }

  /* ≡ 팝업이 열려 있으면 방 내용은 팝업칸에 그려요 (방 화면은 그대로 저장본) */
  var popRoomHost = null;
  var popRoomKeys = null;
  function paintRoom(roomId, parts) {
    var isCustom = roomId.indexOf('rc-') === 0;
    var host = (popRoomHost && popRoomHost.isConnected && popRoomHost.getAttribute('data-room') === String(roomId)) ? popRoomHost : null;
    var body = host || document.getElementById(isCustom ? 'room-custom-body' : 'room-' + roomId + '-body');
    if (!body) return;
    var only = host ? popRoomKeys : null;
    var meta = diyRoom(roomId);
    var html = '<div class="diy-stack">';
    var shown = 0;
    meta.seq.forEach(function (key) {
      if (only && only.length && only.indexOf(key) < 0) return;
      var b = null;
      meta.blocks.forEach(function (x) { if (x.key === key) b = x; });
      if (b) {
        if (b.hide) return;
        var frag = parts ? parts[b.key] : '';
        if (frag === undefined || frag === null || frag === '') return;
        shown++;
        html += '<section class="diy-block" data-block="' + esc(b.key) + '">'
          + blockToolsHtml(roomId, b.key) + frag + '</section>';
        return;
      }
      var cb = null;
      meta.custom.forEach(function (x) { if (x.id === key) cb = x; });
      if (!cb) return;
      if (cb.hide) return;
      shown++;
      html += customBlockHtml(roomId, cb);
    });
    if (!shown && !isChallengeRoom(roomId)) html += '<p class="diy-empty">아직 칸이 없어요</p>';
    html += '</div>';
    /* 이름에 '챌린지'가 들어간 방은 목표 여섯 칸 + 100일 타임라인을 맨 위에 함께 그려요 */
    if (isChallengeRoom(roomId)) {
      html = '<div id="challenge-root" class="ch-root">' + challengeInnerHtml() + '</div>' + html;
    }
    body.innerHTML = html;
    applyBlockTitles(body, roomId);
    var section = document.getElementById(isCustom ? 'room-custom' : 'room-' + roomId);
    if (section) {
      var rm = roomMeta(roomId);
      applyRoomTheme(section, rm.color);
      var h1 = section.querySelector('.rh-text h1');
      if (h1) h1.textContent = rm.title;
    }
    cbTimerEnsure();
    paintRoomTools();
    /* 방 맨 위 부서 서랍(접기·펴기)도 같이 최신으로 */
    try { if (window.KH && KH.paintDeptPanels) KH.paintDeptPanels(); } catch (e) { /* 무시 */ }
  }

  function applyBlockTitles(host, roomId) {
    var meta = diyRoom(roomId);
    meta.blocks.forEach(function (b) {
      if (!b.title) return;
      var el = host.querySelector('[data-block="' + b.key + '"]');
      if (!el) return;
      var t = el.querySelector('.sec-title');
      if (t) {
        /* 2026-12-20 — 접이식 카드 머리는 이름이 .dc-name 안에 있어요 */
        var dcName = t.querySelector('.dc-name');
        if (dcName) { dcName.textContent = b.title; return; }
        var node = null;
        for (var i = 0; i < t.childNodes.length; i++) {
          if (t.childNodes[i].nodeType === 3 && String(t.childNodes[i].nodeValue).trim()) { node = t.childNodes[i]; break; }
        }
        if (node) node.nodeValue = b.title;
        else t.insertBefore(document.createTextNode(b.title), t.firstChild);
      } else {
        var head = document.createElement('div');
        head.className = 'sec-title diy-block-title';
        head.textContent = b.title;
        el.insertBefore(head, el.firstChild);
      }
    });
  }

  function paintRoomById(roomId) {
    if (roomId === '1') renderRoom1();
    else if (roomId === '2') renderBeauty();
    else if (roomId === '3') renderWork();
    else if (roomId === '4') renderMemoRoom();
    else if (roomId === '5') renderNew();
    else if (roomId === '7') renderRoom7();
    else if (roomId === '8') renderRoom8();
    else if (roomId && roomId.indexOf('rc-') === 0) renderCustomRoom(roomId);
  }
  function paintCurrentRoom() {
    if (!currentRoom || currentRoom === 'home') return;
    paintRoomById(currentRoom);
  }

  function renderRoom7() {
    /* 7번 방은 빈 방이에요 — 댕댕이수첩은 메인의 땅콩이 별을 눌러 열립니다.
       사용자가 직접 붙인 DIY 칸은 그대로 보여 줘요. */
    paintRoom('7', {});
  }
  function renderRoom8() {
    paintRoom('8', { ledger: ledgerInnerHtml() });
  }
  function renderCustomRoom(id) {
    var room = null;
    diyState().customRooms.forEach(function (r) { if (r.id === id) room = r; });
    if (!room) { go('home'); return; }
    var titleEl = $('#room-custom-title');
    if (titleEl) titleEl.textContent = room.name;
    /* 방 이름에 '홀딩스'가 들어간 방은 어디에 두었든 케로홀딩스 화면으로 열어요 */
    if (window.KH && KH.isHoldingName && KH.isHoldingName(room.name) && KH.renderHoldingRoom) {
      KH.renderHoldingRoom(room);
      return;
    }
    paintRoom(id, {});
  }

  /* ---------------------------------------------------------
     13-2. 챌린지 방 — 목표 여섯 칸 + 100일 챌린지 타임라인
     · 방 이름(roomMeta 제목)에 '챌린지'가 들어 있으면 어느 방이든
       들어갈 때 자동으로 함께 그려져요 (대소문자·공백 무관).
  --------------------------------------------------------- */
  var CH_DEFAULT_ITEMS = [
    { id: 'ch-blog', name: '블로그', color: '#f3cd8b' }
  ];
  var CH_COLORS = ['#7fc9b0', '#9fd2f2', '#f0a3b7', '#f3cd8b', '#b7a8ea', '#f5b48f', '#cfd98f', '#dcb0e8'];
  var CH_MAX_ITEMS = 10;
  var CH_STATE_LABEL = { ok: '성공', half: '반 성공', fail: '실패' };
  var chPopTarget = null;

  function chItemDefaults() {
    return CH_DEFAULT_ITEMS.map(function (d) {
      return { id: d.id, name: d.name, color: d.color, days: {}, start: currentDay };
    });
  }

  function challengeState() {
    var c = state.challenge;
    if (!c || typeof c !== 'object') c = state.challenge = {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(c.start || ''))) c.start = currentDay;
    var goals = [];
    var src = Array.isArray(c.goals) ? c.goals : [];
    for (var i = 0; i < 6; i++) {
      var g = (src[i] && typeof src[i] === 'object') ? src[i] : {};
      goals.push({
        title: typeof g.title === 'string' ? g.title.slice(0, 24) : '',
        text: typeof g.text === 'string' ? g.text.slice(0, 80) : ''
      });
    }
    c.goals = goals;
    /* 처음 열 때만 기본 항목(블로그)을 담아요 — 다 지우면 빈 채로 남겨 둡니다 */
    if (!Array.isArray(c.items)) c.items = chItemDefaults();
    c.items = c.items.filter(function (it) {
      /* 2026-12-20 — 운동·공부·금주는 영구 삭제했어요 (예전 저장본 id는 다시 살아나지 않게 걸러요) */
      var lid = String((it && it.id) || '');
      return !!it && typeof it === 'object' && lid !== 'ch-manbo' && lid !== 'ch-geumju' && lid !== 'ch-study';
    }).map(function (it, i) {
      var nm = (typeof it.name === 'string' && it.name.trim()) ? it.name.trim().slice(0, 16) : '목표';
      var o = {
        id: (typeof it.id === 'string' && it.id) ? it.id : ('ch-' + i + '-' + nowMs().toString(36)),
        name: nm,
        color: /^#[0-9a-fA-F]{6}$/.test(String(it.color || '')) ? it.color : CH_COLORS[i % CH_COLORS.length],
        /* 챌린지마다 자기 시작 날짜가 있어요 — 없던 저장본은 방 시작 날짜로 채워요 */
        start: /^\d{4}-\d{2}-\d{2}$/.test(String(it.start || '')) ? it.start : c.start,
        days: {}
      };
      var dsrc = (it.days && typeof it.days === 'object') ? it.days : {};
      Object.keys(dsrc).forEach(function (k) {
        var n = Number(k);
        if (!(n >= 1 && n <= 100)) return;
        var v = dsrc[k];
        if (v === 'ok' || v === 'half' || v === 'fail') o.days[String(n)] = v;
      });
      return o;
    }).slice(0, CH_MAX_ITEMS);
    return c;
  }

  /* 챌린지 1일차 = 그 챌린지의 시작한 날. 오늘 홍이 몇 일차인지 1~100 밖이면 0 또는 101+ */
  function chStartOf(item) {
    /* 아이템에 자기 시작 날짜가 있으면 상태를 다시 정리하지 않고 그대로 써요
       (challengeState는 아이템을 새 객체로 다시 만들어서, 수정 중인 item이 끊기면 안 돼요) */
    if (item && /^\d{4}-\d{2}-\d{2}$/.test(String(item.start || ''))) return item.start;
    return challengeState().start;
  }
  function chDayIndex(key, item) {
    var start = chStartOf(item);
    var a = parseKey(start), b = parseKey(key);
    if (isNaN(a.getTime()) || isNaN(b.getTime())) return 0;
    var ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    var ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((ub - ua) / 86400000) + 1;
  }
  function chToday(item) { return chDayIndex(currentDay, item); }
  function chKeyOfDay(n, item) {
    return dayKey(addDays(parseKey(chStartOf(item)), n - 1));
  }

  function chStats(item) {
    var ok = 0, half = 0, fail = 0;
    for (var i = 1; i <= 100; i++) {
      var v = item.days[String(i)];
      if (v === 'ok') ok++;
      else if (v === 'half') half++;
      else if (v === 'fail') fail++;
    }
    return { ok: ok, half: half, fail: fail, pct: Math.round(ok + half * 0.5) };
  }

  function isChallengeRoom(roomId) {
    if (!roomId || roomId === 'home') return false;
    var t = '';
    try { t = String(roomMeta(String(roomId)).title || ''); } catch (e) { return false; }
    t = t.replace(/\s+/g, '').toLowerCase();
    return t.indexOf('챌린지') >= 0 || t.indexOf('challenge') >= 0;
  }

  function chCardHtml(it) {
    var today = chToday(it);
    var st = chStats(it);
    var cur = (today >= 1 && today <= 100) ? (it.days[String(today)] || '') : '';
    var dark = mixHex(it.color, '#5b4a6b', 0.16);
    var lite = mixHex(it.color, '#ffffff', 0.58);
    var ink = mixHex(it.color, '#3a3048', 0.66);
    var sub = st.pct + '% · 성공 ' + st.ok + (st.half ? ' · 반 ' + st.half : '');
    var dayTxt = (today >= 1 && today <= 100) ? (today + '일차') : (today < 1 ? '시작 전' : '100일 지남');
    var boxMark = cur === 'ok' ? '✓' : (cur === 'half' ? '✓' : (cur === 'fail' ? '–' : ''));
    var html = '<article class="ch-card" data-ch="' + esc(it.id) + '" style="--ch:' + it.color + ';--ch-d:' + dark + ';--ch-l:' + lite + ';--ch-i:' + ink + '">';
    html += '<div class="ch-card-head">';
    html += '<span class="ch-grip" aria-hidden="true" title="꾹 눌러 순서 바꾸기">⠿</span>';
    html += '<span class="ch-mark' + (cur ? ' on s-' + cur : '') + '" aria-hidden="true">✓</span>';
    html += '<button type="button" class="ch-name-wrap" data-act="ch-edit" data-id="' + esc(it.id) + '" aria-label="' + esc(it.name) + ' 이름·시작 날짜·색 고치기">'
      + '<span class="ch-name-row"><span class="ch-name">' + esc(it.name) + '</span>'
      + '<span class="ch-day">' + esc(dayTxt) + '</span></span>'
      + '<span class="ch-sub">' + esc(sub) + '</span></button>';
    html += '<button type="button" class="ch-state' + (cur ? ' s-' + cur : ' s-none') + '" data-act="ch-today" data-id="' + esc(it.id) + '"'
      + ' aria-label="오늘 ' + esc(it.name) + ' 상태 고르기">' + boxMark + '</button>';
    html += '</div>';
    html += '<div class="ch-grid" role="group" aria-label="' + esc(it.name) + ' 목표 기록">';
    for (var i = 1; i <= 100; i++) {
      var v = it.days[String(i)] || '';
      html += '<button type="button" class="ch-cell' + (v ? ' s-' + v : '') + (i === today ? ' today' : '') + '"'
        + ' data-act="ch-cell" data-id="' + esc(it.id) + '" data-day="' + i + '"'
        + ' aria-label="' + i + '일차 ' + (CH_STATE_LABEL[v] || '기록 없음') + '"></button>';
    }
    html += '</div></article>';
    return html;
  }

  function challengeInnerHtml() {
    var c = challengeState();
    tmReconcileSleep();
    var html = '<div class="ch-wrap">';

    /* 2026-12-23 — 기존 '목표' 칸(목표 여섯 칸 + 100일 타임라인)은 데일리 > 목표 서브탭(구슬)으로 옮겼어요.
       여기(챌린지)에는 전자시계·타이머만 남깁니다. */

    /* 전자시계 카운트다운 알람 타이머 */
    html += challengeClockHtml();
    /* 5종 타이머 카드 — 수면 · 단식 · 운동 · 공부 · 금주 */
    html += challengeTimersHtml();

    html += '</div>';
    return html;
  }

  function paintChallenge() {
    var root = document.getElementById('challenge-root');
    var pop = document.querySelector('.kk-challenge');
    [root, pop].forEach(function (el) {
      if (!el) return;
      var old = el.querySelector('details.ch-old');
      var wasOpen = !!(old && old.open);
      el.innerHTML = challengeInnerHtml();
      if (wasOpen) {
        var nd = el.querySelector('details.ch-old');
        if (nd) nd.open = true;
      }
    });
    if (tmDetail.open) { try { paintTmDetail(); } catch (eTpc) { /* 무시 */ } }
    tmPaintAll();
    tmTickEnsure();
  }

  /* ---------------------------------------------------------
     13-3. 챌린지 탭 — 전자시계 알람 · 5종 타이머 (2026-12-20)
     · 기존 수면(state.sleep)·단식(state.diet.fast) 기록을 그대로 이어 받아요
     · 새 저장값 state.timers (SYNC_KEYS · 백업에 함께 실려요)
  --------------------------------------------------------- */
  var TM_DEFS = [
    { id: 'sleep', name: '수면' },
    { id: 'fast', name: '단식' },
    { id: 'exercise', name: '운동' },
    { id: 'study', name: '공부' },
    { id: 'alcohol', name: '금주' }
  ];
  var TM_IDS = ['sleep', 'fast', 'exercise', 'study', 'alcohol'];
  var TM_MIN_MS = 1000;
  var TM_MAX_RECS = 4000;
  var TM_KEEP_DAYS = 120;
  var TM_ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.4"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M4 20h4.1l10.5-10.5a2 2 0 0 0 0-2.8l-1.3-1.3a2 2 0 0 0-2.8 0L4 15.9V20z"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M13.6 6.6l3.8 3.8"/></svg>',
    reset: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M4.8 5.2v4h4"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M5.1 9.2a7 7 0 1 1-.2 5.6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a5.2 5.2 0 0 0-5.2 5.2v3.4c0 1.4-.5 2.5-1.4 3.5-.5.5-.1 1.4.6 1.4h12c.7 0 1.1-.9.6-1.4-.9-1-1.4-2.1-1.4-3.5V8.4A5.2 5.2 0 0 0 12 3.2zm0 17.1a2.2 2.2 0 0 0 2.1-1.6H9.9a2.2 2.2 0 0 0 2.1 1.6z"/></svg>',
    slash: '<svg class="clk-slash" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M4.5 4.5l15 15"/></svg>',
    chevL: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevR: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function tmValidId(id) { return TM_IDS.indexOf(String(id)) >= 0; }
  function tmDef(id) {
    for (var i = 0; i < TM_DEFS.length; i++) if (TM_DEFS[i].id === id) return TM_DEFS[i];
    return TM_DEFS[0];
  }

  function timersOf() {
    if (!state.timers || typeof state.timers !== 'object') state.timers = defaultTimers();
    var t = state.timers;
    if (!t.alarm || typeof t.alarm !== 'object') t.alarm = { setMs: 0, remainMs: 0, endsAt: 0, sound: true };
    if (!t.run || typeof t.run !== 'object') t.run = {};
    if (!t.recs || typeof t.recs !== 'object') t.recs = {};
    TM_IDS.forEach(function (tid) {
      var r = t.run[tid];
      if (!r || typeof r !== 'object') r = t.run[tid] = { startAt: 0, baseMs: 0 };
      if (typeof r.startAt !== 'number' || !isFinite(r.startAt) || r.startAt < 0) r.startAt = 0;
      if (typeof r.baseMs !== 'number' || !isFinite(r.baseMs) || r.baseMs < 0) r.baseMs = 0;
      if (!Array.isArray(t.recs[tid])) t.recs[tid] = [];
    });
    if (!t.sleepSnap || typeof t.sleepSnap !== 'object') t.sleepSnap = {};
    if (!Array.isArray(t.order)) t.order = TM_IDS.slice();
    var ord0 = [];
    t.order.forEach(function (id) {
      id = String(id);
      if (TM_IDS.indexOf(id) >= 0 && ord0.indexOf(id) < 0) ord0.push(id);
    });
    TM_IDS.forEach(function (id) { if (ord0.indexOf(id) < 0) ord0.push(id); });
    t.order = ord0;
    if (!t.names || typeof t.names !== 'object') t.names = {};
    if (!t.stats || typeof t.stats !== 'object') t.stats = { alarmStarts: 0, alarmFinishes: 0 };
    if (!isFinite(Number(t.stats.alarmStarts)) || Number(t.stats.alarmStarts) < 0) t.stats.alarmStarts = 0;
    if (!isFinite(Number(t.stats.alarmFinishes)) || Number(t.stats.alarmFinishes) < 0) t.stats.alarmFinishes = 0;
    return t;
  }

  function tmOrder() { return timersOf().order.slice(); }
  function tmName(tid) {
    var t = timersOf();
    var n = t.names ? t.names[tid] : '';
    if (typeof n === 'string' && n.replace(/\s+/g, ' ').trim()) return n.replace(/\s+/g, ' ').trim().slice(0, 12);
    return tmDef(tid).name;
  }
  function tmSetName(tid, name) {
    if (!tmValidId(tid)) return;
    var t = timersOf();
    var nm = String(name === undefined || name === null ? '' : name).replace(/\s+/g, ' ').trim().slice(0, 12);
    var defName = tmDef(tid).name;
    if (!nm || nm === defName) { delete t.names[tid]; return tmName(tid); }
    t.names[tid] = nm;
    return nm;
  }

  function tmElapsed(tid) {
    var r = timersOf().run[tid];
    var ms = r.baseMs;
    if (r.startAt > 0) ms += Math.max(0, Date.now() - r.startAt);
    return Math.max(0, ms);
  }
  /* 24시간 미만은 00:00:00 · 24시간(1일) 이상부터만 앞에 N일이 붙어요 */
  function fmtTmDuration(ms) {
    var s = Math.floor(Math.max(0, ms) / 1000);
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    var clock = pad2(h) + ':' + pad2(m) + ':' + pad2(sec);
    return d > 0 ? (d + '일 ' + clock) : clock;
  }
  function tmHuman(ms) {
    var sec = Math.floor(Math.max(0, ms) / 1000);
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    if (h > 0) return h + '시간' + (m > 0 ? ' ' + m + '분' : '');
    if (m > 0) return m + '분';
    return sec > 0 ? sec + '초' : '0분';
  }
  function tmClockHM(ts) {
    var d = new Date(Number(ts) || 0);
    if (!ts || isNaN(d.getTime())) return '';
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  /* ---- 예전 수면(state.sleep.days) · 단식(state.diet.fast) 기록과 맞추기 ---- */
  /* 날짜 경계(자정 00:00)로 구간을 날짜별로 나눠요 — 하루 최대 24시간 */
  function tmSplitRange(startMs, endMs, out) {
    var s = Number(startMs), e = Number(endMs);
    if (!(s > 0 && e > s)) return out;
    var cur = new Date(s);
    var guard = 0;
    while (cur.getTime() < e && guard < 5000) {
      guard++;
      var y = cur.getFullYear(), m = cur.getMonth(), d = cur.getDate();
      var dayStart = new Date(y, m, d, 0, 0, 0, 0).getTime();
      var dayEnd = new Date(y, m, d + 1, 0, 0, 0, 0).getTime();
      var segS = Math.max(s, dayStart);
      var segE = Math.min(e, dayEnd);
      if (segE > segS) {
        var k = y + '-' + pad2(m + 1) + '-' + pad2(d);
        out[k] = (out[k] || 0) + (segE - segS);
      }
      if (!(dayEnd > dayStart)) break;
      cur = new Date(dayEnd);
    }
    return out;
  }
  function tmRecDateMap(r) {
    var out = {};
    if (!r) return out;
    var ms = Number(r.ms) || 0;
    if (r.start > 0 && r.end > r.start) tmSplitRange(r.start, r.end, out);
    else if (r.date && ms > 0) out[r.date] = (out[r.date] || 0) + ms;
    return out;
  }
  function tmRefreshDatesForRec(tid, rec) {
    var m = tmRecDateMap(rec);
    Object.keys(m).forEach(function (k) { tmRefreshDay(tid, k); });
  }
  function tmDayTotalMs(tid, key, withRunning) {
    var map = tmTotalsByDay(tid, withRunning);
    return Number(map[key]) || 0;
  }
  function tmSleepRefreshDay(key) {
    var total = tmDayTotalMs('sleep', key, false);
    var min = total > 0 ? Math.max(1, Math.min(1440, Math.round(total / 60000))) : 0;
    var s = state.sleep;
    if (!s || typeof s !== 'object') s = state.sleep = defaultSleep();
    if (!s.days || typeof s.days !== 'object') s.days = {};
    if (min > 0) s.days[key] = min; else delete s.days[key];
    timersOf().sleepSnap[key] = min;
  }
  function tmFastRefreshDay(key) {
    var total = tmDayTotalMs('fast', key, false);
    var min = total > 0 ? Math.max(1, Math.min(7 * 1440, Math.round(total / 60000))) : 0;
    var f = dietOf().fast;
    if (!f.history || typeof f.history !== 'object') f.history = {};
    if (min > 0) f.history[key] = min; else delete f.history[key];
  }
  function tmRefreshDay(tid, key) {
    if (!key) return;
    if (tid === 'sleep') tmSleepRefreshDay(key);
    else if (tid === 'fast') tmFastRefreshDay(key);
  }
  /* 케톡 뷰티부장 서랍이 state.sleep.days 를 직접 고치면 그 날 기록을 따라 옮겨요 */
  function tmReconcileSleep() {
    var t = timersOf();
    var cut = dayKey(addDays(new Date(), -TM_KEEP_DAYS));
    var days = (state.sleep && state.sleep.days && typeof state.sleep.days === 'object') ? state.sleep.days : {};
    var snap = t.sleepSnap;
    var keys = {};
    Object.keys(days).forEach(function (k) { if (/^\d{4}-\d{2}-\d{2}$/.test(k)) keys[k] = 1; });
    Object.keys(snap).forEach(function (k) { keys[k] = 1; });
    var changed = false;
    Object.keys(keys).forEach(function (k) {
      if (k < cut) { if (snap[k] !== undefined) { delete snap[k]; changed = true; } return; }
      var cur = Math.round(Number(days[k]) || 0);
      var old = snap[k] === undefined ? 0 : Math.round(Number(snap[k]) || 0);
      if (cur === old) return;
      changed = true;
      var rest = t.recs.sleep.filter(function (r) { return r.date !== k; });
      if (cur > 0) rest.push({ id: 'ex-sleep-' + k + '-' + nowMs().toString(36), date: k, start: 0, end: 0, ms: Math.round(cur * 60000) });
      rest.sort(function (a, b) { return (a.end || 0) - (b.end || 0); });
      t.recs.sleep = rest;
      snap[k] = cur;
    });
    return changed;
  }
  /* 실행 시각을 예전 저장값(state.sleep.startAt · state.diet.fast.startAt)에도 비춰요 */
  function tmSyncRunLegacy(tid) {
    var t = timersOf();
    if (!tid || tid === 'sleep') {
      var s = state.sleep;
      if (!s || typeof s !== 'object') s = state.sleep = defaultSleep();
      s.startAt = t.run.sleep.startAt > 0 ? (Date.now() - tmElapsed('sleep')) : 0;
    }
    if (!tid || tid === 'fast') {
      var f = dietOf().fast;
      f.startAt = t.run.fast.startAt > 0 ? (Date.now() - tmElapsed('fast')) : 0;
    }
  }

  /* ---- 5종 타이머 카드 ---- */
  function challengeTimersHtml() {
    var html = '<section class="tm-list" aria-label="타이머">';
    tmOrder().forEach(function (tid) {
      var def = tmDef(tid);
      var nm = tmName(tid);
      var r = timersOf().run[tid];
      var running = r.startAt > 0;
      var paused = !running && r.baseMs > 0;
      var ms = tmElapsed(tid);
      var isOpen = !!(tmDetail.open && tmDetail.tm === tid);
      html += '<article class="tm-card tm-' + tid + (running ? ' running' : (paused ? ' paused' : '')) + (isOpen ? ' tm-open' : '') + '" data-tm-card="' + tid + '" data-tm="' + tid + '" data-act="tm-open" tabindex="0" aria-expanded="' + (isOpen ? 'true' : 'false') + '">';
      html += '<span class="tm-name"><i class="tm-dot" aria-hidden="true"></i><b data-tm-name="' + tid + '">' + esc(nm) + '</b></span>';
      html += '<span class="tm-time" data-tm-clock="' + tid + '">' + fmtTmDuration(ms) + '</span>';
      html += '<span class="tm-btns">'
        + '<button type="button" class="tm-btn tm-b-play' + (running ? ' on' : '') + '" data-act="tm-start" data-tm="' + tid + '" aria-label="' + esc(nm) + ' 시작">' + TM_ICON.play + '</button>'
        + '<button type="button" class="tm-btn tm-b-stop" data-act="tm-stop" data-tm="' + tid + '" aria-label="' + esc(nm) + ' 정지">' + TM_ICON.stop + '</button>'
        + '<button type="button" class="tm-btn tm-b-edit" data-act="tm-edit" data-tm="' + tid + '" aria-label="' + esc(nm) + ' 수정">' + TM_ICON.edit + '</button>'
        + '</span>';
      html += '</article>';
      if (isOpen) html += tmInlineDetailHtml(tid, true);
    });
    html += '</section>';
    return html;
  }
  function tmPaintCards() {
    TM_DEFS.forEach(function (def) {
      var r = timersOf().run[def.id];
      var running = r.startAt > 0;
      var paused = !running && r.baseMs > 0;
      var text = fmtTmDuration(tmElapsed(def.id));
      var nm = tmName(def.id);
      $all('[data-tm-clock="' + def.id + '"]').forEach(function (n) { if (n.textContent !== text) n.textContent = text; });
      $all('[data-tm-name="' + def.id + '"]').forEach(function (n) { if (n.textContent !== nm) n.textContent = nm; });
      $all('[data-tm-card="' + def.id + '"]').forEach(function (c) {
        c.classList.toggle('running', running);
        c.classList.toggle('paused', paused);
        var bp = c.querySelector('.tm-b-play'); if (bp) bp.classList.toggle('on', running);
      });
    });
  }
  function tmStart(tid) {
    if (!tmValidId(tid)) return;
    tmReconcileSleep();
    var r = timersOf().run[tid];
    if (r.startAt > 0) return;
    r.startAt = Date.now();
    tmSyncRunLegacy(tid);
    save();
    tmPaintAll();
    if (tmDetail.open && tmDetail.tm === tid) { try { paintTmDetail(); } catch (eT1) { /* 무시 */ } }
    tmTickEnsure();
  }
  function tmPause(tid) {
    if (!tmValidId(tid)) return;
    var r = timersOf().run[tid];
    if (!(r.startAt > 0)) return;
    r.baseMs += Math.max(0, Date.now() - r.startAt);
    r.startAt = 0;
    tmSyncRunLegacy(tid);
    save();
    tmPaintAll();
    tmTickEnsure();
  }
  function tmStop(tid) {
    if (!tmValidId(tid)) return;
    var t = timersOf();
    var r = t.run[tid];
    var ms = tmElapsed(tid);
    r.startAt = 0; r.baseMs = 0;
    var rec = null;
    if (ms >= TM_MIN_MS) {
      ms = Math.round(ms);
      var now = Date.now();
      rec = {
        id: 'tm-' + nowMs().toString(36) + Math.floor(Math.random() * 1296).toString(36),
        date: todayKey(), start: now - ms, end: now, ms: ms
      };
      t.recs[tid].push(rec);
      if (t.recs[tid].length > TM_MAX_RECS) t.recs[tid] = t.recs[tid].slice(-TM_MAX_RECS);
      tmRefreshDatesForRec(tid, rec);
    }
    tmSyncRunLegacy(tid);
    save();
    tmPaintAll();
    if (tmDetail.open && tmDetail.tm === tid) { try { paintTmDetail(); } catch (eT2) { /* 무시 */ } }
    tmTickEnsure();
    if (rec) toast(tmName(tid) + ' · ' + tmHuman(rec.ms) + ' 기록했어요');
  }

  /* ---- 전자시계 카운트다운 알람 ---- */
  function clkOf() {
    var t = timersOf();
    var a = t.alarm;
    if (!a || typeof a !== 'object') a = t.alarm = { setMs: 0, remainMs: 0, endsAt: 0, sound: true };
    if (typeof a.setMs !== 'number' || !isFinite(a.setMs) || a.setMs < 0) a.setMs = 0;
    if (typeof a.remainMs !== 'number' || !isFinite(a.remainMs) || a.remainMs < 0) a.remainMs = 0;
    if (typeof a.endsAt !== 'number' || !isFinite(a.endsAt) || a.endsAt < 0) a.endsAt = 0;
    if (typeof a.sound !== 'boolean') a.sound = true;
    return a;
  }
  function clkRemainMs() {
    var a = clkOf();
    if (a.endsAt > 0) return Math.max(0, a.endsAt - Date.now());
    return Math.max(0, a.remainMs);
  }
  function clkParts(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    return { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
  }
  function challengeClockHtml() {
    var a = clkOf();
    var p = clkParts(clkRemainMs());
    var presets = [[60, '1분'], [180, '3분'], [300, '5분'], [600, '10분'], [900, '15분'], [1200, '20분'], [1800, '30분'], [3600, '1시간']];
    var ro = a.endsAt > 0 ? ' readonly' : '';
    var html = '<section class="clk-card' + (a.endsAt > 0 ? ' running' : '') + '" aria-label="알람 타이머">';
    html += '<div class="clk-face">'
      + '<input class="clk-part" data-clk="h" type="text" inputmode="numeric" autocomplete="off" maxlength="2" value="' + pad2(Math.min(99, p.h)) + '" aria-label="시"' + ro + '>'
      + '<span class="clk-sep" aria-hidden="true">:</span>'
      + '<input class="clk-part" data-clk="m" type="text" inputmode="numeric" autocomplete="off" maxlength="2" value="' + pad2(p.m) + '" aria-label="분"' + ro + '>'
      + '<span class="clk-sep" aria-hidden="true">:</span>'
      + '<input class="clk-part" data-clk="s" type="text" inputmode="numeric" autocomplete="off" maxlength="2" value="' + pad2(p.s) + '" aria-label="초"' + ro + '>'
      + '</div>';
    html += '<div class="clk-presets">';
    presets.forEach(function (pr) {
      var on = a.endsAt === 0 && a.remainMs === pr[0] * 1000;
      html += '<button type="button" class="clk-preset' + (on ? ' on' : '') + '" data-act="clk-preset" data-sec="' + pr[0] + '">' + pr[1] + '</button>';
    });
    html += '</div>';
    html += '<div class="clk-ctrls">'
      + '<button type="button" class="clk-ctrl clk-play" data-act="clk-start" aria-label="시작">' + TM_ICON.play + '</button>'
      + '<button type="button" class="clk-ctrl" data-act="clk-pause" aria-label="일시정지">' + TM_ICON.pause + '</button>'
      + '<button type="button" class="clk-ctrl" data-act="clk-reset" aria-label="초기화">' + TM_ICON.reset + '</button>'
      + '<button type="button" class="clk-ctrl clk-bell' + (a.sound ? ' on' : '') + '" data-act="clk-sound" aria-pressed="' + (a.sound ? 'true' : 'false') + '" aria-label="알람 소리">' + TM_ICON.bell + TM_ICON.slash + '</button>'
      + '</div>';
    html += '</section>';
    return html;
  }
  function tmPaintClock() {
    var a = clkOf();
    var running = a.endsAt > 0;
    var p = clkParts(clkRemainMs());
    var vals = { h: pad2(Math.min(99, p.h)), m: pad2(p.m), s: pad2(p.s) };
    $all('[data-clk]').forEach(function (inp) {
      var part = inp.getAttribute('data-clk');
      inp.readOnly = running;
      if (document.activeElement === inp) return;
      if (inp.value !== vals[part]) inp.value = vals[part];
    });
    $all('.clk-card').forEach(function (el) { el.classList.toggle('running', running); });
    $all('[data-act="clk-sound"]').forEach(function (b) {
      b.classList.toggle('on', !!a.sound);
      b.setAttribute('aria-pressed', a.sound ? 'true' : 'false');
    });
    $all('[data-act="clk-preset"]').forEach(function (b) {
      var sec = Number(b.getAttribute('data-sec')) || 0;
      b.classList.toggle('on', !running && a.remainMs === sec * 1000);
    });
  }
  function clkInputsToState() {
    var a = clkOf();
    if (a.endsAt > 0) return;
    var p = { h: 0, m: 0, s: 0 };
    $all('[data-clk]').forEach(function (inp) {
      var part = inp.getAttribute('data-clk');
      var n = Number(String(inp.value || '').replace(/[^0-9]/g, '')) || 0;
      if (part === 'h') p.h = Math.min(99, n);
      else if (part === 'm') p.m = Math.min(59, n);
      else if (part === 's') p.s = Math.min(59, n);
    });
    var ms = (p.h * 3600 + p.m * 60 + p.s) * 1000;
    a.setMs = ms;
    a.remainMs = ms;
  }
  var clkSaveT = 0;
  function clkSaveSoon() {
    if (clkSaveT) window.clearTimeout(clkSaveT);
    clkSaveT = window.setTimeout(function () { clkSaveT = 0; save(); }, 400);
  }
  function clkFinish() {
    var a = clkOf();
    a.endsAt = 0;
    a.remainMs = 0;
    try { timersOf().stats.alarmFinishes = (Number(timersOf().stats.alarmFinishes) || 0) + 1; } catch (eSt2) { /* 무시 */ }
    save();
    tmPaintAll();
    tmTickEnsure();
    if (a.sound) playMusicBoxAlarm();
    showClkAlarm();
  }
  function showClkAlarm() {
    var el = $('#clk-alarm');
    if (!el) return;
    var d = new Date();
    var t = $('#clk-alarm-time');
    if (t) t.textContent = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    var wasHidden = el.hidden;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    if (wasHidden) ovPush('clkalarm');
    try { if (navigator.vibrate) navigator.vibrate([260, 120, 260, 120, 260]); } catch (e) { /* 무시 */ }
  }
  function hideClkAlarm() {
    stopMusicBoxAlarm();
    var el = $('#clk-alarm');
    if (el) el.hidden = true;
    tmOverflowReset();
  }
  function closeClkAlarm() {
    var top = ovStack[ovStack.length - 1];
    if (top && top.kind === 'clkalarm') { ovPopTop(); return; }
    hideClkAlarm();
  }
  /* 열려 있는 창(시트·팝업·알림)이 있으면 바탕 스크롤을 잠가요 */
  function tmOverflowReset() {
    var any = false;
    try {
      if (sheet && !sheet.hidden) any = true;
      if (daySheet && !daySheet.hidden) any = true;
      if (passportEl && !passportEl.hidden) any = true;
      if (ledgerEl && !ledgerEl.hidden) any = true;
      if (briefingEl && !briefingEl.hidden) any = true;
      var ids = ['tm-detail', 'tm-edit', 'clk-alarm', 'ch-pop', 'gsearch', 'kk-confirm'];
      for (var i = 0; i < ids.length; i++) {
        var el = document.getElementById(ids[i]);
        if (el && !el.hidden) any = true;
      }
    } catch (e) { any = false; }
    document.body.style.overflow = any ? 'hidden' : '';
  }

  /* ---- 오르골 알람 소리 (Web Audio API · 외부 파일 없음) ---- */
  var mbCtx = null;
  var mbAlarmOn = false;
  var mbLoopT = 0;
  var mbGuardT = 0;
  var mbRunId = 0;
  var mbVoices = [];
  var MB_MELODY = [
    1046.50, 1318.51, 1567.98, 1318.51, 1174.66, 987.77, 783.99, 987.77,
    1046.50, 1318.51, 1567.98, 1318.51, 1174.66, 987.77, 1318.51, 1046.50
  ];
  function alarmEnsureAudio() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!mbCtx) mbCtx = new AC();
      if (mbCtx.state === 'suspended' && mbCtx.resume) { try { mbCtx.resume(); } catch (e) { /* 무시 */ } }
      return mbCtx;
    } catch (e2) { return null; }
  }
  function mbNote(ctx, freq, t, dur, vol) {
    try {
      var out = ctx.createGain();
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      out.gain.exponentialRampToValueAtTime(0.0006, t + dur);
      out.gain.setValueAtTime(0, t + dur + 0.02);
      out.connect(ctx.destination);
      var partials = [[1, 1], [2, 0.3], [3, 0.12], [4.2, 0.06]];
      for (var i = 0; i < partials.length; i++) {
        var o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq * partials[i][0], t);
        var pg = ctx.createGain();
        pg.gain.setValueAtTime(partials[i][1], t);
        o.connect(pg);
        pg.connect(out);
        o.start(t);
        o.stop(t + dur + 0.06);
        mbVoices.push(o);
      }
    } catch (e3) { /* 무시 */ }
  }
  function mbScheduleBar(ctx, runId) {
    var t0 = ctx.currentTime + 0.05;
    var step = 0.25;
    for (var i = 0; i < MB_MELODY.length; i++) mbNote(ctx, MB_MELODY[i], t0 + i * step, 1.15, 0.13);
    mbNote(ctx, 523.25, t0, 1.8, 0.085);
    mbNote(ctx, 783.99, t0 + 8 * step, 1.8, 0.075);
    mbNote(ctx, 1567.98, t0 + 15 * step, 1.6, 0.09);
    mbNote(ctx, 1046.50, t0 + 15 * step, 1.6, 0.07);
    var len = MB_MELODY.length * step + 0.35;
    mbLoopT = window.setTimeout(function () {
      if (!mbAlarmOn || runId !== mbRunId) return;
      var c2 = alarmEnsureAudio();
      if (c2) mbScheduleBar(c2, runId);
    }, Math.max(1200, len * 1000));
  }
  function playMusicBoxAlarm() {
    stopMusicBoxAlarm();
    var ctx = alarmEnsureAudio();
    if (!ctx) return;
    mbRunId++;
    var runId = mbRunId;
    mbAlarmOn = true;
    mbScheduleBar(ctx, runId);
    if (mbGuardT) window.clearTimeout(mbGuardT);
    mbGuardT = window.setTimeout(function () {
      if (runId === mbRunId) stopMusicBoxAlarm();
    }, 60000);
  }
  function stopMusicBoxAlarm() {
    mbAlarmOn = false;
    if (mbLoopT) { window.clearTimeout(mbLoopT); mbLoopT = 0; }
    if (mbGuardT) { window.clearTimeout(mbGuardT); mbGuardT = 0; }
    var list = mbVoices.splice(0, mbVoices.length);
    list.forEach(function (o) { try { o.stop(); } catch (e) { /* 무시 */ } });
  }

  /* ---- 틱 — 실행 중인 타이머·카운트다운만 갱신해요 ---- */
  var tmTickTimer = 0;
  function tmAnyActive() {
    var t = timersOf();
    if (t.alarm.endsAt > 0) return true;
    for (var i = 0; i < TM_IDS.length; i++) if (t.run[TM_IDS[i]].startAt > 0) return true;
    return false;
  }
  function tmTickEnsure() {
    if (tmAnyActive()) {
      if (!tmTickTimer) tmTickTimer = window.setInterval(tmTick, 250);
    } else if (tmTickTimer) {
      window.clearInterval(tmTickTimer);
      tmTickTimer = 0;
    }
  }
  function tmTick() {
    var t = timersOf();
    if (t.alarm.endsAt > 0) {
      if (Date.now() >= t.alarm.endsAt) clkFinish();
      else tmPaintClock();
    }
    tmPaintCards();
    if (tmDetail.open && tmDetail.tm && tmDetail.view === 'day') {
      var runD = timersOf().run[tmDetail.tm];
      if (runD && (runD.startAt > 0 || runD.baseMs > 0) && Date.now() - tmDetailPaintAt > 900) {
        tmDetailPaintAt = Date.now();
        try { tmDetailLivePatch(); } catch (eTmd) { /* 무시 */ }
      }
    }
    if (!tmAnyActive()) tmTickEnsure();
  }
  /* 진행 중인 타이머는 버튼을 다시 그리지 않고 숫자·그래프·목록만 조용히 갱신해요 */
  function tmDetailLivePatch() {
    var tid = tmDetail.tm;
    if (!tmValidId(tid)) return;
    var host = document.querySelector('.tm-detail-inline[data-tm-detail="' + tid + '"] .tmd-inline-card');
    if (!host) return;
    var m = tmDetailModel();
    var tot = host.querySelector('.tmd-total');
    if (tot) tot.textContent = tmHuman(m.total);
    var chart = host.querySelector('.tmd-chart');
    if (chart) {
      var keepSel = tmDetail.sel;
      chart.outerHTML = tmChartBlockHtml(m, tid);
      tmDetail.sel = keepSel;
    }
    var list = host.querySelector('.tmd-list');
    if (m.sessions && m.sessions.length) {
      if (!list) {
        list = document.createElement('div');
        list.className = 'tmd-list';
        host.appendChild(list);
        var emp = host.querySelector('.tmd-empty');
        if (emp && emp.parentNode) emp.parentNode.removeChild(emp);
      }
      list.innerHTML = m.sessions.map(function (s) {
        return '<div class="tmd-row' + (s.running ? ' on' : '') + '"><span class="tmd-when">' + esc(tmSessionWhen(s)) + '</span><b class="tmd-dur">' + esc(tmHuman(s.ms)) + '</b></div>';
      }).join('');
    }
  }
  var tmDetailPaintAt = 0;
  function tmPaintAll() {
    tmPaintCards();
    tmPaintClock();
  }

  /* ---- 카드 탭 → 카드 바로 아래로 슬라이드 펼침 (일 | 주 | 월 | 년 상세 그래프) ---- */
  var tmDetail = { tm: '', view: 'day', anchor: '', open: false, sel: -1 };
  function tmInlineDetailHtml(tid, on) {
    return '<div class="tm-detail-inline' + (on ? ' on' : '') + '" data-tm-detail="' + tid + '">'
      + '<div class="tm-detail-clip"><div class="tmd-card tmd-inline-card" data-tm="' + tid + '"></div></div></div>';
  }
  function tmCloseDetailInstant() {
    var el = document.querySelector('.tm-detail-inline');
    if (el && el.parentNode) el.parentNode.removeChild(el);
    $all('.tm-card.tm-open').forEach(function (c) { c.classList.remove('tm-open'); c.setAttribute('aria-expanded', 'false'); });
    tmDetail.open = false;
    tmDetail.tm = '';
  }
  function tmCloseDetail() {
    var el = document.querySelector('.tm-detail-inline');
    var card = document.querySelector('.tm-card.tm-open');
    if (card) { card.classList.remove('tm-open'); card.setAttribute('aria-expanded', 'false'); }
    tmDetail.open = false;
    tmDetail.tm = '';
    if (el) {
      el.classList.remove('on');
      window.setTimeout(function () { if (el && el.parentNode) el.parentNode.removeChild(el); }, 300);
    }
  }
  function hideTmDetail() { tmCloseDetail(); }
  function tmToggleDetail(tid) {
    if (!tmValidId(tid)) return;
    tmReconcileSleep();
    if (tmDetail.open && tmDetail.tm === tid) { tmCloseDetail(); return; }
    tmCloseDetailInstant();
    tmDetail.tm = tid;
    /* 2026-12-20 — 보던 그래프 보기 모드(일 | 주 | 월 | 년)를 그대로 이어요 (다른 타이머를 열어도 '일'로 돌리지 않음) */
    if (['day', 'week', 'month', 'year'].indexOf(tmDetail.view) < 0) tmDetail.view = 'day';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(tmDetail.anchor || ''))) tmDetail.anchor = todayKey();
    tmDetail.sel = -1;
    tmDetail.open = true;
    var card = document.querySelector('.tm-card[data-tm="' + tid + '"]');
    if (!card || !card.parentNode) return;
    var box = document.createElement('div');
    box.innerHTML = tmInlineDetailHtml(tid, false);
    var el = box.firstChild;
    card.parentNode.insertBefore(el, card.nextSibling);
    card.classList.add('tm-open');
    card.setAttribute('aria-expanded', 'true');
    paintTmDetail();
    void el.offsetHeight;
    el.classList.add('on');
  }
  function closeTmDetail() { tmCloseDetail(); }
  function openTmDetail(tid) { tmToggleDetail(tid); }
  function tmDetailShift(dir) {
    if (!dir) return;
    var d = parseKey(tmDetail.anchor || todayKey());
    if (tmDetail.view === 'day') d = addDays(d, dir);
    else if (tmDetail.view === 'week') d = addDays(d, dir * 7);
    else if (tmDetail.view === 'month') d = new Date(d.getFullYear(), d.getMonth() + dir, 1);
    else d = new Date(d.getFullYear() + dir, 0, 1);
    tmDetail.anchor = dayKey(d);
  }
  function tmTotalsByDay(tid, includeRunning) {
    var out = {};
    var t = timersOf();
    (t.recs[tid] || []).forEach(function (r) {
      var m = tmRecDateMap(r);
      Object.keys(m).forEach(function (k) { out[k] = (out[k] || 0) + m[k]; });
    });
    /* 진행 중인 타이머는 startAt ~ now 를 자정 기준으로 날짜별 분할 (오늘은 자정~지금) */
    if (includeRunning !== false) {
      var run = t.run[tid] || { startAt: 0, baseMs: 0 };
      var now = Date.now();
      if (run.startAt > 0) tmSplitRange(run.startAt, now, out);
      else if (run.baseMs > 0) tmSplitRange(now - run.baseMs, now, out);
    }
    Object.keys(out).forEach(function (k) { if (out[k] > 86400000) out[k] = 86400000; });
    return out;
  }
  function tmDayBounds(key) {
    var p = String(key || '').split('-');
    var y = Number(p[0]), m = Number(p[1]) - 1, d = Number(p[2]);
    var s = new Date(y, m, d, 0, 0, 0, 0).getTime();
    var e = new Date(y, m, d + 1, 0, 0, 0, 0).getTime();
    return { start: s, end: e };
  }
  function tmSessionsOn(tid, key) {
    var out = [];
    var b = tmDayBounds(key);
    var t = timersOf();
    (t.recs[tid] || []).forEach(function (r) {
      if (!r) return;
      var ms = Number(r.ms) || 0;
      if (r.start > 0 && r.end > r.start) {
        /* 여러 날에 걸친 기록은 이 날짜의 몫만 잘라서 보여 줘요 */
        var s = Math.max(r.start, b.start), e = Math.min(r.end, b.end);
        if (e > s) out.push({ id: r.id, start: s, end: e, ms: e - s });
      } else if (r.date === key && ms > 0) {
        out.push({ id: r.id, start: r.start, end: r.end, ms: ms });
      }
    });
    /* 진행 중(또는 멈춰 둔) 타이머가 이 날짜에 걸친 시간 */
    var run = t.run[tid] || { startAt: 0, baseMs: 0 };
    var now = Date.now();
    var rStart = 0;
    if (run.startAt > 0) rStart = run.startAt;
    else if (run.baseMs > 0) rStart = now - run.baseMs;
    if (rStart > 0 && rStart < b.end && now > b.start) {
      var rs = Math.max(rStart, b.start), re = Math.min(now, b.end);
      if (re > rs) out.push({ id: '', start: rs, end: re, ms: re - rs, running: run.startAt > 0 });
    }
    out.sort(function (a, b2) { return (a.start || 0) - (b2.start || 0); });
    return out;
  }
  function tmSessionWhen(s) {
    if (s.running && s.start > 0) return tmClockHM(s.start) + ' ~ 지금';
    if (s.start > 0 && s.end > 0) {
      var ed = new Date(s.end);
      if (ed.getHours() === 0 && ed.getMinutes() === 0 && (s.end - s.start) >= 86400000 - 60000) return tmClockHM(s.start) + ' ~ 24:00';
      return tmClockHM(s.start) + ' ~ ' + tmClockHM(s.end);
    }
    return '기록';
  }
  function tmDowKor(d) { return ['일', '월', '화', '수', '목', '금', '토'][d.getDay()]; }
  function tmDetailModel() {
    var tid = tmDetail.tm;
    var view = tmDetail.view;
    var anchor = tmDetail.anchor || todayKey();
    var d = parseKey(anchor);
    var map = tmTotalsByDay(tid);
    var keys = [], labels = [], vals = [], titles = [], tipLabels = [], range = '', sessions = null, total = 0, i;
    if (view === 'day') {
      var k = dayKey(d);
      range = (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
      var dayHead = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + tmDowKor(d) + ')';
      sessions = tmSessionsOn(tid, k);
      for (i = 0; i < sessions.length; i++) {
        var s = sessions[i];
        vals.push(s.ms);
        labels.push(s.start > 0 ? tmClockHM(s.start) : '기록');
        titles.push((labels[i]) + ' · ' + tmHuman(s.ms));
        tipLabels.push(dayHead + ' · ' + tmSessionWhen(s));
        total += s.ms;
      }
    } else if (view === 'week') {
      var wd = d.getDay();
      var mon = addDays(d, -((wd + 6) % 7));
      var wdl = ['월', '화', '수', '목', '금', '토', '일'];
      for (i = 0; i < 7; i++) {
        var dd = addDays(mon, i);
        var kk = dayKey(dd);
        var v1 = Number(map[kk]) || 0;
        keys.push(kk); labels.push(wdl[i]); vals.push(v1); total += v1;
        titles.push((dd.getMonth() + 1) + '/' + dd.getDate() + ' · ' + tmHuman(v1));
        tipLabels.push((dd.getMonth() + 1) + '월 ' + dd.getDate() + '일 (' + wdl[i] + ')');
      }
      range = md(dayKey(mon)) + ' - ' + md(dayKey(addDays(mon, 6)));
    } else if (view === 'month') {
      var y = d.getFullYear(), mo = d.getMonth();
      var last = new Date(y, mo + 1, 0).getDate();
      range = y + '년 ' + (mo + 1) + '월';
      for (i = 1; i <= last; i++) {
        var k2 = y + '-' + pad2(mo + 1) + '-' + pad2(i);
        var v2 = Number(map[k2]) || 0;
        keys.push(k2); vals.push(v2); total += v2;
        labels.push((i === 1 || i % 5 === 0 || i === last) ? (i + '일') : '');
        titles.push(i + '일 · ' + tmHuman(v2));
        tipLabels.push((mo + 1) + '월 ' + i + '일 (' + tmDowKor(new Date(y, mo, i)) + ')');
      }
    } else {
      var yy = d.getFullYear();
      range = yy + '년';
      var months = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      Object.keys(map).forEach(function (k3) {
        if (String(k3).slice(0, 4) !== String(yy)) return;
        var mm = Number(String(k3).slice(5, 7));
        if (mm >= 1 && mm <= 12) months[mm - 1] += Number(map[k3]) || 0;
      });
      for (i = 0; i < 12; i++) {
        vals.push(months[i]); total += months[i]; labels.push((i + 1) + '월');
        titles.push((i + 1) + '월 · ' + tmHuman(months[i]));
        tipLabels.push(yy + '년 ' + (i + 1) + '월');
      }
    }
    return { keys: keys, labels: labels, vals: vals, titles: titles, tipLabels: tipLabels, range: range, total: total, sessions: sessions };
  }
  function tmNiceScale(maxV) {
    var steps = [60000, 120000, 300000, 600000, 900000, 1800000, 3600000, 7200000, 10800000, 14400000,
      21600000, 28800000, 43200000, 86400000, 172800000, 259200000, 432000000, 604800000, 1209600000,
      2592000000, 5184000000, 7776000000, 15768000000, 31536000000];
    var m = Math.max(Number(maxV) || 0, 1);
    var step = steps[steps.length - 1];
    for (var i = 0; i < steps.length; i++) {
      if (steps[i] * 4 >= m) { step = steps[i]; break; }
    }
    return { step: step, top: step * 4 };
  }
  function tmTickLabel(ms) {
    if (!ms) return '0';
    if (ms < 3600000) return Math.round(ms / 60000) + '분';
    if (ms < 86400000) {
      var hh = ms / 3600000;
      return (Math.abs(hh - Math.round(hh)) < 0.05 ? Math.round(hh) : Math.round(hh * 10) / 10) + '시간';
    }
    var dd = ms / 86400000;
    return (Math.abs(dd - Math.round(dd)) < 0.05 ? Math.round(dd) : Math.round(dd * 10) / 10) + '일';
  }
  function tmChartSvg(vals, labels, opt) {
    opt = opt || {};
    var n = vals.length;
    var sel = Number(opt.sel);
    if (!(sel >= 0 && sel < n)) sel = -1;
    var W = 340, H = 188, L = 36, R = 8, T = 12, B = 24;
    var plotW = W - L - R, plotH = H - T - B;
    var maxV = 0;
    vals.forEach(function (v) { if (v > maxV) maxV = v; });
    var sc = tmNiceScale(maxV);
    var step = sc.step, top = sc.top;
    var svg = '<svg class="tmd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.label || '') + '">';
    var i;
    for (i = 0; i <= 4; i++) {
      var gv = step * i;
      var gy = T + plotH - (gv / top) * plotH;
      svg += '<line class="tmd-grid' + (i === 0 ? ' base' : '') + '" x1="' + L + '" y1="' + f1(gy) + '" x2="' + (W - R) + '" y2="' + f1(gy) + '"/>';
      svg += '<text class="tmd-ylab" x="' + (L - 5) + '" y="' + f1(gy + 3) + '" text-anchor="end">' + tmTickLabel(gv) + '</text>';
    }
    if (n > 0) {
      var slot = plotW / n;
      var bw = Math.max(2.4, Math.min(slot * 0.62, 18));
      for (i = 0; i < n; i++) {
        var v = Number(vals[i]) || 0;
        var cx = L + slot * (i + 0.5);
        if (v > 0) {
          var bh = Math.max(2, (v / top) * plotH);
          var by = T + plotH - bh;
          svg += '<g><title>' + esc(opt.titles && opt.titles[i] ? opt.titles[i] : '') + '</title>'
            + '<rect class="tmd-bar' + (sel === i ? ' sel' : '') + '" x="' + f1(cx - bw / 2) + '" y="' + f1(by) + '" width="' + f1(bw) + '" height="' + f1(bh) + '" rx="' + f1(Math.min(3, bw / 2)) + '"/></g>';
          /* 막대를 누르면 날짜·시간이 뜨도록 — 좁은 막대도 누르기 쉽게 칸 전체를 누름 영역으로 */
          svg += '<rect class="tmd-hit" data-act="tmd-bar" data-i="' + i + '" x="' + f1(L + slot * i) + '" y="' + T + '" width="' + f1(slot) + '" height="' + f1(plotH) + '"' + (sel === i ? ' data-sel="1"' : '') + '/>';
        }
        if (labels[i]) {
          svg += '<text class="tmd-xlab" x="' + f1(cx) + '" y="' + (H - 7) + '" text-anchor="middle">' + esc(labels[i]) + '</text>';
        }
      }
    }
    svg += '</svg>';
    return svg;
  }
  /* 그래프 + 막대 누르면 뜨는 툴팁 박스(날짜·기간 · 아래에 시간) */
  function tmChartBlockHtml(m, tid) {
    var sel = Number(tmDetail.sel);
    if (!(sel >= 0 && sel < m.vals.length) || !(Number(m.vals[sel]) > 0)) sel = -1;
    var tip = '';
    if (sel >= 0) {
      var when = m.tipLabels && m.tipLabels[sel] ? m.tipLabels[sel] : '';
      tip = '<div class="tmd-tip" role="status"><b>' + esc(when) + '</b><span>' + esc(tmHuman(m.vals[sel])) + '</span></div>';
    }
    return '<div class="tmd-chart">' + tip
      + tmChartSvg(m.vals, m.labels, { label: tmName(tid) + ' 그래프', titles: m.titles, sel: sel }) + '</div>';
  }
  function tmDetailBodyHtml() {
    var tid = tmDetail.tm;
    if (!tmValidId(tid)) return '';
    var nm = tmName(tid);
    var m = tmDetailModel();
    var html = '<div class="tmd-segs" role="tablist">';
    [['day', '일'], ['week', '주'], ['month', '월'], ['year', '년']].forEach(function (v) {
      html += '<button type="button" class="tmd-seg' + (tmDetail.view === v[0] ? ' on' : '') + '" data-act="tmd-view" data-view="' + v[0] + '" role="tab" aria-selected="' + (tmDetail.view === v[0] ? 'true' : 'false') + '">' + v[1] + '</button>';
    });
    html += '</div>';
    html += '<div class="tmd-nav">'
      + '<button type="button" class="tmd-arrow" data-act="tmd-nav" data-d="-1" aria-label="이전">' + TM_ICON.chevL + '</button>'
      + '<div class="tmd-center"><span class="tmd-range">' + esc(m.range) + '</span><b class="tmd-total">' + esc(tmHuman(m.total)) + '</b></div>'
      + '<button type="button" class="tmd-arrow" data-act="tmd-nav" data-d="1" aria-label="다음">' + TM_ICON.chevR + '</button>'
      + '</div>';
    html += tmChartBlockHtml(m, tid);
    if (tmDetail.view === 'day') {
      if (m.sessions && m.sessions.length) {
        html += '<div class="tmd-list">';
        m.sessions.forEach(function (s) {
          html += '<div class="tmd-row' + (s.running ? ' on' : '') + '"><span class="tmd-when">' + esc(tmSessionWhen(s)) + '</span><b class="tmd-dur">' + esc(tmHuman(s.ms)) + '</b></div>';
        });
        html += '</div>';
      } else {
        html += '<div class="tmd-empty">기록 없음</div>';
      }
    }
    return html;
  }
  function paintTmDetail() {
    var tid = tmDetail.tm;
    if (!tmValidId(tid)) return;
    var host = document.querySelector('.tm-detail-inline[data-tm-detail="' + tid + '"] .tmd-inline-card');
    if (!host) return;
    host.setAttribute('data-tm', tid);
    host.innerHTML = tmDetailBodyHtml();
  }
  function renderTmDetail() { paintTmDetail(); }

  /* ---- 타이머 ✎ 수정 팝업 — 이름 · 진행 시간 · 최근 기록 수정/삭제 ---- */
  var tmEdit = { tm: '' };
  var TM_EDIT_ROWS = 5;
  function tmEditParts(ms) {
    var s = Math.floor(Math.max(0, ms) / 1000);
    return { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
  }
  function tmEditInputsHtml(p) {
    return '<input class="tme-in" data-tme-part="h" type="text" inputmode="numeric" autocomplete="off" maxlength="3" value="' + esc(String(p.h)) + '" aria-label="시">'
      + '<span class="tme-sep">:</span>'
      + '<input class="tme-in" data-tme-part="m" type="text" inputmode="numeric" autocomplete="off" maxlength="2" value="' + pad2(p.m) + '" aria-label="분">'
      + '<span class="tme-sep">:</span>'
      + '<input class="tme-in" data-tme-part="s" type="text" inputmode="numeric" autocomplete="off" maxlength="2" value="' + pad2(p.s) + '" aria-label="초">';
  }
  function tmEditRowMs(row) {
    if (!row) return 0;
    var h = 0, m = 0, s = 0;
    $all('[data-tme-part]', row).forEach(function (inp) {
      var part = inp.getAttribute('data-tme-part');
      var n = Number(String(inp.value || '').replace(/[^0-9]/g, '')) || 0;
      if (part === 'h') h = Math.min(999, n);
      else if (part === 'm') m = Math.min(59, n);
      else if (part === 's') s = Math.min(59, n);
    });
    return (h * 3600 + m * 60 + s) * 1000;
  }
  function renderTmEdit() {
    var body = $('#tm-edit-body');
    if (!body) return;
    var tid = tmEdit.tm;
    if (!tmValidId(tid)) return;
    var def = tmDef(tid);
    var title = $('#tme-title');
    if (title) title.textContent = tmName(tid) + ' 고치기';
    var card = document.querySelector('#tm-edit .tme-card');
    if (card) card.setAttribute('data-tm', tid);
    var tm = timersOf();
    var r = tm.run[tid];
    var el = tmElapsed(tid);
    var html = '<div class="tme-name-row">'
      + '<input class="tme-name" data-tme-name type="text" maxlength="12" value="' + esc(tmName(tid)) + '" aria-label="타이머 이름" placeholder="' + esc(def.name) + '">'
      + '<button type="button" class="tme-name-save" data-act="tme-name-save">이름 저장</button>'
      + '</div>';
    if (el > 0 || r.startAt > 0 || r.baseMs > 0) {
      html += '<div class="tme-row" data-tme-cur="1">'
        + '<div class="tme-row-h"><b>' + (r.startAt > 0 ? '<i class="tm-dot on"></i>' : '') + '지금</b><span>' + esc(fmtTmDuration(el)) + '</span></div>'
        + '<div class="tme-fields">' + tmEditInputsHtml(tmEditParts(el)) + '</div>'
        + '<div class="tme-btns"><button type="button" class="tme-save" data-act="tme-save-cur">저장</button>'
        + '<button type="button" class="tme-del" data-act="tme-del-cur">삭제</button></div>'
        + '</div>';
    }
    var recs = tm.recs[tid].slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (b.end || 0) - (a.end || 0);
    });
    recs.slice(0, TM_EDIT_ROWS).forEach(function (rec) {
      html += '<div class="tme-row" data-tme-rec="' + esc(rec.id) + '">'
        + '<div class="tme-row-h"><input type="date" class="tme-date" data-tme-date value="' + esc(rec.date) + '" aria-label="날짜"><span>' + esc(tmHuman(rec.ms)) + '</span></div>'
        + '<div class="tme-fields">' + tmEditInputsHtml(tmEditParts(rec.ms)) + '</div>'
        + '<div class="tme-btns"><button type="button" class="tme-save" data-act="tme-save-rec">저장</button>'
        + '<button type="button" class="tme-del" data-act="tme-del-rec">삭제</button></div>'
        + '</div>';
    });
    if (!recs.length && !(el > 0 || r.startAt > 0 || r.baseMs > 0)) html += '<div class="tme-none">기록 없음</div>';
    body.innerHTML = html;
  }
  function tmEditSaveName() {
    if (!tmValidId(tmEdit.tm)) return;
    var inp = document.querySelector('#tm-edit [data-tme-name]');
    if (!inp) return;
    var tid = tmEdit.tm;
    var before = tmName(tid);
    var nm = tmSetName(tid, inp.value);
    if (inp.value !== nm) inp.value = nm;
    var title = $('#tme-title');
    if (title) title.textContent = nm + ' 고치기';
    save();
    tmPaintAll();
    if (nm !== before) toast('이름을 바꿨어요 · ' + nm);
  }
  document.addEventListener('change', function (e) {
    var inp = e.target;
    if (!inp || !inp.getAttribute || !inp.getAttribute('data-tme-name')) return;
    tmEditSaveName();
  });
  function openTmEdit(tid) {
    if (!tmValidId(tid)) return;
    tmReconcileSleep();
    tmEdit.tm = tid;
    renderTmEdit();
    var el = $('#tm-edit');
    if (!el) return;
    var wasHidden = el.hidden;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    if (wasHidden) ovPush('tmedit');
  }
  function hideTmEdit() {
    var el = $('#tm-edit');
    if (el) el.hidden = true;
    tmEdit.tm = '';
    tmOverflowReset();
  }
  function closeTmEdit() {
    var top = ovStack[ovStack.length - 1];
    if (top && top.kind === 'tmedit') { ovPopTop(); return; }
    hideTmEdit();
  }
  function tmEditSaveCur(row) {
    if (!tmValidId(tmEdit.tm)) return;
    var ms = tmEditRowMs(row);
    var r = timersOf().run[tmEdit.tm];
    if (ms <= 0) { r.startAt = 0; r.baseMs = 0; }
    else { r.baseMs = ms; if (r.startAt > 0) r.startAt = Date.now(); }
    tmSyncRunLegacy(tmEdit.tm);
    save();
    tmPaintAll();
    tmTickEnsure();
    renderTmEdit();
  }
  function tmEditDelCur() {
    if (!tmValidId(tmEdit.tm)) return;
    var r = timersOf().run[tmEdit.tm];
    r.startAt = 0; r.baseMs = 0;
    tmSyncRunLegacy(tmEdit.tm);
    save();
    tmPaintAll();
    tmTickEnsure();
    renderTmEdit();
  }
  function tmEditSaveRec(row) {
    if (!tmValidId(tmEdit.tm) || !row) return;
    var rid = row.getAttribute('data-tme-rec') || '';
    var ms = tmEditRowMs(row);
    var dateInp = row.querySelector('[data-tme-date]');
    var nd = dateInp && /^\d{4}-\d{2}-\d{2}$/.test(String(dateInp.value || '')) ? String(dateInp.value) : '';
    var recs = timersOf().recs[tmEdit.tm];
    var target = null;
    recs.forEach(function (r) { if (r.id === rid) target = r; });
    if (!target) return;
    var oldDates = tmRecDateMap(target);
    if (ms <= 0) {
      timersOf().recs[tmEdit.tm] = recs.filter(function (r) { return r.id !== rid; });
      Object.keys(oldDates).forEach(function (k) { tmRefreshDay(tmEdit.tm, k); });
    } else {
      target.ms = ms;
      if (nd) target.date = nd;
      Object.keys(oldDates).forEach(function (k) { tmRefreshDay(tmEdit.tm, k); });
      tmRefreshDatesForRec(tmEdit.tm, target);
    }
    save();
    tmPaintAll();
    renderTmEdit();
    if (tmDetail.tm) renderTmDetail();
  }
  function tmEditDelRec(row) {
    if (!tmValidId(tmEdit.tm) || !row) return;
    var rid = row.getAttribute('data-tme-rec') || '';
    var recs = timersOf().recs[tmEdit.tm];
    var target = null;
    recs.forEach(function (r) { if (r.id === rid) target = r; });
    if (!target) return;
    var delDates = tmRecDateMap(target);
    timersOf().recs[tmEdit.tm] = recs.filter(function (r) { return r.id !== rid; });
    Object.keys(delDates).forEach(function (k) { tmRefreshDay(tmEdit.tm, k); });
    save();
    tmPaintAll();
    renderTmEdit();
    if (tmDetail.tm) renderTmDetail();
  }
  /* 꾹 누르기(550ms) → 카드 순서 바꾸기(드래그) · 그 뒤에 따라오는 탭은 삼켜요 */
  var tmPress = { timer: 0, card: null, list: null, x: 0, y: 0, dragging: false };
  var tmSuppressUntil = 0;
  function tmPressCancel() {
    if (tmPress.timer) { window.clearTimeout(tmPress.timer); tmPress.timer = 0; }
    tmPress.card = null;
    tmPress.list = null;
    tmPress.dragging = false;
  }
  function tmDragMove(cy) {
    var card = tmPress.card, list = tmPress.list;
    if (!card || !list) return;
    var cards = Array.prototype.slice.call(list.querySelectorAll('.tm-card'));
    if (cards.length < 2) return;
    var before = null;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c === card) continue;
      var r = c.getBoundingClientRect();
      if (cy < r.top + r.height / 2) { before = c; break; }
    }
    if (before) {
      if (card.nextElementSibling !== before) list.insertBefore(card, before);
    } else {
      var last = cards[cards.length - 1];
      if (last !== card) list.appendChild(card);
    }
  }
  function tmSaveOrder(list) {
    var box = list || document.querySelector('.tm-list');
    if (!box) return;
    var order = Array.prototype.map.call(box.querySelectorAll('.tm-card'), function (c) { return c.getAttribute('data-tm'); })
      .filter(function (id) { return TM_IDS.indexOf(id) >= 0; });
    if (!order.length) return;
    timersOf().order = order;
    save();
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button > 0) return;
    var tg = e.target;
    if (!tg || !tg.closest) return;
    if (tg.closest('.tm-btns') || tg.closest('button')) return;
    var card = tg.closest('.tm-card');
    if (!card) return;
    tmPressCancel();
    tmPress.card = card;
    tmPress.list = card.parentNode;
    tmPress.x = e.clientX; tmPress.y = e.clientY;
    tmPress.timer = window.setTimeout(function () {
      if (!tmPress.card) return;
      tmPress.timer = 0;
      tmPress.dragging = true;
      tmSuppressUntil = Date.now() + 1500;
      try { if (navigator.vibrate) navigator.vibrate(26); } catch (err) { /* 무시 */ }
      var card0 = tmPress.card, list0 = tmPress.list;
      if (tmDetail.open) tmCloseDetailInstant();
      if (card0) card0.classList.add('dragging');
      if (list0) list0.classList.add('tm-sorting');
    }, 550);
  });
  document.addEventListener('pointermove', function (e) {
    if (!tmPress.card) return;
    if (tmPress.dragging) {
      if (e.cancelable) { try { e.preventDefault(); } catch (err) { /* 무시 */ } }
      tmDragMove(e.clientY);
      return;
    }
    if (Math.abs(e.clientX - tmPress.x) > 10 || Math.abs(e.clientY - tmPress.y) > 10) {
      if (tmPress.timer) { window.clearTimeout(tmPress.timer); tmPress.timer = 0; }
      tmPress.card = null; tmPress.list = null;
    }
  }, { passive: false });
  ['pointerup', 'pointercancel'].forEach(function (evName) {
    document.addEventListener(evName, function () {
      if (!tmPress.card) return;
      var wasDrag = tmPress.dragging;
      var card = tmPress.card;
      var list = tmPress.list;
      if (wasDrag) {
        tmSuppressUntil = Date.now() + 500;
        card.classList.remove('dragging');
        if (list) list.classList.remove('tm-sorting');
        tmSaveOrder(list);
        tmPressCancel();
      } else {
        if (tmPress.timer) { window.clearTimeout(tmPress.timer); tmPress.timer = 0; }
        tmPress.card = null; tmPress.list = null;
      }
    });
  });
  document.addEventListener('contextmenu', function (e) {
    var card = e.target && e.target.closest ? e.target.closest('.tm-card') : null;
    if (!card) return;
    e.preventDefault();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var tg = e.target;
    if (!tg || !tg.classList || !tg.classList.contains('tm-card')) return;
    e.preventDefault();
    tmToggleDetail(tg.getAttribute('data-tm'));
  });
  /* 전자시계 숫자 직접 입력 — 숫자만, 시 99 · 분/초 59까지 */
  document.addEventListener('focusin', function (e) {
    var inp = e.target;
    if (inp && inp.getAttribute && inp.getAttribute('data-clk')) {
      try { inp.select(); } catch (err) { /* 무시 */ }
    }
  });
  document.addEventListener('input', function (e) {
    var inp = e.target;
    if (!inp || !inp.getAttribute || !inp.getAttribute('data-clk')) return;
    var part = inp.getAttribute('data-clk');
    var max = part === 'h' ? 99 : 59;
    var digits = String(inp.value || '').replace(/[^0-9]/g, '').slice(0, 2);
    if (digits !== '' && Number(digits) > max) digits = String(max);
    if (inp.value !== digits) inp.value = digits;
    clkInputsToState();
    clkSaveSoon();
    tmPaintClock();
  });
  document.addEventListener('focusout', function (e) {
    var inp = e.target;
    if (!inp || !inp.getAttribute || !inp.getAttribute('data-clk')) return;
    clkInputsToState();
    save();
    tmPaintClock();
  });
  document.addEventListener('input', function (e) {
    var inp = e.target;
    if (!inp || !inp.getAttribute || !inp.getAttribute('data-tme-part')) return;
    var max = inp.getAttribute('data-tme-part') === 'h' ? 999 : 59;
    var digits = String(inp.value || '').replace(/[^0-9]/g, '').slice(0, inp.getAttribute('data-tme-part') === 'h' ? 3 : 2);
    if (digits !== '' && Number(digits) > max) digits = String(max);
    if (inp.value !== digits) inp.value = digits;
  });

  /* ---------------------------------------------------------
     2026-12-20 — 칭호 진열장 v2 (승진형 · 카드 1개 = Lv.1~Lv.7 · 200카드)
     · 조건은 케로왕국 개인 기록만: 하우스 데일리 · 전자시계 알람 ·
       5종 타이머 · 가계부 · 뷰티 · 메모 · 댕댕이수첩 · 오피스 리스트
     · 오피스의 다른 기능(프롬포트·메모·워크집계·소재·글감분석)과
       직원 상호작용(케톡 대화·직원 추가/수정)은 조건에 넣지 않아요.
     · 시작 시점의 누적값은 base에 스냅숏으로 남겨, 예전 기록 때문에
       진열장이 무더기로 열리지 않게 해요. (연속 기록은 진행 중인 값을 반영)
     · 대표칭호 · 해금 단계는 state.titles(SYNC_KEYS)에 저장해요
  --------------------------------------------------------- */
  function titlesState() {
    if (!state.titles || typeof state.titles !== 'object') state.titles = { v: 2, rep: '', unlocked: {}, start: '', startMs: 0, base: null, tally: null };
    var t = state.titles;
    if (typeof t.rep !== 'string') t.rep = '';
    if (!t.unlocked || typeof t.unlocked !== 'object') t.unlocked = {};
    if (!t.base || typeof t.base !== 'object') t.base = null;
    if (!t.tally || typeof t.tally !== 'object') t.tally = null;
    if (t.start === undefined || typeof t.start !== 'string') t.start = '';
    if (typeof t.startMs !== 'number' || !isFinite(t.startMs)) t.startMs = 0;
    return t;
  }

  function ttStreakFromSet(set) {
    var cur = parseKey(todayKey());
    if (!set[dayKey(cur)]) cur = addDays(cur, -1);
    var n = 0;
    while (set[dayKey(cur)]) { n++; cur = addDays(cur, -1); }
    return n;
  }

  /* 시작 시점 누적값 스냅숏 — 기존에 쌓인 기록은 진열장에 미리 반영되지 않아요 */
  function ttBaseSnapshot() {
    var st = state || {};
    var dcItems = (st.dailyChecks && Array.isArray(st.dailyChecks.items)) ? st.dailyChecks.items : [];
    var notes = Array.isArray(st.calendarNotes) ? st.calendarNotes : [];
    var sps = Array.isArray(st.specials) ? st.specials : [];
    var memos = Array.isArray(st.memos) ? st.memos.filter(function (m) { return m && m.type !== 'hr'; }) : [];
    var memoChars = 0, memoDone = 0;
    memos.forEach(function (m) {
      memoChars += String(m.title || '').length + String(m.text || '').length;
      (m.items || []).forEach(function (it) { if (it) { memoChars += String(it.text || '').length; if (it.done) memoDone++; } });
    });
    var lg = st.ledger && typeof st.ledger === 'object' ? st.ledger : {};
    var litems = Array.isArray(lg.items) ? lg.items : [];
    var sums = { income: 0, expense: 0, saving: 0, saving_out: 0, savingDeduct: 0 };
    var acct = { income: 0, expense: 0, saving: 0, saving_out: 0 };
    litems.forEach(function (it) {
      if (!it) return;
      var a = Math.round(Number(it.amount) || 0);
      if (a <= 0) return;
      var ty = (it.type === 'income' || it.type === 'saving' || it.type === 'saving_out') ? it.type : 'expense';
      sums[ty] += a; acct[ty]++;
      if (ty === 'saving' && it.keepBalance !== true) sums.savingDeduct += a;
    });
    var arch = lg.archives && typeof lg.archives === 'object' ? lg.archives : {};
    var abag = (arch.years && Object.keys(arch.years).length) ? arch.years : (arch.months || {});
    Object.keys(abag).forEach(function (k) {
      var r = abag[k] || {};
      var sv = Math.round(Number(r.saving) || 0);
      var sk = Math.min(sv, Math.max(0, Math.round(Number(r.saving_keep) || 0)));
      sums.income += Math.round(Number(r.income) || 0);
      sums.expense += Math.round(Number(r.expense) || 0);
      sums.saving += sv;
      sums.savingDeduct += sv - sk;
      sums.saving_out += Math.round(Number(r.saving_out) || 0);
    });
    var pp = st.petPassport && typeof st.petPassport === 'object' ? st.petPassport : {};
    var pet = {};
    ['kero', 'vero', 'peanut'].forEach(function (p) {
      var o = pp[p] && typeof pp[p] === 'object' ? pp[p] : {};
      var vals = {};
      ['breed', 'birth', 'regNo', 'weight', 'size', 'note', 'memo'].forEach(function (f) {
        vals[f] = String(o[f] == null ? '' : o[f]).trim();
      });
      var ids = function (arr) {
        return (Array.isArray(arr) ? arr : []).map(function (r) { return r && r.id ? String(r.id) : ''; }).filter(Boolean);
      };
      pet[p] = {
        vals: vals,
        chars: String(o.note || '').length + String(o.memo || '').length,
        deworm: ids(o.deworm), heart: ids(o.heart)
      };
    });
    var tm = timersOf();
    var ddaySig = (Array.isArray(st.ddays) ? st.ddays : []).map(function (dd) {
      return String((dd && dd.id) || '') + '|' + String((dd && dd.date) || '') + '|' + String((dd && dd.title) || '').trim();
    });
    var fixedBase = Array.isArray(lg.fixed) ? lg.fixed : [];
    var fixedBaseSum = 0;
    fixedBase.forEach(function (f) { if (f) fixedBaseSum += Math.max(0, Math.round(Number(f.amount) || 0)); });
    return {
      checkCount: dcItems.length,
      checkDone: dcItems.filter(function (it) { return it && it.done; }).length,
      noteIds: notes.map(function (n) { return n && n.id; }).filter(Boolean),
      specialIds: sps.map(function (s) { return s && s.id; }).filter(Boolean),
      memoIds: memos.map(function (m) { return String(m.id); }),
      memoChars: memoChars, memoDone: memoDone,
      prodCount: Array.isArray(st.products) ? st.products.length : 0,
      lgSum: sums, lgCount: acct,
      /* 2026-12-22 — 잔액 = 수입 - 지출 - 기존 저금 + 출금 (새 저금만 잔액 유지) */
      bal: Math.max(0, sums.income - sums.expense - sums.savingDeduct + sums.saving_out),
      budget: Math.max(0, Math.round(Number(lg.budget) || 0)),
      fixedCount: fixedBase.length, fixedSum: fixedBaseSum,
      ddays: ddaySig,
      pet: pet,
      alarmStarts: Math.max(0, Math.round(Number(tm.stats && tm.stats.alarmStarts) || 0)),
      alarmFinishes: Math.max(0, Math.round(Number(tm.stats && tm.stats.alarmFinishes) || 0))
    };
  }

  function ttTallyInit() {
    var tm = timersOf();
    var wl = Array.isArray(state.workList) ? state.workList : [];
    var a = tm.alarm || {};
    var ids = function (doneOnly) {
      return wl.filter(function (it) { return it && it.id && (!doneOnly || it.done); }).map(function (it) { return String(it.id); });
    };
    return {
      wlIds: ids(false), wlDoneIds: ids(true),
      wlAdded: 0, wlDue: 0, wlInsta: 0, wlBlog: 0, wlAmt: 0, wlAmtSum: 0, wlAmtHigh: 0, wlPlatforms: [], wlTitleLong: 0,
      wlDone: 0, wlDoneDue: 0, wlDueEarly: 0, wlSameDay: 0, wlDoneDates: {}, wlDoneAmtSum: 0,
      alarmSeenStarts: Math.max(0, Math.round(Number(tm.stats && tm.stats.alarmStarts) || 0)),
      alarmSeenFinishes: Math.max(0, Math.round(Number(tm.stats && tm.stats.alarmFinishes) || 0)),
      alarmDates: {}, alarmMorning: 0, alarmAfternoon: 0, alarmEvening: 0, alarmNight: 0,
      alarmMaxMs: 0, alarmLastRemain: Number(a.remainMs) || 0
    };
  }

  function titlesEnsureBase() {
    var t = titlesState();
    if (t.base && t.tally && t.start) return false;
    var now = Date.now();
    t.start = dayKey(new Date(now));
    t.startMs = now;
    if (!t.base) t.base = ttBaseSnapshot();
    if (!t.tally) t.tally = ttTallyInit();
    return true;
  }

  /* 오피스 리스트 · 전자시계 알람 — 다음 날 지워지는 항목도 누적되게 조용히 기록 */
  function ttTallyUpdate(st) {
    var t = st.tally;
    if (!t) return false;
    var changed = false;
    var wl = Array.isArray(state.workList) ? state.workList : [];
    if (!Array.isArray(t.wlIds)) t.wlIds = [];
    if (!Array.isArray(t.wlDoneIds)) t.wlDoneIds = [];
    if (!t.wlDoneDates || typeof t.wlDoneDates !== 'object') t.wlDoneDates = {};
    if (!Array.isArray(t.wlPlatforms)) t.wlPlatforms = [];
    var idSet = {}, doneSet = {};
    t.wlIds.forEach(function (x) { idSet[String(x)] = 1; });
    t.wlDoneIds.forEach(function (x) { doneSet[String(x)] = 1; });
    wl.forEach(function (it) {
      if (!it || !it.id) return;
      var id = String(it.id);
      var amt = Math.max(0, Math.round(Number(it.amount) || 0));
      if (!idSet[id]) {
        idSet[id] = 1; t.wlIds.push(id); t.wlAdded = (Number(t.wlAdded) || 0) + 1;
        if (it.due) t.wlDue = (Number(t.wlDue) || 0) + 1;
        if (it.insta) t.wlInsta = (Number(t.wlInsta) || 0) + 1;
        if (it.blog) t.wlBlog = (Number(t.wlBlog) || 0) + 1;
        if (amt > 0) {
          t.wlAmt = (Number(t.wlAmt) || 0) + 1;
          t.wlAmtSum = (Number(t.wlAmtSum) || 0) + amt;
          if (amt >= 30000) t.wlAmtHigh = (Number(t.wlAmtHigh) || 0) + 1;
        }
        var plat = String(it.platform || '').trim();
        if (plat && t.wlPlatforms.indexOf(plat) < 0) t.wlPlatforms.push(plat);
        var ttl = String(it.title || it.text || '').trim();
        if (ttl.length >= 15) t.wlTitleLong = (Number(t.wlTitleLong) || 0) + 1;
        changed = true;
      }
      if (it.done && !doneSet[id]) {
        doneSet[id] = 1; t.wlDoneIds.push(id); t.wlDone = (Number(t.wlDone) || 0) + 1;
        var ck = /^\d{4}-\d{2}-\d{2}$/.test(String(it.checkedAt || '')) ? String(it.checkedAt) : todayKey();
        t.wlDoneDates[ck] = (Number(t.wlDoneDates[ck]) || 0) + 1;
        if (amt > 0) t.wlDoneAmtSum = (Number(t.wlDoneAmtSum) || 0) + amt;
        if (it.due) {
          t.wlDoneDue = (Number(t.wlDoneDue) || 0) + 1;
          if (ck <= it.due) t.wlDueEarly = (Number(t.wlDueEarly) || 0) + 1;
        }
        var cAt = Number(it.created) || 0;
        if (cAt > 0 && dayKey(new Date(cAt)) === ck) t.wlSameDay = (Number(t.wlSameDay) || 0) + 1;
        changed = true;
      }
    });
    /* 전자시계 알람 */
    var tm = timersOf();
    var stats = tm.stats || {};
    var curS = Math.max(0, Math.round(Number(stats.alarmStarts) || 0));
    var curF = Math.max(0, Math.round(Number(stats.alarmFinishes) || 0));
    if (t.alarmSeenStarts === undefined) t.alarmSeenStarts = curS;
    if (t.alarmSeenFinishes === undefined) t.alarmSeenFinishes = curF;
    if (curS > t.alarmSeenStarts) {
      var diff = curS - t.alarmSeenStarts;
      t.alarmSeenStarts = curS;
      var tk = todayKey();
      if (!t.alarmDates || typeof t.alarmDates !== 'object') t.alarmDates = {};
      t.alarmDates[tk] = (Number(t.alarmDates[tk]) || 0) + diff;
      var hh = new Date().getHours();
      if (hh >= 5 && hh < 12) t.alarmMorning = (Number(t.alarmMorning) || 0) + diff;
      else if (hh >= 12 && hh < 18) t.alarmAfternoon = (Number(t.alarmAfternoon) || 0) + diff;
      else if (hh >= 18 && hh < 22) t.alarmEvening = (Number(t.alarmEvening) || 0) + diff;
      else t.alarmNight = (Number(t.alarmNight) || 0) + diff;
      changed = true;
    }
    if (curF > t.alarmSeenFinishes) { t.alarmSeenFinishes = curF; changed = true; }
    try {
      var a = clkOf();
      var mx = Math.max(Number(a.setMs) || 0, Number(a.remainMs) || 0, a.endsAt > 0 ? (Number(a.setMs) || 0) : 0);
      var lastR = Number(t.alarmLastRemain) || 0;
      if (mx > (Number(t.alarmMaxMs) || 0) && (a.endsAt > 0 || (Number(a.remainMs) || 0) !== lastR)) {
        t.alarmMaxMs = mx; changed = true;
      }
      if (!(a.endsAt > 0)) t.alarmLastRemain = Number(a.remainMs) || 0;
    } catch (eAl) { /* 무시 */ }
    return changed;
  }

  function titleCtx() {
    var st = state || {};
    var ts = titlesState();
    var since = ts.start || todayKey();
    var startMs = Number(ts.startMs) || 0;
    var base = ts.base || {};
    var tally = ts.tally || {};
    var today = todayKey();
    var now = Date.now();
    var curMon = today.slice(0, 7);
    var weekStart = weekStartKey();
    var weekEnd = dayKey(addDays(parseKey(weekStart), 6));
    var c = {};
    var dom = {};
    function mark(k, bit) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(k))) return;
      dom[k] = (dom[k] || 0) | bit;
    }
    function pop(n) { var x = 0; while (n) { x += n & 1; n >>= 1; } return x; }
    function dowOf(k) { return parseKey(k).getDay(); }
    function isWeekend(k) { var w = dowOf(k); return w === 0 || w === 6; }
    function countSince(set) {
      var n = 0;
      Object.keys(set).forEach(function (k) { if (k >= since && k <= today) n++; });
      return n;
    }

    /* ---------- 데일리: 할 일 · 루틴 · 체크 · 달력 · D-DAY ---------- */
    var days = st.days && typeof st.days === 'object' ? st.days : {};
    var tasksDone = 0, routineDone = 0, tasksWeek = 0;
    var taskDays = {}, routineDays = {}, bothDays = {}, taskOrAll = {};
    var taskBestDay = 0, routineBestDay = 0, todayTasks = 0, todayRoutine = 0;
    Object.keys(days).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k > today) return;
      var d = days[k] || {};
      var tk = d.tasks || {}, rk = d.routines || {};
      var nt = 0, nr = 0, id;
      for (id in tk) if (Object.prototype.hasOwnProperty.call(tk, id) && tk[id]) nt++;
      for (id in rk) if (Object.prototype.hasOwnProperty.call(rk, id) && rk[id]) nr++;
      if (nt > 0 || nr > 0) { taskOrAll[k] = 1; mark(k, 1); }
      if (nt > 0) taskDays[k] = 1;
      if (nr > 0) routineDays[k] = 1;
      if (nt > 0 && nr > 0) bothDays[k] = 1;
      if (k === today) { todayTasks = nt; todayRoutine = nr; }
      if (k >= since) {
        tasksDone += nt; routineDone += nr;
        if (nt > taskBestDay) taskBestDay = nt;
        if (nr > routineBestDay) routineBestDay = nr;
      }
      if (k >= weekStart && k <= weekEnd && k >= since) tasksWeek += nt;
    });
    c.tasksDone = tasksDone; c.routineDone = routineDone;
    c.taskDays = countSince(taskDays); c.routineDays = countSince(routineDays); c.bothDays = countSince(bothDays);
    c.taskBestDay = taskBestDay; c.routineBestDay = routineBestDay;
    c.todayTasks = todayTasks; c.todayRoutine = todayRoutine;
    c.tasksWeek = tasksWeek;
    c.stTask = ttStreakFromSet(taskDays);
    c.stRoutine = ttStreakFromSet(routineDays);
    c.stTaskOrRoutine = ttStreakFromSet(taskOrAll);

    var dcItems = (st.dailyChecks && Array.isArray(st.dailyChecks.items)) ? st.dailyChecks.items : [];
    var dcCount = dcItems.length, dcDone = 0;
    dcItems.forEach(function (it) { if (it && it.done) dcDone++; });
    c.checkAdd = Math.max(0, dcCount - (Number(base.checkCount) || 0));
    c.checkDone = Math.max(0, dcDone - (Number(base.checkDone) || 0));
    c.checkTotal = c.checkAdd + c.checkDone;

    var baseNoteIds = {};
    (base.noteIds || []).forEach(function (id) { baseNoteIds[String(id)] = 1; });
    var notes = Array.isArray(st.calendarNotes) ? st.calendarNotes : [];
    var calNotes = 0, calNoteDaysSet = {}, calWeek = 0;
    notes.forEach(function (n) {
      if (!n || !n.id || baseNoteIds[String(n.id)]) return;
      calNotes++;
      var k = String(n.start || n.date || '');
      if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
        calNoteDaysSet[k] = 1;
        if (k <= today) mark(k, 2);
        if (k >= weekStart && k <= weekEnd) calWeek++;
      }
    });
    var baseSpIds = {};
    (base.specialIds || []).forEach(function (id) { baseSpIds[String(id)] = 1; });
    var sps = Array.isArray(st.specials) ? st.specials : [];
    var calSpecial = 0;
    sps.forEach(function (s) {
      if (!s || !s.id || baseSpIds[String(s.id)]) return;
      calSpecial++;
      var k = String(s.start || '');
      if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
        if (k <= today) mark(k, 2);
        if (k >= weekStart && k <= weekEnd) calWeek++;
      }
    });
    c.calNotes = calNotes; c.calNoteDays = Object.keys(calNoteDaysSet).length;
    c.calSpecial = calSpecial; c.calWeek = calWeek;

    var dds = Array.isArray(st.ddays) ? st.ddays : [];
    var baseDd = {};
    (base.ddays || []).forEach(function (x) { baseDd[String(x)] = 1; });
    var ddaysUp = 0, ddayPass = 0;
    dds.forEach(function (dd) {
      if (!dd) return;
      var k = String(dd.date || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      var ttl = String(dd.title || '').trim();
      if (!ttl) return;
      var sig = String(dd.id || '') + '|' + k + '|' + ttl;
      if (baseDd[sig]) return;
      if (k >= today) { var diff = diffDays(today, k); if (diff > ddaysUp) ddaysUp = diff; }
      if (k >= since && k <= today) ddayPass++;
    });
    c.ddaysUpcoming = ddaysUp; c.ddayPassed = ddayPass;

    /* ---------- 전자시계 알람 ---------- */
    var tm = timersOf();
    var tmStats = tm.stats || {};
    c.alarmStarts = Math.max(0, (Number(tmStats.alarmStarts) || 0) - (Number(base.alarmStarts) || 0));
    c.alarmFinishes = Math.max(0, (Number(tmStats.alarmFinishes) || 0) - (Number(base.alarmFinishes) || 0));
    c.alarmTotal = c.alarmStarts + c.alarmFinishes;
    var alarmDates = tally.alarmDates && typeof tally.alarmDates === 'object' ? tally.alarmDates : {};
    var alSet = {}, alWeek = 0;
    Object.keys(alarmDates).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      alSet[k] = 1;
      if (k >= weekStart && k <= weekEnd) alWeek++;
    });
    c.alarmDays = Object.keys(alSet).length;
    c.alarmStreak = ttStreakFromSet(alSet);
    c.alarmWeek = alWeek;
    Object.keys(alSet).forEach(function (k) { if (k <= today) mark(k, 4); });
    c.alarmMorning = Number(tally.alarmMorning) || 0;
    c.alarmAfternoon = Number(tally.alarmAfternoon) || 0;
    c.alarmEvening = Number(tally.alarmEvening) || 0;
    c.alarmNight = Number(tally.alarmNight) || 0;
    c.alarmMaxMs = Number(tally.alarmMaxMs) || 0;

    /* ---------- 5종 타이머 ---------- */
    var TMK = ['sleep', 'fast', 'exercise', 'study', 'alcohol'];
    var tmAllDates = {}, tmAllCount = 0, tmAllMs = 0, tmWeekend = 0, tmMulti = {};
    var sleepDayMap = null, exerciseDayMap = null, tmPreToday = {};
    TMK.forEach(function (tid) {
      var recs = tm.recs[tid] || [];
      var run = tm.run[tid] || { startAt: 0, baseMs: 0 };
      /* 진행 중인 타이머는 앱을 연 시점 이후 흐른 시간만 누적에 더해요 (연속 일수는 진행 중인 36일차처럼 그대로 반영) */
      var runEl = 0;
      if (run.startAt > 0) runEl = Math.max(0, now - Math.max(run.startAt, startMs));
      else if (run.baseMs > 0) runEl = Math.max(0, Math.min(Number(run.baseMs) || 0, now - startMs));
      var preToday = 0;
      if (run.startAt > 0 && startMs > run.startAt) {
        var preMap = {};
        tmSplitRange(run.startAt, Math.min(now, startMs), preMap);
        preToday = Number(preMap[today]) || 0;
      }
      tmPreToday[tid] = preToday;
      var sumMs = 0, count = 0, best = 0, dates = {};
      var morning = 0, afternoon = 0, evening = 0, night = 0, weekend = 0, long1h = 0;
      recs.forEach(function (r) {
        if (!r) return;
        var ms = Math.max(0, Number(r.ms) || 0);
        var dm = tmRecDateMap(r);
        var ks = Object.keys(dm);
        var i;
        for (i = 0; i < ks.length; i++) dates[ks[i]] = 1;
        var st0 = Number(r.start) || 0;
        var rd = String(r.date || '');
        var fresh = (st0 > 0 && st0 >= startMs) || (!!rd && rd >= since) || ks.some(function (k) { return k >= since; });
        if (!fresh) return;
        sumMs += ms;
        if (ms > 0) count++;
        if (ms > best) best = ms;
        if (ms >= 3600000) long1h++;
        if (st0 > 0) {
          var h = new Date(st0).getHours();
          if (h >= 5 && h < 12) morning++;
          if (h >= 12 && h < 17) afternoon++;
          if (h >= 17 && h < 22) evening++;
          if (h >= 22 || h < 5) night++;
        }
        var dk = /^\d{4}-\d{2}-\d{2}$/.test(rd) ? rd : (st0 > 0 ? dayKey(new Date(st0)) : (ks[0] || ''));
        if (/^\d{4}-\d{2}-\d{2}$/.test(dk) && isWeekend(dk)) weekend++;
      });
      if (runEl > 0 || (run.startAt > 0 && run.startAt >= startMs)) {
        sumMs += runEl;
        count += 1;
        if (runEl > best) best = runEl;
        if (runEl >= 3600000) long1h++;
      }
      if (run.startAt > 0) {
        tmSplitRange(run.startAt, now, dates);
      } else if (run.baseMs > 0) {
        tmSplitRange(now - (Number(run.baseMs) || 0), now, dates);
      }
      var daysSince = 0, streakSet = {};
      Object.keys(dates).forEach(function (k) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k > today) return;
        streakSet[k] = 1;
        mark(k, 8);
        tmAllDates[k] = 1;
        if (k >= since) { daysSince++; tmMulti[k] = (tmMulti[k] || 0) + 1; }
      });
      c['tm_' + tid + '_ms'] = sumMs;
      c['tm_' + tid + '_count'] = count;
      c['tm_' + tid + '_best'] = best;
      c['tm_' + tid + '_days'] = daysSince;
      c['tm_' + tid + '_streak'] = ttStreakFromSet(streakSet);
      c['tm_' + tid + '_morning'] = morning;
      c['tm_' + tid + '_afternoon'] = afternoon;
      c['tm_' + tid + '_evening'] = evening;
      c['tm_' + tid + '_night'] = night;
      c['tm_' + tid + '_weekend'] = weekend;
      c['tm_' + tid + '_long'] = long1h;
      tmAllCount += count; tmAllMs += sumMs; tmWeekend += weekend;
    });
    var todayTimerMs = 0;
    TMK.forEach(function (tid) {
      var m = tmTotalsByDay(tid);
      todayTimerMs += Math.max(0, (Number(m[today]) || 0) - (Number(tmPreToday[tid]) || 0));
      if (tid === 'sleep') sleepDayMap = m;
      if (tid === 'exercise') exerciseDayMap = m;
    });
    c.tm_today_min = todayTimerMs;
    c.tm_all_count = tmAllCount;
    c.tm_all_ms = tmAllMs;
    c.tm_all_days = countSince(tmAllDates);
    c.tm_all_streak = ttStreakFromSet(tmAllDates);
    var multiTm = 0;
    Object.keys(tmMulti).forEach(function (k) { if (tmMulti[k] >= 2) multiTm++; });
    c.tm_multi_days = multiTm;
    c.tm_weekend = tmWeekend;

    /* ---------- 가계부 ---------- */
    var lg = st.ledger && typeof st.ledger === 'object' ? st.ledger : {};
    var litems = Array.isArray(lg.items) ? lg.items : [];
    var arch = lg.archives && typeof lg.archives === 'object' ? lg.archives : {};
    var sums = { income: 0, expense: 0, saving: 0, saving_out: 0, savingDeduct: 0 };
    var acct = { income: 0, expense: 0, saving: 0, saving_out: 0 };
    var lgDatesAll = {}, lgTypeAll = { income: {}, expense: {}, saving: {}, saving_out: {} };
    var lgTypeSince = { income: {}, expense: {}, saving: {}, saving_out: {} };
    var lgMulti = {};
    var maxExp = 0, maxInc = 0, lgSmall = 0, lgBig = 0, lgText = 0, lgWeekend = 0, lgNight = 0, lgMorning = 0;
    var lgToday = 0, lgMonthDaysSet = {}, lgWeekDaysSet = {}, lgMonthSaving = 0;
    litems.forEach(function (it) {
      if (!it) return;
      var amt = Math.round(Number(it.amount) || 0);
      if (amt <= 0) return;
      var ty = (it.type === 'income' || it.type === 'saving' || it.type === 'saving_out') ? it.type : 'expense';
      sums[ty] += amt; acct[ty]++;
      if (ty === 'saving' && it.keepBalance !== true) sums.savingDeduct += amt;
      var k = String(it.date || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      lgDatesAll[k] = 1; lgTypeAll[ty][k] = 1;
      if (k <= today) mark(k, 16);
      if (k >= since && k <= today) {
        lgTypeSince[ty][k] = 1;
        if (!lgMulti[k]) lgMulti[k] = {};
        lgMulti[k][ty] = 1;
      }
      var cAt = Number(it.createdAt) || 0;
      var fresh = (cAt > 0 && cAt >= startMs) || (k >= since && k <= today);
      if (fresh) {
        if (ty === 'expense') {
          if (amt > maxExp) maxExp = amt;
          if (amt <= 5000) lgSmall++;
          if (amt >= 50000) lgBig++;
        }
        if (ty === 'income' && amt > maxInc) maxInc = amt;
        if (String(it.text || '').trim().length >= 2) lgText++;
        if (k >= since && isWeekend(k)) lgWeekend++;
        if (cAt > 0 && cAt >= startMs) {
          var h = new Date(cAt).getHours();
          if (h >= 22 || h < 5) lgNight++;
          else if (h >= 5 && h < 10) lgMorning++;
        }
      }
      if (k === today) lgToday++;
      if (k >= since && k.slice(0, 7) === curMon) {
        lgMonthDaysSet[k] = 1;
        if (ty === 'saving') lgMonthSaving += amt;
      }
      if (k >= since && k >= weekStart && k <= weekEnd) lgWeekDaysSet[k] = 1;
    });
    var abag = (arch.years && Object.keys(arch.years).length) ? arch.years : (arch.months || {});
    Object.keys(abag).forEach(function (k) {
      var r = abag[k] || {};
      var sv = Math.round(Number(r.saving) || 0);
      var sk = Math.min(sv, Math.max(0, Math.round(Number(r.saving_keep) || 0)));
      sums.income += Math.round(Number(r.income) || 0);
      sums.expense += Math.round(Number(r.expense) || 0);
      sums.saving += sv;
      sums.savingDeduct += sv - sk;
      sums.saving_out += Math.round(Number(r.saving_out) || 0);
    });
    var bLgS = base.lgSum || {}, bLgC = base.lgCount || {};
    c.lgExpenseSum = Math.max(0, sums.expense - (Number(bLgS.expense) || 0));
    c.lgIncomeSum = Math.max(0, sums.income - (Number(bLgS.income) || 0));
    c.lgSavingSum = Math.max(0, sums.saving - (Number(bLgS.saving) || 0));
    c.lgOutSum = Math.max(0, sums.saving_out - (Number(bLgS.saving_out) || 0));
    c.lgExpenseCount = Math.max(0, acct.expense - (Number(bLgC.expense) || 0));
    c.lgIncomeCount = Math.max(0, acct.income - (Number(bLgC.income) || 0));
    c.lgSavingCount = Math.max(0, acct.saving - (Number(bLgC.saving) || 0));
    c.lgOutCount = Math.max(0, acct.saving_out - (Number(bLgC.saving_out) || 0));
    c.lgCount = c.lgExpenseCount + c.lgIncomeCount + c.lgSavingCount + c.lgOutCount;
    c.lgDays = countSince(lgDatesAll);
    c.lgStreak = ttStreakFromSet(lgDatesAll);
    c.lgExpStreak = ttStreakFromSet(lgTypeAll.expense);
    c.lgSavStreak = ttStreakFromSet(lgTypeAll.saving);
    var lgMultiDays = 0;
    Object.keys(lgMulti).forEach(function (k) { if (Object.keys(lgMulti[k]).length >= 2) lgMultiDays++; });
    c.lgMultiDays = lgMultiDays;
    c.lgSavingDays = countSince(lgTypeSince.saving);
    c.lgIncomeDays = countSince(lgTypeSince.income);
    c.lgOutDays = countSince(lgTypeSince.saving_out);
    c.lgMaxExpense = maxExp; c.lgMaxIncome = maxInc;
    c.lgBudget = Math.max(0, Math.round(Number(lg.budget) || 0) - (Number(base.budget) || 0));
    var fixed = Array.isArray(lg.fixed) ? lg.fixed : [];
    var fixedSum = 0;
    fixed.forEach(function (f) { if (f) fixedSum += Math.max(0, Math.round(Number(f.amount) || 0)); });
    c.lgFixedCount = Math.max(0, fixed.length - (Number(base.fixedCount) || 0));
    c.lgFixedSum = Math.max(0, fixedSum - (Number(base.fixedSum) || 0));
    c.lgBalance = Math.max(0, sums.income - sums.expense - sums.savingDeduct + sums.saving_out - (Number(base.bal) || 0));
    c.lgWeekend = lgWeekend; c.lgNight = lgNight; c.lgMorning = lgMorning;
    c.lgSmall = lgSmall; c.lgBig = lgBig; c.lgText = lgText;
    c.lgToday = lgToday;
    c.lgMonthDays = Object.keys(lgMonthDaysSet).length;
    c.lgWeekDays = Object.keys(lgWeekDaysSet).length;
    c.lgMonthSaving = lgMonthSaving;

    /* ---------- 뷰티 ---------- */
    var diet = st.diet && typeof st.diet === 'object' ? st.diet : {};
    var water = diet.water && typeof diet.water === 'object' ? diet.water : {};
    var waterAll = {}, water8All = {}, waterSince = {}, water8Since = {};
    var waterSum = 0, waterDays = 0, water8Days = 0, waterBestDay = 0, waterToday = 0;
    var waterMonthSum = 0, waterMonth8 = 0, waterWeek = 0;
    Object.keys(water).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k > today) return;
      var n = Number(water[k]) || 0;
      if (!(n > 0)) return;
      waterAll[k] = 1;
      if (n >= 8) water8All[k] = 1;
      if (k >= since) {
        waterSince[k] = 1; waterSum += n; waterDays++;
        if (n >= 8) { water8Since[k] = 1; water8Days++; }
        if (n > waterBestDay) waterBestDay = n;
        mark(k, 32);
      }
      if (k === today) waterToday = n;
      if (k >= since && k.slice(0, 7) === curMon) { waterMonthSum += n; if (n >= 8) waterMonth8++; }
      if (k >= since && k >= weekStart && k <= weekEnd) waterWeek++;
    });
    c.waterSum = waterSum; c.waterDays = waterDays; c.water8Days = water8Days;
    c.waterBestDay = waterBestDay; c.waterToday = waterToday;
    c.waterMonthSum = waterMonthSum; c.waterMonth8 = waterMonth8; c.waterWeek = waterWeek;
    c.waterStreak = ttStreakFromSet(waterAll);
    c.water8Streak = ttStreakFromSet(water8All);

    var weigh = Array.isArray(diet.weigh) ? diet.weigh : [];
    var weighAll = {}, weighSince = {}, weighMonth = 0, weighWeek = 0;
    weigh.forEach(function (r) {
      var k = String(r && r.date || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k > today) return;
      weighAll[k] = 1;
      if (k >= since) { weighSince[k] = 1; mark(k, 32); }
      if (k >= since && k.slice(0, 7) === curMon) weighMonth++;
      if (k >= since && k >= weekStart && k <= weekEnd) weighWeek++;
    });
    c.weighCount = countSince(weighSince);
    c.weighStreak = ttStreakFromSet(weighAll);
    c.weighMonth = weighMonth; c.weighWeek = weighWeek;

    var ib = (st.holding && Array.isArray(st.holding.inbody)) ? st.holding.inbody : [];
    var inbodySince = {}, inbodyMonth = 0;
    ib.forEach(function (r) {
      var k = String(r && r.date || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k > today) return;
      if (k >= since) { inbodySince[k] = 1; mark(k, 32); }
      if (k >= since && k.slice(0, 7) === curMon) inbodyMonth++;
    });
    c.inbodyCount = countSince(inbodySince);
    c.inbodyMonth = inbodyMonth;

    var slog = Array.isArray(st.skinLog) ? st.skinLog : [];
    var skinAll = {}, skinSince = {}, skinMonth = 0, skinWeek = 0;
    slog.forEach(function (r) {
      var k = String(r && r.date || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k > today) return;
      skinAll[k] = 1;
      if (k >= since) { skinSince[k] = 1; mark(k, 32); }
      if (k >= since && k.slice(0, 7) === curMon) skinMonth++;
      if (k >= since && k >= weekStart && k <= weekEnd) skinWeek++;
    });
    c.skinCount = countSince(skinSince);
    c.skinStreak = ttStreakFromSet(skinAll);
    c.skinMonth = skinMonth; c.skinWeek = skinWeek;

    var prodN = Array.isArray(st.products) ? st.products.length : 0;
    c.productsDelta = Math.max(0, prodN - (Number(base.prodCount) || 0));

    var beautyAll = {}, beautySince = {};
    [waterAll, weighAll, skinAll, inbodySince].forEach(function (set) {
      Object.keys(set).forEach(function (k) { beautyAll[k] = 1; if (k >= since) beautySince[k] = 1; });
    });
    c.beautyDays = Object.keys(beautySince).length;
    c.beautyStreak = ttStreakFromSet(beautyAll);

    var sleep7Set = {}, sleep7Days = 0;
    if (sleepDayMap) {
      Object.keys(sleepDayMap).forEach(function (k) {
        if (k <= today && (Number(sleepDayMap[k]) || 0) >= 7 * 3600000) sleep7Set[k] = 1;
      });
    }
    Object.keys(sleep7Set).forEach(function (k) { if (k >= since) sleep7Days++; });
    c.sleep7Days = sleep7Days;
    c.sleep7Streak = ttStreakFromSet(sleep7Set);

    var waterSkinDays = 0, sleepWaterDays = 0, moveWaterDays = 0, skinSleepDays = 0;
    Object.keys(water8Since).forEach(function (k) {
      if (skinSince[k]) waterSkinDays++;
      if (sleep7Set[k]) sleepWaterDays++;
      if (exerciseDayMap && (Number(exerciseDayMap[k]) || 0) > 0) moveWaterDays++;
    });
    Object.keys(skinSince).forEach(function (k) { if (sleep7Set[k]) skinSleepDays++; });
    c.waterSkinDays = waterSkinDays; c.sleepWaterDays = sleepWaterDays;
    c.moveWaterDays = moveWaterDays; c.skinSleepDays = skinSleepDays;
    var selfSet = {}, selfAll = {};
    [water8All, skinAll, weighAll].forEach(function (set) {
      Object.keys(set).forEach(function (k) { selfAll[k] = 1; if (k >= since) selfSet[k] = 1; });
    });
    [water8Since, skinSince, weighSince, inbodySince].forEach(function (set) {
      Object.keys(set).forEach(function (k) { selfSet[k] = 1; });
    });
    Object.keys(sleep7Set).forEach(function (k) { selfAll[k] = 1; if (k >= since) selfSet[k] = 1; });
    c.selfCareDays = Object.keys(selfSet).length;
    c.stSelfCare = ttStreakFromSet(selfAll);

    /* ---------- 댕댕이수첩 ---------- */
    var pp = st.petPassport && typeof st.petPassport === 'object' ? st.petPassport : {};
    var petKey = { kero: 'Kero', vero: 'Vero', peanut: 'Peanut' };
    var petFieldsTotal = 0, petCharsTotal = 0, petDewormTotal = 0, petHeartTotal = 0, petRecDates = {};
    ['kero', 'vero', 'peanut'].forEach(function (p) {
      var o = pp[p] && typeof pp[p] === 'object' ? pp[p] : {};
      var b = (base.pet && base.pet[p]) || { vals: {}, chars: 0, deworm: [], heart: [] };
      var bv = b.vals || {};
      var fields = 0;
      ['breed', 'birth', 'regNo', 'weight', 'size', 'note', 'memo'].forEach(function (f) {
        var cur = String(o[f] == null ? '' : o[f]).trim();
        if (cur && cur !== String(bv[f] == null ? '' : bv[f])) fields++;
      });
      var chars = Math.max(0, (String(o.note || '').length + String(o.memo || '').length) - (Number(b.chars) || 0));
      function newRecs(arr, baseIds) {
        var seen = {};
        (baseIds || []).forEach(function (id) { seen[String(id)] = 1; });
        var n = 0;
        (Array.isArray(arr) ? arr : []).forEach(function (r) {
          if (!r) return;
          var id = String(r.id || '');
          if (id && seen[id]) return;
          if (id) seen[id] = 1;
          n++;
          var k = String(r.date || '');
          if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k <= today) petRecDates[k] = 1;
        });
        return n;
      }
      var dw = newRecs(o.deworm, b.deworm);
      var hr = newRecs(o.heart, b.heart);
      c['pet' + petKey[p] + 'Fields'] = fields;
      c['pet' + petKey[p] + 'Deworm'] = dw;
      c['pet' + petKey[p] + 'Heart'] = hr;
      c['pet' + petKey[p] + 'Care'] = dw + hr;
      petFieldsTotal += fields; petCharsTotal += chars; petDewormTotal += dw; petHeartTotal += hr;
    });
    c.petFieldsDelta = petFieldsTotal;
    c.petCharsDelta = petCharsTotal;
    c.dewormDelta = petDewormTotal;
    c.heartDelta = petHeartTotal;
    c.petCareDelta = petDewormTotal + petHeartTotal;
    c.petMaster = petFieldsTotal + petDewormTotal + petHeartTotal;
    c.petRecordDays = Object.keys(petRecDates).length;
    Object.keys(petRecDates).forEach(function (k) { if (k <= today) mark(k, 64); });

    /* ---------- 메모 ---------- */
    var memos = Array.isArray(st.memos) ? st.memos.filter(function (m) { return m && m.type !== 'hr'; }) : [];
    var bMemoIds = {};
    (base.memoIds || []).forEach(function (id) { bMemoIds[String(id)] = 1; });
    var memoNew = 0, memoNewNote = 0, memoNewCheck = 0, memoNewItems = 0, memoNewMaxItems = 0;
    var memoNewLong = 0, memoNewChars = 0, memoNewMaxChars = 0, memoNewText = 0, memoBigCheck = 0;
    var memoCharsNow = 0, memoDoneNow = 0;
    memos.forEach(function (m) {
      var title = String(m.title || ''), text = String(m.text || '');
      var items = Array.isArray(m.items) ? m.items : [];
      var chars = title.length + text.length;
      var done = 0;
      items.forEach(function (it) { if (!it) return; chars += String(it.text || '').length; if (it.done) done++; });
      memoCharsNow += chars; memoDoneNow += done;
      if (bMemoIds[String(m.id)]) return;
      memoNew++;
      if (m.type === 'check') {
        memoNewCheck++; memoNewItems += items.length;
        if (items.length > memoNewMaxItems) memoNewMaxItems = items.length;
        if (items.length >= 5) memoBigCheck++;
      } else memoNewNote++;
      if (text.length >= 100) memoNewLong++;
      if (text.trim()) memoNewText++;
      memoNewChars += chars;
      if (chars > memoNewMaxChars) memoNewMaxChars = chars;
    });
    c.memoNew = memoNew; c.memoNewNote = memoNewNote; c.memoNewCheck = memoNewCheck;
    c.memoNewItems = memoNewItems; c.memoNewMaxItems = memoNewMaxItems;
    c.memoNewLong = memoNewLong; c.memoNewChars = memoNewChars; c.memoNewMaxChars = memoNewMaxChars;
    c.memoNewText = memoNewText; c.memoBigCheck = memoBigCheck;
    c.memoCharsDelta = Math.max(0, memoCharsNow - (Number(base.memoChars) || 0));
    c.memoDoneDelta = Math.max(0, memoDoneNow - (Number(base.memoDone) || 0));
    c.memoNewBoth = Math.min(memoNewNote, memoNewCheck);
    c.memoHabit = memoNew + memoNewItems;
    c.memoPack = memoNew + memoNewItems + c.memoDoneDelta;

    /* ---------- 오피스 리스트 ---------- */
    c.wlAdded = Number(tally.wlAdded) || 0;
    c.wlDone = Number(tally.wlDone) || 0;
    c.wlDue = Number(tally.wlDue) || 0;
    c.wlDoneDue = Number(tally.wlDoneDue) || 0;
    c.wlInsta = Number(tally.wlInsta) || 0;
    c.wlBlog = Number(tally.wlBlog) || 0;
    c.wlAmt = Number(tally.wlAmt) || 0;
    c.wlAmtSum = Number(tally.wlAmtSum) || 0;
    c.wlAmtHigh = Number(tally.wlAmtHigh) || 0;
    c.wlPlatforms = Array.isArray(tally.wlPlatforms) ? tally.wlPlatforms.length : 0;
    c.wlTitleLong = Number(tally.wlTitleLong) || 0;
    c.wlDoneAmtSum = Number(tally.wlDoneAmtSum) || 0;
    c.wlDueEarly = Number(tally.wlDueEarly) || 0;
    c.wlSameDay = Number(tally.wlSameDay) || 0;
    var wdDates = tally.wlDoneDates && typeof tally.wlDoneDates === 'object' ? tally.wlDoneDates : {};
    var wdSet = {}, wdToday = 0, wdWeek = 0, wdMax = 0;
    Object.keys(wdDates).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      wdSet[k] = 1;
      var n = Number(wdDates[k]) || 0;
      if (n > wdMax) wdMax = n;
      if (k === today) wdToday = n;
      if (k >= weekStart && k <= weekEnd) wdWeek += n;
    });
    c.wlDoneDays = Object.keys(wdSet).length;
    c.wlDoneStreak = ttStreakFromSet(wdSet);
    Object.keys(wdSet).forEach(function (k) { if (k <= today) mark(k, 128); });
    c.wlDoneBestDay = wdMax;
    c.wlToday = wdToday;
    c.wlThisWeek = wdWeek;
    c.wlFlow = c.wlAdded + c.wlDone;
    c.wlChannels = c.wlInsta + c.wlBlog;

    /* ---------- 날짜별 활동 비트 · 콤보 ---------- */
    var activeDays = 0, weekendActive = 0, weekdayActive = 0, allRoundDays = 0, twoDomainsDays = 0;
    var activeAllSet = {};
    Object.keys(dom).forEach(function (k) {
      if (k > today) return;
      activeAllSet[k] = 1;
      if (k < since) return;
      var bits = pop(dom[k]);
      if (bits <= 0) return;
      activeDays++;
      if (isWeekend(k)) weekendActive++; else weekdayActive++;
      if (bits >= 3) allRoundDays++;
      if (bits >= 2) twoDomainsDays++;
    });
    c.activeDays = activeDays;
    c.stDaily = ttStreakFromSet(activeAllSet);
    c.weekendActive = weekendActive;
    c.weekdayActive = weekdayActive;
    c.allRoundDays = allRoundDays;
    c.twoDomainsDays = twoDomainsDays;
    c.todayDomains = pop(dom[today] || 0);

    var du = 0;
    if (tasksDone > 0 || routineDone > 0) du++;
    if (c.calNotes > 0 || c.calSpecial > 0) du++;
    if (c.checkAdd > 0 || c.checkDone > 0) du++;
    if (c.alarmStarts > 0 || c.alarmFinishes > 0) du++;
    if (tmAllCount > 0) du++;
    if (c.lgCount > 0) du++;
    if (c.waterDays > 0 || c.weighCount > 0 || c.inbodyCount > 0 || c.skinCount > 0 || c.productsDelta > 0) du++;
    if (c.memoNew > 0 || c.memoCharsDelta > 0 || c.memoDoneDelta > 0) du++;
    if (c.petFieldsDelta > 0 || c.dewormDelta > 0 || c.heartDelta > 0) du++;
    if (c.wlAdded > 0 || c.wlDone > 0) du++;
    if (c.ddayPassed > 0) du++;
    c.domainsUsed = du;

    c.totalLogs = tasksDone + routineDone + c.checkDone + c.calNotes + c.calSpecial
      + c.alarmStarts + c.alarmFinishes + tmAllCount + c.lgCount
      + c.waterDays + c.weighCount + c.inbodyCount + c.skinCount
      + c.memoNew + c.memoNewItems + c.petFieldsDelta + c.dewormDelta + c.heartDelta
      + c.wlAdded + c.wlDone;
    c.taskCalCombo = tasksDone + c.calNotes;
    c.memoCalCombo = c.memoNew + c.calNotes;
    c.wlCombo = c.wlDone + c.lgCount;
    return c;
  }

  /* 200카드 × 7단계(Lv.1~Lv.7) 승진형 칭호 — 카드 1개가 한 계열이에요 */
  var TT_CHAINS = (function () {
    var a = [];
    var HR = 3600000, MIN = 60000, DAY = 86400000;
    function add(key, cat, name, icon, metric, need, unit) {
      a.push({ key: key, cat: cat, name: name, icon: icon, metric: metric, need: need, unit: unit || '', div: 1 });
    }
    function addDiv(key, cat, name, icon, metric, need, unit, div) {
      a.push({ key: key, cat: cat, name: name, icon: icon, metric: metric, need: need, unit: unit || '', div: div });
    }

    /* === 데일리 (30) === */
    add('d-streak', '데일리', '꾸준함의 화신', '🔥', 'stDaily', [1, 3, 7, 14, 30, 60, 100], '일');
    add('d-active', '데일리', '기록의 달인', '📆', 'activeDays', [1, 3, 7, 14, 30, 60, 100], '일');
    add('d-task-total', '데일리', '할 일 사냥꾼', '✅', 'tasksDone', [1, 5, 10, 25, 50, 100, 200], '개');
    add('d-task-today', '데일리', '오늘의 할 일왕', '🎯', 'todayTasks', [1, 2, 3, 4, 5, 7, 10], '개');
    add('d-task-days', '데일리', '할 일 개근러', '📝', 'taskDays', [1, 3, 5, 10, 20, 40, 80], '일');
    add('d-task-best', '데일리', '오늘은 일꾼', '🏅', 'taskBestDay', [2, 4, 6, 8, 10, 12, 15], '개');
    add('d-task-streak', '데일리', '할 일 루틴', '⚡', 'stTask', [1, 3, 5, 7, 14, 30, 60], '일');
    add('d-task-week', '데일리', '이번 주 할 일', '🗂️', 'tasksWeek', [1, 3, 5, 10, 15, 25, 40], '개');
    add('d-routine-total', '데일리', '루틴 장인', '🔄', 'routineDone', [1, 3, 7, 15, 30, 60, 100], '회');
    add('d-routine-days', '데일리', '루틴 달력', '🌈', 'routineDays', [1, 3, 7, 14, 30, 60, 100], '일');
    add('d-routine-streak', '데일리', '루틴 지킴이', '🍀', 'stRoutine', [1, 2, 3, 5, 7, 14, 30], '일');
    add('d-both-days', '데일리', '할 일도 루틴도', '🎀', 'bothDays', [1, 3, 5, 10, 20, 40, 80], '일');
    add('d-taskoroutine-streak', '데일리', '생활 리듬', '🎵', 'stTaskOrRoutine', [1, 3, 7, 14, 30, 60, 100], '일');
    add('d-check-add', '데일리', '체크리스트 수집가', '📋', 'checkAdd', [1, 3, 5, 10, 20, 40, 80], '개');
    add('d-check-done', '데일리', '체크 마스터', '✔️', 'checkDone', [1, 3, 5, 10, 20, 40, 80], '개');
    add('d-check-total', '데일리', '체크 성실왕', '💯', 'checkTotal', [2, 6, 12, 25, 50, 100, 200], '개');
    add('d-cal-notes', '데일리', '일정 예약자', '🗓️', 'calNotes', [1, 3, 5, 10, 20, 40, 80], '개');
    add('d-cal-days', '데일리', '달력 지휘관', '📌', 'calNoteDays', [1, 3, 5, 10, 20, 40, 80], '일');
    add('d-cal-special', '데일리', '기념일 수호자', '🎈', 'calSpecial', [1, 2, 4, 6, 10, 15, 25], '개');
    add('d-cal-week', '데일리', '이번 주 일정', '🧭', 'calWeek', [1, 2, 3, 4, 5, 6, 8], '개');
    add('d-task-cal', '데일리', '스케줄러', '🧷', 'taskCalCombo', [1, 5, 10, 25, 50, 100, 200], '개');
    add('d-dday-far', '데일리', '먼 미래 설계자', '🏹', 'ddaysUpcoming', [7, 14, 30, 60, 90, 180, 365], '일');
    add('d-dday-pass', '데일리', '디데이 완주', '🚩', 'ddayPassed', [1, 2, 3, 4, 6, 8, 12], '개');
    add('d-weekend', '데일리', '주말에도 기록', '🛋️', 'weekendActive', [1, 2, 4, 6, 8, 12, 20], '일');
    add('d-weekday', '데일리', '평일 기록왕', '💼', 'weekdayActive', [1, 3, 5, 10, 20, 40, 80], '일');
    add('d-allround', '데일리', '올라운더의 하루', '🌟', 'allRoundDays', [1, 2, 4, 6, 9, 14, 21], '일');
    add('d-two-domains', '데일리', '취향 저격 하루', '🎨', 'twoDomainsDays', [1, 3, 5, 10, 20, 40, 80], '일');
    add('d-domains', '데일리', '만능 수집가', '🧩', 'domainsUsed', [2, 3, 4, 5, 6, 7, 9], '종');
    add('d-total-logs', '데일리', '기록 제국', '📚', 'totalLogs', [5, 15, 30, 60, 120, 250, 500], '개');
    add('d-active-today', '데일리', '오늘의 기록왕', '✨', 'todayDomains', [1, 2, 3, 4, 5, 6, 7], '종');

    /* === 전자시계 알람 (10) === */
    add('al-starts', '알람', '알람 스타터', '⏰', 'alarmStarts', [1, 3, 5, 10, 25, 50, 100], '회');
    add('al-finishes', '알람', '알람 마스터', '🔔', 'alarmFinishes', [1, 3, 5, 10, 25, 50, 100], '회');
    add('al-total', '알람', '알람 연금술사', '🔮', 'alarmTotal', [2, 6, 12, 25, 50, 100, 200], '회');
    add('al-days', '알람', '시간 지킴이', '🕰️', 'alarmDays', [1, 2, 3, 5, 7, 14, 30], '일');
    add('al-streak', '알람', '알람 루틴', '⏳', 'alarmStreak', [1, 2, 3, 5, 7, 14, 30], '일');
    add('al-week', '알람', '이번 주 알람', '📆', 'alarmWeek', [1, 2, 3, 4, 5, 6, 7], '일');
    addDiv('al-long', '알람', '긴 알람 챌린저', '🪄', 'alarmMaxMs', [1, 5, 10, 15, 20, 30, 60], '분', MIN);
    add('al-morning', '알람', '아침 알람러', '🌅', 'alarmMorning', [1, 3, 5, 10, 20, 40, 80], '회');
    add('al-evening', '알람', '저녁 알람러', '🌆', 'alarmEvening', [1, 3, 5, 10, 20, 40, 80], '회');
    add('al-night', '알람', '밤 알람러', '🌙', 'alarmNight', [1, 3, 5, 10, 20, 40, 80], '회');

    /* === 타이머 · 수면 (7) === */
    addDiv('tm-sleep-hrs', '타이머', '꿀잠 수집가', '🌙', 'tm_sleep_ms', [1, 5, 10, 25, 50, 100, 200], '시간', HR);
    add('tm-sleep-count', '타이머', '수면 기록장', '🛏️', 'tm_sleep_count', [1, 3, 5, 10, 20, 40, 80], '회');
    add('tm-sleep-streak', '타이머', '숙면 루틴', '💤', 'tm_sleep_streak', [1, 3, 5, 7, 14, 30, 60], '일');
    add('tm-sleep-days', '타이머', '꿀잠 달력', '🌌', 'tm_sleep_days', [1, 5, 10, 20, 40, 80, 150], '일');
    addDiv('tm-sleep-best', '타이머', '통잠 달인', '😴', 'tm_sleep_best', [4, 5, 6, 7, 8, 9, 10], '시간', HR);
    add('tm-sleep-evening', '타이머', '저녁 잠자리', '🌛', 'tm_sleep_evening', [1, 3, 5, 10, 20, 40, 80], '회');
    add('tm-sleep-night', '타이머', '밤잠 수호자', '🦉', 'tm_sleep_night', [1, 3, 5, 10, 20, 40, 80], '회');

    /* === 타이머 · 단식 (6) === */
    addDiv('tm-fast-hrs', '타이머', '공복 입문', '🥣', 'tm_fast_ms', [12, 24, 48, 100, 200, 400, 800], '시간', HR);
    add('tm-fast-count', '타이머', '단식 기록관', '📝', 'tm_fast_count', [1, 3, 5, 10, 20, 40, 80], '회');
    add('tm-fast-streak', '타이머', '단식 루틴', '🔥', 'tm_fast_streak', [1, 2, 3, 5, 7, 14, 30], '일');
    add('tm-fast-days', '타이머', '공복 달력', '⏳', 'tm_fast_days', [1, 5, 10, 20, 40, 80, 150], '일');
    addDiv('tm-fast-best', '타이머', '장거리 공복', '🌅', 'tm_fast_best', [12, 14, 16, 18, 20, 24, 48], '시간', HR);
    add('tm-fast-evening', '타이머', '저녁부터 단식', '🍽️', 'tm_fast_evening', [1, 3, 5, 10, 20, 40, 80], '회');

    /* === 타이머 · 운동 (7) === */
    addDiv('tm-exercise-hrs', '타이머', '운동 첫발', '👟', 'tm_exercise_ms', [0.5, 2, 5, 10, 20, 50, 100], '시간', HR);
    add('tm-exercise-count', '타이머', '운동 기록장', '🏃', 'tm_exercise_count', [1, 3, 5, 10, 20, 40, 80], '회');
    add('tm-exercise-streak', '타이머', '운동 루틴', '💪', 'tm_exercise_streak', [1, 3, 5, 7, 14, 30, 60], '일');
    add('tm-exercise-days', '타이머', '운동 달력', '📅', 'tm_exercise_days', [1, 3, 7, 14, 30, 60, 100], '일');
    addDiv('tm-exercise-best', '타이머', '한 방 운동', '🏋️', 'tm_exercise_best', [10, 20, 30, 45, 60, 90, 120], '분', MIN);
    add('tm-exercise-morning', '타이머', '아침 운동러', '🌅', 'tm_exercise_morning', [1, 3, 5, 10, 20, 40, 80], '회');
    add('tm-exercise-evening', '타이머', '저녁 운동러', '🌆', 'tm_exercise_evening', [1, 3, 5, 10, 20, 40, 80], '회');

    /* === 타이머 · 공부 (7) === */
    addDiv('tm-study-hrs', '타이머', '공부 첫 페이지', '📖', 'tm_study_ms', [0.5, 2, 5, 10, 25, 50, 100], '시간', HR);
    add('tm-study-count', '타이머', '열공 기록장', '✏️', 'tm_study_count', [1, 3, 5, 10, 20, 40, 80], '회');
    add('tm-study-streak', '타이머', '공부 루틴', '🧠', 'tm_study_streak', [1, 3, 5, 7, 14, 30, 60], '일');
    add('tm-study-days', '타이머', '지식 달력', '📚', 'tm_study_days', [1, 3, 7, 14, 30, 60, 100], '일');
    addDiv('tm-study-best', '타이머', '집중 달인', '🎓', 'tm_study_best', [10, 20, 30, 45, 60, 90, 120], '분', MIN);
    add('tm-study-morning', '타이머', '아침 공부러', '🌅', 'tm_study_morning', [1, 3, 5, 10, 20, 40, 80], '회');
    add('tm-study-night', '타이머', '밤 공부러', '🦉', 'tm_study_night', [1, 3, 5, 10, 20, 40, 80], '회');

    /* === 타이머 · 금주 (5) === */
    addDiv('tm-alcohol-time', '타이머', '금주 기록', '🛡️', 'tm_alcohol_ms', [1, 3, 7, 14, 30, 60, 100], '일', DAY);
    add('tm-alcohol-count', '타이머', '금주 일지', '📖', 'tm_alcohol_count', [1, 3, 5, 10, 20, 40, 80], '회');
    add('tm-alcohol-streak', '타이머', '금주 연속', '💗', 'tm_alcohol_streak', [1, 3, 7, 14, 30, 60, 100], '일');
    add('tm-alcohol-days', '타이머', '금주 달력', '🗓️', 'tm_alcohol_days', [1, 3, 7, 14, 30, 60, 100], '일');
    addDiv('tm-alcohol-best', '타이머', '최장 금주', '🏆', 'tm_alcohol_best', [1, 3, 7, 14, 30, 60, 100], '일', DAY);

    /* === 타이머 · 공용 (7) === */
    add('tm-all-count', '타이머', '타이머 수집가', '⏱️', 'tm_all_count', [1, 5, 10, 25, 50, 100, 200], '회');
    addDiv('tm-all-hrs', '타이머', '시간 부자', '💎', 'tm_all_ms', [1, 10, 25, 50, 100, 200, 400], '시간', HR);
    add('tm-all-days', '타이머', '타이머 달력', '🗂️', 'tm_all_days', [1, 5, 10, 20, 40, 80, 150], '일');
    add('tm-all-streak', '타이머', '타이머 연속', '🔗', 'tm_all_streak', [1, 3, 7, 14, 30, 60, 100], '일');
    add('tm-multi-days', '타이머', '멀티 타이머', '🎛️', 'tm_multi_days', [1, 2, 4, 6, 9, 14, 21], '일');
    add('tm-weekend', '타이머', '주말 타이머', '🏖️', 'tm_weekend', [1, 3, 5, 10, 20, 40, 80], '회');
    addDiv('tm-today', '타이머', '오늘의 타이머', '⏲️', 'tm_today_min', [10, 30, 60, 120, 240, 480, 720], '분', MIN);

    /* === 가계부 (33) === */
    add('lg-exp-sum', '가계부', '지출 기록러', '🧾', 'lgExpenseSum', [1000, 10000, 50000, 200000, 500000, 1000000, 3000000], '원');
    add('lg-inc-sum', '가계부', '수입 관리자', '💵', 'lgIncomeSum', [10000, 100000, 300000, 500000, 1000000, 3000000, 10000000], '원');
    add('lg-sav-sum', '가계부', '저금왕', '🐷', 'lgSavingSum', [1000, 10000, 50000, 100000, 300000, 500000, 1000000], '원');
    add('lg-out-sum', '가계부', '출금 매니저', '🏧', 'lgOutSum', [1000, 10000, 50000, 100000, 300000, 500000, 1000000], '원');
    add('lg-count', '가계부', '가계부 입문', '📒', 'lgCount', [1, 5, 10, 25, 50, 100, 200], '건');
    add('lg-exp-count', '가계부', '지출 정복', '🛒', 'lgExpenseCount', [1, 5, 10, 25, 50, 100, 200], '건');
    add('lg-inc-count', '가계부', '수입 체크', '🌅', 'lgIncomeCount', [1, 2, 5, 10, 20, 50, 100], '건');
    add('lg-sav-count', '가계부', '저축 버릇', '🪙', 'lgSavingCount', [1, 2, 5, 10, 20, 40, 80], '건');
    add('lg-out-count', '가계부', '출금 이해', '💸', 'lgOutCount', [1, 2, 5, 10, 20, 40, 80], '건');
    add('lg-days', '가계부', '가계부 개근', '📅', 'lgDays', [1, 3, 7, 14, 30, 60, 100], '일');
    add('lg-streak', '가계부', '연속 가계부', '🔥', 'lgStreak', [1, 3, 7, 14, 30, 60, 100], '일');
    add('lg-max-exp', '가계부', '큰 지출도 기록', '💳', 'lgMaxExpense', [1000, 5000, 10000, 30000, 50000, 100000, 300000], '원');
    add('lg-max-inc', '가계부', '목돈 기록', '💰', 'lgMaxIncome', [10000, 50000, 100000, 300000, 500000, 1000000, 3000000], '원');
    add('lg-budget', '가계부', '예산 설계자', '📐', 'lgBudget', [10000, 100000, 300000, 500000, 1000000, 2000000, 5000000], '원');
    add('lg-fixed', '가계부', '고정지출 파악', '📌', 'lgFixedCount', [1, 2, 3, 4, 5, 6, 8], '개');
    add('lg-fixed-sum', '가계부', '고정지출 합계', '🧮', 'lgFixedSum', [10000, 30000, 50000, 100000, 200000, 400000, 800000], '원');
    add('lg-weekend', '가계부', '주말 결산러', '🛋️', 'lgWeekend', [1, 3, 5, 10, 20, 40, 80], '건');
    add('lg-night', '가계부', '밤 결산러', '🌙', 'lgNight', [1, 3, 5, 10, 20, 40, 80], '건');
    add('lg-morning', '가계부', '아침 결산러', '🌅', 'lgMorning', [1, 3, 5, 10, 20, 40, 80], '건');
    add('lg-multi-days', '가계부', '올인원 가계부', '🎨', 'lgMultiDays', [1, 3, 5, 10, 20, 40, 80], '일');
    add('lg-sav-days', '가계부', '저금한 날', '🌱', 'lgSavingDays', [1, 3, 5, 10, 20, 40, 80], '일');
    add('lg-inc-days', '가계부', '월급날 정리', '💼', 'lgIncomeDays', [1, 2, 3, 5, 8, 12, 20], '일');
    add('lg-out-days', '가계부', '출금한 날', '🧾', 'lgOutDays', [1, 2, 3, 5, 8, 12, 20], '일');
    add('lg-balance', '가계부', '흑자 지킴이', '🏦', 'lgBalance', [10000, 50000, 100000, 300000, 500000, 1000000, 3000000], '원');
    add('lg-month-days', '가계부', '이번 달 결산왕', '🗓️', 'lgMonthDays', [1, 3, 5, 10, 15, 20, 25], '일');
    add('lg-week-days', '가계부', '주간 가계부', '📆', 'lgWeekDays', [1, 2, 3, 4, 5, 6, 7], '일');
    add('lg-small', '가계부', '알뜰 기록', '🔍', 'lgSmall', [1, 5, 10, 25, 50, 100, 200], '건');
    add('lg-big', '가계부', '큰맘 소비', '🛍️', 'lgBig', [1, 2, 5, 10, 20, 40, 80], '건');
    add('lg-text', '가계부', '꼼꼼 내역', '✒️', 'lgText', [1, 5, 10, 25, 50, 100, 200], '건');
    add('lg-today', '가계부', '오늘 가계부', '✏️', 'lgToday', [1, 2, 3, 4, 5, 6, 8], '건');
    add('lg-month-saving', '가계부', '이번 달 저금', '💎', 'lgMonthSaving', [1000, 5000, 10000, 30000, 50000, 100000, 300000], '원');
    add('lg-exp-streak', '가계부', '지출 연속', '📉', 'lgExpStreak', [1, 3, 7, 14, 30, 60, 100], '일');
    add('lg-sav-streak', '가계부', '저금 연속', '🐖', 'lgSavStreak', [1, 2, 3, 5, 7, 14, 30], '일');

    /* === 뷰티 (31) === */
    add('bt-water-sum', '뷰티', '수분 충전', '💧', 'waterSum', [8, 30, 80, 200, 400, 800, 1500], '잔');
    add('bt-water-days', '뷰티', '물 마신 날', '🥤', 'waterDays', [1, 3, 7, 14, 30, 60, 100], '일');
    add('bt-water8-days', '뷰티', '물 8잔 달성', '🚰', 'water8Days', [1, 3, 7, 14, 30, 60, 100], '일');
    add('bt-water-streak', '뷰티', '물 연속', '🌊', 'waterStreak', [1, 3, 7, 14, 30, 60, 100], '일');
    add('bt-water8-streak', '뷰티', '8잔 연속', '🏄', 'water8Streak', [1, 2, 3, 5, 7, 14, 30], '일');
    add('bt-water-best', '뷰티', '물 폭풍', '🧊', 'waterBestDay', [8, 9, 10, 12, 14, 16, 20], '잔');
    add('bt-water-today', '뷰티', '오늘 물', '🥛', 'waterToday', [1, 2, 3, 4, 5, 6, 8], '잔');
    add('bt-water-month', '뷰티', '이번 달 수분', '🫧', 'waterMonthSum', [8, 30, 60, 100, 150, 200, 300], '잔');
    add('bt-water8-month', '뷰티', '이번 달 8잔', '🌈', 'waterMonth8', [1, 3, 5, 7, 10, 14, 20], '일');
    add('bt-water-week', '뷰티', '이번 주 물', '🗓️', 'waterWeek', [1, 2, 3, 4, 5, 6, 7], '일');
    add('bt-weigh-count', '뷰티', '체중 기록러', '⚖️', 'weighCount', [1, 3, 7, 15, 30, 60, 100], '회');
    add('bt-weigh-streak', '뷰티', '체중 연속', '📏', 'weighStreak', [1, 3, 7, 14, 30, 60, 100], '일');
    add('bt-weigh-month', '뷰티', '이번 달 체중', '🗓️', 'weighMonth', [1, 2, 3, 5, 7, 10, 15], '회');
    add('bt-weigh-week', '뷰티', '이번 주 체중', '📊', 'weighWeek', [1, 2, 3, 4, 5, 6, 7], '회');
    add('bt-inbody-count', '뷰티', '인바디 분석가', '🔬', 'inbodyCount', [1, 2, 4, 6, 9, 12, 18], '회');
    add('bt-inbody-month', '뷰티', '이번 달 인바디', '🧬', 'inbodyMonth', [1, 2, 3, 4, 5, 6, 8], '회');
    add('bt-skin-count', '뷰티', '피부 관찰자', '🧴', 'skinCount', [1, 3, 7, 15, 30, 45, 60], '회');
    add('bt-skin-streak', '뷰티', '피부 체크 연속', '✨', 'skinStreak', [1, 3, 7, 14, 30, 45, 60], '일');
    add('bt-skin-month', '뷰티', '이번 달 피부', '🌸', 'skinMonth', [1, 2, 3, 5, 7, 10, 15], '회');
    add('bt-skin-week', '뷰티', '이번 주 피부', '🪞', 'skinWeek', [1, 2, 3, 4, 5, 6, 7], '일');
    add('bt-products', '뷰티', '뷰티 컬렉터', '💄', 'productsDelta', [1, 2, 3, 5, 8, 12, 20], '종');
    add('bt-beauty-days', '뷰티', '뷰티 루틴', '💖', 'beautyDays', [1, 3, 7, 14, 30, 60, 100], '일');
    add('bt-beauty-streak', '뷰티', '뷰티 연속', '🎀', 'beautyStreak', [1, 3, 7, 14, 30, 60, 100], '일');
    add('bt-water-skin', '뷰티', '수분+피부 케어', '🌷', 'waterSkinDays', [1, 3, 5, 10, 20, 40, 80], '일');
    add('bt-sleep-water', '뷰티', '잘 자고 물 마시기', '💫', 'sleepWaterDays', [1, 2, 4, 6, 9, 14, 21], '일');
    add('bt-move-water', '뷰티', '운동+수분', '🏃', 'moveWaterDays', [1, 2, 4, 6, 9, 14, 21], '일');
    add('bt-sleep7-streak', '뷰티', '7시간 숙면', '🛌', 'sleep7Streak', [1, 3, 5, 7, 14, 30, 60], '일');
    add('bt-sleep7-days', '뷰티', '숙면 달성일', '🌙', 'sleep7Days', [1, 3, 5, 10, 20, 40, 80], '일');
    add('bt-skin-sleep', '뷰티', '잘 자고 피부 체크', '🌜', 'skinSleepDays', [1, 2, 4, 6, 9, 14, 21], '일');
    add('bt-selfcare', '뷰티', '셀프케어 실천', '🧖', 'selfCareDays', [1, 3, 5, 10, 20, 40, 80], '일');
    add('bt-selfcare-streak', '뷰티', '셀프케어 연속', '🌺', 'stSelfCare', [1, 3, 5, 7, 14, 30, 60], '일');

    /* === 메모 (16) === */
    add('memo-new', '메모', '메모 첫장', '🗒️', 'memoNew', [1, 2, 3, 5, 8, 12, 20], '개');
    add('memo-note', '메모', '글 메모 수집가', '📝', 'memoNewNote', [1, 2, 3, 5, 8, 12, 20], '개');
    add('memo-check', '메모', '체크 메모 수집가', '☑️', 'memoNewCheck', [1, 2, 3, 5, 8, 12, 20], '개');
    add('memo-items', '메모', '체크리스트 빌더', '📋', 'memoNewItems', [1, 3, 5, 10, 20, 40, 80], '개');
    add('memo-max-items', '메모', '긴 체크리스트', '🪜', 'memoNewMaxItems', [3, 5, 8, 10, 15, 20, 30], '개');
    add('memo-big-check', '메모', '알찬 체크리스트', '🧺', 'memoBigCheck', [1, 2, 3, 4, 5, 6, 8], '개');
    add('memo-long', '메모', '장문 메모', '📜', 'memoNewLong', [1, 2, 3, 4, 5, 6, 8], '개');
    add('memo-chars', '메모', '메모 부자', '✍️', 'memoCharsDelta', [50, 200, 500, 1000, 2000, 4000, 8000], '자');
    add('memo-new-chars', '메모', '새 메모의 힘', '💬', 'memoNewChars', [30, 100, 300, 600, 1200, 2500, 5000], '자');
    add('memo-done', '메모', '체크 완료왕', '✅', 'memoDoneDelta', [1, 5, 10, 25, 50, 100, 200], '개');
    add('memo-max-chars', '메모', '한 편의 메모', '📖', 'memoNewMaxChars', [20, 50, 100, 200, 400, 800, 1500], '자');
    add('memo-text', '메모', '내용 있는 메모', '🖊️', 'memoNewText', [1, 2, 3, 5, 8, 12, 20], '개');
    add('memo-both', '메모', '메모와 체크 둘 다', '🎯', 'memoNewBoth', [1, 2, 3, 4, 5, 6, 8], '쌍');
    add('memo-habit', '메모', '메모 습관', '🗂️', 'memoHabit', [1, 3, 5, 10, 20, 40, 80], '개');
    add('memo-cal', '메모', '메모 일정 정리왕', '🧷', 'memoCalCombo', [1, 5, 10, 25, 50, 100, 200], '개');
    add('memo-pack', '메모', '생각 정리팩', '🎁', 'memoPack', [2, 10, 25, 50, 100, 200, 400], '개');

    /* === 댕댕이수첩 (19) === */
    add('pet-fields', '댕댕이수첩', '수첩 채우기', '🐶', 'petFieldsDelta', [1, 3, 5, 8, 12, 16, 21], '칸');
    add('pet-chars', '댕댕이수첩', '우리 아이 소개', '💌', 'petCharsDelta', [10, 30, 60, 100, 200, 300, 500], '자');
    add('pet-deworm', '댕댕이수첩', '구충제 챙기기', '💊', 'dewormDelta', [1, 2, 3, 5, 7, 10, 15], '회');
    add('pet-heart', '댕댕이수첩', '심장사상충 예방', '❤️', 'heartDelta', [1, 2, 3, 5, 7, 10, 15], '회');
    add('pet-care', '댕댕이수첩', '댕댕이 건강 지킴', '🩺', 'petCareDelta', [1, 2, 4, 6, 9, 12, 18], '회');
    add('pet-kero-deworm', '댕댕이수첩', '케로 구충', '🐕', 'petKeroDeworm', [1, 2, 3, 4, 5, 6, 8], '회');
    add('pet-vero-deworm', '댕댕이수첩', '베로 구충', '🐩', 'petVeroDeworm', [1, 2, 3, 4, 5, 6, 8], '회');
    add('pet-peanut-deworm', '댕댕이수첩', '땅콩 구충', '🐭', 'petPeanutDeworm', [1, 2, 3, 4, 5, 6, 8], '회');
    add('pet-kero-heart', '댕댕이수첩', '케로 심장', '💗', 'petKeroHeart', [1, 2, 3, 4, 5, 6, 8], '회');
    add('pet-vero-heart', '댕댕이수첩', '베로 심장', '💞', 'petVeroHeart', [1, 2, 3, 4, 5, 6, 8], '회');
    add('pet-peanut-heart', '댕댕이수첩', '땅콩 심장', '💖', 'petPeanutHeart', [1, 2, 3, 4, 5, 6, 8], '회');
    add('pet-kero-fields', '댕댕이수첩', '케로 프로필', '📔', 'petKeroFields', [1, 2, 3, 4, 5, 6, 7], '칸');
    add('pet-vero-fields', '댕댕이수첩', '베로 프로필', '📗', 'petVeroFields', [1, 2, 3, 4, 5, 6, 7], '칸');
    add('pet-peanut-fields', '댕댕이수첩', '땅콩 프로필', '📘', 'petPeanutFields', [1, 2, 3, 4, 5, 6, 7], '칸');
    add('pet-record-days', '댕댕이수첩', '챙긴 날', '📅', 'petRecordDays', [1, 2, 3, 5, 7, 10, 15], '일');
    add('pet-kero-care', '댕댕이수첩', '케로 케어', '🦴', 'petKeroCare', [1, 2, 4, 6, 9, 12, 18], '회');
    add('pet-vero-care', '댕댕이수첩', '베로 케어', '🎀', 'petVeroCare', [1, 2, 4, 6, 9, 12, 18], '회');
    add('pet-peanut-care', '댕댕이수첩', '땅콩 케어', '🌼', 'petPeanutCare', [1, 2, 4, 6, 9, 12, 18], '회');
    add('pet-master', '댕댕이수첩', '수첩 마스터', '🏆', 'petMaster', [1, 5, 10, 15, 25, 40, 60], '개');

    /* === 오피스 리스트 (22) === */
    add('wl-added', '리스트', '리스트 정리왕', '🗒️', 'wlAdded', [1, 3, 5, 10, 20, 40, 80], '개');
    add('wl-done', '리스트', '완료 제왕', '✅', 'wlDone', [1, 3, 5, 10, 20, 40, 80], '개');
    add('wl-flow', '리스트', '리스트 성실왕', '🎯', 'wlFlow', [2, 8, 16, 30, 60, 120, 240], '개');
    add('wl-due', '리스트', '기한 지킴이', '📅', 'wlDue', [1, 2, 4, 6, 10, 15, 25], '개');
    add('wl-done-due', '리스트', '약속 완료', '🤝', 'wlDoneDue', [1, 2, 4, 6, 10, 15, 25], '개');
    add('wl-due-early', '리스트', '기한 전 완료', '⏱️', 'wlDueEarly', [1, 2, 4, 6, 10, 15, 25], '개');
    add('wl-same-day', '리스트', '당일 완료', '💨', 'wlSameDay', [1, 2, 4, 6, 10, 15, 25], '개');
    add('wl-insta', '리스트', '인스타 리스트', '📸', 'wlInsta', [1, 2, 4, 6, 10, 15, 25], '개');
    add('wl-blog', '리스트', '블로그 리스트', '✏️', 'wlBlog', [1, 2, 4, 6, 10, 15, 25], '개');
    add('wl-channels', '리스트', '양쪽 채널 준비', '📣', 'wlChannels', [2, 5, 10, 20, 40, 80, 160], '개');
    add('wl-amt', '리스트', '금액 기입', '💰', 'wlAmt', [1, 2, 4, 6, 10, 15, 25], '개');
    add('wl-amt-sum', '리스트', '리스트 금액 합산', '🧾', 'wlAmtSum', [10000, 50000, 100000, 300000, 500000, 1000000, 3000000], '원');
    add('wl-amt-high', '리스트', '고액 리스트', '💎', 'wlAmtHigh', [1, 2, 3, 4, 5, 6, 8], '개');
    add('wl-done-amt', '리스트', '완료 금액', '💵', 'wlDoneAmtSum', [10000, 50000, 100000, 300000, 500000, 1000000, 3000000], '원');
    add('wl-platforms', '리스트', '플랫폼 수집가', '🛍️', 'wlPlatforms', [1, 2, 3, 4, 5, 6, 8], '종');
    add('wl-title-long', '리스트', '꼼꼼한 제목', '🔎', 'wlTitleLong', [1, 2, 4, 6, 10, 15, 25], '개');
    add('wl-done-days', '리스트', '완료한 날', '🗓️', 'wlDoneDays', [1, 2, 3, 5, 7, 14, 30], '일');
    add('wl-done-streak', '리스트', '리스트 연속 완료', '🔥', 'wlDoneStreak', [1, 2, 3, 5, 7, 14, 30], '일');
    add('wl-done-best', '리스트', '오늘은 정리왕', '🏅', 'wlDoneBestDay', [1, 2, 3, 4, 5, 6, 8], '개');
    add('wl-today', '리스트', '오늘 완료', '⚡', 'wlToday', [1, 2, 3, 4, 5, 6, 8], '개');
    add('wl-week', '리스트', '이번 주 완료', '📆', 'wlThisWeek', [1, 2, 3, 4, 5, 6, 8], '개');
    add('wl-combo', '리스트', '업무와 살림', '⚖️', 'wlCombo', [3, 10, 20, 40, 80, 150, 300], '개');

    return a;
  })();

  /* 칭호 상세 팝업 — 측정 항목(metric)마다 어떤 기록을 세는지 쉬운 말 설명 */
  var TT_METRIC_DESC = {
    'stDaily': '하우스 > 데일리에서 할 일·체크·달력·D-DAY 등 데일리 기록을 남긴 날이 며칠 연속 이어졌는지 (오늘 또는 어제까지 이어진 값)',
    'activeDays': '진열장 시작일 이후 데일리·달력·알람·타이머·가계부·뷰티·메모·수첩·리스트 중 한 곳이라도 기록한 날의 수',
    'tasksDone': '체크한 매일 할 일(모닝)의 총 개수',
    'todayTasks': '오늘 체크한 매일 할 일(모닝)의 개수',
    'taskDays': '매일 할 일(모닝)을 하나 이상 체크한 날의 수',
    'taskBestDay': '하루에 체크한 매일 할 일(모닝)의 최고 개수',
    'stTask': '매일 할 일(모닝)을 하나 이상 체크한 날이 며칠 연속 이어졌는지 (오늘 또는 어제까지 이어진 값)',
    'tasksWeek': '이번 주(월~일)에 체크한 매일 할 일(모닝)의 개수',
    'routineDone': '이번 주 루틴을 체크한 총 횟수',
    'routineDays': '이번 주 루틴을 하나 이상 체크한 날의 수',
    'stRoutine': '이번 주 루틴을 체크한 날이 며칠 연속 이어졌는지 (오늘 또는 어제까지 이어진 값)',
    'bothDays': '매일 할 일(모닝)과 이번 주 루틴을 같은 날 둘 다 체크한 날의 수',
    'stTaskOrRoutine': '매일 할 일(모닝)이나 이번 주 루틴 중 하나라도 체크한 날이 며칠 연속 이어졌는지 (오늘 또는 어제까지 이어진 값)',
    'checkAdd': '데일리 > 체크에 새로 추가한 항목의 수',
    'checkDone': '데일리 > 체크에서 완료(✓)한 항목의 수',
    'checkTotal': '데일리 > 체크에 새로 추가한 항목 수 + 완료한 항목 수',
    'calNotes': '달력에 새로 적은 기록의 수',
    'calNoteDays': '달력 기록이 있는 날의 수',
    'calSpecial': '특별한 일정에 새로 추가한 항목의 수',
    'calWeek': '이번 주(월~일)에 날짜가 걸린 달력 기록과 특별한 일정의 수',
    'taskCalCombo': '체크한 매일 할 일 수 + 달력에 새로 적은 기록 수',
    'ddaysUpcoming': 'D-DAY 칸에 담은 날짜 중 가장 먼 미래까지 남은 일수',
    'ddayPassed': '진열장 시작일 이후 D-DAY 날짜가 도래한 횟수',
    'weekendActive': '진열장 시작일 이후 주말(토·일)에 기록을 남긴 날의 수',
    'weekdayActive': '진열장 시작일 이후 평일(월~금)에 기록을 남긴 날의 수',
    'allRoundDays': '진열장 시작일 이후 하루에 3가지 영역 이상 기록을 남긴 날의 수 (할 일·달력·체크·알람·타이머·가계부·뷰티·메모·수첩·리스트)',
    'twoDomainsDays': '진열장 시작일 이후 하루에 2가지 영역 이상 기록을 남긴 날의 수',
    'domainsUsed': '진열장 시작일 이후 기록을 남긴 영역(할 일·달력·체크·알람·타이머·가계부·뷰티·메모·수첩·리스트·D-DAY)의 종류 수',
    'totalLogs': '매일 할 일·루틴·체크 완료·달력 기록·알람·타이머·가계부 내역·뷰티 기록·메모 항목·수첩 기록·리스트 항목의 총합',
    'todayDomains': '오늘 기록을 남긴 영역의 종류 수',
    'alarmStarts': '챌린지 탭 전자시계 알람을 시작한 횟수',
    'alarmFinishes': '전자시계 알람을 끝까지 울린 횟수',
    'alarmTotal': '알람 시작 횟수 + 완료 횟수',
    'alarmDays': '전자시계 알람을 사용한 날의 수',
    'alarmStreak': '알람을 사용한 날이 며칠 연속 이어졌는지',
    'alarmWeek': '이번 주(월~일)에 알람을 사용한 날의 수',
    'alarmMaxMs': '알람 시간을 가장 길게 맞춘 시간(분)',
    'alarmMorning': '아침(5시~12시 전)에 시작한 알람 횟수',
    'alarmEvening': '저녁(18시~22시 전)에 시작한 알람 횟수',
    'alarmNight': '밤(22시~5시 전)에 시작한 알람 횟수',
    'tm_sleep_ms': '수면 타이머로 잰 시간의 합',
    'tm_sleep_count': '수면 타이머를 기록한 횟수',
    'tm_sleep_streak': '수면 기록이 있는 날이 며칠 연속 이어졌는지',
    'tm_sleep_days': '수면을 기록한 날의 수',
    'tm_sleep_best': '하루에 잰 수면 시간 중 가장 긴 시간',
    'tm_sleep_evening': '저녁(17시~22시 전)에 시작한 수면 타이머 횟수',
    'tm_sleep_night': '밤(22시~5시 전)에 시작한 수면 타이머 횟수',
    'tm_fast_ms': '단식 타이머로 잰 시간의 합',
    'tm_fast_count': '단식 타이머를 기록한 횟수',
    'tm_fast_streak': '단식 기록이 있는 날이 며칠 연속 이어졌는지',
    'tm_fast_days': '단식을 기록한 날의 수',
    'tm_fast_best': '한 번에 가장 길게 이어간 단식 시간',
    'tm_fast_evening': '저녁(17시~22시 전)에 시작한 단식 타이머 횟수',
    'tm_exercise_ms': '운동 타이머로 잰 시간의 합',
    'tm_exercise_count': '운동 타이머를 기록한 횟수',
    'tm_exercise_streak': '운동 기록이 있는 날이 며칠 연속 이어졌는지',
    'tm_exercise_days': '운동을 기록한 날의 수',
    'tm_exercise_best': '한 번에 가장 길게 잰 운동 시간',
    'tm_exercise_morning': '아침(5시~12시 전)에 시작한 운동 타이머 횟수',
    'tm_exercise_evening': '저녁(17시~22시 전)에 시작한 운동 타이머 횟수',
    'tm_study_ms': '공부 타이머로 잰 시간의 합',
    'tm_study_count': '공부 타이머를 기록한 횟수',
    'tm_study_streak': '공부 기록이 있는 날이 며칠 연속 이어졌는지',
    'tm_study_days': '공부를 기록한 날의 수',
    'tm_study_best': '한 번에 가장 길게 잰 공부 시간',
    'tm_study_morning': '아침(5시~12시 전)에 시작한 공부 타이머 횟수',
    'tm_study_night': '밤(22시~5시 전)에 시작한 공부 타이머 횟수',
    'tm_alcohol_ms': '금주 타이머로 잰 시간의 합',
    'tm_alcohol_count': '금주 타이머를 기록한 횟수',
    'tm_alcohol_streak': '금주 기록이 있는 날이 며칠 연속 이어졌는지',
    'tm_alcohol_days': '금주를 기록한 날의 수',
    'tm_alcohol_best': '한 번에 가장 길게 이어간 금주 시간',
    'tm_all_count': '수면·단식·운동·공부·금주 타이머를 모두 합친 기록 횟수',
    'tm_all_ms': '5종 타이머로 잰 시간의 총합',
    'tm_all_days': '타이머를 하나라도 기록한 날의 수',
    'tm_all_streak': '타이머를 하나라도 기록한 날이 며칠 연속 이어졌는지',
    'tm_multi_days': '하루에 타이머를 2종 이상 기록한 날의 수',
    'tm_weekend': '주말(토·일)에 기록한 타이머 횟수',
    'tm_today_min': '오늘 5종 타이머로 잰 시간의 합(분)',
    'lgExpenseSum': '가계부에 새로 적은 지출의 총액',
    'lgIncomeSum': '가계부에 새로 적은 수입의 총액',
    'lgSavingSum': '가계부에 새로 적은 저금의 총액',
    'lgOutSum': '가계부에 새로 적은 출금의 총액',
    'lgCount': '가계부에 새로 적은 내역(수입·지출·저금·출금)의 총 건수',
    'lgExpenseCount': '지출 내역 건수',
    'lgIncomeCount': '수입 내역 건수',
    'lgSavingCount': '저금 내역 건수',
    'lgOutCount': '출금 내역 건수',
    'lgDays': '가계부에 내역을 적은 날의 수',
    'lgStreak': '가계부에 내역을 적은 날이 며칠 연속 이어졌는지',
    'lgMaxExpense': '한 건에 적은 가장 큰 지출 금액',
    'lgMaxIncome': '한 건에 적은 가장 큰 수입 금액',
    'lgBudget': '가계부에 설정한 예산 금액',
    'lgFixedCount': '고정지출에 새로 등록한 항목의 수',
    'lgFixedSum': '고정지출에 새로 등록한 항목의 합계 금액',
    'lgWeekend': '주말(토·일) 날짜로 적은 가계부 내역 건수',
    'lgNight': '밤(22시~5시 전)에 적은 가계부 내역 건수',
    'lgMorning': '아침(5시~10시 전)에 적은 가계부 내역 건수',
    'lgMultiDays': '하루에 2종류 이상 내역(수입·지출·저금·출금)을 적은 날의 수',
    'lgSavingDays': '저금을 적은 날의 수',
    'lgIncomeDays': '수입을 적은 날의 수',
    'lgOutDays': '출금을 적은 날의 수',
    'lgBalance': '수입 − 지출 − 기존 저금 + 출금으로 계산한 흑자 금액 (새 저금은 잔액 유지)',
    'lgMonthDays': '이번 달에 가계부를 적은 날의 수',
    'lgWeekDays': '이번 주(월~일)에 가계부를 적은 날의 수',
    'lgSmall': '5,000원 이하 소액 지출 건수',
    'lgBig': '50,000원 이상 큰 지출 건수',
    'lgText': '내용을 2자 이상 적은 가계부 내역 건수',
    'lgToday': '오늘 적은 가계부 내역 건수',
    'lgMonthSaving': '이번 달에 저금한 금액 합계',
    'lgExpStreak': '지출을 적은 날이 며칠 연속 이어졌는지',
    'lgSavStreak': '저금한 날이 며칠 연속 이어졌는지',
    'waterSum': '뷰티에서 기록한 물 마신 잔 수의 합',
    'waterDays': '물을 마신 날의 수',
    'water8Days': '물을 8잔 이상 마신 날의 수',
    'waterStreak': '물을 마신 날이 며칠 연속 이어졌는지',
    'water8Streak': '물 8잔 이상 마신 날이 며칠 연속 이어졌는지',
    'waterBestDay': '하루에 마신 물의 최고 잔 수',
    'waterToday': '오늘 마신 물의 잔 수',
    'waterMonthSum': '이번 달에 마신 물의 잔 수 합계',
    'waterMonth8': '이번 달에 물 8잔을 마신 날의 수',
    'waterWeek': '이번 주(월~일)에 물을 마신 날의 수',
    'weighCount': '뷰티에서 체중을 기록한 횟수',
    'weighStreak': '체중을 기록한 날이 며칠 연속 이어졌는지',
    'weighMonth': '이번 달 체중 기록 횟수',
    'weighWeek': '이번 주 체중 기록 횟수',
    'inbodyCount': '인바디를 기록한 횟수',
    'inbodyMonth': '이번 달 인바디 기록 횟수',
    'skinCount': '오늘 피부 체크를 기록한 횟수',
    'skinStreak': '피부 체크를 기록한 날이 며칠 연속 이어졌는지',
    'skinMonth': '이번 달 피부 체크 횟수',
    'skinWeek': '이번 주 피부 체크를 한 날의 수',
    'productsDelta': '보유 화장품에 새로 등록한 제품의 수',
    'beautyDays': '뷰티에서 물·체중·피부 체크·인바디 중 하나라도 기록한 날의 수',
    'beautyStreak': '뷰티 기록이 있는 날이 며칠 연속 이어졌는지',
    'waterSkinDays': '물 8잔과 피부 체크를 같은 날 한 날의 수',
    'sleepWaterDays': '7시간 이상 수면과 물 8잔을 같은 날 한 날의 수',
    'moveWaterDays': '운동 타이머와 물 8잔을 같은 날 한 날의 수',
    'sleep7Streak': '7시간 이상 잔 날이 며칠 연속 이어졌는지',
    'sleep7Days': '7시간 이상 잔 날의 수',
    'skinSleepDays': '7시간 이상 수면과 피부 체크를 같은 날 한 날의 수',
    'selfCareDays': '물 8잔·피부 체크·체중·인바디·7시간 수면 중 하나라도 기록한 날의 수',
    'stSelfCare': '셀프케어 기록이 있는 날이 며칠 연속 이어졌는지',
    'memoNew': '메모에 새로 만든 메모장·체크리스트의 수',
    'memoNewNote': '새로 만든 글 메모장의 수',
    'memoNewCheck': '새로 만든 체크리스트의 수',
    'memoNewItems': '새로 만든 체크리스트에 든 항목의 수',
    'memoNewMaxItems': '새 체크리스트 하나에 든 최다 항목 수',
    'memoNewLong': '본문을 100자 이상 쓴 새 메모의 수',
    'memoNewChars': '새로 만든 메모의 제목·본문·항목 글자 수 합계',
    'memoNewMaxChars': '새 메모 하나의 최다 글자 수',
    'memoDoneDelta': '메모 체크리스트에서 완료(✓)한 항목의 수',
    'memoNewText': '본문을 한 글자라도 쓴 새 메모의 수',
    'memoBigCheck': '항목이 5개 이상인 새 체크리스트의 수',
    'memoCharsDelta': '메모 전체 글자 수의 시작일 대비 증가분',
    'memoNewBoth': '새 글 메모장 수와 새 체크리스트 수 중 적은 쪽',
    'memoHabit': '새로 만든 메모 수 + 새 체크리스트 항목 수',
    'memoCalCombo': '새로 만든 메모 수 + 달력에 적은 기록 수',
    'memoPack': '새 메모 수 + 새 체크 항목 수 + 완료한 체크 항목 수',
    'petFieldsDelta': '케로·베로·땅콩 수첩에서 새로 채운 칸의 수 (품종·생일·등록번호·체중·크기·특징·메모)',
    'petCharsDelta': '수첩 특징·메모 글자 수의 시작일 대비 증가분',
    'dewormDelta': '수첩에 새로 기록한 구충제 기록의 수',
    'heartDelta': '수첩에 새로 기록한 심장사상충 기록의 수',
    'petCareDelta': '구충제 + 심장사상충 새 기록의 합계',
    'petKeroDeworm': '케로 수첩에 새로 기록한 구충제 횟수',
    'petVeroDeworm': '베로 수첩에 새로 기록한 구충제 횟수',
    'petPeanutDeworm': '땅콩 수첩에 새로 기록한 구충제 횟수',
    'petKeroHeart': '케로 수첩에 새로 기록한 심장사상충 예방 횟수',
    'petVeroHeart': '베로 수첩에 새로 기록한 심장사상충 예방 횟수',
    'petPeanutHeart': '땅콩 수첩에 새로 기록한 심장사상충 예방 횟수',
    'petKeroFields': '케로 수첩에서 새로 채운 칸의 수',
    'petVeroFields': '베로 수첩에서 새로 채운 칸의 수',
    'petPeanutFields': '땅콩 수첩에서 새로 채운 칸의 수',
    'petRecordDays': '구충제·심장사상충을 새로 기록한 날의 수',
    'petKeroCare': '케로 구충제 + 심장사상충 새 기록의 합계',
    'petVeroCare': '베로 구충제 + 심장사상충 새 기록의 합계',
    'petPeanutCare': '땅콩 구충제 + 심장사상충 새 기록의 합계',
    'petMaster': '수첩에 새로 채운 칸 + 구충제 + 심장사상충 기록의 합계',
    'wlAdded': '오피스 > 리스트에 새로 추가한 항목의 수',
    'wlDone': '리스트에서 완료(✓)한 항목의 수',
    'wlFlow': '리스트에 추가한 수 + 완료한 수',
    'wlDue': '리스트 항목에 기한을 적은 수',
    'wlDoneDue': '기한이 있는 리스트 항목을 완료한 수',
    'wlDueEarly': '기한 당일이나 그 전에 완료한 수',
    'wlSameDay': '추가한 날 바로 완료한 수',
    'wlInsta': '인스타 항목으로 추가한 리스트의 수',
    'wlBlog': '블로그 항목으로 추가한 리스트의 수',
    'wlChannels': '인스타 + 블로그 리스트 항목의 합계',
    'wlAmt': '리스트 항목에 금액을 적은 수',
    'wlAmtSum': '리스트에 적은 금액의 합계',
    'wlAmtHigh': '30,000원 이상 고액 리스트 항목의 수',
    'wlDoneAmtSum': '완료한 리스트 항목의 금액 합계',
    'wlPlatforms': '리스트에 적은 플랫폼의 종류 수',
    'wlTitleLong': '제목을 15자 이상 적은 리스트 항목의 수',
    'wlDoneDays': '리스트를 완료한 날의 수',
    'wlDoneStreak': '리스트를 완료한 날이 며칠 연속 이어졌는지',
    'wlDoneBestDay': '하루에 완료한 리스트 항목의 최고 개수',
    'wlToday': '오늘 완료한 리스트 항목의 수',
    'wlThisWeek': '이번 주(월~일)에 완료한 리스트 항목의 수',
    'wlCombo': '완료한 리스트 항목 수 + 가계부 내역 건수',
  };

  function ttNeedText(need, unit) {
    var n = Number(need) || 0;
    if (unit === '원') {
      if (n >= 100000000) return (Math.round(n / 100000000 * 10) / 10) + '억원';
      if (n >= 10000) return (Math.round(n / 10000 * 10) / 10) + '만원';
      return n.toLocaleString('ko-KR') + '원';
    }
    var v = n >= 10 ? Math.round(n) : (Math.round(n * 10) / 10);
    return v + (unit || '');
  }
  function ttCurText(raw, unit) {
    var n = Math.max(0, Number(raw) || 0);
    if (unit === '원') return ttNeedText(n, unit);
    var v = n >= 100 ? Math.floor(n) : (Math.floor(n * 10) / 10);
    return v + (unit || '');
  }

  /* 저장할 때마다 조용히 해금 단계 · 누적 기록을 갱신해요
     · silent 가 아니고 실제 사용 중 새로 달성·승진한 칭호가 있으면 축하 배너를 띄워요 */
  function titlesRefreshQuiet(silent) {
    titlesEnsureBase();
    var st = titlesState();
    var changed = ttTallyUpdate(st);
    var ctx = titleCtx();
    var ups = [];
    var i, j;
    for (i = 0; i < TT_CHAINS.length; i++) {
      var ch = TT_CHAINS[i];
      var v = (Number(ctx[ch.metric]) || 0) / (Number(ch.div) || 1);
      var lv = 0;
      for (j = 0; j < ch.need.length; j++) if (v >= ch.need[j] - 1e-9) lv = j + 1;
      var oldLv = Math.max(0, Math.round(Number(st.unlocked[ch.key]) || 0));
      if (lv > oldLv) {
        st.unlocked[ch.key] = lv;
        changed = true;
        ups.push({ id: ch.key, name: ch.name, icon: ch.icon, cat: ch.cat, from: oldLv, to: lv });
      }
    }
    if (ups.length && !silent && ttCelebReady && !ttCelebMute) {
      try {
        if (!(typeof gist !== 'undefined' && gist && gist.applying)) ttCelebQueueBatch(ups);
      } catch (eTc) { /* 무시 */ }
    }
    return changed;
  }

  /* ---------------------------------------------------------
     2026-12-20 — 칭호 획득·승진 축하 알림
     · 실제 사용 중 새로 달성(Lv.0 → Lv.1 이상)하거나 승진(Lv.N → Lv.M)했을 때만
     · 상단 배너 + 반짝임·꽃가루 + Web Audio '띵~' 차임벨
  --------------------------------------------------------- */
  var ttCelebReady = false;   /* 앱을 다 연 뒤에만 울려요 — 초기 로드·기준점 초기화 때는 조용히 */
  var ttCelebMute = 0;        /* 백업 복원·Gist 내려받기처럼 한꺼번에 바뀌는 순간은 조용히 */
  var ttCelebBusy = false;
  var ttCelebTimer = 0;
  var ttCelebHideT = 0;
  var ttCelebPending = [];
  var TTC_SHOW_MS = 3800;
  var ttAudioCtx = null;

  /* 맑고 경쾌한 3음 차임벨 — 전자시계 알람(784Hz 반복)과 다른 미-솔-도 도약 소리 */
  function ttChime() {
    /* 차임벨이 끝날 때까지 클릭 물방울 '뾱!'은 양보해요 (아래 kkSfx) */
    try { kkSfxChimeUntil = kkSfxNow() + 950; } catch (eTc0) { /* 무시 */ }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ttAudioCtx) ttAudioCtx = new AC();
      if (ttAudioCtx.state === 'suspended' && ttAudioCtx.resume) ttAudioCtx.resume();
      var t0 = ttAudioCtx.currentTime + 0.02;
      var notes = [[1318.51, 0], [1567.98, 0.13], [2093.0, 0.27]];
      notes.forEach(function (n) {
        [[n[0], 0.15, 0.55], [n[0] * 2, 0.04, 0.3]].forEach(function (p) {
          var osc = ttAudioCtx.createOscillator();
          var gain = ttAudioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.value = p[0];
          var st = t0 + n[1];
          gain.gain.setValueAtTime(0.0001, st);
          gain.gain.exponentialRampToValueAtTime(p[1], st + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, st + p[2]);
          osc.connect(gain);
          gain.connect(ttAudioCtx.destination);
          osc.start(st);
          osc.stop(st + p[2] + 0.03);
        });
      });
    } catch (e) { /* 소리가 안 나도 축하 배너는 그대로 */ }
  }

  function ttCelebEl() {
    var el = document.getElementById('ttCeleb');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ttCeleb';
      el.className = 'ttc-layer';
      el.hidden = true;
      document.body.appendChild(el);
    }
    return el;
  }

  function ttCelebQueueBatch(list) {
    if (!list || !list.length) return;
    ttCelebPending.push(list);
    if (!ttCelebBusy) ttCelebNext();
  }

  function ttCelebNext() {
    if (ttCelebTimer) { window.clearTimeout(ttCelebTimer); ttCelebTimer = 0; }
    if (ttCelebHideT) { window.clearTimeout(ttCelebHideT); ttCelebHideT = 0; }
    var el = ttCelebEl();
    if (!ttCelebPending.length) {
      ttCelebBusy = false;
      el.classList.remove('show');
      el.hidden = true;
      el.innerHTML = '';
      return;
    }
    ttCelebBusy = true;
    var batch = ttCelebPending.shift();
    /* 대표 1개 — 승진·높은 단계 우선, 나머지는 '외 N건' */
    var rep = batch[0];
    batch.forEach(function (u) {
      var sc = u.to * 10 + (u.from >= 1 ? 1 : 0);
      var bs = rep.to * 10 + (rep.from >= 1 ? 1 : 0);
      if (sc > bs) rep = u;
    });
    var extra = batch.length - 1;
    var isUp = rep.from >= 1;
    var kicker = isUp ? ('✨ 칭호 승진! Lv.' + rep.to) : '🎉 칭호 획득!';
    var line = isUp
      ? ('축하해요! Lv.' + rep.from + ' → Lv.' + rep.to + ' 한 단계 승진했어요')
      : '축하해요! 새 칭호를 손에 넣었어요';
    var colors = ['#ffc2dd', '#ffe38f', '#b4eccd', '#b6d9ff', '#d4c2ff', '#ffc9a3'];
    var conf = '';
    for (var i = 0; i < 14; i++) {
      var ang = (i / 14) * Math.PI * 2 + (i % 3) * 0.35;
      var dist = 62 + (i % 4) * 17;
      var dx = Math.round(Math.cos(ang) * dist);
      var dy = Math.round(Math.sin(ang) * dist * 0.72 - 8);
      var rot = ((i * 47) % 180) - 90;
      conf += '<i class="ttc-cf" style="--dx:' + dx + 'px;--dy:' + dy + 'px;--rot:' + rot + 'deg;background:' + colors[i % colors.length] + ';animation-delay:' + ((i % 5) * 0.03) + 's"></i>';
    }
    el.innerHTML = '<div class="ttc-stage">'
      + '<div class="ttc-fx" aria-hidden="true">'
      + '<i class="ttc-sp s1">✦</i><i class="ttc-sp s2">✧</i><i class="ttc-sp s3">★</i>'
      + '<i class="ttc-sp s4">✧</i><i class="ttc-sp s5">✦</i><i class="ttc-sp s6">★</i>'
      + conf + '</div>'
      + '<div class="ttc-banner" role="status">'
      + '<button type="button" class="ttc-card" data-act="ttc-open" aria-label="' + esc(kicker + ' ' + rep.name + ' Lv.' + rep.to + ' · 칭호 진열장 열기') + '">'
      + '<span class="ttc-ico"><span class="ttc-e">' + rep.icon + '</span></span>'
      + '<span class="ttc-text">'
      + '<span class="ttc-kicker">' + kicker + '</span>'
      + '<span class="ttc-name"><b>' + esc(rep.name) + '</b><em>Lv.' + rep.to + '</em>'
      + (extra > 0 ? '<span class="ttc-more">외 ' + extra + '건</span>' : '') + '</span>'
      + '<span class="ttc-sub">' + esc(line) + '</span>'
      + '</span>'
      + '</button>'
      + '<button type="button" class="ttc-x" data-act="ttc-close" aria-label="닫기">✕</button>'
      + '</div></div>';
    el.hidden = false;
    el.classList.remove('show');
    void el.offsetWidth;   /* 슬라이드 인 애니메이션을 처음부터 다시 */
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { el.classList.add('show'); });
    });
    ttChime();
    ttCelebTimer = window.setTimeout(function () { ttCelebTimer = 0; ttCelebHide(); }, TTC_SHOW_MS);
  }

  function ttCelebHide() {
    if (ttCelebTimer) { window.clearTimeout(ttCelebTimer); ttCelebTimer = 0; }
    var el = ttCelebEl();
    el.classList.remove('show');
    if (ttCelebHideT) window.clearTimeout(ttCelebHideT);
    ttCelebHideT = window.setTimeout(function () {
      ttCelebHideT = 0;
      ttCelebNext();
    }, 430);
  }

  function titlesEvaluate() {
    titlesEnsureBase();
    var st = titlesState();
    var ctx = titleCtx();
    var out = [];
    TT_CHAINS.forEach(function (ch) {
      var div = Number(ch.div) || 1;
      var cur = Math.max(0, Number(ctx[ch.metric]) || 0) / div;
      var computed = 0;
      for (var i = 0; i < ch.need.length; i++) if (cur >= ch.need[i] - 1e-9) computed = i + 1;
      var saved = Math.min(7, Math.max(0, Math.round(Number(st.unlocked[ch.key]) || 0)));
      var lv = Math.max(computed, saved);
      var nextNeed = lv < ch.need.length ? ch.need[lv] : ch.need[ch.need.length - 1];
      out.push({
        id: ch.key, cat: ch.cat, name: ch.name, icon: ch.icon,
        lv: lv, max: 7, on: lv >= 1,
        cur: cur, unit: ch.unit || '', lead: ch.cat,
        nextNeed: nextNeed, nextLv: lv < 7 ? lv + 1 : 7,
        nextText: ttNeedText(nextNeed, ch.unit),
        curText: lv >= 7 ? ttNeedText(nextNeed, ch.unit) : ttCurText(Math.min(cur, nextNeed), ch.unit)
      });
    });
    return out;
  }

  function titlesShowcaseHtml() {
    var st = titlesState();
    titlesRefreshQuiet(true);
    var list = titlesEvaluate();
    var total = list.length;
    var got = 0, lvSum = 0;
    list.forEach(function (x) { if (x.lv >= 1) got++; lvSum += x.lv; });
    var rep = st.rep;
    var repOk = false;
    if (rep) list.forEach(function (x) { if (x.id === rep && x.lv >= 1) repOk = true; });
    if (!repOk) rep = '';
    var html = '<div class="tt-head">'
      + '<b class="tt-title">🏆 칭호 진열장</b>'
      + '<span class="tt-count">획득 <b>' + got + '</b> / ' + total + '<em>Lv <b>' + lvSum + '</b> / ' + (total * 7) + '</em></span>'
      + '</div>';
    html += '<div class="tt-grid">';
    list.forEach(function (x) {
      var isRep = rep === x.id;
      var isMax = x.lv >= 7;
      var pct = isMax ? 100 : Math.max(0, Math.min(100, Math.round((x.cur / x.nextNeed) * 100)));
      var aria = x.name + ' · Lv.' + x.lv + ' · ' + (isMax ? '최고 단계 ' + x.nextText : '다음 Lv.' + x.nextLv + ' ' + x.nextText);
      html += '<button type="button" class="tt-card tt-lv' + x.lv + (x.lv >= 1 ? ' on' : ' off') + (isRep ? ' rep' : '') + '" data-kh="tt-rep" data-id="' + esc(x.id) + '" data-cat="' + esc(x.cat) + '" aria-pressed="' + (isRep ? 'true' : 'false') + '" aria-label="' + esc(aria) + '">';
      html += '<span class="tt-lvbadge">Lv.' + x.lv + '</span>';
      html += '<span class="tt-ico"><span class="tt-e">' + x.icon + '</span><i class="tt-sp s1">✦</i><i class="tt-sp s2">✧</i><i class="tt-sp s3">✷</i></span>';
      html += '<span class="tt-name">' + esc(x.name) + '</span>';
      html += '<span class="tt-next">' + esc(isMax ? '최고 Lv.7 · ' + x.nextText : '다음 Lv.' + x.nextLv + ' · ' + x.nextText) + '</span>';
      html += '<span class="tt-bar"' + (isMax ? ' data-max="1"' : '') + '><i style="width:' + pct + '%"></i></span>';
      html += '<span class="tt-prog' + (isMax ? ' done' : '') + '">' + esc(isMax ? '만렙 달성' : x.curText + ' / ' + x.nextText) + '</span>';
      if (isRep) html += '<span class="tt-rep-tag">대표칭호</span>';
      html += '</button>';
    });
    html += '</div>';
    return html;
  }

  function titlesSetRep(id) {
    var list = titlesEvaluate();
    var found = null;
    list.forEach(function (x) { if (x.id === id) found = x; });
    if (!found) return;
    var st = titlesState();
    if (found.lv < 1) { toast('아직 Lv.1이 되지 않은 칭호예요'); return; }
    if (st.rep === id) {
      st.rep = '';
      save();
      toast('대표칭호를 해제했어요');
      return;
    }
    st.rep = id;
    save();
    toast('"' + found.name + '" 대표칭호로 지정했어요');
  }

  /* 2026-12-20 — 칭호 카드 꾹 누르기(롱프레스) 상세 팝업
     · 정확한 달성 조건 설명 · 현재 진행 수치 · Lv.1~Lv.7 단계별 목표 기준표(달성 단계 표시) */
  function titleDetailHtml(id) {
    titlesRefreshQuiet(true);
    var list = titlesEvaluate();
    var x = null, ch = null;
    list.forEach(function (o) { if (o.id === id) x = o; });
    for (var i = 0; i < TT_CHAINS.length; i++) if (TT_CHAINS[i].key === id) ch = TT_CHAINS[i];
    if (!x || !ch) return '';
    var st = titlesState();
    var ts = st.start || '';
    var unit = ch.unit || '';
    var raw = Math.max(0, Number(x.cur) || 0);
    var desc = TT_METRIC_DESC[ch.metric] || '';
    var isRep = (st.rep === id && x.lv >= 1);
    var isMax = x.lv >= 7;
    var nextNeed = isMax ? ch.need[ch.need.length - 1] : ch.need[x.lv];
    var remain = Math.max(0, nextNeed - raw);
    var html = '<div class="ttd">';
    html += '<div class="ttd-head">';
    html += '<span class="ttd-ico tt-lvc' + x.lv + '"><span class="tt-e">' + x.icon + '</span></span>';
    html += '<div class="ttd-name"><em>' + esc(x.cat) + (isRep ? ' · 대표칭호' : '') + '</em><b>' + esc(x.name) + '</b>';
    html += '<span class="ttd-badge">Lv.' + x.lv + ' <i>/ 7</i></span></div>';
    html += '</div>';
    if (desc) html += '<p class="ttd-desc">' + esc(desc) + '</p>';
    html += '<div class="ttd-now">';
    html += '<div class="ttd-now-cell"><span>현재 진행</span><b>' + esc(ttCurText(raw, unit)) + '</b></div>';
    if (isMax) {
      html += '<div class="ttd-now-cell"><span>최고 단계</span><b>Lv.7 달성</b></div>';
    } else {
      html += '<div class="ttd-now-cell"><span>다음 Lv.' + x.nextLv + ' 목표</span><b>' + esc(ttNeedText(nextNeed, unit)) + '</b></div>';
      html += '<div class="ttd-now-cell"><span>남은 양</span><b>' + esc(ttNeedText(remain, unit)) + '</b></div>';
    }
    html += '</div>';
    html += '<div class="ttd-steps" aria-label="Lv.1~Lv.7 목표 기준">';
    for (var j = 0; j < ch.need.length; j++) {
      var need = ch.need[j];
      var done = j < x.lv;
      var pct = Math.max(0, Math.min(100, Math.round((raw / need) * 100)));
      var rowCls = 'ttd-step' + (done ? ' done' : ((!done && j === x.lv) ? ' now' : ''));
      html += '<div class="' + rowCls + '">';
      html += '<span class="ttd-steplv">Lv.' + (j + 1) + '</span>';
      html += '<b class="ttd-stepneed">' + esc(ttNeedText(need, unit)) + '</b>';
      html += '<span class="ttd-stepstate">' + (done ? '달성 ✓' : ((j === x.lv) ? pct + '%' : '')) + '</span>';
      html += '</div>';
    }
    html += '</div>';
    html += '<p class="ttd-note">' + (ts ? esc(ts) + ' 이후 기록으로 세요 · 연속 기록은 이어지고 있는 지금 값' : '연속 기록은 이어지고 있는 지금 값') + '</p>';
    html += '<div class="kh-pop-btns"><button type="button" class="kh-pop-close" data-kh="sheet-close">닫기</button></div>';
    html += '</div>';
    return html;
  }

  function openChGoal(i) {
    var c = challengeState();
    var g = c.goals[i] || { title: '', text: '' };
    var has = !!(g.title || g.text);
    openSheet({
      title: has ? '목표 고치기' : '목표 적기',
      fields: [
        { name: 'title', label: '목표 제목', type: 'text', value: g.title, placeholder: '예) 매일 만 보 걷기' },
        { name: 'text', label: '내용 (선택)', type: 'textarea', value: g.text, placeholder: '예) 저녁 8시에 개금천 한 바퀴' }
      ],
      onSubmit: function (v) {
        c.goals[i] = {
          title: String(v.title || '').trim().slice(0, 24),
          text: String(v.text || '').replace(/\s+/g, ' ').trim().slice(0, 80)
        };
        save();
        paintChallenge();
        toast(c.goals[i].title ? '목표를 담았어요' : '목표 칸을 비웠어요');
      },
      deleteLabel: '지우기',
      deleteText: '이 목표 칸을 비울까요?',
      /* 지우기도 바로 — 칸을 비우면 목표 적기 칸으로 돌아가요 */
      onDelete: has ? function () {
        c.goals[i] = { title: '', text: '' };
        save();
        paintChallenge();
        toast('목표를 지웠어요');
      } : null
    });
  }

  function chItemSheet(id) {
    var c = challengeState();
    var item = null;
    c.items.forEach(function (x) { if (x.id === id) item = x; });
    var isNew = !item;
    var editId = item ? item.id : '';
    var editName = item ? item.name : '';
    if (isNew && c.items.length >= CH_MAX_ITEMS) {
      toast('목표는 ' + CH_MAX_ITEMS + '개까지 담을 수 있어요');
      return;
    }
    var color = item ? item.color : CH_COLORS[c.items.length % CH_COLORS.length];
    /* 시작 날짜는 c.start를 바로 써요 — chStartOf가 상태를 다시 정리하면
       아래에서 고칠 item(item 참조)이 목록에서 끊겨 버려요. */
    var start = item ? ((/^\d{4}-\d{2}-\d{2}$/.test(String(item.start || ''))) ? item.start : c.start) : currentDay;
    var body = '<div class="field"><label>목표 이름</label>'
      + '<input type="text" name="name" maxlength="16" value="' + esc(item ? item.name : '') + '" placeholder="예) 블로그"></div>'
      + '<div class="field"><label>시작 날짜 (1일차)</label>'
      + '<input type="date" name="start" value="' + esc(start) + '">'
      + '<p class="hint">이 목표는 고른 날을 1일차로 세요.</p></div>'
      + '<div class="field"><label>색</label><div class="ch-sw-row">'
      + CH_COLORS.map(function (cc) {
        return '<button type="button" class="ch-sw' + (cc === color ? ' on' : '') + '" data-act="ch-swatch" data-color="' + cc + '" style="background:' + cc + '" aria-label="색 ' + cc + '"></button>';
      }).join('')
      + '</div><input type="hidden" name="color" value="' + color + '"></div>';
    openSheet({
      title: isNew ? '목표 추가' : '목표 고치기',
      body: body,
      onSubmit: function (v) {
        /* 창을 연 사이에 방이 다시 그려져 아이템이 새 객체로 바뀔 수 있어요 —
           저장할 때는 반드시 지금 상태에서 id로 다시 찾아 고쳐요. */
        var cs = challengeState();
        var cur = null;
        cs.items.forEach(function (x) { if (x.id === editId) cur = x; });
        var name = String(v.name || '').trim().slice(0, 16) || (cur ? cur.name : '챌린지');
        var col = /^#[0-9a-fA-F]{6}$/.test(String(v.color || '')) ? v.color : CH_COLORS[0];
        var st = /^\d{4}-\d{2}-\d{2}$/.test(String(v.start || '')) ? v.start : currentDay;
        if (isNew) {
          cs.items.push({ id: 'ch-' + nowMs().toString(36), name: name, color: col, start: st, days: {} });
        } else if (cur) {
          cur.name = name;
          cur.color = col;
          cur.start = st;
        }
        save();
        paintChallenge();
        toast(isNew ? name + ' 목표를 담았어요' : name + ' 목표를 고쳤어요');
      },
      onDelete: isNew ? null : function () {
        var cs = challengeState();
        cs.items = cs.items.filter(function (x) { return x.id !== editId; });
        save();
        paintChallenge();
        toast(editName + ' 목표를 지웠어요');
      },
      deleteLabel: '지우기',
      deleteText: isNew ? '' : '"' + editName + '" 목표 기록을 지울까요? 되돌릴 수 없어요.'
    });
  }

  function chPopEl() { return $('#ch-pop'); }

  function openChPop(id, day) {
    var el = chPopEl();
    if (!el) return;
    var c = challengeState();
    var item = null;
    c.items.forEach(function (x) { if (x.id === id) item = x; });
    if (!item) return;
    if (!(day >= 1 && day <= 100)) { toast('100일 안의 날짜만 기록할 수 있어요'); return; }
    chPopTarget = { id: id, day: day };
    var wasHidden = el.hidden;
    el.style.setProperty('--ch', item.color);
    el.style.setProperty('--ch-d', mixHex(item.color, '#5b4a6b', 0.16));
    el.style.setProperty('--ch-l', mixHex(item.color, '#ffffff', 0.58));
    el.style.setProperty('--ch-i', mixHex(item.color, '#3a3048', 0.66));
    var t = $('#ch-pop-title'), s = $('#ch-pop-sub');
    if (t) t.textContent = item.name;
    if (s) s.textContent = shortDate(chKeyOfDay(day, item)) + ' · ' + day + '일차' + (day === chToday(item) ? ' (오늘)' : '');
    var cur = item.days[String(day)] || '';
    $all('.ch-pick', el).forEach(function (b) {
      b.classList.toggle('on', (b.getAttribute('data-state') || '') === cur);
    });
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    if (wasHidden) ovPush('chpop');
  }

  function hideChPop() {
    var el = chPopEl();
    if (el) el.hidden = true;
    chPopTarget = null;
    var sheetOpen = !!(sheet && !sheet.hidden);
    var dayOpen = !!(daySheetDate && daySheet && !daySheet.hidden);
    var passOpen = !!(passportEl && !passportEl.hidden);
    document.body.style.overflow = (sheetOpen || dayOpen || passOpen) ? 'hidden' : '';
  }

  function closeChPop() {
    var top = ovStack[ovStack.length - 1];
    if (top && top.kind === 'chpop') { ovPopTop(); return; }
    hideChPop();
  }

  function chSetState(st) {
    if (!chPopTarget) return;
    var c = challengeState();
    var item = null;
    c.items.forEach(function (x) { if (x.id === chPopTarget.id) item = x; });
    if (!item) { closeChPop(); return; }
    var day = chPopTarget.day;
    var name = item.name;
    var k = String(day);
    if (st === 'ok' || st === 'half' || st === 'fail') item.days[k] = st;
    else delete item.days[k];
    save();
    closeChPop();
    paintChallenge();
    /* 2026-12-15 — 새로고침 없이 지금 열린 챌린지 칸도 바로 다시 그려요 */
    try { kkPopRepaint(); } catch (e) { /* 무시 */ }
    toast(st ? name + ' · ' + day + '일차 ' + CH_STATE_LABEL[st] : '기록을 지웠어요');
  }

  /* ---------- 커스텀 블록 ---------- */
  function customBlockHtml(roomId, cb) {
    if (!cb || cb.hide) return '';
    var rid = esc(roomId), kid = esc(cb.id);
    var isMemo = cb.type === 'memo';
    /* 메모장 칸은 4번 방 메모장과 같은 모양(details 카드)으로 그려요 */
    var html = '<section class="diy-block cb-block cb-' + cb.type + (isMemo ? ' cb-plain' : '') + '" data-block="' + kid + '">';
    html += blockToolsHtml(roomId, cb.id);
    if (!isMemo) {
      html += '<div class="sec-title cb-title"><span>' + esc(cb.title || cbLabel(cb.type)) + '</span>';
      if (cb.type === 'timer') {
        html += '<button type="button" class="sec-add" data-act="cb-timer-set" data-room="' + rid + '" data-key="' + kid + '">분 설정</button>';
      }
      html += '</div>';
    }

    if (isMemo) {
      var memoBody = String(cb.text || '');
      var memoChars = memoBody.trim().length;
      var mOpen = cbMemoOpen(cb.id);
      html += '<details class="memo-board" data-cbmemo="' + kid + '"' + (mOpen ? ' open' : '') + '>'
        + '<summary><span class="mb-title">' + esc(cb.title || '메모장') + '</span>'
        + '<span class="mb-tag">' + (memoChars ? '메모 ' + memoChars + '자' : '비어 있음') + '</span></summary>'
        + '<div class="mb-body">'
        + '<div class="mb-tools"><button class="mb-edit" data-act="cb-memo-edit" data-room="' + rid + '" data-key="' + kid + '">✎ 수정</button></div>'
        + (memoBody ? '<div class="mb-text">' + memoTextHtml(memoBody) + '</div>'
                    : '<p class="mb-text empty">비어 있어요. ✎ 수정을 눌러 첫 메모를 적어 보세요.</p>')
        + '</div></details>';
    } else if (cb.type === 'check') {
      html += '<ul class="cb-check">';
      if (!cb.items.length) html += '<li class="cb-empty">항목이 없어요</li>';
      cb.items.forEach(function (it) {
        html += '<li class="' + (it.done ? 'done' : '') + '">'
          + '<button type="button" class="tick" data-act="cb-item-toggle" data-room="' + rid + '" data-key="' + kid + '" data-item="' + esc(it.id) + '" aria-pressed="' + (it.done ? 'true' : 'false') + '" aria-label="' + esc(it.text) + ' 체크">✓</button>'
          + '<span class="cb-text">' + esc(it.text) + '</span>'
          + '<button type="button" class="cb-x" data-act="cb-item-del" data-room="' + rid + '" data-key="' + kid + '" data-item="' + esc(it.id) + '" aria-label="' + esc(it.text) + ' 삭제">✕</button>'
          + mvBtns('cb-item', cb.id, it.id)
          + '</li>';
      });
      html += '</ul>';
      html += '<div class="cb-addrow"><input type="text" maxlength="60" placeholder="항목" data-cbtext="' + kid + '" aria-label="새 항목">'
        + '<button type="button" class="sec-add" data-act="cb-item-add" data-room="' + rid + '" data-key="' + kid + '">추가</button></div>';
    } else if (cb.type === 'counter') {
      html += '<div class="cb-counter">'
        + '<button type="button" class="cb-step" data-act="cb-cnt" data-room="' + rid + '" data-key="' + kid + '" data-d="-1" aria-label="하나 줄이기">−</button>'
        + '<b class="cb-num">' + (Number(cb.count) || 0) + '</b>'
        + '<button type="button" class="cb-step" data-act="cb-cnt" data-room="' + rid + '" data-key="' + kid + '" data-d="1" aria-label="하나 늘리기">＋</button>'
        + '<button type="button" class="cb-reset" data-act="cb-reset" data-room="' + rid + '" data-key="' + kid + '">리셋</button>'
        + '</div>';
    } else if (cb.type === 'timer') {
      html += '<div class="cb-timer">'
        + '<b class="cb-clock" data-cbtimer="' + kid + '">' + cbClockText(cb) + '</b>'
        + '<div class="cb-timer-btns">'
        + '<button type="button" class="cb-tbtn" data-act="cb-timer-start" data-room="' + rid + '" data-key="' + kid + '">' + (cb.endAt > 0 ? '멈춤' : '시작') + '</button>'
        + '<button type="button" class="cb-tbtn ghost" data-act="cb-timer-reset" data-room="' + rid + '" data-key="' + kid + '">리셋</button>'
        + '</div></div>';
    } else if (cb.type === 'link') {
      var url = cb.url || '#';
      var label = cb.label || cb.url || '링크';
      html += '<a class="cb-link" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>';
      html += '<div class="cb-addrow"><button type="button" class="sec-add" data-act="cb-link-edit" data-room="' + rid + '" data-key="' + kid + '">주소 고치기</button></div>';
    }
    html += '</section>';
    return html;
  }

  function cbClockText(cb) {
    var sec = Number(cb.endAt) > 0 ? Math.max(0, Math.ceil((cb.endAt - Date.now()) / 1000)) : (Number(cb.left) || 0);
    return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60);
  }

  var cbDrafts = {};
  var cbMemoOpenMap = null;
  var CB_MEMO_OPEN_KEY = 'kk-cbmemo-open-v1';
  function cbMemoOpenAll() {
    if (!cbMemoOpenMap || typeof cbMemoOpenMap !== 'object') cbMemoOpenMap = {};
    return cbMemoOpenMap;
  }
  /* 메모 칸은 처음엔 접어 두고, 펼친 상태를 기억해요 */
  function cbMemoOpen(id) {
    var m = cbMemoOpenAll();
    return m[id] === undefined ? false : !!m[id];
  }
  function setCbMemoOpen(id, on) {
    var m = cbMemoOpenAll();
    m[id] = !!on;
  }
  document.addEventListener('toggle', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute || !el.classList) return;
    var cid = el.getAttribute('data-cbmemo');
    if (!cid) return;
    setCbMemoOpen(cid, el.open);
  }, true);
  var cbTimerInterval = null;
  function cbFind(id) {
    var d = diyState();
    var found = null;
    Object.keys(d.rooms).forEach(function (rid) {
      var r = d.rooms[rid];
      if (!r || !Array.isArray(r.custom)) return;
      r.custom.forEach(function (cb) { if (cb.id === id) found = cb; });
    });
    return found;
  }
  function cbRoomOf(id) {
    var d = diyState();
    var out = '';
    Object.keys(d.rooms).forEach(function (rid) {
      var r = d.rooms[rid];
      if (!r || !Array.isArray(r.custom)) return;
      r.custom.forEach(function (cb) { if (cb.id === id) out = rid; });
    });
    return out;
  }
  function cbTimerEnsure() {
    if (cbTimerInterval) return;
    var running = false;
    var d = diyState();
    Object.keys(d.rooms).forEach(function (rid) {
      var r = d.rooms[rid];
      if (!r || !Array.isArray(r.custom)) return;
      r.custom.forEach(function (cb) { if (cb.type === 'timer' && Number(cb.endAt) > 0) running = true; });
    });
    if (!running) return;
    cbTimerInterval = window.setInterval(cbTimerTick, 1000);
  }
  function cbTimerTick() {
    var running = false;
    $all('[data-cbtimer]').forEach(function (el) {
      var cb = cbFind(el.getAttribute('data-cbtimer'));
      if (!cb) return;
      if (Number(cb.endAt) > 0) {
        cb.left = Math.max(0, Math.ceil((cb.endAt - Date.now()) / 1000));
        if (cb.left <= 0) {
          cb.endAt = 0;
          cb.left = 0;
          save();
          try { beep(); } catch (err) { /* 무시 */ }
          toast('타이머가 끝났어요');
          paintCurrentRoom();
          return;
        }
        running = true;
      }
      el.textContent = cbClockText(cb);
    });
    if (!running && cbTimerInterval) {
      window.clearInterval(cbTimerInterval);
      cbTimerInterval = null;
    }
  }

  /* ---------- 편집 모드에서 칸 안 항목 위/아래 옮기기 ---------- */
  function mvBtns(kind, id, sub) {
    if (!diyMode.on) return '';
    var a = ' data-kind="' + esc(kind) + '" data-id="' + esc(id) + '"' + (sub ? ' data-sub="' + esc(sub) + '"' : '');
    return '<span class="mv-btns">'
      + '<button type="button" class="mv-btn" data-act="item-up"' + a + ' aria-label="위로 옮기기">↑</button>'
      + '<button type="button" class="mv-btn" data-act="item-down"' + a + ' aria-label="아래로 옮기기">↓</button></span>';
  }
  function idxOfId(arr, id) {
    if (!Array.isArray(arr)) return -1;
    for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].id === id) return i;
    return -1;
  }
  function moveItem(kind, id, sub, dir) {
    var arr = null, key = id;
    if (kind === 'task') arr = routineItems(routineGroupOf(sub));
    else if (kind === 'dcheck') arr = dailyChecksState().items;
    else if (kind === 'special') arr = state.specials;
    else if (kind === 'routine') arr = state.routines;
    else if (kind === 'product') arr = state.products;
    else if (kind === 'memo') arr = state.memos;
    else if (kind === 'phrase') arr = state.phrases;
    else if (kind === 'alarm') arr = state.alarms;
    else if (kind === 'step') arr = state.cosmetics[sub];
    else if (kind === 'extra') arr = nightExtras();
    else if (kind === 'memo-item') { var memo = findById(state.memos, id); arr = memo ? memo.items : null; key = sub; }
    else if (kind === 'cb-item') { var cb = cbFind(id); arr = cb ? cb.items : null; key = sub; }
    if (!Array.isArray(arr)) return;
    var i = idxOfId(arr, key);
    var j = i + dir;
    if (i < 0 || j < 0 || j >= arr.length) return;
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    save();
    paintCurrentRoom();
  }

  /* ---------- 블록 도구 동작 ---------- */
  function blkMove(roomId, key, dir) {
    var meta = diyRoom(roomId);
    var i = meta.seq.indexOf(key);
    if (i < 0) return;
    var j = i + dir;
    /* 숨긴 블록은 건너뛰고 바로 다음 보이는 블록과 자리를 바꿔요 */
    while (j >= 0 && j < meta.seq.length) {
      var hidden = false;
      meta.blocks.forEach(function (b) { if (b.key === meta.seq[j] && b.hide) hidden = true; });
      if (!hidden) break;
      j += dir;
    }
    if (j < 0 || j >= meta.seq.length) return;
    var tmp = meta.seq[i];
    meta.seq[i] = meta.seq[j];
    meta.seq[j] = tmp;
    save();
    paintRoomById(roomId);
  }
  function blkSet(roomId, key, patch) {
    var meta = diyRoom(roomId);
    var hit = false;
    meta.blocks.forEach(function (b) { if (b.key === key) { hit = true; for (var k in patch) b[k] = patch[k]; } });
    /* 내가 붙인 메모장·체크리스트 칸도 숨기기·이름 바꾸기가 먹히게 */
    meta.custom.forEach(function (cb) { if (cb && cb.id === key) { hit = true; for (var k2 in patch) cb[k2] = patch[k2]; } });
    if (!hit) return;
    save();
    paintRoomById(roomId);
  }
  function blkRename(roomId, key) {
    var meta = diyRoom(roomId);
    var b = null;
    meta.blocks.forEach(function (x) { if (x.key === key) b = x; });
    if (!b) return;
    var def = null;
    (ROOM_BLOCKS[roomId] || []).forEach(function (x) { if (x.key === key) def = x; });
    openSheet({
      title: '블록 이름',
      fields: [{ name: 'title', label: '이름', type: 'text', value: b.title || (def ? def.title : ''), placeholder: '비우면 처음 이름' }],
      onSubmit: function (v) {
        blkSet(roomId, key, { title: String(v.title || '').trim().slice(0, 20) });
      }
    });
  }
  function blkHiddenSheet(roomId) {
    var meta = diyRoom(roomId);
    var hidden = meta.blocks.filter(function (b) { return b.hide; });
    var hiddenCustom = meta.custom.filter(function (cb) { return cb && cb.hide; });
    if (!hidden.length && !hiddenCustom.length) { toast('숨긴 블록이 없어요'); return; }
    var body = '<div class="hid-list">';
    hiddenCustom.forEach(function (cb) {
      body += '<div class="hid-row"><span>' + esc(cb.title || cbLabel(cb.type)) + '</span>'
        + '<button type="button" class="sec-add" data-act="blk-show" data-room="' + esc(roomId) + '" data-key="' + esc(cb.id) + '">보이기</button></div>';
    });
    hidden.forEach(function (b) {
      var def = null;
      (ROOM_BLOCKS[roomId] || []).forEach(function (x) { if (x.key === b.key) def = x; });
      body += '<div class="hid-row"><span>' + esc(b.title || (def ? def.title : b.key)) + '</span>'
        + '<button type="button" class="sec-add" data-act="blk-show" data-room="' + esc(roomId) + '" data-key="' + esc(b.key) + '">보이기</button></div>';
    });
    body += '</div>';
    openSheet({ title: '숨긴 블록', body: body, hideActions: true });
  }
  function addBlockSheet(roomId) {
    if (roomId === 'custom') roomId = currentRoom;
    var body = '<div class="cb-types">';
    CB_TYPES.forEach(function (t) {
      if (CB_ADD_TYPES.indexOf(t.key) < 0) return;
      body += '<button type="button" class="cb-type" data-act="cb-new" data-room="' + esc(roomId) + '" data-type="' + t.key + '">' + t.label + '</button>';
    });
    body += '</div>';
    openSheet({ title: '기능 추가', body: body, hideActions: true });
  }
  function newCustomBlock(roomStr, type) {
    var roomId = roomStr === 'custom' ? currentRoom : roomStr;
    var fields = [];
    if (type === 'memo') {
      fields = [
        { name: 'title', label: '이름', type: 'text', value: '메모장' },
        { name: 'text', label: '내용', type: 'textarea', value: '' }
      ];
    } else if (type === 'check') {
      fields = [{ name: 'title', label: '이름', type: 'text', value: '체크리스트' }];
    } else if (type === 'counter') {
      fields = [
        { name: 'title', label: '이름', type: 'text', value: '카운터' },
        { name: 'start', label: '시작 숫자', type: 'text', value: '0', placeholder: '0' }
      ];
    } else if (type === 'timer') {
      fields = [
        { name: 'title', label: '이름', type: 'text', value: '타이머' },
        { name: 'minutes', label: '분', type: 'text', value: '25', placeholder: '25' }
      ];
    } else {
      fields = [
        { name: 'title', label: '이름', type: 'text', value: '바로가기' },
        { name: 'url', label: '주소', type: 'text', value: 'https://', placeholder: 'https://' }
      ];
    }
    openSheet({
      title: cbLabel(type) + ' 추가',
      fields: fields,
      onSubmit: function (v) {
        var meta = diyRoom(roomId);
        var cb = {
          id: 'cb-' + Date.now().toString(36) + Math.floor(Math.random() * 900).toString(36),
          type: type,
          title: String(v.title || '').trim().slice(0, 20) || cbLabel(type),
          text: type === 'memo' ? String(v.text || '') : '',
          items: [], count: 0, minutes: 25, left: 0, endAt: 0, url: '', label: ''
        };
        if (type === 'counter') cb.count = Math.round(Number(String(v.start || '0').replace(/[^0-9-]/g, ''))) || 0;
        if (type === 'timer') {
          var m = Math.round(Number(String(v.minutes || '25').replace(/[^0-9]/g, '')));
          cb.minutes = m > 0 ? Math.min(600, m) : 25;
          cb.left = cb.minutes * 60;
        }
        if (type === 'link') {
          var u = String(v.url || '').trim();
          if (!/^https?:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, '');
          cb.url = u;
          cb.label = cb.title;
        }
        meta.custom.push(cb);
        save();
        paintRoomById(roomId);
        toast(cbLabel(type) + ' 붙였어요');
      }
    });
  }

  /* ---------- 숨긴 방 되살리기 ---------- */
  function hiddenRoomsSheet() {
    var hidden = diyState().hiddenRooms.slice();
    if (!hidden.length) { toast('숨긴 방이 없어요'); return; }
    var body = '<div class="hid-list">';
    hidden.forEach(function (id) {
      var o = objOf(id);
      body += '<div class="hid-row"><span>' + esc((o && o.name) || id) + '</span>'
        + '<button type="button" class="sec-add" data-act="room-restore" data-id="' + esc(id) + '">되살리기</button></div>';
    });
    body += '</div>';
    openSheet({ title: '숨긴 방 되살리기', body: body, hideActions: true });
  }
  function paintHiddenRoomsButton() {
    var btn = $('#diy-restore-rooms');
    if (!btn) return;
    btn.style.display = diyState().hiddenRooms.length ? '' : 'none';
  }

  function setEditMode(on) {
    on = !!on;
    if (on === diyMode.on) return;
    if (on) {
      applyEditMode(true);
      /* 뒤로가기·왼쪽 화살표로 방을 나가지 않고 편집 모드만 닫기 위해 히스토리에 한 칸 */
      ovPush('diyedit');
    } else if (editModeTop()) {
      ovPopTop();
    } else {
      applyEditMode(false);
    }
  }
  function applyEditMode(on) {
    diyMode.on = !!on;
    document.body.classList.toggle('diy-on', diyMode.on);
    paintRoomTools();
    paintHiddenRoomsButton();
    paintCurrentRoom();
    if (diyMode.on) toast('편집 모드를 켰어요');
  }
  function editModeTop() {
    var top = ovStack[ovStack.length - 1];
    return !!(top && top.kind === 'diyedit');
  }
  /* 방마다 담당 부서 — 이 방들만 오른쪽 위 ≡(업무 브리핑)이 있어요 */
  var ROOM_TOOL_DEPT = { '1': 'daily', '2': 'beauty', '3': 'work', '8': 'finance' };
  function roomToolDept(rid) {
    if (ROOM_TOOL_DEPT[rid]) return ROOM_TOOL_DEPT[rid];
    if (rid && rid.indexOf('rc-') === 0) {
      var room = null;
      (diyState().customRooms || []).forEach(function (r) { if (r && r.id === rid) room = r; });
      if (room && window.KH && KH.isHoldingName && KH.isHoldingName(room.name)) return 'office';
    }
    return '';
  }
  function paintRoomTools() {
    $all('[data-room-tools]').forEach(function (el) {
      var rid = el.getAttribute('data-room-tools');
      var target = rid === 'custom' ? currentRoom : rid;
      if (!target || target === 'home') { el.innerHTML = ''; return; }
      var dept = roomToolDept(target);
      if (diyMode.on) {
        /* 방을 고치는 동안 — 기능 추가 · 이름 · 숨긴 칸 · 편집 끝내기 */
        el.innerHTML = '<button type="button" class="rh-edit" data-act="diy-add-block" data-room="' + esc(target) + '" aria-label="기능 추가">＋</button>'
          + '<button type="button" class="rh-edit" data-act="diy-room-meta" data-room="' + esc(target) + '" aria-label="방 이름·색">✎</button>'
          + '<button type="button" class="rh-edit" data-act="diy-hidden-blocks" data-room="' + esc(target) + '" aria-label="숨긴 블록">👁</button>'
          + '<button type="button" class="rh-edit rh-menu on" data-act="room-edit-toggle" data-room="' + esc(target) + '" aria-pressed="true" aria-label="편집 끝내기">✓</button>';
        return;
      }
      /* 모든 방 오른쪽 위에는 ≡ 메뉴 (업무 브리핑 · 보고서 · 워크) */
      el.innerHTML = '<button type="button" class="rh-edit rh-menu" data-act="kk-menu" aria-label="메뉴" title="메뉴">≡</button>';
    });
  }

  /* ---------- 메인 별 고치기 ---------- */
  function openObjSheet(id) {
    var o = objOf(id);
    if (!o) return;
    var isCustom = id.indexOf('rc-') === 0;
    var body = '<div class="obj-edit">';
    body += '<div class="field"><label>이름</label><input type="text" name="name" maxlength="16" value="' + esc(o.name) + '"></div>';
    body += '<div class="field"><label>색</label><div class="obj-swatches">'
      + STAR_COLORS.map(function (c) {
        return '<button type="button" class="obj-sw" data-act="obj-color" data-color="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>';
      }).join('')
      + '</div><input type="color" class="obj-color" id="obj-color-input" name="color" value="' + esc(o.color || '#ffc8dd') + '"></div>';
    body += '</div>';
    body += '<p class="obj-note">별을 살짝 꾹 끌면 자리를 옮길 수 있어요. 여기서 바꾼 이름·색은 그 방의 제목과 테마까지 함께 바뀌어요.'
      + (isCustom ? '' : ' 방을 지워도 메인 편집 바의 되살리기에서 다시 올릴 수 있어요.') + '</p>';
    openSheet({
      title: o.name + ' 고치기',
      body: body,
      onSubmit: function (v) {
        var name = String(v.name || '').trim().slice(0, 16);
        if (name) o.name = name;
        if (/^#[0-9a-fA-F]{6}$/.test(String(v.color || ''))) o.color = v.color;
        save();
        renderWorldObjects();
        if (currentRoom === id) paintRoomById(id);
        toast('별을 고쳤어요');
      },
      onDelete: function () {
        if (isCustom) { removeCustomRoom(id, true); return; }
        setRoomHidden(id, true);
        if (currentRoom === id) go('home');
        renderWorldObjects();
        toast('방을 메인에서 지웠어요 · 메인 편집 바에서 되살릴 수 있어요');
      },
      deleteLabel: '방 삭제',
      deleteText: isCustom
        ? '"' + o.name + '" 방을 지울까요? 방 안의 기록도 함께 사라져요.'
        : '"' + o.name + '" 방을 메인에서 지울까요? 메인 편집 바에서 다시 되살릴 수 있어요.'
    });
    var col = $('#obj-color-input');
    function live() {
      if (!col || !/^#[0-9a-fA-F]{6}$/.test(col.value)) return;
      o.color = col.value;
      renderWorldObjects();
      /* 그 방에 들어와 있으면 테마도 바로 따라 바뀌어요 */
      var sec = document.getElementById(id.indexOf('rc-') === 0 ? 'room-custom' : 'room-' + id);
      if (sec) {
        applyRoomTheme(sec, o.color);
        var h1 = sec.querySelector('.rh-text h1');
        if (h1) h1.textContent = o.name;
      }
    }
    if (col) col.addEventListener('input', live);
  }

  function addRoomSheet() {
    var body = '<div class="obj-edit">'
      + '<div class="field"><label>방 이름</label><input type="text" name="name" maxlength="16" placeholder="예) 여행" value=""></div>'
      + '<div class="field"><label>별 색</label><div class="obj-swatches">'
      + STAR_COLORS.map(function (c, i) {
        return '<button type="button" class="obj-sw' + (i === 0 ? ' on' : '') + '" data-act="obj-color" data-color="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>';
      }).join('')
      + '</div><input type="color" class="obj-color" id="obj-color-input" name="color" value="' + STAR_COLORS[0] + '"></div>'
      + '</div>';
    openSheet({
      title: '방 추가',
      body: body,
      onSubmit: function (v) {
        addCustomRoom(v.name, v.color);
      }
    });
  }
  function addCustomRoom(name, color) {
    var d = diyState();
    var id = 'rc-' + Date.now().toString(36) + Math.floor(Math.random() * 900).toString(36);
    d.customRooms.push({
      id: id,
      name: (String(name || '').trim() || '새 방').slice(0, 16),
      color: /^#[0-9a-fA-F]{6}$/.test(String(color || '')) ? color : STAR_COLORS[0],
      x: Math.round((24 + Math.random() * 52) * 10) / 10,
      y: Math.round((24 + Math.random() * 38) * 10) / 10,
      size: 1, kind: 'star'
    });
    diyRoom(id);
    save();
    renderWorldObjects();
    toast('방을 만들었어요');
  }
  function removeCustomRoom(id, skipAsk) {
    var d = diyState();
    var name = '';
    d.customRooms.forEach(function (r) { if (r.id === id) name = r.name; });
    if (skipAsk) {
      d.customRooms = d.customRooms.filter(function (r) { return r.id !== id; });
      delete d.rooms[id];
      if (currentRoom === id) go('home');
      save();
      renderWorldObjects();
      toast('방을 지웠어요');
      return;
    }
    askConfirm({
      text: '"' + (name || '방') + '"을(를) 지울까요?',
      ok: '지우기',
      tone: 'danger',
      ico: '🗑',
      onOk: function () {
        d.customRooms = d.customRooms.filter(function (r) { return r.id !== id; });
        delete d.rooms[id];
        if (currentRoom === id) go('home');
        save();
        renderWorldObjects();
        toast('방을 지웠어요');
      }
    });
  }
  /* 별·펫 자리를 '저장'한 순간의 기준 배치 — 리셋은 여기로 돌아가요 */
  function mainLayoutSnapshot() {
    var d = diyState();
    var snap = { at: Date.now(), objects: {}, pets: {} };
    OBJ_ORDER.forEach(function (id) {
      var o = d.objects[id];
      if (o) snap.objects[id] = { x: o.x, y: o.y, size: o.size };
    });
    (d.customRooms || []).forEach(function (r) {
      if (r && r.id) snap.objects[r.id] = { x: r.x, y: r.y, size: r.size || 1 };
    });
    PET_IDS.forEach(function (pid) {
      var p = petXY(pid);
      snap.pets[pid] = { x: p.x, y: p.y };
    });
    return snap;
  }
  function saveMainLayout() {
    var d = diyState();
    d.savedLayout = mainLayoutSnapshot();
    save();
    toast('지금 배치를 저장했어요 · 리셋하면 여기로 돌아와요');
  }
  function applyMainLayout(snap) {
    if (!snap || typeof snap !== 'object') return false;
    var d = diyState();
    var objs = snap.objects || {};
    Object.keys(objs).forEach(function (id) {
      var s = objs[id];
      if (!s || typeof s !== 'object') return;
      var o = objOf(id);
      if (!o) return;
      if (isFinite(Number(s.x))) o.x = pctOf(s.x, o.x);
      if (isFinite(Number(s.y))) o.y = pctOf(s.y, o.y);
      if (isFinite(Number(s.size)) && Number(s.size) > 0.4 && Number(s.size) < 2.2) o.size = Number(s.size);
    });
    var pets = snap.pets || {};
    PET_IDS.forEach(function (pid) {
      var s = pets[pid];
      if (!s || typeof s !== 'object') return;
      if (!d.pets || typeof d.pets !== 'object') d.pets = {};
      d.pets[pid] = { x: pctOf(s.x, PET_DEFAULTS[pid].x), y: pctOf(s.y, PET_DEFAULTS[pid].y) };
    });
    return true;
  }
  function resetMainToDefaults() {
    var d = diyState();
    OBJ_ORDER.forEach(function (id) {
      var o = d.objects[id];
      var def = OBJ_DEFAULTS[id];
      if (!o || !def) return;
      o.x = def.x;
      o.y = def.y;
      o.size = def.size;
      o.color = def.color;
      o.name = def.name;
      o.kind = def.kind;
    });
    d.pets = {};
    PET_IDS.forEach(function (pid) {
      d.pets[pid] = { x: PET_DEFAULTS[pid].x, y: PET_DEFAULTS[pid].y };
    });
  }
  function resetMainLayout() {
    var d = diyState();
    var has = !!(d.savedLayout && d.savedLayout.objects);
    askConfirm({
      text: has ? '저장해 둔 배치로 되돌릴까요?' : '아직 저장한 적이 없어요. 처음 기본 배치로 되돌릴까요?',
      ok: '리셋',
      ico: '↺',
      onOk: function () {
        if (has) applyMainLayout(d.savedLayout);
        else resetMainToDefaults();
        save();
        renderWorldObjects();
        toast(has ? '저장해 둔 배치로 되돌렸어요' : '처음 기본 배치로 되돌렸어요');
      }
    });
  }
  function resetMainPositions() {
    resetMainLayout();
  }
  function roomMetaSheet(roomStr) {
    var roomId = roomStr === 'custom' ? currentRoom : roomStr;
    if (!roomId || roomId === 'home') return;
    var rm = roomMeta(roomId);
    var body = '<div class="obj-edit">'
      + '<div class="field"><label>방 이름 · 별 이름</label><input type="text" name="title" maxlength="18" value="' + esc(rm.title) + '"></div>'
      + '<div class="field"><label>방 색 · 별 색</label><div class="obj-swatches">'
      + STAR_COLORS.map(function (c) { return '<button type="button" class="obj-sw" data-act="obj-color" data-color="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join('')
      + '</div><input type="color" class="obj-color" id="obj-color-input" name="color" value="' + esc(rm.color) + '"></div>'
      + '</div><p class="obj-note">여기서 바꾼 이름·색은 메인의 별 이름·색까지 함께 바뀌어요.</p>';
    openSheet({
      title: '방 이름·색',
      body: body,
      onSubmit: function (v) {
        var meta = diyRoom(roomId);
        var t = String(v.title || '').trim();
        var color = /^#[0-9a-fA-F]{6}$/.test(String(v.color || '')) ? v.color : '';
        meta.title = t ? t.slice(0, 18) : '';
        if (color) meta.color = color;
        /* 별(메인 아이콘)과 같은 이름·색으로 맞춰요 */
        var o = objOf(roomId);
        if (o) {
          if (t) o.name = t.slice(0, 16);
          if (color) o.color = color;
        }
        if (roomId.indexOf('rc-') === 0) {
          var room = null;
          diyState().customRooms.forEach(function (r) { if (r.id === roomId) room = r; });
          if (room) {
            room.name = t ? t.slice(0, 16) : '새 방';
            if (color) room.color = color;
          }
        }
        save();
        paintRoomById(roomId);
        renderWorldObjects();
        toast('방을 고쳤어요');
      }
    });
    var col = $('#obj-color-input');
    function live() {
      if (!col) return;
      var c = col.value;
      if (!/^#[0-9a-fA-F]{6}$/.test(c)) return;
      var el = document.getElementById(roomId.indexOf('rc-') === 0 ? 'room-custom' : 'room-' + roomId);
      applyRoomTheme(el, c);
    }
    if (col) col.addEventListener('input', live);
  }

  function pickObjColor(btn) {
    var c = btn.getAttribute('data-color');
    var input = $('#obj-color-input');
    if (input) {
      input.value = c;
      try { input.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { /* 무시 */ }
    }
    var wrap = btn.parentNode;
    if (wrap) {
      var list = wrap.querySelectorAll('.obj-sw');
      for (var i = 0; i < list.length; i++) list[i].classList.toggle('on', list[i] === btn);
    }
  }
  function blkDel(roomId, key) {
    var meta = diyRoom(roomId);
    var custom = null;
    meta.custom.forEach(function (x) { if (x.id === key) custom = x; });
    if (custom) {
      askConfirm({
        text: (custom.title || cbLabel(custom.type)) + ' 블록을 지울까요?',
        ok: '지우기',
        tone: 'danger',
        ico: '🗑',
        onOk: function () {
          meta.custom = meta.custom.filter(function (x) { return x.id !== key; });
          save();
          paintRoomById(roomId);
          toast('지웠어요');
        }
      });
      return;
    }
    blkSet(roomId, key, { hide: true });
    toast('숨겼어요');
  }

  function cbUpdate(key, patch, roomHint) {
    var cb = cbFind(key);
    if (!cb) return null;
    for (var k in patch) cb[k] = patch[k];
    save();
    var rid = roomHint || cbRoomOf(key);
    if (rid) paintRoomById(rid);
    return cb;
  }
  function cbMemoEdit(key) {
    var cb = cbFind(key);
    if (!cb) return;
    openSheet({
      title: '메모',
      fields: [{ name: 'text', label: '내용', type: 'textarea', value: cb.text }],
      onSubmit: function (v) {
        cbUpdate(key, { text: String(v.text || '') });
      }
    });
  }
  function cbItemAdd(key) {
    var cb = cbFind(key);
    if (!cb) return;
    var input = document.querySelector('[data-cbtext="' + key + '"]');
    var text = String(cbDrafts[key] != null ? cbDrafts[key] : (input ? input.value : '')).trim();
    if (!text) { return; }
    cb.items.push({ id: 'ci-' + Date.now().toString(36) + Math.floor(Math.random() * 90).toString(36), text: text.slice(0, 60), done: false });
    cbDrafts[key] = '';
    cbUpdate(key, {});
  }
  function cbItemToggle(key, itemId) {
    var cb = cbFind(key);
    if (!cb) return;
    cb.items.forEach(function (it) { if (it.id === itemId) it.done = !it.done; });
    cbUpdate(key, {});
  }
  function cbItemDel(key, itemId) {
    var cb = cbFind(key);
    if (!cb) return;
    cb.items = cb.items.filter(function (it) { return it.id !== itemId; });
    cbUpdate(key, {});
  }
  function cbCount(key, d) {
    var cb = cbFind(key);
    if (!cb) return;
    cb.count = (Number(cb.count) || 0) + (d < 0 ? -1 : 1);
    cbUpdate(key, {});
  }
  function cbReset(key) {
    cbUpdate(key, { count: 0 });
  }
  function cbTimerToggle(key) {
    var cb = cbFind(key);
    if (!cb) return;
    if (Number(cb.endAt) > 0) {
      cb.left = Math.max(0, Math.ceil((Number(cb.endAt) - Date.now()) / 1000));
      cb.endAt = 0;
    } else {
      if (!Number(cb.left)) cb.left = (Number(cb.minutes) || 25) * 60;
      cb.endAt = Date.now() + Number(cb.left) * 1000;
    }
    cbUpdate(key, {});
    cbTimerEnsure();
  }
  function cbTimerReset(key) {
    var cb = cbFind(key);
    if (!cb) return;
    cb.endAt = 0;
    cb.left = (Number(cb.minutes) || 25) * 60;
    cbUpdate(key, {});
  }
  function cbTimerSet(key) {
    var cb = cbFind(key);
    if (!cb) return;
    openSheet({
      title: '타이머 분',
      fields: [{ name: 'minutes', label: '분', type: 'text', value: String(cb.minutes || 25), placeholder: '25' }],
      onSubmit: function (v) {
        var m = Math.round(Number(String(v.minutes || '25').replace(/[^0-9]/g, '')));
        if (!(m > 0)) m = 25;
        m = Math.min(600, m);
        cbUpdate(key, { minutes: m, left: m * 60, endAt: 0 });
        cbTimerEnsure();
      }
    });
  }
  function cbLinkEdit(key) {
    var cb = cbFind(key);
    if (!cb) return;
    openSheet({
      title: '단축 링크',
      fields: [
        { name: 'label', label: '이름', type: 'text', value: cb.label || '' },
        { name: 'url', label: '주소', type: 'text', value: cb.url || 'https://', placeholder: 'https://' }
      ],
      onSubmit: function (v) {
        var u = String(v.url || '').trim();
        if (!/^https?:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, '');
        cbUpdate(key, { url: u, label: String(v.label || '').trim().slice(0, 20) || u, title: String(v.label || '').trim().slice(0, 20) || cb.title });
      }
    });
  }

  /* ---------------------------------------------------------
     18-9. 케로홀딩스 · 케톡(holding.js)이 쓰는 작은 연결 창구
  --------------------------------------------------------- */
  /* 같은 출처 요청이 네트워크에서 끊기면 오류 인턴에게 알려요
     (외부 검색 프록시는 원래 자주 실패해서 조용히 넘어감) */
  (function () {
    if (!window.fetch || window.__kkFetchPatched) return;
    window.__kkFetchPatched = true;
    var rawFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : ((input && input.url) || '');
      return rawFetch(input, init).catch(function (err) {
        try {
          var same = url && (url.indexOf(location.origin) === 0 || url.charAt(0) === '/');
          var external = /rss2json|allorigins|codetabs|googleapis|youtube|workers\.dev/.test(url);
          if (same && !external) khBug('네트워크', (err && err.message) || '요청이 끊겼어요', url.split('?')[0].split('/').pop());
        } catch (e2) { /* 무시 */ }
        throw err;
      });
    };
  })();

  /* ---------------------------------------------------------
     18-8. 하우스 · 오피스 — 메인 입구 두 갈래
     · 하우스: 데일리·뷰티·가계부·챌린지·메모·NEW·케로·베로·땅콩이
     · 오피스: 워크 · 케로홀딩스
  --------------------------------------------------------- */
  function isOfficeObjId(id) {
    var t = String(id || '');
    if (t === '3') return true;
    if (t.indexOf('rc-') === 0) {
      var r = null;
      (diyState().customRooms || []).forEach(function (x) { if (x && x.id === t) r = x; });
      return !!(r && window.KH && KH.isHoldingName && KH.isHoldingName(r.name));
    }
    return false;
  }
  function wingNow() {
    var w = String(diyState().wing || '');
    if (w === 'office') return 'office';
    return 'house';
  }
  function holdingRoomId() {
    var d = diyState();
    var ids = (d.order || []).concat((d.customRooms || []).map(function (r) { return r.id; }));
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      if (String(id).indexOf('rc-') !== 0) continue;
      var r = null;
      (d.customRooms || []).forEach(function (x) { if (x && x.id === id) r = x; });
      if (r && window.KH && KH.isHoldingName && KH.isHoldingName(r.name)) return id;
    }
    return '';
  }

  var PX_ICON = {
    work: '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true" focusable="false">'
      + '<path d="M3 5h18v11H3z" fill="#dff0e4" stroke="#4c4356" stroke-width="1.6"/>'
      + '<path d="M6 8h7v5H6z" fill="#b7e2c8" stroke="#4c4356" stroke-width="1.2"/>'
      + '<path d="M2 17h20v3H2z" fill="#c6d9f4" stroke="#4c4356" stroke-width="1.6"/>'
      + '<path d="M15 9h3v1.6h-3zM15 12h3v1.6h-3z" fill="#e7b7c6"/>'
      + '</svg>',
    holding: '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true" focusable="false">'
      + '<path d="M4 9h16v12H4z" fill="#f4e2c8" stroke="#4c4356" stroke-width="1.6"/>'
      + '<path d="M4 9l8-5 8 5" fill="#f8d7a8" stroke="#4c4356" stroke-width="1.6"/>'
      + '<path d="M7 12h3v3H7zM14 12h3v3h-3zM7 17h3v2H7zM14 17h3v2h-3z" fill="#bcd8f2" stroke="#4c4356" stroke-width="1"/>'
      + '<path d="M11 18h2v3h-2z" fill="#d9a7b9"/>'
      + '</svg>'
  };

  function officeTileHtml(id, name, art, badge) {
    return '<button type="button" class="ow-tile" data-act="room" data-room="' + esc(id) + '" aria-label="' + esc(name + ' 열기') + '">'
      + '<span class="ow-frame"><span class="ow-art">' + art + '</span></span>'
      + '<b class="ow-name">' + esc(name) + '</b>'
      + (badge ? '<em class="ow-badge">' + esc(badge) + '</em>' : '')
      + '</button>';
  }

  /* 오피스 문 앞을 지나가는 직원들 — 151종 스프라이트 */
  function officeWalkerHtml() {
    var picks = [25, 52, 4, 41, 63];
    return picks.map(function (n, i) {
      return '<span class="ow-walker w' + i + '" style="' + spriteStyle(n, 40) + '"></span>';
    }).join('');
  }

  function renderOfficeWing() {
    var walk = $('#office-walkers');
    if (walk && !walk.innerHTML) walk.innerHTML = officeWalkerHtml();
    /* 오피스 탭을 누르면 허브 없이 바로 픽셀룸이 열려요 */
    try { if (window.KH && KH.paintOffice) KH.paintOffice(); } catch (e) { /* 무시 */ }
    paintOwLinks();
  }

  /* 픽셀룸 아래 작은 칸 — 블로그·클립·인스타 버튼은 없앴어요 (2026-12-08) */
  function paintOwLinks() {
    var host = $('#ow-links');
    if (!host) return;
    host.innerHTML = '';
  }

  function applyWing() {
    var w = wingNow();
    document.body.setAttribute('data-wing', w);
    $all('.wing-btn').forEach(function (b) {
      var on = b.getAttribute('data-wing') === w;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    renderOfficeWing();
    /* 픽셀룸이 없어졌으니 팝업칸이 곧 화면이에요 — 빈 칸으로 두지 않고
       하우스는 '데일리 달력', 오피스는 '리스트'를 바로 열어 둬요 */
    if (!kkPopKind) {
      try { kkPopOpen(w === 'office' ? 'work-boss' : 'room:1'); } catch (e) { /* 무시 */ }
    }
    try { owCatsPaint(); } catch (e) { /* 무시 */ }
    renderWorldObjects();
    worldMeasure();
    worldPlace();
    try { kkPopFollow(); } catch (e) { /* 무시 */ }
  }

  function setWing(w) {
    var d = diyState();
    w = (w === 'office') ? w : 'house';
    if (d.wing === w) return;
    /* 다른 픽셀룸으로 넘어가면 열려 있던 팝업 내용은 비워요 (오른쪽 칸 틀은 그대로) */
    try { if (typeof kkPopIsOpen === 'function' && kkPopIsOpen()) kkPopClose(); } catch (e) { /* 무시 */ }
    d.wing = w;
    save();
    applyWing();
  }

  /* 직원 외형(44종)·직급 — 비어 있으면 기본 파스텔 아바타/기본 직급 */
  function botLook(code) {
    var d = diyState();
    var n = Math.round(Number(d.botLooks && d.botLooks[code]));
    return (isFinite(n) && n >= 1) ? (((n - 1) % 44) + 1) : 0;  /* 1~44 — 예전 152·77종 값은 44로 접어요 */
  }
  /* 외형을 고르지 않은 직원은 이름에서 정해지는 44종 캐릭터로 서요 */
  function lookOf(code) {
    var pick = botLook(code);
    if (pick) return pick;
    var s = String(code || 'KK'), h = 7;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003;
    return (h % PET_COUNT) + 1;
  }
  function botRankOf(code) {
    var d = diyState();
    var rk = String((d.botRanks && d.botRanks[code]) || '').replace(/\s+/g, ' ').trim();
    return rk ? rk.slice(0, 10) : '';
  }
  /* 동물 외형 44종 — 8열 × 6행 스프라이트(pets.webp, 칸 128px, 투명 배경) */
  var PET_COLS = 8, PET_ROWS = 6, PET_CELL = 128;
  var PET_COUNT = 44;
  function spriteStyle(n, size) {
    var s = Math.max(8, Math.round(Number(size) || 48));
    var CELL = PET_CELL, COLS = PET_COLS, ROWS = PET_ROWS;
    var idx = ((Math.round(Number(n) || 1) - 1) % PET_COUNT + PET_COUNT) % PET_COUNT;
    var col = idx % COLS, row = Math.floor(idx / COLS);
    var k = s / CELL;
    return 'width:' + s + 'px;height:' + s + 'px;'
      + 'background-image:url(assets/pets.webp?v=44);'
      + 'background-size:' + (COLS * CELL * k).toFixed(2) + 'px ' + (ROWS * CELL * k).toFixed(2) + 'px;'
      + 'background-position:' + (-col * CELL * k).toFixed(2) + 'px ' + (-row * CELL * k).toFixed(2) + 'px;'
      + 'background-repeat:no-repeat;';
  }

  /* ---------------------------------------------------------
     웹앱 저장 용량 체크 — 버그봇을 누르면 보여 줘요
     · 앱 데이터(localStorage) · Gist 백업 크기 · 자동 백업 · 남은 자리
  --------------------------------------------------------- */
  function kkByteLen(s) {
    try { return new TextEncoder().encode(String(s == null ? '' : s)).length; }
    catch (e) { return String(s == null ? '' : s).length * 2; }
  }
  function kkStorageInfo() {
    var out = {
      data: 0, dataChars: 0, total: 0, keys: 0, quota: 5 * 1024 * 1024,
      gist: 0, gistOn: false, backups: 0, backupBytes: 0, at: Date.now()
    };
    try {
      var LS = window.localStorage;
      for (var i = 0; i < LS.length; i++) {
        var k = LS.key(i);
        if (k == null) continue;
        var v = LS.getItem(k) || '';
        out.total += (k.length + v.length) * 2; /* localStorage는 글자당 2바이트로 잡아요 */
        out.keys++;
        if (k === KEY) { out.dataChars = v.length; out.data = kkByteLen(v); }
      }
    } catch (e) { /* 무시 */ }
    try {
      var gp = gistPayload(new Date().toISOString());
      out.gist = kkByteLen(JSON.stringify(gp));
      out.gistOn = gistOn();
    } catch (e2) { /* 무시 */ }
    try {
      var list = autoBkList();
      out.backups = list.length;
      out.backupBytes = list.reduce(function (a, x) { return a + kkByteLen(x.json); }, 0);
    } catch (e3) { /* 무시 */ }
    out.free = Math.max(0, out.quota - out.total);
    out.pct = out.quota ? Math.min(100, out.total / out.quota * 100) : 0;
    out.level = out.pct >= 85 ? 'bad' : (out.pct >= 65 ? 'warn' : 'ok');
    return out;
  }

  /* 상단 ✓ 화면 고정 — 켜면 제목이 '케로왕국 📌'이 돼 PC 사이드바(AutoHotkey)가 사이드로 숨기지 않아요
     2026-12-22 — localStorage에 남겨 새로고침·앱 창을 다시 열어도 풀리지 않게 (예전 sessionStorage 값도 읽어요) */
  var khPinOn = false;
  try {
    var kkPinLS = window.localStorage.getItem('kk-pin');
    if (kkPinLS === '1' || kkPinLS === '0') khPinOn = kkPinLS === '1';
    else khPinOn = window.sessionStorage.getItem('kk-pin') === '1';
  } catch (ePin0) { khPinOn = false; }
  function khPinPaint() {
    try { document.title = khPinOn ? '케로왕국 📌' : '케로왕국'; } catch (ePin1) { /* 무시 */ }
  }
  function togglePin() {
    khPinOn = !khPinOn;
    try { window.localStorage.setItem('kk-pin', khPinOn ? '1' : '0'); } catch (ePin2) { /* 무시 */ }
    try { window.sessionStorage.setItem('kk-pin', khPinOn ? '1' : '0'); } catch (ePin2b) { /* 무시 */ }
    khPinPaint();
    try { if (window.KH && KH.paintTopBar) KH.paintTopBar(); } catch (ePin3) { /* 무시 */ }
  }
  khPinPaint();

  window.KH = {
    state: function () { return state; },
    togglePin: togglePin,
    isPinned: function () { return khPinOn; },
    save: save,
    diyState: diyState,
    isHoldingName: function (name) {
      var t = String(name || '').replace(/\s+/g, '').toLowerCase();
      return t.indexOf('홀딩스') >= 0 || t.indexOf('holding') >= 0;
    },
    esc: esc, uid: uid, pad2: pad2, dayKey: dayKey, todayKey: todayKey,
    addDays: addDays, diffDays: diffDays, parseKey: parseKey,
    todayLabel: todayLabel, shortDate: shortDate, md: md, wonText: wonText, compactWon: compactWon,
    toast: toast, openSheet: openSheet, askConfirm: askConfirm, rerender: rerender,
    copyText: copyText, kkPopOpen: function (k) { kkPopOpen(k); },
    openWorkEdit: openWorkEdit, workItemParts: workItemParts, workTextOf: workTextOf,
    aiOn: aiOn, callGemini: callGemini, geminiErrorText: geminiErrorText,
    gistNudge: function () { /* 2026-12-17 — 저절로 올리지 않아요 (올리기는 상단 ↑ 저장) */ },
    saveNow: gistSaveNow,
    pullNow: gistPullAsk,
    refreshNow: kkRefreshNow,
    gistInfo: function () {
      return {
        on: gistOn(), dirty: !!gist.dirty, base: gist.base, at: gist.at,
        baseSig: String(gist.baseSig || '').length, unpushed: gistHasUnpushed(),
        saving: !!gist.saveBusy,
        busy: !!(gist.busy || gist.pushing || gist.applying)
      };
    },
    autoBkPrune: autoBkPrune,
    autoBkClean: autoBkClean,
    aiUsageText: aiUsageText, aiUsagePct: aiUsagePct, aiUsageToday: usageToday,
    botNoteOf: botNoteOf, botNoteBlock: botNoteBlock,
    gardenPanelsHtml: function () {
      var out = '';
      if (gardenKeyOpen) out += '<div class="garden-top-panel">' + aiKeyPanel() + '</div>';
      if (gist.panelOpen) out += '<div class="garden-top-panel" id="gist-panel-host">' + gistPanelHtml() + '</div>';
      return out;
    },
    botName: botName, botDefaultName: botDefaultName, botRole: botRole, botRoleMine: botRoleMine, mbtiBot: mbtiBot, avatar: mbtiAvatar,
    storageInfo: kkStorageInfo,
    saveLayout: kkSaveLayout,
    /* 워크부장 페이지의 접이식 기획서 — 필드·저장을 앱과 같은 규칙으로 */
    workPlanFieldsHtml: function (v) { return workPlanFieldsHtml(v); },
    workPlanExtraHtml: function (v) { return workPlanExtraHtml(v); },
    workPlanValues: function (form) { return workPlanValues(form); },
    workPlanSave: function (id, vals) { return workPlanSave(id, vals); },
    workPlanCreate: function (vals) { return workPlanCreate(vals); },
    workLastDue: function () { return workLastDueGet(); },
    botNamesChanged: botNamesChanged, openBotRename: openBotRename,
    /* 5번 방(NEW) 새 소식 — 뉴담당 탐구이의 특별 브리핑이 읽어요 */
    newRoomData: newRoomData,
    refreshNewLive: refreshNewLive,
    /* 5번 방 트렌드 캐시 — 탐구이 선톡이 읽어요 */
    trendTitles: function () {
      var list = trendState.items.length ? trendState.items : (((trendCacheLoad() || {}).items) || []);
      return list.map(function (it) { return String((it && it.title) || it || ''); });
    },
    /* 실시간으로 받은 목록과 그 캐시만 알림 대상이에요 — 참고용 기본 목록은 빼요 */
    trendIsLive: function () { return /실시간|지난 조회/.test(String(trendState.source || '')); },
    trendKick: function () {
      if (!trendState.items.length) {
        var c = trendCacheLoad();
        if (c && c.items && c.items.length) trendApply(c.items, '지난 조회 ' + trendTimeText(c.at), false);
      }
      if (!trendState.items.length || Date.now() - trendState.at > 3 * 60 * 60 * 1000) trendFetch();
    },
    tone: function (b) { return Mbti.tone(b); },
    /* 비서실장 점검이 저장·동기화 상태를 읽어요 */
    gistStatus: function () {
      return {
        on: gistOn(), at: gist.at || '', state: gist.state || '', text: gist.text || '',
        login: gist.login || ''
      };
    },
    bots: function () { return Mbti.BOTS; },
    ledgerOf: ledgerOf, ledgerSum: ledgerSum, ledgerItemsOf: ledgerItemsOf,
    ledgerTopExpenses: ledgerTopExpenses,
    ledgerBudgetOf: ledgerBudgetOf, ledgerFixedList: ledgerFixedList,
    ledgerAddExpense: ledgerAddExpense,
    ledgerFixedActiveList: ledgerFixedActiveList,
    ledgerFixedTotal: ledgerFixedTotal, ledgerFixedBrief: ledgerFixedBrief, ledgerFixedDayText: fixedDayText,
    ledgerDebtOpen: openLedgerDebtPop,
    ledgerFixedPeriodText: fixedPeriodText, ledgerFixedPeriodNote: fixedPeriodNote,
    openLedgerFixed: openLedgerFixed, closeSheet: closeSheet, setEditMode: setEditMode, openPassport: openPassport,
    paintRoomTools: paintRoomTools,
    dewormNextKey: dewormNextKey, heartNextKey: heartNextKey,
    specialNextKey: specialNextKey, specialByKeyword: specialByKeyword,
    challenge: function () { return challengeState(); },
    titlesHtml: titlesShowcaseHtml,
    titleDetailHtml: titleDetailHtml,
    titleSetRep: titlesSetRep,
    titlesList: titlesEvaluate,
    renderRoom8: renderRoom8,
    renderBeauty: renderBeauty,
    /* 화장품 담당 신입(코코) · 2번 방이 같이 쓰는 값 */
    skinCardHtml: skinCardHtml,
    skinSummary: skinSummary,
    skinSet: skinSet,
    skinLabelOf: skinLabelOf,
    skinPlan: skinPlan,
    prodKind: prodKind,
    prodActives: prodActives,
    prodWhenText: prodWhenText,
    openProductSheet: openProductSheet,
    nightCreamList: nightCreamList,
    nightExtras: nightExtras,
    renderCustomRoom: renderCustomRoom,
    currentRoom: function () { return currentRoom; },
    /* 하우스 · 오피스 · 직원 외형 */
    wingNow: wingNow, setWing: setWing, applyWing: applyWing, isOfficeObjId: isOfficeObjId,
    holdingRoomId: holdingRoomId, botLook: botLook, lookOf: lookOf, botRankOf: botRankOf, spriteStyle: spriteStyle,
    talkLayerPush: ovPushTalk,
    talkLayerDrop: ovDropTalk,
    openBriefing: openBriefing,
    closeBriefing: closeBriefing,
    workTextOf: workTextOf,
    workItemParts: workItemParts,
    workAmountValue: workAmountValue,
    platformPresets: function () { return PLATFORM_PRESETS.slice(); },
    go: go
  };

  /* ---------------------------------------------------------
     18-9. 우상단 ≡ 메뉴 — 통합 검색 · 업무 브리핑 · 보고서 · 워크
     · 오피스 탭에서는 3번 영역(오른쪽 팝업칸)에, 다른 화면에서는 모달로 떠요
  --------------------------------------------------------- */
  var kkMenuEl = null;
  var kkdQuery = '';
  var kkPopKind = '';

  var KK_POP_TITLES = {
    'work-tally': '워크집계', 'work-alerts': '메모', 'work-sched': '일정', 'work-camp': '체험단',
    'work-dog': '반려견', 'work-list': '리스트',
    'work-boss': '리스트', 'work-prompts': '프롬포트', 'work-set': 'WORK 설정', 'wk-examples': '예시글',
    /* 2026-12-09 — 제품리뷰(제품분석 + SEO분석) 탭은 없앴어요 */
    'wk-analysis:product': '제품 분석', 'wk-approved:product': '승인건', 'wk-set:product': '설정',
    'wk-analysis:seo': 'SEO 분석', 'wk-approved:seo': '승인건', 'wk-set:seo': '설정',
    'wk-analysis:idea': '글감분석', 'wk-approved:idea': '글감분석 · 승인건', 'wk-set:idea': '글감분석 · 설정',
    'room:1': 'DAILY', 'room:4': '메모', 'room:5': 'NEW',
    'daily-cal': '달력', 'daily-list': '리스트',
    ledger: '가계부', 'shop-want': '살 것', 'shop-bought': '산 것', 'shop-cons': '소모품',
    pt: 'PT', beauty: '뷰티', challenge: '챌린지', routine: '루틴', passport: '댕댕이수첩',
    goal: '목표', fortune: '운세'
  };

  /* ≡ 메뉴 — 오피스와 하우스가 서로 다른 차례를 써요 */
  var KK_CATS = {
    office: [
      /* 오피스 상단바 맨 앞 — 프롬포트 (2026-12-15) */
      { id: 'work-prompts', label: '프롬포트', kind: 'work-prompts' },
      /* 2026-12-22 — 오피스 일정: 오늘의 업로드 5개 달력 (블로그·클립·유튜브·인스타1·인스타2) */
      { id: 'work-sched', label: '일정', kind: 'work-sched' },
      /* 2026-12-22 — 오피스 체험단: 매일 00:00 KST 자동 수집(data/campaigns.json) */
      { id: 'work-camp', label: '체험단', kind: 'work-camp' },
      /* 오피스 메뉴 — 워크집계 · 소재 · 리스트 (메모·글감분석 탭은 2026-12-22에 없앴어요) */
      { id: 'work-tally', label: '워크집계', kind: 'work-tally' },
      /* 소재 — 기존 소재 목록(반려견 등) 아래에 글감분석 · 승인건 · 설정을 소제목으로 */
      { id: 'work-dog', label: '소재', subs: [
        { k: 'work-dog', t: '반려견' },
        { k: 'wk-analysis:idea', t: '글감분석' },
        { k: 'wk-approved:idea', t: '승인건' },
        { k: 'wk-set:idea', t: '설정' }
      ] },
      /* 리스트 — 적어 둔 일·금액·기한을 보는 칸 */
      { id: 'work-boss', label: '리스트', kind: 'work-boss' }
    ],
    house: [
      /* 달력 부제는 없앴어요 — DAILY 안에 D-DAY와 달력이 함께 있어요
         2026-12-20 — 일기장 부제를 없애고, 챌린지 탭을 데일리 > 서브탭 '챌린지'로 옮겼어요 */
      { id: 'daily', label: '데일리', subs: [
        /* 2026-12-22 — 루틴 서브탭을 없애고 모닝·나이트·샤워 카드를 DAILY의 '이번 주 루틴' 바로 아래로 옮겼어요 */
        /* 2026-12-23 — 챌린지의 목표를 데일리 > 목표 서브탭으로 옮기고, 운세 서브탭을 새로 넣었어요 */
        { k: 'room:1', t: 'DAILY' }, { k: 'challenge', t: '챌린지' }, { k: 'goal', t: '목표' }, { k: 'fortune', t: '운세' }
      ] },
      { id: 'ledger', label: '가계부', kind: 'ledger', subs: [
        { k: 'shop-want', t: '살 것' }, { k: 'shop-bought', t: '산 것' }, { k: 'shop-cons', t: '소모품' }
      ] },
      { id: 'beauty', label: '뷰티', kind: 'beauty' },
      { id: 'memo', label: '메모', kind: 'room:4' },
      { id: 'new', label: 'NEW', kind: 'room:5' },
      { id: 'passport', label: '댕댕이수첩', kind: 'passport' }
    ]
  };

  function kkCats(wing) {
    /* 원본을 그대로 쓰면 워크 메모 칸이 열 때마다 쌓이니 한 벌씩 복사해요 */
    var list = (wing === 'office' ? KK_CATS.office : KK_CATS.house).map(function (c) {
      var copy = {};
      Object.keys(c).forEach(function (k) { copy[k] = c[k]; });
      if (c.subs) copy.subs = c.subs.slice();
      return copy;
    });
    /* 소재에는 사용자가 만든 다른 소재 칸도 함께 — 글감분석·승인건·설정 소제목 앞에 */
    if (wing !== 'office') return list;
    list.forEach(function (c) {
      if (c.id !== 'work-dog') return;
      var atSub = c.subs.length;
      c.subs.forEach(function (s, i) { if (s && s.k === 'wk-analysis:idea') atSub = i; });
      var extras = kkExtraNotes().map(function (n) { return { k: 'wn:' + n.id, t: n.title || '메모' }; });
      if (extras.length) Array.prototype.splice.apply(c.subs, [atSub, 0].concat(extras));
    });
    return list;
  }
  function kkMenuOrder(wing, cats) {
    var d = diyState();
    if (!d.menuOrder || typeof d.menuOrder !== 'object') d.menuOrder = {};
    var key = wing === 'office' ? 'office' : 'house';
    var ids = cats.map(function (c) { return c.id; });
    var cur = Array.isArray(d.menuOrder[key]) ? d.menuOrder[key].filter(function (id) { return ids.indexOf(id) >= 0; }) : [];
    /* 오피스 첫 줄에 들어가는 칸 — 저장된 차례에 없으면 '프롬포트' 바로 뒤에 끼워 넣어요 */
    var firstRow = (wing === 'office' ? ['work-sched', 'work-camp', 'work-tally', 'work-dog', 'work-boss'] : []);
    /* 2026-12-15 — '프롬포트'는 상단바 맨 앞에 */
    if (ids.indexOf('work-prompts') >= 0 && cur.indexOf('work-prompts') < 0) cur.unshift('work-prompts');
    var at = cur.indexOf('work-prompts');
    firstRow.forEach(function (id, i) {
      if (cur.indexOf(id) >= 0) return;
      cur.splice(at + 1 + i, 0, id);
    });
    ids.forEach(function (id) { if (cur.indexOf(id) < 0) cur.push(id); });
    return cur;
  }
  function kkMenuSaveOrder(wing, ids) {
    var d = diyState();
    if (!d.menuOrder || typeof d.menuOrder !== 'object') d.menuOrder = {};
    d.menuOrder[wing === 'office' ? 'office' : 'house'] = ids;
    save();
  }

  /* ---------------------------------------------------------
     오른쪽 팝업칸 맨 위 — 큰 제목 탭
     · 팝업이 열려 있어도 늘 맨 위에 고정, 열린 카테고리는 활성 표시
     · 부제가 있으면 접었다 폈다, 부제를 누르면 팝업에 열기
     · 다른 큰 제목을 누르면 그 카테고리 팝업으로 바로 전환
     · 꾹 눌러(350ms) 끌면 순서가 바뀌고 diy.menuOrder 에 저장
  --------------------------------------------------------- */
  var owCatOpen = '';
  var owCatKindSeen = '';
  function owCatsList() {
    var wing = wingNow();
    var cats = kkCats(wing);
    var byId = {};
    cats.forEach(function (c) { byId[c.id] = c; });
    var out = [];
    kkMenuOrder(wing, cats).forEach(function (id) {
      var c = byId[id];
      if (!c || c.settings) return;
      out.push(c);
    });
    return out;
  }
  /* 큰 제목이 대표로 여는 팝업 — 부제가 있으면 첫 부제 */
  function owCatMainKind(c) {
    if (!c) return '';
    if (c.kind) return c.kind;
    if (c.subs && c.subs.length && c.subs[0]) return c.subs[0].k || '';
    return '';
  }
  /* 지금 열린 팝업이 어느 큰 제목(·부제) 것인지 */
  function owCatActiveOf(kind) {
    if (!kind) return { id: '', sub: '', kid: '' };
    var k = String(kind);
    var list = owCatsList();
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.kind === k) return { id: c.id, sub: '', kid: '' };
      if (c.subs) {
        for (var j = 0; j < c.subs.length; j++) {
          var sub = c.subs[j];
          if (!sub) continue;
          if (sub.k === k) return { id: c.id, sub: sub.k, kid: '' };
          if (sub.kids) {
            for (var m = 0; m < sub.kids.length; m++) {
              if (sub.kids[m] && sub.kids[m].k === k) return { id: c.id, sub: sub.k, kid: k };
            }
          }
        }
      }
    }
    if (k.indexOf('wn:') === 0) return { id: 'work', sub: k, kid: '' };
    return { id: '', sub: '', kid: '' };
  }
  function owCatsHtml() {
    var list = owCatsList();
    var act = owCatActiveOf(kkPopKind);
    var html = '<div class="ow-cats-row" id="ow-cats-row">';
    list.forEach(function (c) {
      var hasSubs = !!(c.subs && c.subs.length);
      var on = (act.id === c.id);
      var open = !on && (owCatOpen === c.id);
      html += '<button type="button" class="ow-cat' + (hasSubs ? ' has-subs' : '') + (on ? ' on' : (open ? ' open' : '')) + '"'
        + ' data-owcat="' + esc(c.id) + '"'
        + (hasSubs ? '' : (c.kind ? ' data-act="kk-pop" data-kind="' + esc(c.kind) + '"' : ''))
        + ' aria-expanded="' + ((owCatOpen === c.id) && hasSubs ? 'true' : 'false') + '"'
        + (on ? ' aria-current="true"' : '') + '>'
        + '<b>' + esc(c.tab || c.label) + '</b>'
        + (hasSubs ? '<i aria-hidden="true">▾</i>' : '')
        + '</button>';
    });
    html += '</div>';
    var open = null;
    list.forEach(function (c) { if (c.id === owCatOpen) open = c; });
    if (open && open.subs && open.subs.length) {
      html += '<div class="ow-cats-subs">';
      if (open.kind) {
        html += '<button type="button" class="ow-cats-sub main' + (act.id === open.id && !act.sub ? ' on' : '') + '" data-act="kk-pop" data-kind="' + esc(open.kind) + '">' + esc(open.tab || open.label) + '</button>';
      }
      open.subs.forEach(function (sub) {
        var on2 = (act.id === open.id && act.sub === sub.k && !act.kid);
        var open2 = !!(act.id === open.id && act.sub === sub.k);
        var badge = '';
        if (sub.k === 'wk-approval') {
          var giN = 0;
          try { giN = (window.KH && KH.workApprovalCount) ? KH.workApprovalCount() : 0; } catch (e) { giN = 0; }
          if (giN > 0) badge = '<i class="ow-cats-badge">' + giN + '</i>';
        } else if (sub.k === 'wk-analysis:idea') {
          var pn = 0;
          try { pn = (window.KH && KH.workPendingCount) ? KH.workPendingCount('idea') : 0; } catch (e2) { pn = 0; }
          if (pn > 0) badge = '<i class="ow-cats-badge">' + pn + '</i>';
        }
        html += '<button type="button" class="ow-cats-sub' + (on2 ? ' on' : (open2 ? ' open' : '')) + '" data-act="kk-pop" data-kind="' + esc(sub.k) + '">' + esc(sub.t) + badge + '</button>';
      });
      html += '</div>';
      /* 누른 부제 바로 아래에 붙는 2차 메뉴 (리스트 · 완성한 작업물 · 설정) */
      var parent = null;
      open.subs.forEach(function (sub) {
        if (sub && sub.kids && sub.k === act.sub) parent = sub;
      });
      if (parent) {
        html += '<div class="ow-cats-kids" id="ow-cats-kids">';
        parent.kids.forEach(function (kid) {
          var kidOn = (act.kid === kid.k) || (!act.kid && act.sub === parent.k && kid.k === parent.k);
          var kb = '';
          if (kid.k === 'wk-approval') {
            var kn = 0;
            try { kn = (window.KH && KH.workApprovalCount) ? KH.workApprovalCount() : 0; } catch (e2) { kn = 0; }
            if (kn > 0) kb = '<i class="ow-cats-badge">' + kn + '</i>';
          }
          html += '<button type="button" class="ow-cats-kid' + (kidOn ? ' on' : '') + '" data-act="kk-pop" data-kind="' + esc(kid.k) + '">' + esc(kid.t) + kb + '</button>';
        });
        html += '</div>';
      }
    }
    return html;
  }
  function owCatsPaint() {
    var host = $('#ow-cats');
    if (!host) return;
    /* 꾹 눌러 옮기는 중에는 다시 그리지 않아요 (잡고 있던 탭이 사라지면 순서가 저장되지 않아요) */
    if (owCatDrag && owCatDrag.active) return;
    /* 팝업이 열려 있어도 큰 제목 바는 늘 맨 위에 그대로 둬요 */
    var kind = kkPopKind || '';
    if (kind !== owCatKindSeen) {
      owCatKindSeen = kind;
      var act = owCatActiveOf(kind);
      if (act.id) {
        var cat = null;
        owCatsList().forEach(function (c) { if (c.id === act.id) cat = c; });
        if (cat && cat.subs && cat.subs.length) owCatOpen = cat.id;
      }
    }
    host.hidden = false;
    host.innerHTML = owCatsHtml();
    /* 2차 메뉴는 누른 부제 버튼과 같은 칸에 맞춰 바로 아래에 붙여요 */
    var kids = host.querySelector('.ow-cats-kids');
    var onSub = host.querySelector('.ow-cats-sub.on');
    host.classList.toggle('has-kids', !!kids);
    if (kids && onSub) {
      var hr = host.getBoundingClientRect();
      var br = onSub.getBoundingClientRect();
      var pad = 10;
      /* 부제 버튼 아래에 붙이되, 오른쪽 끝 버튼이어도 세 칸이 한 줄에 들어가게 자리를 잡아요 */
      var need = 300;
      var maxLeft = Math.max(pad, Math.round(hr.width) - need - pad);
      var boxLeft = Math.max(pad, Math.round(br.left - hr.left) - 8);
      if (boxLeft > maxLeft) boxLeft = maxLeft;
      kids.style.marginLeft = (boxLeft - pad) + 'px';
      var caret = Math.max(10, Math.min(need - 20, Math.round(br.left + br.width / 2 - (hr.left + boxLeft) - 4)));
      kids.style.setProperty('--caret', caret + 'px');
      kids.style.maxWidth = 'calc(100% - ' + Math.max(0, boxLeft - pad + 6) + 'px)';
    }
  }

  /* 큰 제목을 꾹 눌러(350ms) 옮기기 — 폰 터치·PC 마우스 모두 같은 길로 다뤄요.
     · 꾹 누르는 동안 손가락을 잡아 두어(포인터 캡처) 스크롤에 뺏기지 않게 해요
     · 옮기는 중에 화면이 다시 그려져도 잡고 있던 탭을 같은 이름으로 다시 찾아 이어요 */
  var owCatDrag = null, owCatMoved = false;
  function owCatChipById(id) {
    var row = document.getElementById('ow-cats-row');
    return row && id ? row.querySelector('[data-owcat="' + id + '"]') : null;
  }
  document.addEventListener('pointerdown', function (e) {
    var row = document.getElementById('ow-cats-row');
    if (!row || !e.target.closest) return;
    var chip = e.target.closest('[data-owcat]');
    if (!chip || !row.contains(chip)) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    if (e.isPrimary === false) return;
    owCatMoved = false;
    var d = {
      id: chip.getAttribute('data-owcat') || '',
      el: chip, x: e.clientX, y: e.clientY, active: false, pid: e.pointerId,
      timer: 0
    };
    d.timer = window.setTimeout(function () {
      if (owCatDrag !== d) return;
      d.active = true;
      owCatMoved = true;
      if (d.el && d.el.classList) d.el.classList.add('dragging');
      try { if (d.pid !== undefined && d.el.setPointerCapture) d.el.setPointerCapture(d.pid); } catch (err) { /* 무시 */ }
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (err2) { /* 무시 */ }
    }, 350);
    owCatDrag = d;
    chip.classList.add('pressing');
  });
  document.addEventListener('pointermove', function (e) {
    var d = owCatDrag;
    if (!d) return;
    if (!d.active) {
      if (Math.abs(e.clientX - d.x) > 9 || Math.abs(e.clientY - d.y) > 9) {
        window.clearTimeout(d.timer);
        if (d.el && d.el.classList) d.el.classList.remove('pressing');
        owCatDrag = null;
      }
      return;
    }
    if (e.cancelable) e.preventDefault();
    owCatMoved = true;
    var row = document.getElementById('ow-cats-row');
    if (!row) return;
    /* 화면이 다시 그려져 잡고 있던 칸이 사라졌으면 같은 이름으로 다시 찾아요 */
    if (!d.el || !d.el.isConnected) {
      var again = owCatChipById(d.id);
      if (!again) return;
      d.el = again;
      again.classList.add('dragging');
    }
    var chips = Array.prototype.slice.call(row.querySelectorAll('[data-owcat]'));
    var target = null;
    chips.forEach(function (c) {
      if (c === d.el) return;
      var r = c.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        target = { el: c, after: (e.clientY > r.top + r.height * 0.6) || (e.clientX > r.left + r.width / 2) };
      }
    });
    if (target) {
      if (target.after) row.insertBefore(d.el, target.el.nextSibling);
      else row.insertBefore(d.el, target.el);
    }
  }, { passive: false });
  function owCatDragEnd() {
    var d = owCatDrag;
    if (!d) return;
    owCatDrag = null;
    window.clearTimeout(d.timer);
    if (!d.active) {
      if (d.el && d.el.classList) d.el.classList.remove('pressing');
      return;
    }
    if (d.el && d.el.classList) { d.el.classList.remove('dragging'); d.el.classList.remove('pressing'); }
    var row = document.getElementById('ow-cats-row');
    if (!row) return;
    var ids = Array.prototype.slice.call(row.querySelectorAll('[data-owcat]')).map(function (c) { return c.getAttribute('data-owcat'); });
    if (!ids.length) return;
    var wing = wingNow();
    var full = ids.slice();
    kkMenuOrder(wing, kkCats(wing)).forEach(function (id) { if (full.indexOf(id) < 0) full.push(id); });
    kkMenuSaveOrder(wing, full);
    /* 바꾼 순서는 이 기기에 저장해 둡니다 (Gist는 상단 ↑ 저장에서) */
    try { toast('탭 순서를 저장했어요'); } catch (e1) { /* 무시 */ }
  }
  document.addEventListener('pointerup', owCatDragEnd);
  document.addEventListener('pointercancel', function () {
    /* 손가락이 끊겨도 옮긴 자리는 그대로 저장해요 */
    owCatDragEnd();
  });
  /* 꾹 누를 때 뜨는 브라우저 메뉴는 막아요 */
  document.addEventListener('contextmenu', function (e) {
    var chip = e.target && e.target.closest ? e.target.closest('[data-owcat]') : null;
    if (chip && document.getElementById('ow-cats-row') && document.getElementById('ow-cats-row').contains(chip)) e.preventDefault();
  });
  /* 끌어 옮긴 뒤에는 누르기를 삼켜요 */
  document.addEventListener('click', function (e) {
    if (!owCatMoved) return;
    owCatMoved = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  /* 큰 제목 누르기 — 팝업이 열려 있으면 그 카테고리로 바로 전환 */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-owcat]') : null;
    if (!el) return;
    var barEl = $('#ow-cats');
    if (!barEl || !barEl.contains(el)) return;
    var id = el.getAttribute('data-owcat');
    var cat = null;
    owCatsList().forEach(function (c) { if (c.id === id) cat = c; });
    if (!cat) return;
    var hasSubs = !!(cat.subs && cat.subs.length);
    if (!kkPopKind) {
      /* 빈 팝업칸 — 부제가 있으면 접었다 폈다만 (부제 없는 제목은 data-act가 열어요) */
      if (hasSubs) {
        owCatOpen = (owCatOpen === id) ? '' : id;
        owCatsPaint();
      }
      return;
    }
    if (owCatActiveOf(kkPopKind).id === id) {
      /* 이미 열린 카테고리 — 부제만 접었다 펴요 */
      if (hasSubs) {
        owCatOpen = (owCatOpen === id) ? '' : id;
        owCatsPaint();
      }
      return;
    }
    /* 다른 카테고리 — 그 팝업으로 바로 전환 */
    owCatOpen = hasSubs ? id : '';
    var mainKind = owCatMainKind(cat);
    if (mainKind) kkPopOpen(mainKind);
    else owCatsPaint();
  });

  /* ---------------------------------------------------------
     2026-12-15 — 오피스 상단바 '프롬포트' 칸 (state.prompts)
     · 글 적는 칸을 누르면 긴 팝업창에서 직접 입력 · 제목·내용 저장
     · 검색창: 제목과 내용을 함께 보고 비슷한 것을 위에서부터
     · 항목은 제목만 접어 두고, 펼치면 전체 내용 (+ 복사·수정)
  --------------------------------------------------------- */
  var prmQuery = '';
  var prmCat = '전체';
  function promptsOf() {
    if (!Array.isArray(state.prompts)) state.prompts = [];
    return state.prompts;
  }
  function prmCatOf(p) { return prmCatValid(p && p.cat) || '기타'; }
  function prmText(p) { return String((p && p.text) || ''); }
  function prmTitle(p) {
    var t = String((p && p.title) || '').replace(/\s+/g, ' ').trim();
    if (t) return t;
    var first = prmText(p).split('\n')[0].replace(/\s+/g, ' ').trim();
    return first ? first.slice(0, 40) : '제목 없음';
  }
  function prmSquash(s) {
    return String(s || '').toLowerCase().replace(/[\s\u00a0]+/g, '')
      .replace(/[.,!?~'"()\[\]{}:;·…\-_/\\|@#$%^&*+=<>]/g, '');
  }
  function prmGrams(s) {
    var m = {}, i, g;
    for (i = 0; i < s.length - 1; i++) { g = s.substr(i, 2); m[g] = (m[g] || 0) + 1; }
    return m;
  }
  function prmOverlap(q, h) {
    if (!q || !h) return 0;
    if (q.length < 2) return h.indexOf(q) >= 0 ? 1 : 0;
    var qm = prmGrams(q), hm = prmGrams(h), total = 0, hit = 0, g;
    for (g in qm) {
      if (!Object.prototype.hasOwnProperty.call(qm, g)) continue;
      total += qm[g];
      if (hm[g]) hit += Math.min(qm[g], hm[g]);
    }
    return total ? (hit / total) : 0;
  }
  function prmSubseq(q, h) {
    if (!q || !h) return false;
    var i = 0, j = 0;
    for (; j < h.length && i < q.length; j++) if (h.charAt(j) === q.charAt(i)) i++;
    return i === q.length;
  }
  /* 한 낱말이 한 항목에 얼마나겁치는지 — 제목이 훨씬 무겁고, 내용은 덜어요 */
  function prmWordScore(tok, ts, tq, hs, hq, hWords) {
    var sq = prmSquash(tok);
    if (!sq) return 0;
    var s = 0, i, o, best;
    if (tq) {
      if (tq === sq) s += 130;
      else if (tq.indexOf(sq) === 0) s += 85;
      else if (ts.indexOf(tok) >= 0) s += 60;
      else {
        var tw = ts.split(/\s+/), hitWord = false;
        for (i = 0; i < tw.length; i++) if (tw[i] && tw[i].indexOf(tok) >= 0) { hitWord = true; break; }
        if (hitWord) s += 50;
        else {
          o = prmOverlap(sq, tq);
          if (o >= 0.5) s += 40 * o;
          else if (prmSubseq(sq, tq)) s += 18;
        }
      }
    }
    if (hq) {
      if (hs.indexOf(tok) >= 0) s += 26;
      else {
        best = prmOverlap(sq, hq);
        for (i = 0; i < hWords.length && best < 1; i++) {
          var hw = hWords[i];
          if (!hw) continue;
          o = prmOverlap(sq, hw);
          if (o > best) best = o;
        }
        if (best >= 0.5) s += 22 * best;
        else if (prmSubseq(sq, hq)) s += 10;
      }
    }
    return s;
  }
  function prmItemScore(p, tokens, raw) {
    var title = prmTitle(p), text = prmText(p);
    var ts = title.toLowerCase(), tq = prmSquash(title);
    var hs = text.toLowerCase(), hq = prmSquash(text);
    var hWords = [], i;
    if (hq) {
      var ws = hs.split(/\s+/);
      for (i = 0; i < ws.length; i++) { var sw = prmSquash(ws[i]); if (sw) hWords.push(sw); }
    }
    var score = 0;
    for (i = 0; i < tokens.length; i++) {
      var s = prmWordScore(tokens[i], ts, tq, hs, hq, hWords);
      if (!s) return -1;               /* 이 낱말이 어디에도 안 겁치면 빠져요 */
      score += s;
    }
    var rq = prmSquash(raw);
    if (rq) {
      if (tq && tq.indexOf(rq) >= 0) score += 100;
      else if (hq && hq.indexOf(rq) >= 0) score += 40;
    }
    return score;
  }
  /* 검색 결과 — 비슷한 것부터 위에서 (검색어가 없으면 최근에 고친 것부터) */
  function prmRows(q) {
    var list = promptsOf().slice();
    var byNew = function (a, b) { return String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')); };
    /* 분류 필터 — 고른 분류 안에서만 찾아요 */
    if (prmCat && prmCat !== '전체') {
      list = list.filter(function (p) { return prmCatOf(p) === prmCat; });
    }
    var raw = String(q || '').trim().toLowerCase();
    if (!raw) { list.sort(byNew); return list; }
    var tokens = raw.split(/\s+/).filter(function (t) { return t && prmSquash(t) !== ''; });
    if (!tokens.length) { list.sort(byNew); return list; }
    var scored = [];
    list.forEach(function (p) {
      var s = prmItemScore(p, tokens, raw);
      if (s > 0) scored.push({ p: p, s: s });
    });
    scored.sort(function (a, b) {
      if (b.s !== a.s) return b.s - a.s;
      return String(b.p.updatedAt || '').localeCompare(String(a.p.updatedAt || ''));
    });
    return scored.map(function (x) { return x.p; });
  }
  function prmItemHtml(p) {
    var text = prmText(p);
    var cat = prmCatOf(p);
    return '<details class="prm-item" data-prm="' + esc(p.id) + '">'
      + '<summary>'
      + '<span class="prm-badge" data-cat="' + esc(cat) + '">' + esc(cat) + '</span>'
      + '<b class="prm-item-t">' + esc(prmTitle(p)) + '</b>'
      + '<span class="prm-item-acts">'
      + '<button type="button" class="prm-btn copy" data-act="prompt-copy" data-id="' + esc(p.id) + '">복사</button>'
      + '<button type="button" class="prm-btn edit" data-act="prompt-edit" data-id="' + esc(p.id) + '" aria-label="수정">✎</button>'
      + '</span>'
      + '</summary>'
      + '<div class="prm-item-body">' + esc(text) + '</div>'
      + '</details>';
  }
  function prmResultsHtml() {
    return prmRows(prmQuery).map(prmItemHtml).join('');
  }
  function prmFiltersHtml() {
    var cats = ['전체'].concat(PRM_CATS);
    return '<div class="prm-filters" id="prm-filters">' + cats.map(function (c) {
      return '<button type="button" class="prm-filter' + (prmCat === c ? ' on' : '') + '" data-act="prompt-filter" data-v="' + esc(c) + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('') + '</div>';
  }
  function prmPaint() {
    var host = $('#prm-results');
    if (host) host.innerHTML = prmResultsHtml();
    var fr = $('#prm-filters');
    if (fr) {
      Array.prototype.forEach.call(fr.querySelectorAll('.prm-filter'), function (b) {
        b.classList.toggle('on', (b.getAttribute('data-v') || '') === prmCat);
      });
    }
    var x = $('#prm-clear');
    if (x) x.classList.toggle('on', !!String(prmQuery || '').trim());
  }
  function promptsPageHtml() {
    var q = String(prmQuery || '');
    var html = '<div class="prm">';
    /* 2026-12-15 — 넓은 작성칸 대신 검색창 맨 앞에 작은 '작성' 버튼 */
    html += '<div class="prm-search-row">'
      + '<button type="button" class="prm-write" data-act="prompt-new" aria-label="새 프롬포트 작성">작성</button>'
      + '<div class="prm-search">'
      + '<input class="prm-search-in" id="prm-search" type="search" value="' + esc(q) + '"'
      + ' placeholder="🔍 제목·내용 검색" aria-label="프롬포트 검색" autocomplete="off" spellcheck="false" enterkeyhint="search">'
      + '<button type="button" class="prm-search-x' + (q.trim() ? ' on' : '') + '" id="prm-clear" data-act="prompt-q-clear" aria-label="검색어 지우기">✕</button>'
      + '</div></div>';
    html += prmFiltersHtml();
    html += '<div class="prm-list" id="prm-results">' + prmResultsHtml() + '</div>';
    html += '</div>';
    return html;
  }
  /* 작성·수정 팝업 — 내용 칸은 길게 */
  function openPromptSheet(id) {
    var it = id ? findById(promptsOf(), id) : null;
    var cat = it ? prmCatOf(it) : '기타';
    var body = '<div class="field prm-cat-field"><div class="prm-chips">';
    PRM_CATS.forEach(function (c) {
      body += '<button type="button" class="prm-chip' + (c === cat ? ' on' : '') + '" data-act="prompt-cat" data-v="' + esc(c) + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    });
    body += '</div><input type="hidden" name="cat" value="' + esc(cat) + '"></div>';
    if (it) {
      body += '<div class="prm-sheet-top">'
        + '<button type="button" class="prm-sheet-btn" data-act="prompt-copy" data-id="' + esc(it.id) + '">복사</button>'
        + '</div>';
    }
    body += '<div class="field"><label>제목</label>'
      + '<input type="text" name="title" maxlength="120" autocomplete="off" value="' + esc(it ? String(it.title || '') : '') + '" placeholder="제목"></div>';
    body += '<div class="field"><label>내용</label>'
      + '<textarea name="text" class="prm-ta" rows="12" spellcheck="false" placeholder="내용">' + esc(it ? prmText(it) : '') + '</textarea></div>';
    openSheet({
      title: it ? '프롬포트 수정' : '새 프롬포트',
      tall: true,
      body: body,
      onDelete: it ? function () {
        state.prompts = promptsOf().filter(function (x) { return x.id !== it.id; });
        save();
        prmAfterChange();
        toast('프롬포트를 지웠어요');
      } : null,
      onSubmit: function (v) {
        var title = String(v.title || '').replace(/\s+/g, ' ').trim();
        var text = String(v.text || '').replace(/\r/g, '');
        if (!title && !text.trim()) { toast('제목이나 내용을 적어 주세요'); return; }
        var nextCat = prmCatValid(String(v.cat || '')) || '기타';
        if (it) {
          it.title = title;
          it.text = text;
          it.cat = nextCat;
          it.updatedAt = new Date().toISOString();
        } else {
          promptsOf().unshift({ id: uid('prm-'), title: title, text: text, cat: nextCat, updatedAt: new Date().toISOString() });
          prmQuery = '';
        }
        save();
        prmAfterChange();
        toast(it ? '프롬포트를 고쳤어요' : '프롬포트를 저장했어요');
      }
    });
  }
  function prmAfterChange() {
    try { if (typeof kkPopIsOpen === 'function' && kkPopIsOpen()) kkPopRepaint(); } catch (e) { /* 무시 */ }
  }
  /* 검색 — 글자를 칠 때마다 목록만 다시 그려요 (입력칸은 그대로) */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.id !== 'prm-search') return;
    prmQuery = el.value;
    if (e.isComposing) return;
    prmPaint();
  });
  document.addEventListener('compositionend', function (e) {
    var el = e.target;
    if (!el || el.id !== 'prm-search') return;
    prmQuery = el.value;
    prmPaint();
  });
  /* 접힌 항목의 복사·수정 버튼을 누를 때 항목이 펼쳐지지 않게 */
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('.prm-item > summary [data-act]') : null;
    if (el) e.preventDefault();
  }, true);

  /* ---------------------------------------------------------
     2026-12-15 — 오피스 '리스트' 맨 위 접이식 '문구' 카드
     (state.phrases와 연결하지 않은 독립 문구 목록 — state.officeListMemo만 읽고 써요)
     2026-12-22 — 여러 문구를 추가·수정·복사·삭제할 수 있게 ＋ 추가 버튼 (예전 단일 문자열도 첫 항목으로 보존)
  --------------------------------------------------------- */
  var phraseTopOpenMemo = false;
  function officeMemoList() {
    if (!Array.isArray(state.officeListMemo)) state.officeListMemo = normalizeOfficeListMemo(state.officeListMemo);
    return state.officeListMemo;
  }
  function officeMemoItem(id) {
    if (!id) return null;
    var list = officeMemoList();
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }
  function phraseTopHtml() {
    var list = officeMemoList();
    var html = '<details class="phrase-acc kk-phrase-top" data-card="ph-top"' + (phraseTopOpenMemo ? ' open' : '') + '>';
    html += '<summary><span class="pa-title">문구</span>' + (list.length ? '<span class="pa-count">' + list.length + '</span>' : '') + '</summary>';
    html += '<div class="pa-body">';
    html += '<div class="pa-tools"><button type="button" class="sec-add" data-act="office-memo-add">＋ 추가</button></div>';
    html += '<div class="phrase-list">';
    list.forEach(function (p) {
      html += '<div class="phrase" data-omo="' + esc(p.id) + '">';
      html += '<p class="phrase-text">' + esc(p.text) + '</p>';
      html += '<div class="phrase-actions">';
      html += '<button type="button" class="phrase-copy" data-act="copy-office-memo" data-id="' + esc(p.id) + '">복사</button>';
      html += '<button type="button" class="icon-btn kk-memo-edit" data-act="edit-office-memo" data-id="' + esc(p.id) + '" aria-label="문구 수정">✎</button>';
      html += '<button type="button" class="icon-btn kk-memo-del" data-act="del-office-memo" data-id="' + esc(p.id) + '" aria-label="문구 삭제">✕</button>';
      html += '</div></div>';
    });
    html += '</div></div></details>';
    return html;
  }
  /* 이 카드만 다시 그려요 — 리스트 칸 전체를 다시 그리지 않아 열어 둔 상태가 그대로 남아요 */
  function phraseTopRepaint() {
    var el = document.querySelector('.kk-phrase-top');
    if (!el || !el.parentNode) {
      try { if (typeof kkPopIsOpen === 'function' && kkPopIsOpen()) kkPopRepaint(); } catch (e) { /* 무시 */ }
      return;
    }
    var wasOpen = !!el.open;
    phraseTopOpenMemo = wasOpen;
    var box = document.createElement('div');
    box.innerHTML = phraseTopHtml();
    var next = box.firstChild;
    if (!next) return;
    if (wasOpen) next.setAttribute('open', '');
    el.parentNode.replaceChild(next, el);
  }
  function openOfficeMemoSheet(id) {
    var editing = officeMemoItem(id);
    if (id && !editing) return;
    openSheet({
      title: editing ? '문구 수정' : '문구 추가',
      tall: true,
      fields: [
        { name: 'text', label: '문구', type: 'textarea', value: editing ? editing.text : '', tall: true }
      ],
      onSubmit: function (v) {
        var t = (v.text === undefined || v.text === null) ? '' : String(v.text).replace(/\r/g, '');
        if (!t.trim()) return;
        if (editing) editing.text = t;
        else officeMemoList().push({ id: uid('om-'), text: t });
        save();
        phraseTopRepaint();
      },
      onDelete: editing ? function () {
        state.officeListMemo = officeMemoList().filter(function (x) { return x.id !== editing.id; });
        save();
        phraseTopRepaint();
      } : undefined
    });
  }
  document.addEventListener('toggle', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute || el.getAttribute('data-card') !== 'ph-top') return;
    phraseTopOpenMemo = !!el.open;
  }, true);

  function kkPopTitleOf(kind) {
    if (KK_POP_TITLES[kind]) return KK_POP_TITLES[kind];
    if (String(kind).indexOf('wn:') === 0) {
      var n = findById(state.workNotes || [], String(kind).slice(3));
      return n ? (n.title || '메모') : '메모';
    }
    return '메뉴';
  }

  /* 워크 칸 찾기 — 없을 때만 '반려견 글감' / '글감 소재' 칸을 하나 만들어요 */
  function kkWorkNoteByWords(words) {
    var list = state.workNotes || [];
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (!n || n.hr) continue;
      var t = String(n.title || '');
      for (var j = 0; j < words.length; j++) if (t.indexOf(words[j]) >= 0) return n;
    }
    return null;
  }
  function kkEnsureNote(kind) {
    var title = kind === 'work-dog' ? '반려견' : '글감 소재';
    var n = kind === 'work-dog' ? kkWorkNoteByWords(['반려견']) : kkWorkNoteByWords(['소스', '소재']);
    if (n) return n;
    n = { id: uid('wn-'), title: title, type: 'note', text: '', items: [] };
    if (!Array.isArray(state.workNotes)) state.workNotes = [];
    state.workNotes.push(n);
    save();
    return n;
  }
  function kkExtraNotes() {
    var out = [];
    var dog = kkWorkNoteByWords(['반려견']);
    var src = kkWorkNoteByWords(['소스', '소재']);
    (state.workNotes || []).forEach(function (n) {
      if (!n || n.hr) return;
      if (dog && n.id === dog.id) return;
      if (src && n.id === src.id) return;
      out.push(n);
    });
    return out;
  }

  /* 방 내용을 팝업칸에 그리는 종류 — room · parts */
  function kkRoomKind(kind) {
    if (kind === 'room:1') return { room: '1' };
    if (kind === 'daily-cal') return { room: '1', keys: ['calendar'] };
    if (kind === 'daily-list') return { room: '1', keys: ['checks', 'tasks', 'routines', 'specials'] };
    if (kind === 'room:4') return { room: '4' };
    if (kind === 'room:5') return { room: '5' };
    if (kind === 'pt') return { room: '2' };
    /* 2026-12-15 — PT를 뷰티 위로 합쳐서 뷰티 칸은 2번 방 전체를 보여 줘요 */
    if (kind === 'beauty') return { room: '2' };
    return null;
  }

  function passportPopHtml() {
    var doctor = '';
    try { if (window.KH && KH.passportDoctorHtml) doctor = KH.passportDoctorHtml(); } catch (e) { /* 무시 */ }
    return (doctor ? '<div class="pp-pop-doctor">' + doctor + '</div>' : '')
      + passportCardHtml('kero') + passportCardHtml('vero') + peanutCardHtml();
  }

  /* ---------------------------------------------------------
     2026-12-22 — 오피스 > 체험단 탭
     · data/campaigns.json (+ data/campaigns_extra.json 선택)을 탭을 열 때만 읽어요
     · 숨김/신청 완료는 localStorage(kero_camp_hidden:<key> / kero_camp_done:<key>)
     · 설명 문구 없이 카드·필터·상세만
  --------------------------------------------------------- */
  var KC_HIDDEN_PREFIX = 'kero_camp_hidden:';
  var KC_DONE_PREFIX = 'kero_camp_done:';
  var KC_CATS = ['식품', '생활', '반려동물', '뷰티', '패션', '영양제', '기타'];
  var KC_CHANNELS = [['all', '전체'], ['blog', '블로그'], ['clip', '클립'], ['insta_feed', '인스타 피드'], ['insta_reels', '인스타 릴스'], ['youtube', '유튜브']];
  var KC_CH_NAME = { blog: '블로그', clip: '클립', insta_feed: '인스타 피드', insta_reels: '인스타 릴스', youtube: '유튜브' };
  var KC_BIG_NAME = { delivery: '배송형', visit: '방문형', purchase: '구매형' };
  var KC_DAYS = [['all', '전체'], ['D0', '오늘 마감'], ['D1', '내일 마감']];
  var KC_VISIT = [['all', '전체'], ['busan', '부산'], ['stay', '부산 외 숙박']];
  var KC_SORTS = [['applicants', '신청 적은순'], ['deadline', '마감순'], ['site', '사이트순'], ['new', '최신순']];
  var KC_BIGS = ['all', 'delivery', 'visit', 'purchase'];
  var KC_FILTER_KEY = 'kero_camp_filters';
  var KC_PAGE = 20;

  var kcData = null, kcExtra = null;
  var kcAll = [], kcSites = [], kcSiteOrder = {};
  var kcLoading = false, kcLoaded = false, kcRequested = false, kcErr = '';
  var kcFilter = { big: 'all', date: 'all', visit: 'all', channel: 'all', category: 'all', platform: 'all', sort: 'applicants' };
  var kcOpenDD = '', kcDetailKey = '', kcHistPushed = false;
  var kcLimit = KC_PAGE;
  var kcScrollTop = 0, kcBarScroll = 0, kcRestoreScroll = false, kcScrollT = 0, kcScrollBound = false;
  kcFilterRestore();

  /* 필터 상태는 localStorage(kero_camp_filters)에 저장 — 다른 탭·새로고침·앱 재실행 뒤에도 그대로 */
  function kcFilterRestore() {
    try {
      var raw = window.localStorage.getItem(KC_FILTER_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return;
      if (KC_BIGS.indexOf(o.big) >= 0) kcFilter.big = o.big;
      if (o.date === 'all' || o.date === 'D0' || o.date === 'D1') kcFilter.date = o.date;
      if (o.visit === 'all' || o.visit === 'busan' || o.visit === 'stay') kcFilter.visit = o.visit;
      if (KC_CHANNELS.some(function (c) { return c[0] === o.channel; })) kcFilter.channel = o.channel;
      /* 2026-12-22 — 카테고리 표시명 '건기식' → '영양제' 변경: 저장된 옛 필터값 자동 이전 */
      if (o.category === '건기식') o.category = '영양제';
      if (o.category === 'all' || KC_CATS.indexOf(o.category) >= 0) kcFilter.category = o.category;
      if (typeof o.platform === 'string' && o.platform) kcFilter.platform = o.platform;
      if (KC_SORTS.some(function (s) { return s[0] === o.sort; })) kcFilter.sort = o.sort;
      if (kcFilter.big !== 'visit') kcFilter.visit = 'all';
      kcScrollTop = Math.max(0, Number(o.scroll) || 0);
      kcBarScroll = Math.max(0, Number(o.bar) || 0);
    } catch (e) { /* 무시 */ }
  }
  function kcFilterSave() {
    try {
      window.localStorage.setItem(KC_FILTER_KEY, JSON.stringify({
        big: kcFilter.big, date: kcFilter.date, visit: kcFilter.visit, channel: kcFilter.channel,
        category: kcFilter.category, platform: kcFilter.platform, sort: kcFilter.sort,
        scroll: Math.round(kcScrollTop || 0), bar: Math.round(kcBarScroll || 0)
      }));
    } catch (e) { /* 무시 */ }
  }
  function kcScrollSaveSoon() {
    if (kcScrollT) return;
    kcScrollT = window.setTimeout(function () { kcScrollT = 0; kcFilterSave(); }, 180);
  }
  function kcScrollBind() {
    if (kcScrollBound) return;
    kcScrollBound = true;
    ['ow-side-body', 'kk-pop-body'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('scroll', function () {
        if (kkPopKind !== 'work-camp') return;
        kcScrollTop = el.scrollTop;
        kcScrollSaveSoon();
      }, { passive: true });
    });
  }

  function kcLocalGet(prefix, key) {
    try { return window.localStorage.getItem(prefix + key) === '1'; } catch (e) { return false; }
  }
  function kcLocalSet(prefix, key, on) {
    try {
      if (on) window.localStorage.setItem(prefix + key, '1');
      else window.localStorage.removeItem(prefix + key);
    } catch (e) { /* 무시 */ }
  }
  function kcItemByKey(key) {
    for (var i = 0; i < kcAll.length; i++) if (kcAll[i].key === key) return kcAll[i];
    return null;
  }
  function kcNum(v) { return (typeof v === 'number' && isFinite(v)) ? v : null; }

  function kcNormalizeItem(it, fallbackSiteName) {
    if (!it || !it.key) return null;
    var chans = it.channels;
    if (typeof chans === 'string') chans = chans.split(',');
    if (!Array.isArray(chans)) chans = [];
    chans = chans.filter(function (c) { return !!KC_CH_NAME[c]; });
    return {
      key: String(it.key),
      site: String(it.site || ''),
      siteName: String(it.siteName || fallbackSiteName || it.site || ''),
      title: String(it.title || ''),
      offer: String(it.offer || ''),
      price: String(it.price || ''),
      big: (it.big === 'visit' || it.big === 'purchase') ? it.big : 'delivery',
      visitKind: String(it.visitKind || ''),
      region: String(it.region || ''),
      channels: chans,
      category: (KC_CATS.indexOf(it.category) >= 0) ? it.category : '기타',
      applicants: kcNum(it.applicants),
      recruit: kcNum(it.recruit),
      deadline: String(it.deadline || ''),
      day: (it.day === 'D1') ? 'D1' : 'D0',
      url: String(it.url || ''),
      reqs: (it.reqs && typeof it.reqs === 'object') ? it.reqs : null,
      conditions: Array.isArray(it.conditions) ? it.conditions.map(String) : []
    };
  }

  function kcApplyData(main, extra) {
    kcData = main || null;
    kcExtra = extra || null;
    var sites = [];
    var order = {};
    var names = {};
    (main && main.sites ? main.sites : []).forEach(function (s, i) {
      sites.push({ id: s.id, name: s.name || s.id });
      order[s.id] = i;
      names[s.id] = s.name || s.id;
    });
    var seen = {};
    kcAll = [];
    kcLimit = KC_PAGE;
    function addAll(src, extraFlag) {
      if (!src || !Array.isArray(src.items)) return;
      src.items.forEach(function (raw) {
        var it = kcNormalizeItem(raw, names[raw.site]);
        if (!it || seen[it.key]) return;
        seen[it.key] = 1;
        if (it.big === 'visit' && it.visitKind !== 'busan' && it.visitKind !== 'stay') return;
        kcAll.push(it);
      });
    }
    addAll(main, false);
    addAll(extra, true);
    (extra && extra.sites ? extra.sites : []).forEach(function (s) {
      if (!s || !s.id || order[s.id] !== undefined) return;
      sites.push({ id: s.id, name: s.name || s.id });
      order[s.id] = sites.length - 1;
      names[s.id] = s.name || s.id;
    });
    kcSites = sites;
    kcSiteOrder = order;
    /* 저장해 둔 플랫폼(사이트)이 지금 수집분에 없으면 '전체'로 */
    if (kcFilter.platform !== 'all' && kcSiteOrder[kcFilter.platform] === undefined) { kcFilter.platform = 'all'; kcFilterSave(); }
    kcAll.sort(function (a, b) {
      var oa = (order[a.site] === undefined ? 999 : order[a.site]);
      var ob = (order[b.site] === undefined ? 999 : order[b.site]);
      if (oa !== ob) return oa - ob;
      if (a.day !== b.day) return a.day === 'D0' ? -1 : 1;
      return a.title < b.title ? -1 : (a.title > b.title ? 1 : 0);
    });
  }

  function kcLoad(force) {
    if (kcLoading) return;
    kcLoading = true;
    kcRequested = true;
    kcErr = '';
    if (force) kcLoaded = false;
    if (kkPopKind === 'work-camp') { try { kkPopRender(); } catch (e0) { /* 무시 */ } }
    var t = Date.now();
    var p1 = fetch('data/campaigns.json?t=' + t, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
    var p2 = fetch('data/campaigns_extra.json?t=' + t, { cache: 'no-store' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).catch(function () { return null; });
    Promise.all([p1, p2]).then(function (res) {
      kcApplyData(res[0], res[1]);
      kcLoading = false;
      kcLoaded = true;
      if (kkPopKind === 'work-camp') { try { kkPopRender(); } catch (e1) { /* 무시 */ } }
    }).catch(function (e) {
      kcLoading = false;
      kcErr = String((e && e.message) || e || 'error');
      if (kkPopKind === 'work-camp') { try { kkPopRender(); } catch (e2) { /* 무시 */ } }
    });
  }

  function kcMatch(it, f) {
    if (kcLocalGet(KC_HIDDEN_PREFIX, it.key)) return false;
    if (it.big === 'visit' && it.visitKind !== 'busan' && it.visitKind !== 'stay') return false;
    if (f.big !== 'all' && it.big !== f.big) return false;
    if (f.big === 'visit' && f.visit !== 'all' && it.visitKind !== f.visit) return false;
    if (f.date !== 'all' && it.day !== f.date) return false;
    if (f.channel !== 'all' && it.channels.indexOf(f.channel) < 0) return false;
    if (f.category !== 'all' && it.category !== f.category) return false;
    if (f.platform !== 'all' && it.site !== f.platform) return false;
    return true;
  }

  function kcApplicants(v) { return v === null ? 1e9 : v; }

  function kcSortList(list) {
    var s = kcFilter.sort;
    var arr = list.slice();
    if (s === 'deadline') {
      arr.sort(function (a, b) {
        if (a.day !== b.day) return a.day === 'D0' ? -1 : 1;
        return kcApplicants(a.applicants) - kcApplicants(b.applicants);
      });
    } else if (s === 'site') {
      arr.sort(function (a, b) {
        var oa = kcSiteOrder[a.site] === undefined ? 999 : kcSiteOrder[a.site];
        var ob = kcSiteOrder[b.site] === undefined ? 999 : kcSiteOrder[b.site];
        if (oa !== ob) return oa - ob;
        return kcApplicants(a.applicants) - kcApplicants(b.applicants);
      });
    } else if (s === 'new') {
      arr.sort(function (a, b) { return a.key < b.key ? 1 : (a.key > b.key ? -1 : 0); });
    } else {
      arr.sort(function (a, b) {
        var d = kcApplicants(a.applicants) - kcApplicants(b.applicants);
        if (d !== 0) return d;
        var oa = kcSiteOrder[a.site] === undefined ? 999 : kcSiteOrder[a.site];
        var ob = kcSiteOrder[b.site] === undefined ? 999 : kcSiteOrder[b.site];
        if (oa !== ob) return oa - ob;
        return a.title < b.title ? -1 : (a.title > b.title ? 1 : 0);
      });
    }
    return arr;
  }

  function kcCountBig(f) {
    var c = { all: 0, delivery: 0, visit: 0, purchase: 0 };
    for (var i = 0; i < kcAll.length; i++) {
      var it = kcAll[i];
      var f2 = { big: 'all', date: f.date, visit: 'all', channel: f.channel, category: f.category, platform: f.platform };
      if (!kcMatch(it, f2)) continue;
      c.all++;
      if (c[it.big] !== undefined) c[it.big]++;
    }
    return c;
  }

  function kcDdLabel(dd) {
    return { date: '날짜', visit: '지역', channel: '채널', category: '카테고리', platform: '플랫폼', sort: '정렬' }[dd] || dd;
  }
  function kcDdBase(dd) {
    if (dd === 'date') return KC_DAYS;
    if (dd === 'visit') return KC_VISIT;
    if (dd === 'channel') return KC_CHANNELS;
    if (dd === 'category') return [['all', '전체']].concat(KC_CATS.map(function (c) { return [c, c]; }));
    if (dd === 'sort') return KC_SORTS;
    if (dd === 'platform') return [['all', '전체']].concat(kcSites.map(function (s) { return [s.id, s.name]; }));
    return [];
  }
  /* 옵션마다 지금 대분류·다른 필터 기준 건수 (그 드롭다운 자체 값은 빼고 셈) */
  function kcDdOptions(dd) {
    var base = kcDdBase(dd);
    if (dd === 'sort') return base.map(function (o) { return { value: o[0], label: o[1] }; });
    return base.map(function (o) {
      var f = { big: kcFilter.big, date: kcFilter.date, visit: kcFilter.visit, channel: kcFilter.channel, category: kcFilter.category, platform: kcFilter.platform };
      f[dd] = o[0];
      var n = 0;
      for (var i = 0; i < kcAll.length; i++) if (kcMatch(kcAll[i], f)) n++;
      return { value: o[0], label: o[1], count: n, dot: (dd === 'channel' && o[0] !== 'all') ? ('ch-' + o[0]) : '' };
    });
  }
  function kcDdCur(dd) {
    var opts = kcDdOptions(dd);
    for (var i = 0; i < opts.length; i++) if (opts[i].value === kcFilter[dd]) return opts[i];
    return opts[0] || { value: 'all', label: '전체' };
  }

  function kcDdHtml(dd) {
    var val = kcFilter[dd];
    var on = kcOpenDD === dd;
    var cur = kcDdCur(dd);
    return '<button type="button" class="kc-dd' + (on ? ' on' : '') + (val !== 'all' && dd !== 'sort' ? ' set' : '') + '"'
      + ' data-camp="dd" data-dd="' + dd + '" aria-haspopup="listbox" aria-expanded="' + (on ? 'true' : 'false') + '">'
      + '<span class="kc-dd-l">' + esc(kcDdLabel(dd)) + '</span>'
      + '<span class="kc-dd-v"><b class="kc-dd-t">' + esc(cur.label) + '</b>'
      + (typeof cur.count === 'number' ? '<em class="kc-dd-n">' + cur.count + '</em>' : '')
      + '</span>'
      + '</button>';
  }

  /* 메뉴는 가로 스크롤 컨테이너 밖(body 끝)에 fixed로 띄워 어느 버튼에서도 잘리지 않게 */
  function kcDdLayer() {
    var el = null;
    try { el = document.getElementById('kc-dd-pop'); } catch (e) { el = null; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'kc-dd-pop';
      el.className = 'kc-dd-pop';
      el.hidden = true;
      document.body.appendChild(el);
    }
    return el;
  }
  function kcDdPaint() {
    var layer = kcDdLayer();
    if (!kcOpenDD || kkPopKind !== 'work-camp') { layer.hidden = true; layer.innerHTML = ''; return; }
    var dd = kcOpenDD;
    var cur = kcFilter[dd];
    var opts = kcDdOptions(dd);
    var html = '<div class="kc-dd-back" data-camp="ddback"></div>';
    html += '<div class="kc-dd-menu" role="listbox" aria-label="' + esc(kcDdLabel(dd)) + '">';
    opts.forEach(function (o) {
      var on = o.value === cur;
      html += '<button type="button" class="kc-dd-opt' + (on ? ' on' : '') + '" role="option" aria-selected="' + (on ? 'true' : 'false') + '"'
        + ' data-camp="opt" data-dd="' + dd + '" data-val="' + esc(o.value) + '">'
        + (o.dot ? '<i class="kc-dd-dot ' + o.dot + '"></i>' : '')
        + '<span class="kc-dd-opt-l">' + esc(o.label) + '</span>'
        + (typeof o.count === 'number' ? '<span class="kc-dd-opt-n">' + o.count + '</span>' : '')
        + '</button>';
    });
    html += '</div>';
    layer.innerHTML = html;
    layer.hidden = false;
    kcDdPosition();
  }
  function kcDdPosition() {
    var layer = null;
    try { layer = document.getElementById('kc-dd-pop'); } catch (e) { layer = null; }
    if (!layer || layer.hidden) return;
    var menu = layer.querySelector('.kc-dd-menu');
    var anchor = document.querySelector('.kc-dd[data-dd="' + kcOpenDD + '"]');
    if (!menu || !anchor) { layer.hidden = true; return; }
    var vw = window.innerWidth || document.documentElement.clientWidth || 360;
    var vh = window.innerHeight || document.documentElement.clientHeight || 640;
    menu.style.maxWidth = Math.max(140, Math.min(300, vw - 16)) + 'px';
    var ar = anchor.getBoundingClientRect();
    var mw = menu.offsetWidth, mh = menu.offsetHeight;
    var left = ar.left;
    if (left + mw > vw - 8) left = vw - 8 - mw;
    if (left < 8) left = 8;
    var top = ar.bottom + 6;
    if (top + mh > vh - 8 && ar.top - 6 - mh >= 8) top = ar.top - 6 - mh;
    if (top + mh > vh - 8) top = Math.max(8, vh - 8 - mh);
    menu.style.left = Math.round(left) + 'px';
    menu.style.top = Math.round(top) + 'px';
  }

  /* 열린 드롭다운 표시(버튼 on/aria)와 메뉴만 맞춰요 — 목록은 다시 그리지 않아 스크롤이 안 튀어요 */
  function kcSyncDdUi() {
    try {
      var btns = document.querySelectorAll('.kc-dd[data-dd]');
      for (var i = 0; i < btns.length; i++) {
        var on = !!kcOpenDD && btns[i].getAttribute('data-dd') === kcOpenDD;
        btns[i].classList.toggle('on', on);
        btns[i].setAttribute('aria-expanded', on ? 'true' : 'false');
      }
    } catch (e) { /* 무시 */ }
    kcDdPaint();
  }
  /* PC 마우스로 가로 필터 바를 잡고 좌우로 끌어 스크롤 (터치는 기존처럼 브라우저 스크롤 그대로) */
  var kcDragJust = false, kcDragClearT = 0;
  function kcDragBind(bar) {
    bar.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (bar.scrollWidth <= bar.clientWidth + 1) return;
      var st = { x: e.clientX, left: bar.scrollLeft, moved: false, pid: e.pointerId };
      function kcMove(ev) {
        if (ev.pointerId !== st.pid) return;
        var dx = ev.clientX - st.x;
        if (!st.moved) {
          if (Math.abs(dx) < 5) return;
          st.moved = true;
          bar.classList.add('dragging');
          try { document.body.classList.add('kc-dragging'); } catch (e0) { /* 무시 */ }
        }
        if (ev.cancelable) ev.preventDefault();
        bar.scrollLeft = st.left - dx;
      }
      function kcEnd(ev) {
        if (ev && ev.pointerId !== undefined && ev.pointerId !== st.pid) return;
        window.removeEventListener('pointermove', kcMove);
        window.removeEventListener('pointerup', kcEnd);
        window.removeEventListener('pointercancel', kcEnd);
        bar.classList.remove('dragging');
        try { document.body.classList.remove('kc-dragging'); } catch (e1) { /* 무시 */ }
        if (st.moved) {
          kcDragJust = true;
          if (kcDragClearT) window.clearTimeout(kcDragClearT);
          kcDragClearT = window.setTimeout(function () { kcDragJust = false; kcDragClearT = 0; }, 300);
        }
      }
      window.addEventListener('pointermove', kcMove, { passive: false });
      window.addEventListener('pointerup', kcEnd);
      window.addEventListener('pointercancel', kcEnd);
    });
  }
  /* 체험단 화면을 다시 그린 뒤 — 가로 필터 바 스크롤·목록 스크롤·열린 메뉴를 되살려요 */
  function kcAfterRender() {
    var host = kkPopHost();
    if (!host || !host.body) return;
    var bar = host.body.querySelector('.kc-filters');
    if (bar) {
      if (kcBarScroll > 0) bar.scrollLeft = kcBarScroll;
      bar.addEventListener('scroll', function () {
        kcBarScroll = bar.scrollLeft;
        kcScrollSaveSoon();
      }, { passive: true });
      kcDragBind(bar);
    }
    if (kcRestoreScroll && kcLoaded) { host.body.scrollTop = kcScrollTop || 0; kcRestoreScroll = false; }
    kcScrollBind();
    kcDdPaint();
  }
  /* 메뉴 뒤 투명 배경 탭 — 같은 버튼이면 닫기, 다른 버튼이면 그 메뉴로 바로 전환, 바깥이면 닫기 */
  function kcBackdropTap(x, y) {
    if (!kcOpenDD) return;
    var btns = document.querySelectorAll('.kc-dd[data-dd]');
    for (var i = 0; i < btns.length; i++) {
      var r = btns[i].getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        var dd = btns[i].getAttribute('data-dd');
        if (dd === kcOpenDD) { kcCloseOverlay(); return; }
        kcOpenDd(dd);
        return;
      }
    }
    kcCloseOverlay();
  }

  function kcFilterGridHtml() {
    var visit = kcFilter.big === 'visit';
    var html = '<div class="kc-filters">';
    html += kcDdHtml('date');
    if (visit) html += kcDdHtml('visit');
    html += kcDdHtml('channel');
    html += kcDdHtml('category');
    html += kcDdHtml('platform');
    html += kcDdHtml('sort');
    html += '</div>';
    return html;
  }

  function kcCardHtml(it) {
    var done = kcLocalGet(KC_DONE_PREFIX, it.key);
    var open = kcDetailKey === it.key;
    var ap = it.applicants === null ? '-' : String(it.applicants);
    var rc = it.recruit === null ? '-' : String(it.recruit);
    var html = '<div class="kc-card' + (done ? ' done' : '') + (open ? ' open' : '') + '" role="button" tabindex="0" data-camp="card" data-key="' + esc(it.key) + '" aria-expanded="' + (open ? 'true' : 'false') + '">';
    html += '<div class="kc-card-top"><span class="kc-site">' + esc(it.siteName) + '</span>'
      + '<span class="kc-card-acts">'
      + (it.url ? '<a class="kc-open-mini" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer" data-camp="openlink">열기</a>' : '')
      + '<button type="button" class="kc-hide" data-camp="hide" data-key="' + esc(it.key) + '" aria-label="숨기기">×</button></span></div>';
    html += '<div class="kc-title">' + esc(it.title || it.offer) + '</div>';
    if (it.offer) html += '<div class="kc-offer">' + esc(it.offer) + '</div>';
    html += '<div class="kc-badges">';
    html += '<span class="kc-b kc-appl">' + esc(ap) + '/' + esc(rc) + '</span>';
    html += '<span class="kc-b kc-big ' + it.big + '">' + esc(KC_BIG_NAME[it.big] || it.big) + '</span>';
    (it.channels || []).forEach(function (c) { html += '<span class="kc-b kc-ch">' + esc(KC_CH_NAME[c] || c) + '</span>'; });
    html += '<span class="kc-b kc-cat">' + esc(it.category) + '</span>';
    if (it.price) html += '<span class="kc-b kc-price">' + esc(it.price) + '</span>';
    html += '<span class="kc-b kc-dday ' + (it.day === 'D0' ? 'd0' : 'd1') + '">' + (it.day === 'D0' ? '오늘 마감' : '내일 마감') + '</span>';
    if (done) html += '<span class="kc-b kc-done-b">신청 완료</span>';
    html += '</div>';
    if (open) html += kcDetailHtml(it);
    html += '</div>';
    return html;
  }

  function kcDdayText(it) {
    var d = String(it.deadline || '').slice(0, 10);
    var md = d.length === 10 ? (d.slice(5, 7).replace(/^0/, '') + '.' + d.slice(8, 10)) : '';
    return (it.day === 'D0' ? '오늘 마감' : '내일 마감') + (md ? ' · ' + md : '');
  }

  function kcReqsLines(it) {
    var r = it.reqs || {};
    var out = [];
    if (r.chars) out.push('글자수 ' + r.chars);
    if (r.photos) out.push('사진 ' + r.photos);
    if (r.video) out.push(r.video === '필수' ? '동영상 필수' : ('동영상 ' + r.video));
    if (r.gif) out.push('GIF 포함');
    return out;
  }

  /* 카드를 누르면 카드 안에서 아래로 펼쳐지는 상세(조건 배지 포함) */
  function kcDetailHtml(it) {
    var html = '<div class="kc-inline" role="region" aria-label="체험단 상세">';
    html += '<dl class="kc-rows">';
    if (it.offer) html += '<div><dt>제공내역</dt><dd>' + esc(it.offer) + '</dd></div>';
    html += '<div><dt>분류</dt><dd>' + esc(KC_BIG_NAME[it.big] || it.big) + (it.price ? ' · ' + esc(it.price) : '') + '</dd></div>';
    html += '<div><dt>채널</dt><dd>' + esc((it.channels || []).map(function (c) { return KC_CH_NAME[c] || c; }).join(' · ') || '-') + '</dd></div>';
    html += '<div><dt>카테고리</dt><dd>' + esc(it.category) + '</dd></div>';
    if (it.region) html += '<div><dt>지역</dt><dd>' + esc(it.region) + '</dd></div>';
    html += '<div><dt>마감</dt><dd>' + esc(kcDdayText(it)) + (it.deadline && it.deadline.length >= 16 ? ' ' + esc(it.deadline.slice(11, 16) + '까지') : '') + '</dd></div>';
    html += '</dl>';
    var rl = kcReqsLines(it);
    var extra = (it.conditions || []).filter(function (c) {
      var cc = String(c).replace(/\s+/g, '');
      if (!cc) return false;
      var r = it.reqs || {};
      if (r.chars && cc === String(r.chars).replace(/\s+/g, '')) return false;
      if (r.photos && cc === String('사진 ' + r.photos).replace(/\s+/g, '')) return false;
      if (r.video && cc === String('동영상 ' + r.video).replace(/\s+/g, '')) return false;
      return true;
    });
    if (rl.length || extra.length) {
      html += '<div class="kc-sec"><h4>조건</h4><ul class="kc-conds">';
      rl.forEach(function (line) {
        var k = line.indexOf('글자수') === 0 ? ' req-chars' : (line.indexOf('사진') === 0 ? ' req-photo' : (line.indexOf('동영상') === 0 ? ' req-video' : ' req-gif'));
        html += '<li class="kc-cond req' + k + '">' + esc(line) + '</li>';
      });
      extra.forEach(function (line) { html += '<li class="kc-cond">' + esc(line) + '</li>'; });
      html += '</ul></div>';
    }
    html += '</div>';
    return html;
  }

  function kcPageHtml() {
    if (!kcLoaded && !kcLoading && !kcRequested) kcLoad(false);
    var root = '<div class="kc-root">';
    if (!kcLoaded) {
      root += '<div class="kc-empty">' + (kcErr ? '불러오지 못했어요' : '불러오는 중…') + '</div>';
      if (kcErr && !kcLoading) root += '<button type="button" class="kc-refresh kc-retry" data-camp="refresh" aria-label="새로고침"><span aria-hidden="true">↻</span></button>';
      root += '</div>';
      return root;
    }
    var fBigAll = { big: 'all', date: kcFilter.date, visit: 'all', channel: kcFilter.channel, category: kcFilter.category, platform: kcFilter.platform };
    var counts = kcCountBig(fBigAll);
    var tabs = [['all', '전체'], ['delivery', '배송형'], ['visit', '방문형'], ['purchase', '구매형']];
    root += '<div class="kc-tabs">';
    tabs.forEach(function (t) {
      root += '<button type="button" class="kc-tab' + (kcFilter.big === t[0] ? ' on' : '') + '" data-camp="sub" data-big="' + t[0] + '">'
        + esc(t[1]) + '<em>' + counts[t[0]] + '</em></button>';
    });
    root += '<button type="button" class="kc-refresh" data-camp="refresh" aria-label="새로고침"><span aria-hidden="true">↻</span></button>';
    root += '</div>';
    root += kcFilterGridHtml();
    var list = kcAll.filter(function (it) { return kcMatch(it, kcFilter); });
    list = kcSortList(list);
    /* 펼쳐 둔 카드가 20개 밖이면 그 카드까지 보이도록 20 단위로 끌어올려요 */
    if (kcDetailKey) {
      for (var di = 0; di < list.length; di++) {
        if (list[di].key === kcDetailKey) {
          if (di >= kcLimit) kcLimit = Math.ceil((di + 1) / KC_PAGE) * KC_PAGE;
          break;
        }
      }
    }
    if (!list.length) {
      root += '<div class="kc-empty">조건에 맞는 체험단이 없어요</div>';
    } else {
      var shown = list.slice(0, kcLimit);
      root += '<div class="kc-list">';
      shown.forEach(function (it) { root += kcCardHtml(it); });
      root += '</div>';
      if (shown.length < list.length) {
        root += '<button type="button" class="kc-more" data-camp="more">더보기<em>' + shown.length + ' / ' + list.length + '</em></button>';
      }
    }
    root += '</div>';
    return root;
  }

  /* 열린 것(드롭다운 메뉴 · 펼친 카드) 하나만 닫기 — 히스토리 칸이 있으면 같이 걷어내요 */
  function kcCloseOverlay() {
    var had = !!(kcOpenDD || kcDetailKey);
    var hadDetail = !!kcDetailKey;
    kcOpenDD = '';
    kcDetailKey = '';
    kcSyncDdUi();
    if (hadDetail && kkPopKind === 'work-camp') { try { kkPopRender(); } catch (e1) { /* 무시 */ } }
    if (had && kcHistPushed) {
      kcHistPushed = false;
      pendingPop++;
      try { window.history.back(); } catch (e2) { pendingPop--; }
    } else {
      kcHistPushed = false;
    }
  }
  function kcOpenDd(name) {
    if (kcOpenDD === name) { kcCloseOverlay(); return; }
    if (kcDetailKey) { kcDetailKey = ''; try { kkPopRender(); } catch (e0) { /* 무시 */ } }
    kcOpenDD = name;
    if (!kcHistPushed) {
      kcHistPushed = true;
      try { window.history.pushState({ keroCamp: 1 }, ''); } catch (e) { /* 무시 */ }
    }
    /* 가로 슬라이드 바에서 잘려 있으면 보이게 살짝 밀어 준 뒤 메뉴를 띄워요 */
    try {
      var anchor = document.querySelector('.kc-dd[data-dd="' + name + '"]');
      var bar = anchor && anchor.parentNode && anchor.parentNode.classList && anchor.parentNode.classList.contains('kc-filters') ? anchor.parentNode : null;
      if (anchor && bar) {
        var br = bar.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
        if (ar.left < br.left + 4) bar.scrollLeft -= (br.left + 6 - ar.left);
        else if (ar.right > br.right - 4) bar.scrollLeft += (ar.right - br.right + 6);
        kcBarScroll = bar.scrollLeft;
      }
    } catch (eS) { /* 무시 */ }
    kcSyncDdUi();
  }
  /* 카드 아코디언 — 같은 카드를 다시 누르면 접히고, 다른 카드를 누르면 그 카드만 펼쳐요 */
  function kcOpenDetail(key) {
    if (kcOpenDD) { kcOpenDD = ''; kcSyncDdUi(); }
    if (kcDetailKey === key) { kcCloseOverlay(); return; }
    kcDetailKey = key;
    if (!kcHistPushed) {
      kcHistPushed = true;
      try { window.history.pushState({ keroCamp: 1 }, ''); } catch (e) { /* 무시 */ }
    }
    try { kkPopRender(); } catch (e) { /* 무시 */ }
  }
  /* 휴대폰 뒤로가기(popstate) — 열린 팝업/드롭다운만 닫아요 */
  function kcBackClose() {
    if (!kcOpenDD && !kcDetailKey) return false;
    var hadDetail = !!kcDetailKey;
    kcOpenDD = '';
    kcDetailKey = '';
    kcHistPushed = false;
    kcSyncDdUi();
    if (hadDetail && kkPopKind === 'work-camp') { try { kkPopRender(); } catch (e) { /* 무시 */ } }
    return true;
  }
  /* 체험단 탭을 닫거나 다른 탭으로 갈 때 — 열린 상세·드롭다운 정리 */
  function kcOnPopClose() {
    var had = !!(kcOpenDD || kcDetailKey);
    kcOpenDD = '';
    kcDetailKey = '';
    kcSyncDdUi();
    kcFilterSave();
    if (had && kcHistPushed) {
      kcHistPushed = false;
      pendingPop++;
      try { window.history.back(); } catch (e) { pendingPop--; }
    } else {
      kcHistPushed = false;
    }
  }
  /* × 숨김을 Gist에도 조용히 올려요 — 토큰·Gist가 연결돼 있을 때만 1.8초 뒤 자동 저장 (연결 안 됐으면 아무것도 안 함) */
  var kcGistT = 0;
  function kcGistSyncSoon() {
    if (!gistOn()) return;
    if (kcGistT) window.clearTimeout(kcGistT);
    kcGistT = window.setTimeout(function () {
      kcGistT = 0;
      if (!gistOn()) return;
      try { gistPushLatest(true); } catch (e) { /* 무시 */ }
    }, 1800);
  }
  function kcHide(key) {
    kcLocalSet(KC_HIDDEN_PREFIX, key, true);
    if (kcDetailKey === key) kcDetailKey = '';
    if (kcOpenDD) { kcOpenDD = ''; kcSyncDdUi(); }
    try { toast('숨겼어요'); } catch (e) { /* 무시 */ }
    try { kkPopRender(); } catch (e2) { /* 무시 */ }
    try { kcGistSyncSoon(); } catch (e3) { /* 무시 */ }
  }

  /* 드래그 직후의 click 한 번만 막아요 — 드롭다운이 잘못 열리지 않게 */
  document.addEventListener('click', function (e) {
    if (!kcDragJust) return;
    kcDragJust = false;
    if (kcDragClearT) { window.clearTimeout(kcDragClearT); kcDragClearT = 0; }
    e.stopPropagation();
    e.preventDefault();
  }, true);

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-camp]') : null;
    if (!el) {
      if (kcOpenDD && kkPopKind === 'work-camp') kcCloseOverlay();
      return;
    }
    var act = el.getAttribute('data-camp');
    if (act === 'ddback') { kcBackdropTap(Number(e.clientX) || 0, Number(e.clientY) || 0); return; }
    if (act === 'openlink') { e.stopPropagation(); return; }
    if (act === 'sub') {
      kcFilter.big = el.getAttribute('data-big') || 'all';
      if (kcFilter.big !== 'visit') kcFilter.visit = 'all';
      kcOpenDD = '';
      kcLimit = KC_PAGE;
      kcFilterSave();
      if (kcHistPushed) { kcHistPushed = false; pendingPop++; try { window.history.back(); } catch (e0) { pendingPop--; } }
      try { kkPopRender(); } catch (e1) { /* 무시 */ }
      return;
    }
    if (act === 'dd') { kcOpenDd(el.getAttribute('data-dd')); return; }
    if (act === 'opt') {
      var dd = el.getAttribute('data-dd');
      if (dd && kcFilter.hasOwnProperty(dd)) kcFilter[dd] = el.getAttribute('data-val') || 'all';
      kcLimit = KC_PAGE;
      kcFilterSave();
      kcCloseOverlay();
      try { kkPopRender(); } catch (e3) { /* 무시 */ }
      return;
    }
    if (act === 'more') {
      kcLimit += KC_PAGE;
      try { kkPopRender(); } catch (e4) { /* 무시 */ }
      return;
    }
    if (act === 'hide') { e.stopPropagation(); kcHide(el.getAttribute('data-key')); return; }
    if (act === 'card') {
      if (e.target && e.target.closest && e.target.closest('.kc-inline')) return;
      kcOpenDetail(el.getAttribute('data-key'));
      return;
    }
    if (act === 'refresh') { kcLoad(true); return; }
  });
  window.addEventListener('resize', function () { if (kcOpenDD) { try { kcDdPosition(); } catch (e) { /* 무시 */ } } });

  function kkPopBody(kind) {
    var KH = window.KH || {};
    /* 하우스 메뉴 */
    if (kind === 'ledger') {
      /* 맨 위 3칸(고정지출·구독 · 미납·채무 · 이번 달 예산) → 달력 → 합계·내역 */
      return '<div class="kk-ledger">'
        + ledgerTop3Html()
        + ledgerCalHtml(ledgerMonth)
        + '<div class="kk-ledger-body">' + ledgerInnerHtml(true, true) + '</div></div>';
    }
    if (kind === 'shop-want' || kind === 'shop-bought' || kind === 'shop-cons') {
      var tab = kind === 'shop-cons' ? 'cons' : (kind === 'shop-bought' ? 'bought' : 'want');
      return '<div class="kh-root kk-kh">' + (KH.shopPopHtml ? KH.shopPopHtml(tab) : '') + '</div>';
    }
    if (kind === 'challenge') return '<div class="ch-root kk-challenge">' + challengeInnerHtml() + '</div>';
    /* 2026-12-23 — 데일리 > 목표(구슬)·운세(사주·뽑기) */
    if (kind === 'goal') return '<div class="goal-wrap">' + goalTabInnerHtml() + '</div>';
    if (kind === 'fortune') return '<div class="fs-wrap">' + fortuneTabInnerHtml() + '</div>';
    if (kind === 'routine') return '<div class="rt-root kk-routine">' + routineTabHtml() + '</div>';
    if (kind === 'passport') return '<div class="kk-passport">' + passportPopHtml() + '</div>';
    if (kind === 'pt') {
      return '<div class="kk-pt">' + (KH.weightStatusHtml ? KH.weightStatusHtml() : '')
        + '<div class="kk-room-slot" data-room="2"></div></div>';
    }
    /* 2026-12-15 — 뷰티 맨 위에 체중 상태(PT)를 두고, 그 아래로 2번 방 전체 */
    if (kind === 'beauty') {
      return '<div class="kk-pt">' + (KH.weightStatusHtml ? KH.weightStatusHtml() : '')
        + '<div class="kk-room-slot" data-room="2"></div></div>';
    }
    if (kkRoomKind(kind)) return '<div class="kk-room-slot" data-room="' + kkRoomKind(kind).room + '"></div>';
    if (kind === 'wk-analysis:idea') return (KH.workIdeaHtml ? KH.workIdeaHtml('pending') : '');
    if (kind === 'wk-approved:idea') return (KH.workIdeaHtml ? KH.workIdeaHtml('accepted') : '');
    if (kind === 'wk-analysis:product' || kind === 'wk-analysis:seo') return (KH.workAnalysisHtml ? KH.workAnalysisHtml(kind.split(':')[1]) : '');
    if (kind === 'wk-approved:product' || kind === 'wk-approved:seo') return (KH.workApprovedCardsHtml ? KH.workApprovedCardsHtml(kind.split(':')[1]) : '');
    if (kind === 'brief') {
      var depts = null;
      try {
        if (KH.roomBriefDepts) {
          var l = KH.roomBriefDepts(currentRoom);
          if (l && l.length) depts = l;
        }
      } catch (e) { /* 무시 */ }
      return KH.briefHtml ? KH.briefHtml(depts) : '';
    }
    if (kind === 'work-tally') return '<div class="kh-work-drawer">' + (KH.workTallyHtml ? KH.workTallyHtml() : '') + '</div>';
    if (kind === 'work-sched') return uploadCalPageHtml();
    if (kind === 'work-camp') return kcPageHtml();
    if (kind === 'work-boss') return phraseTopHtml() + (KH.workBossHtml ? KH.workBossHtml() : '');
    if (kind === 'work-prompts') return promptsPageHtml();
    if (kind === 'wk-approval') return (KH.workApprovalHtml ? KH.workApprovalHtml() : '');
    if (kind === 'wk-review') return (KH.workReviewResultHtml ? KH.workReviewResultHtml() : '');
    if (kind === 'wk-approved') return (KH.workApprovedHtml ? KH.workApprovedHtml() : '');
    if (kind.indexOf('wk-done:') === 0) return (KH.workDoneHtml ? KH.workDoneHtml(kind.slice(8)) : '');
    if (kind.indexOf('wk-set:') === 0) return (kind === 'wk-set:idea' && KH.workIdeaSettingsHtml ? KH.workIdeaSettingsHtml() : (KH.workSetHtml ? KH.workSetHtml(kind.slice(7)) : ''));
    if (kind.indexOf('wk-stage:') === 0) return (KH.workDoneHtml ? KH.workDoneHtml(kind.slice(9)) : '');
    if (kind === 'work-set') return (KH.workSetHtml ? KH.workSetHtml('team') : '');
    if (kind === 'wk-examples') return (KH.workExamplesHtml ? KH.workExamplesHtml() : '');
    if (kind === 'work-alerts') {
      /* 2026-12-22 — 오피스 '메모' 탭은 없앴어요 · 남은 메모 칸만 소재 칸으로 보여 줘요 (알람 UI는 삭제) */
      var kkCards = {};
      var dogNote = kkWorkNoteByWords(['반려견']);
      (state.workNotes || []).forEach(function (n) {
        if (!n || n.hr) return;
        if (dogNote && n.id === dogNote.id) return;
        kkCards[n.id] = workNoteCardHtml(n, false);
      });
      var wnCard = '<div class="kk-alert-wrap">';
      workCardOrder().forEach(function (k) { if (kkCards[k]) wnCard += kkCards[k]; });
      wnCard += '</div>';
      return wnCard;
    }
    if (kind === 'work-dog') return (KH.workSourceHtml ? KH.workSourceHtml(kkEnsureNote('work-dog').id) : workNoteCardHtml(kkEnsureNote('work-dog'), true));
    if (kind === 'work-src') return '<div class="kk-alert-wrap"><div class="kk-alert-notes">' + workNoteCardHtml(kkEnsureNote('work-src'), false) + '</div></div>';
    if (kind === 'work-list') {
      /* 팝업 제목이 이미 '리스트'라 안의 제목 줄은 빼요 */
      return String(renderWorkList()).replace(/^<h2 class="sec-title">리스트<\/h2>/, '');
    }
    if (String(kind).indexOf('wn:') === 0) {
      var n = findById(state.workNotes || [], String(kind).slice(3));
      if (!n) return '';
      /* 예전 오피스 메모 탭에 있던 글 메모도 소재 칸에서 그대로 보이게 — 글이 있을 때만 위에 접어 둔 채로 */
      var wnTxt = String(n.text || '').trim() ? workNoteTextCardHtml(n) : '';
      return wnTxt + (KH.workSourceHtml ? KH.workSourceHtml(n.id) : workNoteCardHtml(n, true));
    }
    return '';
  }

  function kkMenuNavHtml() {
    var wing = wingNow();
    var cats = kkCats(wing);
    var byId = {};
    cats.forEach(function (c) { byId[c.id] = c; });
    var html = '';
    kkMenuOrder(wing, cats).forEach(function (id) {
      var c = byId[id];
      if (!c) return;
      html += '<div class="kkd-cat" data-cat="' + esc(c.id) + '">';
      if (c.big) {
        html += '<button type="button" class="kkd-item kkd-big" data-act="kk-pop" data-kind="' + esc(c.kind) + '"><b>' + esc(c.label) + '</b></button>';
      } else if (c.settings) {
        html += '<div class="kkd-cathead"><span>' + esc(c.label) + '</span></div>';
        html += '<div class="kkd-subs">';
        html += '<button type="button" class="kkd-item sub" data-act="set-decor">' + (KHdecor() ? '픽셀룸 꾸미기 끝' : '픽셀룸 꾸미기') + '</button>';
        if (KHdecor()) {
          html += '<button type="button" class="kkd-item sub" data-kh="po-tray-toggle">가구 서랍</button>'
            + '<button type="button" class="kkd-item sub" data-kh="po-box-add">부서 박스 추가</button>'
            + '<button type="button" class="kkd-item sub" data-kh="po-box-del">박스 지우기</button>';
        }
        html += '</div>';
      } else {
        if (c.kind) {
          html += '<button type="button" class="kkd-item kkd-cathead press" data-act="kk-pop" data-kind="' + esc(c.kind) + '"><span>' + esc(c.label) + '</span><i aria-hidden="true">›</i></button>';
        } else {
          html += '<div class="kkd-cathead"><span>' + esc(c.label) + '</span></div>';
        }
        if (c.subs && c.subs.length) {
          html += '<div class="kkd-subs">';
          c.subs.forEach(function (sub) {
            html += '<button type="button" class="kkd-item sub" data-act="kk-pop" data-kind="' + esc(sub.k) + '">' + esc(sub.t) + '</button>';
          });
          html += '</div>';
        }
      }
      html += '</div>';
    });
    return html;
  }
  function KHdecor() {
    try { return !!(window.KH && KH.decorOn && KH.decorOn()); } catch (e) { return false; }
  }

  function kkdPaint() {
    var listEl = $('#kkd-list');
    var navEl = $('#kkd-nav');
    if (!listEl || !navEl) return;
    var q = String(kkdQuery || '').trim();
    if (!q) {
      listEl.hidden = true;
      listEl.innerHTML = '';
      navEl.hidden = false;
      navEl.innerHTML = kkMenuNavHtml();
      return;
    }
    navEl.hidden = true;
    listEl.hidden = false;
    var rows = gsRows(q);
    var html = '';
    if (!rows.length) html = '<p class="gs-empty">찾는 기록이 없어요</p>';
    rows.forEach(function (r) {
      html += '<button type="button" class="gs-row" data-act="kkd-go" data-rid="' + esc(r.rid) + '" data-kind="' + esc(r.kind) + '"' + (r.open ? ' data-open="' + esc(r.open) + '"' : '') + '>'
        + '<span class="gs-room">' + esc(r.room) + '</span>'
        + '<span class="gs-main"><b>' + esc(r.text) + '</b>'
        + '<em>' + esc(r.kind) + (r.meta ? ' · ' + esc(r.meta) : '') + '</em></span>'
        + '<span class="gs-go" aria-hidden="true">›</span></button>';
    });
    listEl.innerHTML = html;
  }

  /* 카테고리를 꾹 눌러 순서를 바꿔요 (≡ 메뉴 안 · 저장은 Gist까지) */
  var kkCatDrag = null, kkCatMoved = false;
  document.addEventListener('pointerdown', function (e) {
    if (!kkMenuEl || kkMenuEl.hidden) return;
    if (!e.target.closest) return;
    if (e.target.closest('.kkd-top') || e.target.closest('.kkd-list')) return;
    var cat = e.target.closest('.kkd-cat');
    if (!cat) return;
    kkCatMoved = false;
    kkCatDrag = {
      el: cat, x: e.clientX, y: e.clientY, active: false,
      timer: window.setTimeout(function () {
        if (!kkCatDrag) return;
        kkCatDrag.active = true;
        cat.classList.add('dragging');
        try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) { /* 무시 */ }
      }, 350)
    };
  });
  document.addEventListener('pointermove', function (e) {
    if (!kkCatDrag) return;
    var d = kkCatDrag;
    if (!d.active) {
      if (Math.abs(e.clientY - d.y) > 9 || Math.abs(e.clientX - d.x) > 9) {
        window.clearTimeout(d.timer);
        kkCatDrag = null;
      }
      return;
    }
    if (e.cancelable) e.preventDefault();
    kkCatMoved = true;
    var nav = d.el.parentNode;
    if (!nav) return;
    var cats = Array.prototype.slice.call(nav.querySelectorAll('.kkd-cat'));
    var target = null;
    cats.forEach(function (c) {
      if (c === d.el) return;
      var r = c.getBoundingClientRect();
      if (e.clientY >= r.top && e.clientY <= r.bottom) target = { el: c, after: e.clientY > r.top + r.height / 2 };
    });
    if (target) {
      if (target.after) nav.insertBefore(d.el, target.el.nextSibling);
      else nav.insertBefore(d.el, target.el);
    }
  }, { passive: false });
  function kkCatDragEnd() {
    if (!kkCatDrag) return;
    var d = kkCatDrag;
    window.clearTimeout(d.timer);
    kkCatDrag = null;
    d.el.classList.remove('dragging');
    if (!d.active) return;
    var nav = d.el.parentNode;
    if (!nav) return;
    var ids = Array.prototype.slice.call(nav.querySelectorAll('.kkd-cat')).map(function (c) { return c.getAttribute('data-cat'); });
    kkMenuSaveOrder(wingNow(), ids);
  }
  document.addEventListener('pointerup', kkCatDragEnd);
  document.addEventListener('pointercancel', kkCatDragEnd);
  /* 끌어 옮긴 뒤에는 누르기를 삼켜요 */
  document.addEventListener('click', function (e) {
    if (!kkCatMoved) return;
    kkCatMoved = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  function kkMenuOpen() {
    if (!kkMenuEl) kkMenuEl = $('#kk-drawer');
    if (!kkMenuEl) return;
    kkMenuEl.hidden = false;
    document.body.style.overflow = 'hidden';
    kkdQuery = '';
    var inp = $('#kkd-input');
    if (inp) inp.value = '';
    kkdPaint();
  }
  function kkMenuClose() {
    if (!kkMenuEl) kkMenuEl = $('#kk-drawer');
    if (kkMenuEl) kkMenuEl.hidden = true;
    document.body.style.overflow = (sheet && !sheet.hidden) ? 'hidden' : '';
  }
  function kkMenuToggle() {
    if (!kkMenuEl) kkMenuEl = $('#kk-drawer');
    if (kkMenuEl && !kkMenuEl.hidden) kkMenuClose();
    else kkMenuOpen();
  }

  /* 팝업이 들어갈 자리 — 오피스 탭이면 3번 영역, 아니면 모달 */
  function kkPopHost() {
    /* 하우스·오피스 모두 오른쪽 고정 팝업칸(3번 영역)을 써요 */
    var inOffice = (document.body.getAttribute('data-view') === 'home');
    if (inOffice) {
      var side = $('#ow-side');
      if (side) return { root: side, title: $('#ow-side-title'), body: $('#ow-side-body'), inline: true };
    }
    var ov = $('#kk-pop');
    if (ov) return { root: ov, title: $('#kk-pop-title'), body: $('#kk-pop-body'), inline: false };
    return null;
  }

  /* 팝업·창 크기가 바뀌면 픽셀 도면도 새 폭에 맞춰 다시 그려요 */
  var owPaintTimer = null;
  function owPaintSoon() {
    if (owPaintTimer) window.clearTimeout(owPaintTimer);
    owPaintTimer = window.setTimeout(function () {
      owPaintTimer = null;
      try { if (window.KH && KH.paintOfficeFloor) KH.paintOfficeFloor(); } catch (e) { /* 무시 */ }
    }, 140);
  }
  window.addEventListener('resize', owPaintSoon);
  document.addEventListener('orientationchange', owPaintSoon);

  var popPainting = false;
  function kkPopRender() {
    if (!kkPopKind || popPainting) return;
    var host = kkPopHost();
    if (!host || !host.body) return;
    popPainting = true;
    try {
    if (host.title) host.title.textContent = kkPopTitleOf(kkPopKind);
    var keep = host.body.scrollTop || 0;
    popRoomHost = null;
    popRoomKeys = null;
    host.body.innerHTML = kkPopBody(kkPopKind);
    if (tmDetail.open) { try { paintTmDetail(); } catch (eTpop) { /* 무시 */ } }
    var rk = kkRoomKind(kkPopKind);
    if (rk) {
      var slot = host.body.querySelector('.kk-room-slot');
      if (slot) {
        /* 같은 내용이 숨은 방에도 있으면 id가 겹쳐요 — 숨은 방은 비워 둬요 */
        var rb = $('#room-' + rk.room + '-body');
        if (rb) rb.innerHTML = '';
        popRoomHost = slot;
        popRoomKeys = rk.keys || null;
        try { paintRoomById(rk.room); } catch (e) { /* 무시 */ }
      }
    }
    /* 팝업 안에서는 접힌 보고서 칸도 펼쳐서 보여 줘요 — 메모장 칸과 접이 카드는 접은 그대로 둡니다 */
    var keepMemo = (kkPopKind === 'room:4' || kkPopKind === 'room:1');
    Array.prototype.forEach.call(host.body.querySelectorAll('details'), function (d) {
      /* 알림 탭으로 모인 메모장(자주 쓰는 문구·소스·내 메모)은 접힌 채로 둬요 */
      if (keepMemo || (d.classList && (d.classList.contains('phrase-acc') || d.classList.contains('wn-card') || d.classList.contains('memo-board') || d.classList.contains('kh-fold') || d.classList.contains('wk-done-card')
        || d.classList.contains('wk-more') || d.classList.contains('wk-plan-more') || d.classList.contains('wk-plan') || d.classList.contains('wk-addbox') || d.classList.contains('gi-card')
        || d.classList.contains('rv-card') || d.classList.contains('wk-ex-card') || d.classList.contains('prm-item')
        /* 2026-12-15 — 보유 화장품은 접은 채로, 뷰티 맨 위 체중 상태도 접은 채로 열려요 */
        || d.classList.contains('products') || d.classList.contains('pt-weight')
        /* 2026-12-20 — 챌린지 탭의 기존 100일 챌린지는 접은 채로 열려요 */
        || d.classList.contains('ch-old')
        /* 2026-12-23 — 나의 사주는 기본 접힘 */
        || d.classList.contains('fs-saju')))) return;
      try { d.open = true; } catch (e) { /* 무시 */ }
    });
    host.body.scrollTop = keep;
    if (kkPopKind === 'work-camp') { try { kcAfterRender(); } catch (eKc0) { /* 무시 */ } }
    if (kkPopKind === 'goal') { try { goalAfterRender(); } catch (eGoal0) { /* 무시 */ } }
    if (kkPopKind === 'fortune') { try { fortuneAfterRender(); } catch (eFort0) { /* 무시 */ } }
    try { tmTickEnsure(); } catch (eTm) { /* 무시 */ }
    if (host.inline) {
      host.root.hidden = false;
      host.root.classList.remove('empty');
      try { owCatsPaint(); } catch (e) { /* 무시 */ }
      var ovb = $('#kk-pop-body');
      if (ovb) ovb.innerHTML = '';
      var main = $('#ow-main');
      if (main) main.classList.add('pop-on');
      var desk = $('#ow-desk');
      if (desk) desk.classList.add('with-pop');
      var ov = $('#kk-pop');
      if (ov) ov.hidden = true;
      /* 팝업칸이 곧 화면이라 따로 스크롤하지 않아요 — 늘 보이던 자리 그대로 */
      owPaintSoon();
    } else {
      host.root.hidden = false;
      var sb = $('#ow-side-body');
      if (sb) sb.innerHTML = '';
      var side = $('#ow-side');
      if (side) side.hidden = true;
      var main2 = $('#ow-main');
      if (main2) main2.classList.remove('pop-on');
      var desk2 = $('#ow-desk');
      if (desk2) desk2.classList.remove('with-pop');
      document.body.style.overflow = 'hidden';
    }
    } finally { popPainting = false; }
  }

  function kkPopOpen(kind) {
    if (!kind) return;
    /* 가계부는 열 때마다 오늘 일간으로 — 보던 해·달은 남기지 않아요 */
    if (String(kind) === 'ledger') {
      ledgerMonth = todayKey().slice(0, 7);
      ledgerMode = 'day';
      ledgerAll = true;
      ledgerDayFocus = todayKey();
      try { pruneLedgerRetention(); } catch (ePr) { /* 무시 */ }
    }
    if (kkPopKind === 'work-camp' && String(kind) !== 'work-camp') { try { kcOnPopClose(); } catch (eC0) { /* 무시 */ } }
    /* 2026-12-22 — 체험단 탭을 다시 열면 저장해 둔 목록 스크롤 위치로 */
    if (String(kind) === 'work-camp' && kkPopKind !== 'work-camp') kcRestoreScroll = true;
    var popPrevKind = kkPopKind;
    kkPopKind = String(kind);
    kkMenuClose();
    kkPopRender();
    /* 2026-12-23 — 데일리 목표·운세 서브탭은 다른 탭에서 옮겨 올 때 맨 위부터 보여 줘요 */
    if (popPrevKind !== kkPopKind && (kkPopKind === 'goal' || kkPopKind === 'fortune')) {
      var popBodyScroll = $('#ow-side-body');
      if (popBodyScroll) popBodyScroll.scrollTop = 0;
    }
  }

  function kkPopClose() {
    if (kkPopKind === 'work-camp') { try { kcOnPopClose(); } catch (eC1) { /* 무시 */ } }
    kkPopKind = '';
    popRoomHost = null;
    popRoomKeys = null;
    var ov = $('#kk-pop');
    if (ov) ov.hidden = true;
    /* 오른쪽 칸 틀은 그대로 두고 내용만 비워요 */
    var side = $('#ow-side');
    if (side) side.hidden = false;
    var ovb = $('#kk-pop-body');
    if (ovb) ovb.innerHTML = '';
    var sb = $('#ow-side-body');
    if (sb) sb.innerHTML = '';
    var st = $('#ow-side-title');
    if (st) st.textContent = '';
    if (side) side.classList.add('empty');
    try { owCatsPaint(); } catch (e) { /* 무시 */ }
    var main = $('#ow-main');
    if (main) main.classList.remove('pop-on');
    var desk = $('#ow-desk');
    if (desk) desk.classList.remove('with-pop');
    document.body.style.overflow = (sheet && !sheet.hidden) ? 'hidden' : '';
    owPaintSoon();
  }
  function kkPopIsOpen() { return !!kkPopKind; }
  function kkPopRepaint() { if (kkPopKind) kkPopRender(); }
  /* holding 쪽 칸(일기·쇼핑 등)이 새로 그려지면 팝업도 함께 */
  try { window.KH.refreshPop = kkPopRepaint; } catch (e) { /* 무시 */ }

  function kkdGo(rid, open, kind) {
    kkMenuClose();
    if (open === 'passport') { openPassport(); return; }
    if (!rid) return;
    /* 워크 기록은 방이 없어졌으니 ≡ 팝업에서 그 칸을 바로 열어요 */
    if (String(rid) === '3') {
      if (kind === '자주 쓰는 문구' || kind === '알림') {
        /* 2026-12-22 — 자주 쓰는 문구는 하우스 > 메모 맨 위로 옮겼어요 */
        go('home', false);
        if (wingNow() !== 'house') setWing('house');
        kkPopOpen('room:4');
        return;
      }
      var wMap = { '리스트': 'work-boss', '프롬포트': 'work-prompts', '워크집계': 'work-tally' };
      if (wMap[kind]) { kkPopOpen(wMap[kind]); return; }
      /* 메모 칸(workNotes) 기록 — 소재 칸의 해당 메모로 */
      var wnHit = kind ? kkWorkNoteByWords([String(kind)]) : null;
      if (wingNow() !== 'office') setWing('office');
      if (wnHit) kkPopOpen(String(wnHit.title || '').indexOf('반려견') >= 0 ? 'work-dog' : ('wn:' + wnHit.id));
      else kkPopOpen('work-boss');
      return;
    }
    go(rid);
    var tabMap = { '살 것': 'want', '산 것': 'bought', '소모품': 'cons' };
    if (tabMap[kind]) {
      window.setTimeout(function () {
        try { if (KH.openHoldingDrawer) KH.openHoldingDrawer('finance', tabMap[kind]); } catch (e) { /* 무시 */ }
      }, 120);
    }
  }

  /* ≡ 메뉴 · 팝업 이벤트 */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'kk-menu') { e.preventDefault(); kkMenuToggle(); return; }
    if (act === 'kkd-close') { kkMenuClose(); return; }
    if (act === 'kk-pop') { kkPopOpen(el.getAttribute('data-kind')); return; }
    if (act === 'kk-pop-close') { kkPopClose(); return; }
    if (act === 'set-decor') {
      var on = false;
      try { on = !!(window.KH && KH.decorOn && KH.decorOn()); } catch (err) { on = false; }
      try { if (window.KH && KH.setDecor) KH.setDecor(!on); } catch (err2) { /* 무시 */ }
      kkMenuClose();
      toast(!on ? '픽셀룸 꾸미기 · 박스를 끌어 옮기고 가구 모서리로 크기를 바꿔요' : '꾸미기를 마쳤어요');
      return;
    }
    if (act === 'kkd-go') {
      kkdGo(el.getAttribute('data-rid'), el.getAttribute('data-open'), el.getAttribute('data-kind'));
      return;
    }
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.id !== 'kkd-input') return;
    kkdQuery = el.value;
    if (e.isComposing) return;
    kkdPaint();
  });
  document.addEventListener('compositionend', function (e) {
    var el = e.target;
    if (!el || el.id !== 'kkd-input') return;
    kkdQuery = el.value;
    kkdPaint();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (kkMenuEl && !kkMenuEl.hidden) { kkMenuClose(); return; }
    if (kkPopIsOpen()) kkPopClose();
  });

  /* 오피스 탭으로 바꾸거나 방을 옮기면 팝업도 제자리로 */
  function kkPopFollow() {
    if (!kkPopIsOpen()) return;
    var host = kkPopHost();
    if (!host) { kkPopClose(); return; }
    kkPopRender();
  }

  /* 예전 워크·케로홀딩스 방은 메인에서 한 번만 감춰요 (기록은 그대로 두고 ≡ 메뉴로 열어요) */
  function officeTabMigrate(force) {
    if (state.officeV2 && !force) return;
    state.officeV2 = true;
    var d = diyState();
    var hid = holdingRoomId();
    if (hid && d.hiddenRooms.indexOf(hid) < 0) d.hiddenRooms.push(hid);
    if (d.hiddenRooms.indexOf('3') < 0) d.hiddenRooms.push('3');
    save();
  }

  /* ---------------------------------------------------------
     19. PWA (설치 배너 없이, 브라우저 메뉴의 '홈 화면에 추가'로만 설치)
  --------------------------------------------------------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* 오프라인 캐시 없이 동작 */ });
    });
  }

  /* ---------------------------------------------------------
     19-5. PC 좌우 너비 조절 — 픽셀룸 ↔ 팝업칸 경계선
       · 드래그한 비율만 localStorage에 남겨 다시 열어도 그 너비로 열려요
  --------------------------------------------------------- */
  var SPLIT_KEY = 'kk-split-left-v1';
  var SPLIT_MIN = 28;      /* 픽셀룸 최소 — 전체의 28% */
  var SPLIT_MAX = 68;      /* 픽셀룸 최대 — 전체의 68% (팝업칸이 32%는 남게) */
  function splitSaved() {
    var v = 0;
    try { v = Number(window.localStorage.getItem(SPLIT_KEY)); } catch (e) { v = 0; }
    if (!isFinite(v) || v <= 0) return 0;
    return Math.max(SPLIT_MIN, Math.min(SPLIT_MAX, v));
  }
  function splitApply(pct) {
    var main = $('#ow-main');
    if (!main) return 0;
    var v = Math.max(SPLIT_MIN, Math.min(SPLIT_MAX, Number(pct) || 0));
    if (!v) return 0;
    main.style.setProperty('--ow-left', (Math.round(v * 10) / 10) + '%');
    return Math.round(v * 10) / 10;
  }
  function splitStore(v) {
    try {
      if (v) window.localStorage.setItem(SPLIT_KEY, String(v));
      else window.localStorage.removeItem(SPLIT_KEY);
    } catch (e) { /* 무시 */ }
  }
  function splitInit() {
    /* 새로고침·다시 열기 — 저장해 둔 너비로 바로 */
    var saved = splitSaved();
    if (saved) splitApply(saved);
    var bar = $('#ow-split');
    if (!bar || bar.getAttribute('data-split')) return;
    bar.setAttribute('data-split', '1');
    var drag = false;
    var last = 0;
    function at(x) {
      var main = $('#ow-main');
      if (!main) return 0;
      var r = main.getBoundingClientRect();
      if (!r.width) return 0;
      return splitApply((x - r.left) / r.width * 100);
    }
    bar.addEventListener('pointerdown', function (e) {
      if (e.button && e.button > 0) return;
      drag = true;
      bar.classList.add('on');
      try { bar.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
      e.preventDefault();
    });
    bar.addEventListener('pointermove', function (e) {
      if (!drag) return;
      last = at(e.clientX) || last;
      e.preventDefault();
    });
    function done(e) {
      if (!drag) return;
      drag = false;
      bar.classList.remove('on');
      if (e && isFinite(Number(e.clientX))) last = at(e.clientX) || last;
      /* 손을 뗀 그 순간 저장 — 다음에 열어도 이 너비 */
      var main = $('#ow-main');
      var v = main ? parseFloat(main.style.getPropertyValue('--ow-left')) : 0;
      if (isFinite(v) && v > 0) splitStore(Math.round(v * 10) / 10);
      else if (last) splitStore(last);
    }
    bar.addEventListener('pointerup', done);
    bar.addEventListener('pointercancel', done);
    /* 창 밖에서 손을 떼도 놓친 채로 남지 않게 */
    window.addEventListener('pointerup', function (e) { if (drag) done(e); });
    window.addEventListener('pointercancel', function (e) { if (drag) done(e); });
  }
  window.KK_SPLIT = { init: splitInit, apply: splitApply, saved: splitSaved };

  /* ---------------------------------------------------------
     2026-12-20 — 버튼·탭·아이콘 클릭 물방울 '뾱!' 효과음 (Web Audio API)
     · 하우스·오피스 전체: 버튼·탭·서브탭·칩·체크박스·아코디언·달력·카드·링크·아이콘 등
       누를 수 있는 모든 요소에 이벤트 위임 (별도 class·data 속성 없이도 커서로 판별)
     · 텍스트 입력칸·textarea·select, 드래그·롱프레스, 비활성화 버튼에서는 조용히
     · 칭호 축하 '띠리링~' 차임벨과 겹치면 뾱!은 삼켜 차임벨이 또렷하게 들리도록
  --------------------------------------------------------- */
  var kkSfxCtx = null;
  var kkSfxLastAt = 0;
  var kkSfxCount = 0;
  var kkSfxChimeUntil = 0;
  var KK_SFX_CD = 35;          /* 연속 클릭 쿨다운 35ms */
  var KK_SFX_TAP_PX = 10;      /* 이보다 더 끌면 드래그 */
  var KK_SFX_HOLD_MS = 400;    /* 이보다 오래 누르고 있으면 롱프레스 */
  var KK_SFX_TAP_SEL = 'button, a[href], summary, label, select, input[type="checkbox"], input[type="radio"], input[type="range"], input[type="color"], input[type="file"], [role="button"], [role="tab"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="option"], [role="link"], [role="radio"], [onclick], [data-act], [data-kh], [data-owcat], .tab, .subtab';
  var KK_SFX_TEXT_INPUT = { text: 1, search: 1, email: 1, url: 1, password: 1, tel: 1, number: 1, date: 1, time: 1, 'datetime-local': 1, month: 1, week: 1 };
  function kkSfxNow() {
    return (window.performance && window.performance.now) ? window.performance.now() : Date.now();
  }
  function kkSfxCtxGet() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!kkSfxCtx) kkSfxCtx = new AC();
      if (kkSfxCtx.state === 'suspended' && kkSfxCtx.resume) {
        try { kkSfxCtx.resume(); } catch (e1) { /* 무시 */ }
      }
      return kkSfxCtx;
    } catch (e2) { return null; }
  }
  /* 짧고 맑은 물방울 '뾱!' — 420Hz에서 880Hz로 톡 튀어 오르는 78ms 사인파 */
  function playBubble() {
    var now = kkSfxNow();
    if (now < kkSfxChimeUntil) return false;          /* 칭호 '띠리링~'이 울리는 중 */
    if (now - kkSfxLastAt < KK_SFX_CD) return false;  /* 35ms 쿨다운 */
    var ctx = kkSfxCtxGet();
    if (!ctx) return false;
    kkSfxLastAt = now;
    kkSfxCount++;
    try {
      var t0 = ctx.currentTime + 0.004;
      var dur = 0.078;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, t0);
      osc.frequency.exponentialRampToValueAtTime(880, t0 + dur * 0.62);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.105, t0 + 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
      return true;
    } catch (e3) { return false; }
  }
  function kkSfxIsTextEntry(el) {
    if (!el) return false;
    var tag = String(el.tagName || '').toLowerCase();
    if (tag === 'textarea' || tag === 'select') return true;
    if (tag === 'input') {
      var ty = String(el.getAttribute('type') || 'text').toLowerCase();
      return !!KK_SFX_TEXT_INPUT[ty];
    }
    if (el.isContentEditable) return true;
    var ce = el.getAttribute ? el.getAttribute('contenteditable') : null;
    return ce === '' || ce === 'true' || ce === 'plaintext-only';
  }
  /* 누를 수 있는 요소인지 — 타고 올라가며 버튼·역할·동작 속성·포인터 커서로 판별 */
  function kkSfxTappable(el) {
    var cur = el;
    var steps = 0;
    while (cur && cur.nodeType === 1 && steps++ < 20) {
      if (cur === document.body || cur === document.documentElement) break;
      if (cur.disabled === true) return false;
      var ad = cur.getAttribute ? cur.getAttribute('aria-disabled') : null;
      if (ad === 'true') return false;
      try { if (cur.matches && cur.matches(KK_SFX_TAP_SEL)) return true; } catch (e1) { /* 무시 */ }
      try { if (window.getComputedStyle(cur).cursor === 'pointer') return true; } catch (e2) { /* 무시 */ }
      cur = cur.parentElement;
    }
    return false;
  }
  var kkSfxDown = null;   /* 누르고 있는 동안의 시작점 */
  var kkSfxTap = null;    /* 방금 손을 뗀 동작이 탭인지 (드래그·롱프레스 구분) */
  document.addEventListener('pointerdown', function (e) {
    if (e.isPrimary === false) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    kkSfxDown = { x: e.clientX, y: e.clientY, t: kkSfxNow(), id: e.pointerId, moved: false };
    kkSfxTap = null;
  }, true);
  document.addEventListener('pointermove', function (e) {
    var d = kkSfxDown;
    if (!d || e.pointerId !== d.id || d.moved) return;
    var dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (dx * dx + dy * dy > KK_SFX_TAP_PX * KK_SFX_TAP_PX) d.moved = true;
  }, true);
  document.addEventListener('pointerup', function (e) {
    var d = kkSfxDown;
    if (!d || e.pointerId !== d.id) return;
    kkSfxTap = { ok: !d.moved && (kkSfxNow() - d.t <= KK_SFX_HOLD_MS) };
    kkSfxDown = null;
  }, true);
  document.addEventListener('pointercancel', function (e) {
    if (kkSfxDown && e.pointerId === kkSfxDown.id) { kkSfxTap = { ok: false }; kkSfxDown = null; }
  }, true);
  document.addEventListener('click', function (e) {
    if (!e.isTrusted) return;
    if (e.button && e.button > 0) return;
    var tap = kkSfxTap;
    kkSfxTap = null;
    if (tap && !tap.ok) return;                      /* 드래그 · 롱프레스 */
    var t = e.target;
    if (t && t.nodeType !== 1) t = t.parentElement;
    if (!t || !t.closest) return;
    var field = t.closest('input, textarea, select, [contenteditable]');
    if (field && kkSfxIsTextEntry(field)) return;   /* 텍스트 입력칸·textarea·select */
    if (!kkSfxTappable(t)) return;
    kkSfxCtxGet();                                   /* 첫 클릭 제스처 안에서 안전하게 준비·resume */
    /* 같은 클릭으로 칭호 차임벨이 울리는지 잠깐 뒤 확인 — 차임벨이 우선 */
    window.setTimeout(function () { playBubble(); }, 16);
  }, true);
  window.KK_SFX = {
    play: playBubble,
    info: function () {
      return { count: kkSfxCount, lastAt: kkSfxLastAt, chimeUntil: kkSfxChimeUntil, state: kkSfxCtx ? kkSfxCtx.state : 'none' };
    }
  };

  /* ---------------------------------------------------------
     20. 시작
  --------------------------------------------------------- */
  /* 2026-12-17 — 없앤 냉장고의 브라우저 큰 창고(IndexedDB kk_fridge_db)를 한 번 지워요 */
  var FRIDGE_DB_CLEAR_KEY = 'kk-fridge-db-cleared-v1';
  function purgeFridgeDb() {
    try { if (window.localStorage.getItem(FRIDGE_DB_CLEAR_KEY) === '1') return; } catch (eA) { return; }
    try {
      if (!window.indexedDB || !window.indexedDB.deleteDatabase) return;
      var req = window.indexedDB.deleteDatabase('kk_fridge_db');
      /* 다 지운 뒤에만 표시해요 — 다른 탭이 잡고 있어 못 지웠으면 다음에 다시 */
      req.onsuccess = function () {
        try { window.localStorage.setItem(FRIDGE_DB_CLEAR_KEY, '1'); } catch (eB) { /* 무시 */ }
      };
    } catch (eC) { /* 무시 */ }
  }

  function init() {
    kkLockBoot();
    try { splitInit(); } catch (e) { /* 무시 */ }
    try { purgeFridgeDb(); } catch (eD) { /* 무시 */ }
    gistLoadCfg();
    day();
    autoBkRun(false);
    officeTabMigrate();
    renderHome();
    applyWing();
    worldInit();
    paintHiddenRoomsButton();
    petStart();
    renderRoom1();
    renderBeauty();
    renderWork();
    loadFortune(false);
    ensureNewLiveToday();
    scheduleMidnight();
    tmTickEnsure();
    routeFromHash();
    /* 뒤로가기 가드 — 앱을 열 때 칸 하나를 쌓아 두어 첫 뒤로가기가 앱을 끄지 않게 */
    try { window.history.replaceState({ kkBase: 1 }, ''); } catch (e) { /* 무시 */ }
    backGuardArm();
    gistBoot();
    /* 2026-12-15 — 프롬포트 분류·정리를 한 번 했으면 이 기기에 바로 저장해 둬요 */
    if (prmCatDirty) {
      prmCatDirty = false;
      try { save(); } catch (e9) { /* 무시 */ }
    }
    /* 2026-12-20 — 목표 정리·금주 타이머 이관을 한 번 저장해 둬요 */
    if (challengeMigratedNow) {
      challengeMigratedNow = false;
      try { save(); } catch (e10) { /* 무시 */ }
    }
    /* 2026-12-23 — 목표 구슬 이관을 한 번 저장해 둬요 */
    if (bucketMigratedNow) {
      bucketMigratedNow = false;
      try { save(); } catch (e10c) { /* 무시 */ }
    }
    /* 2026-12-22 — 루틴 탭 업로드 체크를 오피스 일정 달력으로 한 번 옮겨 저장해 둬요 */
    if (uploadCalSeededNow) {
      uploadCalSeededNow = false;
      try { save(); } catch (e10b) { /* 무시 */ }
    }
    /* 2026-12-20 — 앱을 다 연 뒤 기준점을 조용히 맞춰 두고, 이 다음부터 새 칭호에 축하 배너를 띄워요 */
    try { titlesRefreshQuiet(true); } catch (eTc0) { /* 무시 */ }
    ttCelebReady = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
