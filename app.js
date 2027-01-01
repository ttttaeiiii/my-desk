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
  var APP_VER = '31';
  var FORTUNE_CACHE = 'pastel-desk-fortune-v1';
  var DAY_WORDS = ['일', '월', '화', '수', '목', '금', '토'];

  /* 달력 기록 — 이모지 없이, 아주 작은 칸칸이 컬러피커에서 고른 색으로만 표시해요 */
  /* 예전에 저장해 둔 색 이름 · 종류를 칸칸이 색으로 옮길 때 쓰는 표 */
  /* 기록 반복주기 */

  /* 정원의 16마리 MBTI 비서봇은 mbti-core.js(MbtiCore)에 있습니다. */




  /* 새로 기본에 들어간 일정 — 예전 저장본에도 한 번만 합쳐요 */


  /* 1번 방 맨 위 D-DAY 여섯 칸 — 제목과 목표 날짜만 적어 두는 작은 칸이에요
     · 화면에는 앞쪽 네 칸만 보여 주지만 저장은 여섯 칸 그대로예요 */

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

  /* 2번 방 수면 타이머 — 취침 시작 시각(startAt)과 날짜별 수면 분(days) */

  /* 챌린지 탭 타이머 — 전자시계 알람(alarm) · 5종 타이머 실행(run) · 기록(recs) (2026-12-20)
     · 기록 한 건 = { id, date:'YYYY-MM-DD', start:ms|0, end:ms|0, ms }
     · sleepSnap 은 state.sleep.days 와 마지막으로 맞춘 값이에요 (케톡 서랍에서 고친 것도 따라가게) */

  /* 1번 방 가계부 수첩 — 날짜 · 구분(지출/수입) · 내역 · 금액
     + 이번 달 예산 + 고정지출·구독 목록
     + 연·월 요약 아카이브(보관 기간이 지난 일간 내역을 지울 때 남기는 합계) */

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
  var DEFAULT_PHRASES = [
    '[광고] 이 글은 쇼핑커넥트를 통해 업체로부터 제품을 제공받아 작성했습니다. 다만 사용해 본 그대로 솔직하게 적었습니다.',
    '안녕하세요, 케로와 베로의 하루를 기록하는 케로베로네입니다. 오늘도 들러 주셔서 고맙습니다.'
  ];





  /* 사진으로 다시 읽기 전에 저장해 둔 크림 이름 — 오늘 밤 크림에 예전 이름이 남아 있어도
     지금 이름으로 보여 주고, 지금 보유하지 않은 옛 크림은 고르지 않은 것으로 보여 줘요 */

  /* 실제 사진으로 확인한 보유 화장품 14종 — 역할까지 같이 보여 줘요 */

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
  function nowStamp() {
    var d = new Date();
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  /* "2026-12-02 05:20" · "12월 2일 05:20" 둘 다 읽어요 */
  function normTitle(s) {
    return String(s || '').replace(/\s+/g, '').replace(/[.?!,~\u3002\uff1f\uff01]+$/g, '').toLowerCase();
  }

  /* ---------------------------------------------------------
     2. 상태
  --------------------------------------------------------- */




  /* 복합성 14종 · 새 루틴으로 한 번만 갈아 끼워요
     (예전 저장본 · 동기화본 · 백업 복원에도 같이 적용)
     · 내용이 아니라 migratedBeautyV4 표시로만 판단해요.
       예전엔 제품 이름 14개만 보고 건너뛰어서, 사용자가 직접 넣어 둔
       14번째 제품 때문에 루틴이 바뀌지 않는 일이 있었어요. */

  /* ---------------------------------------------------------
     2번 방 — 보유 화장품(종류·성분) · 오늘 밤 크림 후보 ·
     스페셜 케어 · 오늘 피부 체크 → 모닝·나이트 루틴 추천
     (값은 모두 state 에 저장되고 Gist 동기화·백업에 같이 실립니다)
  --------------------------------------------------------- */
  /* 오늘 피부 체크 5항목 · 밤 스페셜 케어 기본값 */
  /* 성분·효능 프리셋 — 누르면 입력칸에 붙어요 */
  /* 보유 15종의 실제 종류·핵심 성분 — 비어 있는 칸만 채워요 */

  /* 저장된 종류 → 없으면 이름·역할에서 추론 */

  /* 네시픽 세럼은 목록에 없을 때 한 번만 더해요 (사용자가 지우면 다시 넣지 않음) */

  /* 2026-12-17 새로 산 미스트 2종 — 목록에 없을 때 한 번만 더해요.
     · 표시(migratedMist261217)가 없을 때만 돌아서 사용자가 지우면 다시 살아나지 않아요.
     · 사용자가 직접 고친 목록은 건드리지 않고 뒤에 붙이기만 해요. */

  /* 종류·성분이 비어 있는 제품만 채워요 — 제품명·목록·순서는 그대로 */


  /* 사용자가 [등록]에서 직접 고른 후보 — 저장값이 없으면 기본 8종 */




  /* ---- 오늘 피부 체크 (1~5단계 · 날짜가 바뀌면 새로) ---- */
  /* 팝업으로 띄운 피부 체크도 같이 새로 그려요 */
  /* 저장된 체크·추천 (오늘 것) — 보유 화장품이 바뀌면(추가·수정·삭제) 늘 지금 목록으로 다시 골라요 */

  /* ---- 보유 화장품의 종류·성분으로 고르기 ----
     제품 이름을 코드에 박아 두지 않고, 지금 state.products 의 종류·핵심 성분·언제 로만 골라요.
     목록에서 빼면 다음 계산부터 바로 후보에서 빠지고, 새로 넣으면 성분에 맞게 올라와요. */
  /* kinds: 종류 후보 · when: 'am'/'pm' (모닝만·나이트만 표시를 지켜요)
     want: 오늘 피부에 맞는 성분 이름표 (앞에 있을수록 무겁게) · skipExfo: 각질·고기능은 빼기 */

  /* 5개 수치 + 보유 화장품의 종류·성분 → 오늘 쓸 것만 골라 모닝·나이트 루틴 */

  /* ---- 새 화장품 등록 (수동) ---- */


  /* ---- 화면 조각 ---- */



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



  /* 챌린지 탭 타이머 저장본 — 처음에는 예전 수면·단식 기록을 그대로 옮겨 담아요 */

  /* 2026-12-20 — 기존 100일 챌린지의 운동·공부·금주를 영구 삭제하고,
     금주 시작일(1일차)로 금주 타이머를 실행 상태로 이관해요.
     · 이미 금주 타이머에 기록·진행이 있으면 덮어쓰지 않아요. */

  /* 가계부 저장본 — 날짜·구분·내역·금액만 남기고 조용히 고쳐요 */

  /* 2026-12-20 — 루틴 탭: 오늘의 업로드 체크 · 나이트/샤워 루틴 항목
     · 업로드 기록은 날짜별로 최근 30일치만 보관하고 30일이 지난 기록은 저장할 때 자동으로 지워요
     · 먹스타는 이틀 주기라 마지막 업로드 날짜(lastMeoksta)를 따로 기억해 둬요 */
  /* 2026-12-22 — 오피스 > 일정: 오늘의 업로드를 5개 월간 달력으로
     · state.uploadCal = { labels:{ blog, clip, youtube, insta1, insta2 }, days:{ 'YYYY-MM-DD': { blog:n, clip:1, youtube:1, insta1:1, insta2:1 } } }
     · 예전 루틴 탭의 30일 업로드 체크(state.routineUpload)는 한 번만 옮겨 와요 (원래 기록은 그대로 남겨요) */
  var UC_KEYS = ['blog', 'clip', 'youtube', 'insta1', 'insta2'];
  var UC_DEFAULT_LABELS = { blog: '블로그', clip: '클립', youtube: '유튜브', insta1: '인스타1', insta2: '인스타2' };
  var UC_TAP_MAX = 6;
  var ucYear = -1, ucMonth = -1;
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

  /* 30일이 지난 업로드 기록은 지워요 (먹스타 마지막 업로드 날짜는 따로 남아요) */

  /* 2026-12-20 — 나이트·샤워 루틴 추천 항목 10개씩
     · 사용자가 아직 아무것도 넣지 않은 초기 상태일 때만 한 번 채워요
     · routineSeeded261220 표시가 남으면 지운 뒤에도 다시 채우지 않아요 */

  /* 1번 방 데일리 '체크' 칸 — 내가 적어 둔 항목은 글자·체크 상태 그대로 살려요 */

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
    '3': { name: 'WORK', color: '#a9e6c3', x: 50, y: 16, size: 1, kind: 'star' },
    '4': { name: 'WOW', color: '#aed6fa', x: 67, y: 21, size: 1, kind: 'star' },
    '5': { name: 'NEW', color: '#c6b2f5', x: 81, y: 33, size: 1, kind: 'star' },
    '7': { name: '빈 방', color: '#a9e6c3', x: 12.5, y: 53, size: 1, kind: 'star' }
  };

  /* 구름방·정원은 없앴어요 — 남은 별 방만 메인에 놓여요 */
  var OBJ_ORDER = ['3', '4', '5', '7'];
  /* 케로·베로·땅콩도 별 캐릭터 — 자리는 % 로 저장해요 */
  var PET_IDS = ['kero', 'vero', 'peanut'];
  var PET_DEFAULTS = { kero: { x: 42, y: 74 }, vero: { x: 57, y: 76.5 }, peanut: { x: 70, y: 79 } };
  /* 땅콩은 베로보다 조금 크고 케로보다 작아요 */
  var PET_SIZE = { kero: 1, vero: 0.74, peanut: 0.84 };
  var ROOM_DEFS = {
    '3': { title: 'WORK', color: '#a9e6c3' },
    '4': { title: 'WOW', color: '#aed6fa' },
    '5': { title: 'NEW', color: '#c6b2f5' },
    '7': { title: '빈 방', color: '#a9e6c3' }
  };
  var ROOM_BLOCKS = {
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
      { key: 'news', title: '뉴스' },
      { key: 'events', title: '행사' },
      { key: 'refresh', title: '새로고침' }
    ],
    '7': []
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
      diy: defaultDiy(),
      workList: [],
      holding: null,
      quoteIndex: -1,
      ideaBoard: null,
      /* 2026-12-27 — 노트 탭(몽실노트) · 큰 게시판(폴더) · 노트 도구/보기 상태 */
      notes: [],
      noteBoards: ntDefaultBoards(),
      noteUi: ntDefaultUi(),
      noteQuiz: { last: null, history: [] },
      migratedChecklists: true,
      migratedWorkNotes: true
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

  /* ---------------------------------------------------------
     2026-12-27 — 노트 탭 (몽실노트) 저장 모델
     · notes: [{ id, title, html, summary, starred, created, updated }]
     · noteUi: 도구 · 가림펜 · 색 · 가리기/보기 · 마지막 노트 · 서랍 필터/검색
     · 예전 저장본 · Gist에 notes 키가 없어도 빈 값으로 안전하게 시작해요
  --------------------------------------------------------- */
  /* v368 — 밝고 투명한 형광 톤 (파랑은 진한 블루 대신 형광 하늘/시안) */
  var NT_COLORS = { yellow: '#fff36b', blue: '#b8e4ff', lavender: '#d9c2ff', pink: '#ffb3d1' };
  var NT_COLOR_KEYS = ['yellow', 'blue', 'lavender', 'pink'];
  /* 2026-12-27 — 펜(글쓰기)·얇은 밑줄은 선명한 필기 4색, 형광펜·가림펜은 파스텔 4색 */
  var NT_PEN_COLORS = { red: '#dc2626', blue: '#2563eb', green: '#16a34a', black: '#1f2937' };
  var NT_PEN_COLOR_KEYS = ['red', 'blue', 'green', 'black'];
  var NT_PEN_LABELS = { red: '빨강', blue: '파랑', green: '초록', black: '검정' };
  var NT_TOOLS = ['text', 'pen', 'highlighter', 'whiteout', 'eraser'];
  var NT_PAPERS = ['lined', 'dot', 'grid', 'plain', 'cornell', 'grid4', 'grid6'];
  /* v377 — 도트·모눈·무지 3종 모두 자유 배치 글자 박스(흐름 편집기 대신 .nt-boxes 레이어) */
  var NT_FREE_PAPERS = ['plain', 'dot', 'grid'];
  /* v370/v377 — 글자 박스로 쓰는 속지(자유 배치 3종 + 칸 속지 3종) */
  var NT_BOX_PAPERS = ['plain', 'dot', 'grid', 'cornell', 'grid4', 'grid6'];
  /* v370 — 인스타 @memonavi_ 스타일 공부용 칸 속지 3종: 칸마다 독립 글자 박스, 얇은 파스텔 구분선 */
  var NT_CELLS = {
    cornell: [
      { x: 0, y: 0, w: 100, h: 14, label: '제목' },
      { x: 0, y: 14, w: 30, h: 58, label: '단서' },
      { x: 30, y: 14, w: 70, h: 58, label: '내용' },
      { x: 0, y: 72, w: 100, h: 28, label: '요약·생각' }
    ],
    grid4: [
      { x: 0, y: 0, w: 50, h: 50, label: '1', num: true },
      { x: 50, y: 0, w: 50, h: 50, label: '2', num: true },
      { x: 0, y: 50, w: 50, h: 50, label: '3', num: true },
      { x: 50, y: 50, w: 50, h: 50, label: '4', num: true }
    ],
    grid6: [
      { x: 0, y: 0, w: 50, h: 33.333, label: '1', num: true },
      { x: 50, y: 0, w: 50, h: 33.333, label: '2', num: true },
      { x: 0, y: 33.333, w: 50, h: 33.333, label: '3', num: true },
      { x: 50, y: 33.333, w: 50, h: 33.333, label: '4', num: true },
      { x: 0, y: 66.667, w: 50, h: 33.333, label: '5', num: true },
      { x: 50, y: 66.667, w: 50, h: 33.333, label: '6', num: true }
    ]
  };
  /* v370 — 종이색에 순백 화이트 추가 (크림·연하늘·연보라·연핑크·화이트 5색) */
  var NT_PAPER_COLORS = ['cream', 'sky', 'lavender', 'pink', 'white'];
  /* v373 — 형광펜은 가림펜과 중복이라 제거: 기본(pen)·가림(mask)·밑줄(ul)·의미(gloss) 4종.
     v374 — 물결(wave)·점선(dashed) 펜 추가(각각 <mark class="nt-wv"> / <mark class="nt-ds">).
     기존 노트에 저장된 <mark class="nt-hl"> 형광 마크는 그대로 표시·유지해요. */
  var NT_PEN_MODES = ['mask', 'ul', 'wave', 'dashed', 'gloss'];
  /* v374 — 색점 4개를 쓰는 펜(가림·밑줄·물결·점선) — 펜별 마지막 색을 penModeColors에 기억 */
  var NT_PEN_COLORED_MODES = ['mask', 'ul', 'wave', 'dashed'];
  var NT_PEN_MODE_DEFAULT_COLORS = { mask: 'yellow', ul: 'yellow', wave: 'lavender', dashed: 'pink' };
  /* 2026-12-27 v368 — 스탬프 도형 10종 */
  var NT_STAMP_SHAPES = ['rect', 'circle', 'tri', 'arrow-r', 'arrow-l', 'arrow-u', 'arrow-d', 'line', 'star', 'check'];
  /* v373 — 상단 1줄 도구 아이콘 순서(꾹 눌러 드래그로 변경 → state.noteUi.headerOrder에 영구 저장)
     템플릿은 제목 줄(★ 왼쪽)로 이동했고, 기본 순서는 표 · 스티커 · 사진 · 링크 · 보기 · 검색 */
  var NT_HEADER_DEFAULT = ['shape', 'stamp', 'photo', 'link', 'eye', 'find'];
  var NT_HEADER_VER = 3;
  /* v372 — 포스트잇: 모양 2종(사각·원형) + 파스텔 배경 6색 */
  var NT_POSTIT_SHAPES = ['square', 'circle'];
  var NT_POSTIT_COLORS = ['#fff3a6', '#ffd3e2', '#c9f2df', '#cfe8ff', '#e3d5ff', '#ffe0bf'];
  /* v372 — 상단 조절 바 색상 칸 3개 기본값 (스탬프: 빨강·파랑·검정 / 포스트잇: 노랑·핑크·민트) */
  var NT_STAMP_SLOT_DEFAULT = ['#dc2626', '#2563eb', '#1f2937'];
  var NT_POSTIT_SLOT_DEFAULT = ['#fff3a6', '#ffd3e2', '#c9f2df'];
  /* 2026-12-27 v367 — 노트 기본 확대 배율 80% (사용자가 직접 바꿔 저장한 값이 있을 때만 그 값을 써요) */
  var NT_ZOOM_DEFAULT = 0.8;
  var NT_ZOOM_MIN = 0.8, NT_ZOOM_MAX = 3;
  /* v369 — 80% 이하(기본 배율)에서는 가로 패닝 잠금, 81% 이상부터 4방향 자유 패닝 */
  var NT_ZOOM_LOCK_MAX = 0.805;
  /* v370 — 글자색 3칸 기본값 · 꾹 누르기 색상표(2줄: 연한 색 8 · 진한 색 8 + ＋) */
  var NT_TEXT_COLORS_DEFAULT = ['#dc2626', '#2563eb', '#1f2937'];
  var NT_PALETTE_LIGHTS = ['#ffd6e0', '#ffe0c7', '#fff5b8', '#d3f1e1', '#d3eaff', '#d9e0ff', '#e4daff', '#ede5d8'];
  var NT_PALETTE_DARKS = ['#ff9bb6', '#ffb486', '#ffdf5c', '#86d9b8', '#86c4ff', '#8c9df5', '#b199ff', '#bfc5ce'];
  function ntHexClean(v) {
    var s = String(v == null ? '' : v).trim();
    var m = /^#?([0-9a-f]{6})$/i.exec(s);
    if (m) return '#' + m[1].toLowerCase();
    m = /^#?([0-9a-f]{3})$/i.exec(s);
    if (m) return ('#' + m[1][0] + m[1][0] + m[1][1] + m[1][1] + m[1][2] + m[1][2]).toLowerCase();
    m = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i.exec(s);
    if (m) {
      var r = Math.min(255, Number(m[1])), g = Math.min(255, Number(m[2])), b = Math.min(255, Number(m[3]));
      return '#' + [r, g, b].map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    }
    return '';
  }
  function ntHexToRgb(hex) {
    var h = ntHexClean(hex);
    if (!h) return '';
    return 'rgb(' + parseInt(h.slice(1, 3), 16) + ', ' + parseInt(h.slice(3, 5), 16) + ', ' + parseInt(h.slice(5, 7), 16) + ')';
  }
  function ntNormColorList(list, n, def) {
    var out = [];
    for (var i = 0; i < n; i++) out.push((Array.isArray(list) && ntHexClean(list[i])) || def[i]);
    return out;
  }
  function ntNormColorMap(map, keys, def) {
    var out = {};
    keys.forEach(function (k) { out[k] = (map && typeof map === 'object' && ntHexClean(map[k])) || def[k]; });
    return out;
  }
  function ntHlHex(key) {
    var ui = ntUi();
    return (ui.hlColors && ntHexClean(ui.hlColors[key])) || NT_COLORS[key] || NT_COLORS.yellow;
  }
  function ntPenHex(key) {
    var ui = ntUi();
    return (ui.penColors && ntHexClean(ui.penColors[key])) || NT_PEN_COLORS[key] || NT_PEN_COLORS.black;
  }
  function ntNormHeaderOrder(list) {
    var out = [];
    if (Array.isArray(list)) list.forEach(function (id) { if (NT_HEADER_DEFAULT.indexOf(id) >= 0 && out.indexOf(id) < 0) out.push(id); });
    NT_HEADER_DEFAULT.forEach(function (id) { if (out.indexOf(id) < 0) out.push(id); });
    return out;
  }
  function ntDefaultUi() {
    return { v: 2, tool: 'text', maskPen: false, penMode: 'mask', lastPen: 'mask', color: 'yellow', hlColor: 'yellow', penColor: 'black', penWidth: 3, smooth: 70, masked: false, maskView: 'off', zoom: NT_ZOOM_DEFAULT, zoomUser: false, noteId: '', boardId: '', filter: 'all', query: '', fontSize: 15.5, stampColor: '', headerOrder: NT_HEADER_DEFAULT.slice(), headerOrderV: NT_HEADER_VER, postitArmed: '', postitColor: '',
      textColors: NT_TEXT_COLORS_DEFAULT.slice(),
      /* v375 — 선택 없이 고른 활성 글자색(다음 입력 글자에 적용) */
      textColor: '',
      hlColors: { yellow: NT_COLORS.yellow, blue: NT_COLORS.blue, lavender: NT_COLORS.lavender, pink: NT_COLORS.pink },
      penColors: { red: NT_PEN_COLORS.red, blue: NT_PEN_COLORS.blue, green: NT_PEN_COLORS.green, black: NT_PEN_COLORS.black },
      /* v373/v374 — 펜별 마지막에 쓰던 색 슬롯(기본 펜은 penColor, 가림·밑줄·물결·점선은 여기에 기억) */
      penModeColors: { mask: 'yellow', ul: 'yellow', wave: 'lavender', dashed: 'pink' },
      stampColors: NT_STAMP_SLOT_DEFAULT.slice(),
      postitColors: NT_POSTIT_SLOT_DEFAULT.slice() };
  }
  function ntDefaultBoards() {
    return [{ id: 'ntb1', name: '기본', collapsed: true }];
  }
  function ntNormBoards(list) {
    var out = [];
    var seen = {};
    if (Array.isArray(list)) {
      list.forEach(function (b, i) {
        if (!b || typeof b !== 'object') return;
        var id = (typeof b.id === 'string' && /^[a-z0-9_-]{1,48}$/i.test(b.id)) ? b.id : '';
        if (!id) id = 'ntb' + Date.now().toString(36) + i.toString(36);
        while (seen[id]) id = id + i;
        var nm = String(b.name == null ? '' : b.name).replace(/\s+/g, ' ').trim().slice(0, 30);
        seen[id] = 1;
        out.push({ id: id, name: nm || '게시판', collapsed: b.collapsed !== false });
      });
    }
    if (!out.length) out = ntDefaultBoards();
    return out;
  }
  function ntNormUi(u) {
    var d = ntDefaultUi();
    u = (u && typeof u === 'object') ? u : {};
    var legacy = Number(u.v) !== 2;
    d.tool = legacy ? 'text' : (NT_TOOLS.indexOf(u.tool) >= 0 ? u.tool : 'text');
    /* v373 — 예전 저장본의 penMode/lastPen 'hl'(형광)은 가림(mask)으로 이어받아요 */
    var pm = u.penMode === 'hl' ? 'mask' : (NT_PEN_MODES.indexOf(u.penMode) >= 0 ? u.penMode : (u.maskPen ? 'mask' : 'mask'));
    d.penMode = pm;
    d.maskPen = d.tool === 'highlighter' && pm === 'mask';
    /* v371 — 펜 짧은 탭 순환용: 마지막으로 쓰던 펜(기본·가림·밑줄·의미) */
    var lp0 = u.lastPen === 'hl' ? 'mask' : u.lastPen;
    d.lastPen = (lp0 === 'pen' || NT_PEN_MODES.indexOf(lp0) >= 0) ? lp0 : 'mask';
    if (d.tool === 'pen') d.lastPen = 'pen';
    else if (d.tool === 'highlighter') d.lastPen = pm;
    /* v371 — 글자 크기(T 꾹)·스탬프 색상(꾹 색상표) */
    var fs0 = Number(u.fontSize);
    d.fontSize = (isFinite(fs0) && fs0 >= 11 && fs0 <= 28) ? Math.round(fs0 * 2) / 2 : 15.5;
    d.stampColor = ntHexClean(u.stampColor) || '';
    /* v373 — 템플릿이 제목 줄로 빠지고 1줄 순서가 바뀌어, 이전 버전 저장 순서는 새 기본 순서로 한 번 맞춰요 */
    d.headerOrderV = Number(u.headerOrderV) === NT_HEADER_VER ? NT_HEADER_VER : 0;
    d.headerOrder = d.headerOrderV ? ntNormHeaderOrder(u.headerOrder) : NT_HEADER_DEFAULT.slice();
    d.headerOrderV = NT_HEADER_VER;
    d.postitArmed = NT_POSTIT_SHAPES.indexOf(u.postitArmed) >= 0 ? u.postitArmed : '';
    d.postitColor = ntHexClean(u.postitColor) || '';
    d.hlColor = NT_COLOR_KEYS.indexOf(u.hlColor) >= 0 ? u.hlColor : (NT_COLOR_KEYS.indexOf(u.color) >= 0 ? u.color : 'yellow');
    d.penColor = NT_PEN_COLOR_KEYS.indexOf(u.penColor) >= 0 ? u.penColor : 'black';
    var pw = Math.round(Number(u.penWidth));
    d.penWidth = (isFinite(pw) && pw >= 1 && pw <= 12) ? pw : 3;
    var sm0 = Number(u.smooth);
    d.smooth = (isFinite(sm0) && sm0 >= 0 && sm0 <= 100) ? Math.round(sm0) : 70;
    d.color = d.hlColor;
    /* v372 — 눈 아이콘 3모드: all(전체 가림) · tap(개별 톡 열기) · off(전체 보기) */
    d.maskView = (u.maskView === 'all' || u.maskView === 'tap' || u.maskView === 'off') ? u.maskView : (u.masked ? 'all' : 'off');
    d.masked = d.maskView !== 'off';
    var z = Number(u.zoom);
    var zu = !!u.zoomUser;
    d.zoomUser = zu;
    d.zoom = (zu && isFinite(z) && z >= NT_ZOOM_MIN && z <= NT_ZOOM_MAX) ? Math.round(z * 100) / 100 : NT_ZOOM_DEFAULT;
    d.noteId = typeof u.noteId === 'string' ? u.noteId.slice(0, 60) : '';
    d.boardId = typeof u.boardId === 'string' ? u.boardId.slice(0, 48) : '';
    d.filter = (u.filter === 'all' || u.filter === 'star') ? u.filter : 'all';
    d.query = typeof u.query === 'string' ? u.query.slice(0, 80) : '';
    d.textColors = ntNormColorList(u.textColors, 3, NT_TEXT_COLORS_DEFAULT);
    d.textColor = ntHexClean(u.textColor) || '';
    d.hlColors = ntNormColorMap(u.hlColors, NT_COLOR_KEYS, NT_COLORS);
    d.penColors = ntNormColorMap(u.penColors, NT_PEN_COLOR_KEYS, NT_PEN_COLORS);
    /* v373/v374 — 펜별 마지막 색: 예전 hlColor 하나뿐이면 가림·밑줄에 그 색을 물려줌, 물결·점선은 기본 색 */
    var pmc0 = (u.penModeColors && typeof u.penModeColors === 'object') ? u.penModeColors : {};
    var hlFallback = NT_COLOR_KEYS.indexOf(u.hlColor) >= 0 ? u.hlColor : 'yellow';
    d.penModeColors = {
      mask: NT_COLOR_KEYS.indexOf(pmc0.mask) >= 0 ? pmc0.mask : hlFallback,
      ul: NT_COLOR_KEYS.indexOf(pmc0.ul) >= 0 ? pmc0.ul : hlFallback,
      wave: NT_COLOR_KEYS.indexOf(pmc0.wave) >= 0 ? pmc0.wave : NT_PEN_MODE_DEFAULT_COLORS.wave,
      dashed: NT_COLOR_KEYS.indexOf(pmc0.dashed) >= 0 ? pmc0.dashed : NT_PEN_MODE_DEFAULT_COLORS.dashed
    };
    d.stampColors = ntNormColorList(u.stampColors, 3, NT_STAMP_SLOT_DEFAULT);
    d.postitColors = ntNormColorList(u.postitColors, 3, NT_POSTIT_SLOT_DEFAULT);
    return d;
  }
  /* 노트 본문 HTML — 허용하는 것만(글자 · 줄바꿈 · 형광펜/가림펜 mark) 남기고 나머지는 글자만 살려요 */
  function ntCleanHtml(html) {
    var s = String(html == null ? '' : html);
    if (!s) return '';
    if (s.length > 400000) s = s.slice(0, 400000);
    var doc = null;
    try { doc = new DOMParser().parseFromString('<div id="nt-root">' + s + '</div>', 'text/html'); } catch (e) { doc = null; }
    if (!doc) return '';
    var root = doc.getElementById('nt-root');
    if (!root) return '';
    function walk(node, out) {
      var kids = node.childNodes;
      for (var i = 0; i < kids.length; i++) {
        var c = kids[i];
        if (c.nodeType === 3) { out.appendChild(document.createTextNode(c.nodeValue)); continue; }
        if (c.nodeType !== 1) continue;
        var tag = String(c.tagName || '').toLowerCase();
        if (tag === 'br') { out.appendChild(document.createElement('br')); continue; }
        if (tag === 'span' && String(c.getAttribute('class') || '').indexOf('nt-ink') >= 0) {
          var ik = String(c.getAttribute('data-ink') || '');
          if (NT_PEN_COLOR_KEYS.indexOf(ik) < 0) { ik = ''; NT_PEN_COLOR_KEYS.forEach(function (k) { if (!ik && String(c.getAttribute('class') || '').indexOf('nt-i-' + k) >= 0) ik = k; }); }
          if (ik) {
            var isp = document.createElement('span');
            isp.className = 'nt-ink nt-i-' + ik; isp.setAttribute('data-ink', ik);
            var ihx = ntHexClean(c.style ? c.style.getPropertyValue('--nt-c') : '');
            if (ihx) isp.style.setProperty('--nt-c', ihx);
            walk(c, isp);
            if (isp.childNodes.length) out.appendChild(isp);
          } else walk(c, out);
          continue;
        }
        if (tag === 'span' && String(c.getAttribute('class') || '').indexOf('nt-photo') >= 0) {
          var mid = String(c.getAttribute('data-mid') || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 40);
          if (mid) {
            var sp = document.createElement('span');
            sp.className = 'nt-photo'; sp.setAttribute('contenteditable', 'false');
            sp.setAttribute('data-mid', mid);
            sp.setAttribute('data-w', String(Math.max(1, Math.min(4000, Math.round(Number(c.getAttribute('data-w')) || 4)))));
            sp.setAttribute('data-h', String(Math.max(1, Math.min(4000, Math.round(Number(c.getAttribute('data-h')) || 3)))));
            sp.setAttribute('data-wp', String(Math.max(20, Math.min(100, Math.round(Number(c.getAttribute('data-wp')) || 100)))));
            var pal0 = c.getAttribute('data-al');
            if (pal0 === 'center' || pal0 === 'right') sp.setAttribute('data-al', pal0);
            out.appendChild(sp);
          }
          continue;
        }
        /* v368 — 인라인 모형(nt-shape) 삭제: 저장본에 남은 모형은 버려요 */
        if (tag === 'span' && String(c.getAttribute('class') || '').indexOf('nt-shape') >= 0) { continue; }
        /* v370 — 굵게(b/strong·font-weight) · 글자색(span style color / font color / span.nt-tc) 보존 */
        if (tag === 'span') {
          var spSt = c.style || null;
          /* v371 — 글자 크기 span.nt-fs(data-fs) 보존 */
          var clFs = String(c.getAttribute('class') || '');
          var fsRaw = Number(c.getAttribute('data-fs'));
          if (clFs.indexOf('nt-fs') >= 0 && isFinite(fsRaw) && fsRaw >= 11 && fsRaw <= 28) {
            var fsv = Math.round(fsRaw * 2) / 2;
            var fsel = document.createElement('span');
            fsel.className = 'nt-fs';
            fsel.setAttribute('data-fs', String(fsv));
            fsel.style.fontSize = fsv + 'px';
            walk(c, fsel);
            if (fsel.childNodes.length) out.appendChild(fsel);
            continue;
          }
          var fw = spSt ? String(spSt.fontWeight || '') : '';
          var isBoldSpan = (fw === 'bold' || fw === 'bolder' || Number(fw) >= 600);
          var spHex = (spSt ? ntHexClean(spSt.color || '') : '') || ntHexClean(c.getAttribute('data-c') || '');
          if (isBoldSpan || spHex) {
            var box = document.createElement('span');
            walk(c, box);
            if (box.childNodes.length) {
              var curNode = box;
              if (isBoldSpan) { var be = document.createElement('b'); while (curNode.firstChild) be.appendChild(curNode.firstChild); curNode.appendChild(be); }
              if (spHex) {
                /* v375 — 이미 같은 색 span.nt-tc 하나로만 감싸져 있으면 같은 색을 또 겹쳐 싸지 않아요 */
                var chOnly = curNode.childNodes.length === 1 ? curNode.firstChild : null;
                if (chOnly && chOnly.nodeType === 1 && chOnly.tagName === 'SPAN' && chOnly.className === 'nt-tc' && String(chOnly.getAttribute('data-c') || '').toLowerCase() === spHex) {
                  /* 그대로 */
                } else {
                  var ce = document.createElement('span'); ce.className = 'nt-tc'; ce.setAttribute('data-c', spHex); ce.style.color = spHex; while (curNode.firstChild) ce.appendChild(curNode.firstChild); curNode.appendChild(ce);
                }
              }
              while (curNode.firstChild) out.appendChild(curNode.firstChild);
            }
            continue;
          }
          walk(c, out);
          continue;
        }
        if (tag === 'font') {
          var fHex = ntHexClean(c.getAttribute('color') || '');
          if (fHex) {
            var fe = document.createElement('span'); fe.className = 'nt-tc'; fe.setAttribute('data-c', fHex); fe.style.color = fHex;
            walk(c, fe);
            /* v375 — 안쪽이 같은 색 span.nt-tc 하나뿐이면 중복으로 겹치지 않게 그대로 올려요 */
            var fOnly = fe.childNodes.length === 1 ? fe.firstChild : null;
            if (fOnly && fOnly.nodeType === 1 && fOnly.tagName === 'SPAN' && fOnly.className === 'nt-tc' && String(fOnly.getAttribute('data-c') || '').toLowerCase() === fHex) {
              out.appendChild(fOnly);
            } else if (fe.childNodes.length) out.appendChild(fe);
          } else walk(c, out);
          continue;
        }
        if (tag === 'b' || tag === 'strong') {
          var bel = document.createElement('b');
          walk(c, bel);
          if (bel.childNodes.length) {
            /* v373 — 굵은 글자에 글자색을 입힌 경우(b style="color:…")도 색을 잃지 않게 저장 */
            var bHex = ntHexClean(c.style ? c.style.color : '');
            if (bHex) {
              var btc = document.createElement('span'); btc.className = 'nt-tc'; btc.setAttribute('data-c', bHex); btc.style.color = bHex;
              btc.appendChild(bel); out.appendChild(btc);
            } else out.appendChild(bel);
          }
          continue;
        }
        if (tag === 'table') {
          var tb = document.createElement('table');
          tb.className = 'nt-table';
          var wp = Number(c.getAttribute('data-wp'));
          var ml = Number(c.getAttribute('data-ml'));
          var hasW = isFinite(wp) && c.getAttribute('data-wp') !== null && wp >= 30 && wp <= 100;
          if (hasW) {
            wp = Math.round(wp * 10) / 10;
            if (!(isFinite(ml) && ml >= 0 && ml <= 70)) ml = 0;
            ml = Math.round(ml * 10) / 10;
            tb.setAttribute('data-wp', String(wp));
            tb.setAttribute('data-ml', String(ml));
            tb.style.width = wp + '%';
            tb.style.marginLeft = ml + '%';
          }
          var maxCols = 0;
          /* v369 — 표 세로(행) 높이도 저장·복원해요 (data-rh = 행 높이 logical px 목록) */
          var rhArr = [];
          String(c.getAttribute('data-rh') || '').split(',').slice(0, 40).forEach(function (x) {
            var hv = Math.round(Number(x));
            if (isFinite(hv) && hv >= 20 && hv <= 800) rhArr.push(hv);
          });
          var builtRows = 0;
          Array.prototype.slice.call(c.querySelectorAll('tr')).slice(0, 40).forEach(function (tr) {
            var row = document.createElement('tr');
            Array.prototype.slice.call(tr.children).slice(0, 12).forEach(function (cell) {
              if (!/^(td|th)$/i.test(cell.tagName)) return;
              var td = document.createElement(cell.tagName.toLowerCase());
              td.setAttribute('contenteditable', 'true');
              walk(cell, td);
              if (!td.childNodes.length) td.appendChild(document.createElement('br'));
              row.appendChild(td);
            });
            if (row.children.length) {
              maxCols = Math.max(maxCols, row.children.length);
              if (rhArr[builtRows]) row.style.height = rhArr[builtRows] + 'px';
              builtRows++;
              tb.appendChild(row);
            }
          });
          if (rhArr.length && builtRows) tb.setAttribute('data-rh', rhArr.slice(0, builtRows).join(','));
          if (maxCols && hasW) {
            var cg = document.createElement('colgroup');
            var cw = Math.round((100 / maxCols) * 100) / 100;
            for (var cc = 0; cc < maxCols; cc++) { var ce = document.createElement('col'); ce.style.width = cw + '%'; cg.appendChild(ce); }
            tb.insertBefore(cg, tb.firstChild);
          }
          if (tb.querySelector('tr')) out.appendChild(tb);
          continue;
        }
        if (tag === 'div' || tag === 'p') {
          var dv = document.createElement('div');
          walk(c, dv);
          out.appendChild(dv);
          continue;
        }
        if (tag === 'mark') {
          var cls = String(c.getAttribute('class') || '');
          var kind = cls.indexOf('nt-mk') >= 0 ? 'nt-mk' : (cls.indexOf('nt-ul') >= 0 ? 'nt-ul' : (cls.indexOf('nt-wv') >= 0 ? 'nt-wv' : (cls.indexOf('nt-ds') >= 0 ? 'nt-ds' : (cls.indexOf('nt-gl') >= 0 ? 'nt-gl' : (cls.indexOf('nt-hl') >= 0 ? 'nt-hl' : '')))));
          if (kind === 'nt-gl') {
            var gm = document.createElement('mark');
            gm.className = 'nt-gl';
            gm.setAttribute('data-g', String(c.getAttribute('data-g') || '').slice(0, 300));
            walk(c, gm);
            if (gm.childNodes.length) out.appendChild(gm);
            continue;
          }
          var col = String(c.getAttribute('data-c') || '');
          if (NT_COLOR_KEYS.indexOf(col) < 0) {
            col = '';
            NT_COLOR_KEYS.forEach(function (k) { if (!col && cls.indexOf('nt-c-' + k) >= 0) col = k; });
          }
          if (kind && col) {
            var m = document.createElement('mark');
            m.className = kind + ' nt-c-' + col;
            m.setAttribute('data-c', col);
            var mhx = ntHexClean(c.style ? c.style.getPropertyValue('--nt-c') : '');
            if (mhx) m.style.setProperty('--nt-c', mhx);
            walk(c, m);
            if (m.childNodes.length) out.appendChild(m);
            continue;
          }
          walk(c, out);
          continue;
        }
        walk(c, out);
      }
    }
    var wrap = document.createElement('div');
    walk(root, wrap);
    return wrap.innerHTML;
  }
  function ntNormLinks(list) {
    if (!Array.isArray(list)) return [];
    var out = [], seen = {};
    list.forEach(function (l, i) {
      if (!l || typeof l !== 'object') return;
      var u = String(l.url || '').trim().slice(0, 600);
      if (!/^https?:\/\//i.test(u)) return;
      var id = (typeof l.id === 'string' && /^[a-z0-9_-]{1,32}$/i.test(l.id)) ? l.id : ('nl' + Date.now().toString(36) + i.toString(36));
      while (seen[id]) id += 'x';
      seen[id] = 1;
      var x = Number(l.x), y = Number(l.y);
      out.push({
        id: id, url: u, label: String(l.label == null ? '' : l.label).replace(/\s+/g, ' ').trim().slice(0, 24),
        x: isFinite(x) ? Math.max(0, Math.min(96, Math.round(x * 10) / 10)) : 8 + (i % 4) * 22,
        y: isFinite(y) ? Math.max(0, Math.min(96, Math.round(y * 10) / 10)) : 6 + (i % 5) * 9
      });
    });
    return out.slice(0, 40);
  }
  /* 2026-12-27 v367 — 종이 위 자유 손그림 벡터 획 (x=종이 너비 비율 0~1, y=종이 위쪽 기준 px) */
  function ntNormStrokes(list) {
    if (!Array.isArray(list)) return [];
    var out = [], total = 0;
    list.forEach(function (st) {
      if (!st || typeof st !== 'object') return;
      var c = String(st.c || '').slice(0, 24);
      if (!/^#[0-9a-f]{3,8}$/i.test(c)) c = '#1f2937';
      var w = Number(st.w);
      w = (isFinite(w) && w > 0 && w <= 40) ? Math.round(w * 10) / 10 : 3;
      var pts = Array.isArray(st.pts) ? st.pts : [];
      var np = [];
      for (var i = 0; i < pts.length && i < 3000 && total < 40000; i++) {
        var p = pts[i];
        if (!p || p.length < 2) continue;
        var x = Number(p[0]), y = Number(p[1]);
        if (!isFinite(x) || !isFinite(y)) continue;
        np.push([Math.round(Math.max(0, Math.min(1, x)) * 10000) / 10000, Math.round(Math.max(0, Math.min(200000, y)) * 10) / 10]);
        total++;
      }
      if (np.length) out.push({ c: c, w: w, pts: np });
    });
    return out.slice(-400);
  }
  /* 2026-12-27 v367 — 무지 속지 자유 배치 텍스트 박스 (x·y = 종이 너비·높이 비율 %, 정렬은 박스마다) */
  function ntNormBoxes(list) {
    if (!Array.isArray(list)) return [];
    var out = [], seen = {};
    list.forEach(function (b, i) {
      if (!b || typeof b !== 'object') return;
      var id = (typeof b.id === 'string' && /^[a-z0-9_-]{1,32}$/i.test(b.id)) ? b.id : ('nb' + Date.now().toString(36) + i.toString(36));
      while (seen[id]) id += 'x';
      seen[id] = 1;
      var x = Number(b.x), y = Number(b.y);
      var boxRec = {
        id: id,
        x: isFinite(x) ? Math.max(0, Math.min(100, Math.round(x * 10) / 10)) : 6,
        y: isFinite(y) ? Math.max(0, Math.min(100, Math.round(y * 10) / 10)) : 2,
        align: (b.align === 'center' || b.align === 'right') ? b.align : 'left',
        html: typeof b.html === 'string' ? ntCleanHtml(b.html) : ''
      };
      /* v377 — 핀치로 조절한 글자 박스 폭(로지컬 px) */
      var bwv = Number(b.w);
      if (isFinite(bwv) && bwv >= 40 && bwv <= 2000) boxRec.w = Math.round(bwv);
      /* v377 — 직접 옮겨 둔 빈 박스는 리로드해도 지워지지 않게 유지 */
      if (b.keep) boxRec.keep = true;
      var bc = Number(b.cell);
      if (typeof b.cell === 'number' && isFinite(bc) && bc >= 0 && bc <= 11) boxRec.cell = Math.round(bc);
      out.push(boxRec);
    });
    return out.slice(0, 200);
  }
  /* 2026-12-27 v368 — 스탬프(도장) 목록: x·y = 종이 비율 %, size = 종이 기준 px, rot = 도 */
  function ntNormStamps(list) {
    if (!Array.isArray(list)) return [];
    var out = [], seen = {};
    list.forEach(function (st, i) {
      if (!st || typeof st !== 'object') return;
      var shape = NT_STAMP_SHAPES.indexOf(st.shape) >= 0 ? st.shape : '';
      if (!shape) return;
      var id = (typeof st.id === 'string' && /^[a-z0-9_-]{1,32}$/i.test(st.id)) ? st.id : ('ns' + Date.now().toString(36) + i.toString(36));
      while (seen[id]) id += 'x';
      seen[id] = 1;
      var x = Number(st.x), y = Number(st.y), size = Number(st.size), rot = Number(st.rot);
      var color = String(st.color || '').slice(0, 24);
      if (!/^#[0-9a-f]{3,8}$/i.test(color)) color = '#1f2937';
      out.push({
        id: id, shape: shape,
        x: isFinite(x) ? Math.max(0, Math.min(100, Math.round(x * 10) / 10)) : 50,
        y: isFinite(y) ? Math.max(0, Math.min(100, Math.round(y * 10) / 10)) : 50,
        size: (isFinite(size) && size >= 16 && size <= 360) ? Math.round(size) : 84,
        rot: isFinite(rot) ? Math.max(-180, Math.min(180, Math.round(rot))) : 0,
        color: color
      });
    });
    return out.slice(0, 200);
  }
  /* 2026-12-27 v372 — 포스트잇 목록: x·y = 종이 비율 %, size = 종이 기준 px(로지컬), rot = 도, color = 파스텔 배경색, html = 글자
     v373 — w·h(가로·세로 로지컬 px)를 따로 저장 (예전 size만 있는 포스트잇은 w=h=size로 이어받음) */
  function ntNormPostits(list) {
    if (!Array.isArray(list)) return [];
    var out = [], seen = {};
    list.forEach(function (p, i) {
      if (!p || typeof p !== 'object') return;
      var shape = (p.shape === 'circle' || p.shape === 'square') ? p.shape : 'square';
      var id = (typeof p.id === 'string' && /^[a-z0-9_-]{1,32}$/i.test(p.id)) ? p.id : ('npi' + Date.now().toString(36) + i.toString(36));
      while (seen[id]) id += 'x';
      seen[id] = 1;
      var x = Number(p.x), y = Number(p.y), size = Number(p.size), rot = Number(p.rot);
      var sz0 = (isFinite(size) && size >= 56 && size <= 1200) ? Math.round(size) : 132;
      var w0 = Number(p.w), h0 = Number(p.h);
      var pw = (isFinite(w0) && w0 >= 56 && w0 <= 1200) ? Math.round(w0) : sz0;
      var ph = (isFinite(h0) && h0 >= 56 && h0 <= 1200) ? Math.round(h0) : sz0;
      var color = ntHexClean(p.color) || (shape === 'circle' ? '#ffd3e2' : '#fff3a6');
      out.push({
        id: id, shape: shape,
        x: isFinite(x) ? Math.max(0, Math.min(100, Math.round(x * 10) / 10)) : 50,
        y: isFinite(y) ? Math.max(0, Math.min(100, Math.round(y * 10) / 10)) : 50,
        w: pw, h: ph, size: Math.max(pw, ph),
        /* v374 — 포스트잇 회전 기능 삭제: 저장본의 rot은 무시하고 항상 0 */
        rot: 0,
        color: color,
        bold: !!p.bold,
        textColor: ntHexClean(p.textColor) || '',
        html: typeof p.html === 'string' ? ntCleanHtml(p.html).slice(0, 4000) : ''
      });
    });
    return out.slice(0, 100);
  }
  /* v377 — 자유 배치 사진 목록: x·y = 종이 비율 %(왼쪽·위), wp = 종이 폭 대비 %, w·h = 원본 비율 */
  function ntNormPhotos(list) {
    if (!Array.isArray(list)) return [];
    var out = [], seen = {};
    list.forEach(function (p, i) {
      if (!p || typeof p !== 'object') return;
      var id = String(p.id || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 40);
      if (!id) return;
      if (seen[id]) return; seen[id] = 1;
      var x = Number(p.x), y = Number(p.y), wp = Number(p.wp), w = Number(p.w), h = Number(p.h);
      out.push({
        id: id,
        x: isFinite(x) ? Math.max(0, Math.min(100, Math.round(x * 10) / 10)) : 8,
        y: isFinite(y) ? Math.max(0, Math.min(100, Math.round(y * 10) / 10)) : 8,
        wp: isFinite(wp) ? Math.max(4, Math.min(100, Math.round(wp * 10) / 10)) : 80,
        w: isFinite(w) && w >= 1 ? Math.max(1, Math.min(4000, Math.round(w))) : 4,
        h: isFinite(h) && h >= 1 ? Math.max(1, Math.min(4000, Math.round(h))) : 3
      });
    });
    return out.slice(0, 120);
  }
  function ntNormNote(n, i, boards) {
    n = (n && typeof n === 'object') ? n : {};
    var boardIds = (boards || []).map(function (b) { return b.id; });
    var id = (typeof n.id === 'string' && /^[a-z0-9_-]{1,48}$/i.test(n.id)) ? n.id : '';
    if (!id) id = 'nt' + Date.now().toString(36) + (i || 0).toString(36) + Math.floor(Math.random() * 1296).toString(36);
    var now = Date.now();
    var bid = (typeof n.boardId === 'string' && boardIds.indexOf(n.boardId) >= 0) ? n.boardId : (boardIds[0] || '');
    var ord = Number(n.order);
    if (!isFinite(ord)) ord = i || 0;
    return {
      id: id,
      title: typeof n.title === 'string' ? n.title.slice(0, 120) : '',
      html: typeof n.html === 'string' ? ntCleanHtml(n.html) : '',
      summary: typeof n.summary === 'string' ? n.summary.slice(0, 2000) : '',
      starred: !!n.starred,
      paper: NT_PAPERS.indexOf(n.paper) >= 0 ? n.paper : 'lined',
      paperColor: NT_PAPER_COLORS.indexOf(n.paperColor) >= 0 ? n.paperColor : 'cream',
      links: ntNormLinks(n.links),
      strokes: ntNormStrokes(n.strokes),
      boxes: ntNormBoxes(n.boxes),
      stamps: ntNormStamps(n.stamps),
      postits: ntNormPostits(n.postits),
      photos: ntNormPhotos(n.photos),
      parentId: (typeof n.parentId === 'string' && /^[a-z0-9_-]{1,48}$/i.test(n.parentId) && n.parentId !== id) ? n.parentId : '',
      collapsed: n.collapsed !== false,
      paperAlign: (n.paperAlign === 'center' || n.paperAlign === 'right') ? n.paperAlign : 'left',
      boardId: bid,
      order: ord,
      created: (typeof n.created === 'number' && isFinite(n.created) && n.created > 0) ? n.created : now,
      updated: (typeof n.updated === 'number' && isFinite(n.updated) && n.updated > 0) ? n.updated : now
    };
  }
  function ntNormNotes(list, boards) {
    if (!Array.isArray(list)) return [];
    var seen = {}, out = [];
    list.forEach(function (n, i) {
      var x = ntNormNote(n, i, boards);
      while (seen[x.id]) x.id = x.id + '-' + i + Math.floor(Math.random() * 36).toString(36);
      seen[x.id] = 1;
      out.push(x);
    });
    /* v368 — 다단계 트리: 없는 부모는 맨 위로, 자기 자손 안으로 들어가는 순환은 끊어요 */
    var byId = {};
    out.forEach(function (x) { byId[x.id] = x; });
    out.forEach(function (x) { if (x.parentId && !byId[x.parentId]) x.parentId = ''; });
    out.forEach(function (x) {
      var walk = x, guard = 0;
      while (walk && walk.parentId && guard++ < 200) {
        if (walk.parentId === x.id) { x.parentId = ''; break; }
        walk = byId[walk.parentId] || null;
      }
      if (guard >= 200) x.parentId = '';
    });
    /* 부모와 게시판이 다르면 부모 게시판을 따라가요 */
    for (var pass = 0; pass < 12; pass++) {
      var changed = false;
      out.forEach(function (x) {
        if (x.parentId && byId[x.parentId] && byId[x.parentId].boardId !== x.boardId) {
          x.boardId = byId[x.parentId].boardId; changed = true;
        }
      });
      if (!changed) break;
    }
    return out;
  }
  /* 2026-12-27 — 노트 문제풀기 최근 결과·오답 기록 */
  function ntNormQuiz(q) {
    q = (q && typeof q === 'object') ? q : {};
    function nrec(r) {
      if (!r || typeof r !== 'object') return null;
      var total = Math.max(0, Math.round(Number(r.total) || 0));
      if (!total) return null;
      var score = Math.max(0, Math.min(total, Math.round(Number(r.score) || 0)));
      var wrong = (Array.isArray(r.wrong) ? r.wrong : []).slice(0, 12).map(function (w) {
        w = (w && typeof w === 'object') ? w : {};
        return { q: String(w.q || '').slice(0, 300), my: String(w.my || '').slice(0, 120), ans: String(w.ans || '').slice(0, 120), why: String(w.why || '').slice(0, 600) };
      });
      return {
        at: (Number(r.at) > 0) ? Number(r.at) : Date.now(),
        score: score, total: Math.min(100, total),
        mode: r.mode === 'blank' ? 'blank' : 'ai',
        noteIds: (Array.isArray(r.noteIds) ? r.noteIds : []).map(function (x) { return String(x).slice(0, 48); }).slice(0, 30),
        wrong: wrong
      };
    }
    var hist = (Array.isArray(q.history) ? q.history : []).map(nrec).filter(Boolean).slice(0, 20);
    return { last: nrec(q.last), history: hist };
  }

  /* =========================================================
     2026-12-23 — 하우스 > 데일리 > 버킷리스트(구 목표) · 운세(사주·뽑기)
     · 2026-12-28 v376 — 목표 구슬 → 버킷리스트 체크리스트 (state.bucketGoals 키·기존 항목 보존)
     · state.bucketGoals : 버킷리스트 (제목·완료 done·접힘 doneOpen · 예전 필드도 보존)
     · state.fortuneDraw : 오늘의 운세 뽑기 카드 4장 (날짜별 캐시 · 좋은 2 / 주의 2)
     ========================================================= */
  /* 예전 저장본의 아이콘 키 호환 — 별똥별(shoot) → 왕관, 해(sun) → 꽃 */



  /* 예전 구슬 목표의 완료 여부(모은 별 = 목표치)와 새 체크(done)를 함께 읽어요 */
  /* 예전 '목표' 칸(목표 여섯 칸 · 100일 타임라인)을 버킷리스트로 한 번만 옮겨요.
     state.challenge 원본은 그대로 두어 기록을 잃지 않아요. */

  /* ---- 버킷리스트 (2026-12-28 v376): 입력창 → 검색창 → 미완료 목록 → 맨 아래 완료 접이식 ---- */





  /* 수정칸만 일반 줄로 되돌려요 — 검색창·입력창으로 바로 옮겨갈 때 화면 전체를 다시 그리지 않게 */


  /* ---- 운세: 사주(사용자가 직접 입력한 state.saju) · 오늘의 일진(간지) ---- */
  /* 지지 본기(主氣) 천간 인덱스 — 子癸 · 丑己 · 寅甲 · 卯乙 · 辰戊 · 巳丙 · 午丁 · 未己 · 申庚 · 酉辛 · 戌戊 · 亥壬 */
   /* 생(生) */
   /* 극(克) */
   /* 나를 극하는 오행 */
   /* 나를 생하는 오행 */


  /* 사주 입력 — 한자·한글 2글자를 받아 한자로 바꿔요. 입력값 자체는 기기에만 저장해요. */
  /* 2026-12-23 — 사주 기본값 복원(사용자 승인). 이름·날짜·시각 같은 개인정보 없이 8글자 원국만 둬요 */
  /* 일간 기준 십신 — 같은 오행 비견/겁재 · 내가 생하는 식신/상관 · 내가 극하는 편재/정재 · 나를 극하는 편관/정관 · 나를 생하는 편인/정인 */

  /* ---- 현재 KST 시각과 시진(時辰) 간지 — 오자둔(五子遁): 甲·己일 甲子시 시작, 乙·庚일 丙子시, 丙·辛일 戊子시, 丁·壬일 庚子시, 戊·癸일 壬子시 ---- */

  /* 십신별 기본 가중치 — 식상(설기·생재)은 금전·학업에, 재성은 금전·애정에, 인성은 학업에, 관성은 애정에, 비겁은 경쟁·분산으로 감점 */

  /* ---- 사주 근거 한 줄 (폴백·제미나이 공통 표시용) ---- */

  /* ---- 운세: 나의 사주 카드 (입력·표시) ---- */

  /* ---- 운세: 오늘의 운세 (NEW에서 옮김) ---- */
  /* ---- 운세: 오늘의 5개 분야 (총운 | 애정 | 금전 | 학업 | 건강) ----
     · 총운은 data.json의 오늘의 운세(score 1~100 포함)를 그대로 쓰고, 애정·금전·학업·건강은 날짜 기준 하루 1회 Gemini로 받아
       state.fortuneDaily에 캐시해요.
     · Gemini 키 없음·400·오프라인일 때도 날짜 시드로 매일 다른 기본 덱(분야별 10종)을 골라 1~100점으로 보여 줘요. */
   /* 2026-12-23 — 사주 원국·일진·현재 시진 기반 점수와 근거(reason) 한 줄 · 예전 v2/v3 캐시 구분 */

  /* ---- 운세: 오늘의 운세 뽑기 (좋은 2 / 주의 2 · 하루 1번 Gemini · 기본 덱) ---- */
  function loadState() {
    var base = defaultState();
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw) return base;
    var saved = null;
    try { saved = JSON.parse(raw); } catch (e) { return base; }
    if (!saved || typeof saved !== 'object') return base;

    ['phrases', 'alarms', 'wnOrder', 'memos', 'workList'].forEach(function (k) {
      if (saved[k] !== undefined && saved[k] !== null) base[k] = saved[k];
    });
    base.officeListMemo = normalizeOfficeListMemo(saved.officeListMemo);
    if (typeof saved.quoteIndex === 'number') base.quoteIndex = saved.quoteIndex;
    if (saved.ideaBoard && typeof saved.ideaBoard === 'object' && Array.isArray(saved.ideaBoard.items)) {
      base.ideaBoard = saved.ideaBoard;
    }

    /* 2026-12-15 — 정원 단톡방·정원 글감·아하 삭제 */
    dropOldState(base, saved);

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

    /* 2026-12-22 — 오피스 일정 5개 달력 */
    base.uploadCal = normalizeUploadCal(saved.uploadCal);
    base.uploadCalSeeded261222 = true;


    /* 1번 방 케로베로 수첩 — 저장본을 안전하게 다듬어요 */
    base.petPassport = normalizePassport(saved.petPassport || base.petPassport);
    base.diy = normalizeDiy(saved.diy || base.diy);
    if (saved.holding && typeof saved.holding === 'object') {
      base.holding = saved.holding;
      /* 케톡 읽음 표시(readAt)는 뒤로 가지 않게 — 이 기기에 있던 값과 큰 값으로 합쳐요 */
      var prevHold = null;
      try { prevHold = (typeof state !== 'undefined' && state) ? state.holding : null; } catch (e) { prevHold = null; }
      mergeHoldingReadAt(base.holding, prevHold);
    }

    /* 2026-12-27 — 노트 탭 저장본 (예전 저장본 · Gist에 없어도 빈 값으로 안전 시작) */
    base.noteBoards = ntNormBoards(saved.noteBoards);
    base.notes = ntNormNotes(saved.notes, base.noteBoards);
    base.noteUi = ntNormUi(saved.noteUi);
    base.noteQuiz = ntNormQuiz(saved.noteQuiz);
    /* v368 — 서랍 트리 개편: 예전 저장본의 게시판·노트는 기본 접힘으로 한 번만 정리 */
    if (saved.noteTreeV !== 1) {
      base.noteBoards.forEach(function (b) { b.collapsed = true; });
      base.notes.forEach(function (n) { n.collapsed = true; });
    }
    base.noteTreeV = 1;
    if (!base.noteBoards.some(function (b) { return b.id === base.noteUi.boardId; })) {
      base.noteUi.boardId = base.noteBoards[0].id;
    }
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

  var state = loadState();
  var currentDay = todayKey();
  var currentRoom = 'home';

  /* ---------------------------------------------------------
     2026-12-27 — ≡ 서랍 맨 아래 저장 용량 미터 (localStorage 전체 · UTF-16 기준 · 한도 5.0 MB)
     · 숫자와 얇은 파스텔 막대만 — 70% 이상 연코랄/노랑, 85% 이상 경고 색
  --------------------------------------------------------- */
  var KK_STORAGE_LIMIT = 5 * 1024 * 1024;
  var kkStoreT = 0;
  function kkStorageBytes() {
    var total = 0;
    try {
      var LS = window.localStorage;
      for (var i = 0; i < LS.length; i++) {
        var k = LS.key(i) || '';
        var v = LS.getItem(k) || '';
        total += (k.length + v.length) * 2;
      }
    } catch (e) { /* 무시 */ }
    return total;
  }
  function kkStorageMb() {
    return (kkStorageBytes() / (1024 * 1024)).toFixed(2);
  }
  function kkStorageMeterPaint() {
    var el = document.getElementById('po-store');
    if (el) el.textContent = kkStorageMb() + ' MB';
  }
  /* 2026-12-27 v367 — 상단 MB 배지 탭: localStorage 키·항목별 크기(KB 내림차순, UTF-16 2바이트 기준) */
  function kkStorageBreakdown() {
    var out = [];
    try {
      var ls = window.localStorage;
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        if (!k) continue;
        var v = ls.getItem(k) || '';
        out.push({ key: k, label: k === KEY ? '앱 데이터' : k, bytes: (k.length + v.length) * 2 });
        if (k === KEY) {
          try {
            var obj = JSON.parse(v);
            if (obj && typeof obj === 'object') {
              Object.keys(obj).forEach(function (f) {
                var sz = 0;
                try { var t = JSON.stringify(obj[f]); sz = t == null ? 0 : t.length; } catch (e) { sz = 0; }
                if (sz > 8000) out.push({ key: k + '.' + f, label: '· ' + f, bytes: (f.length + sz) * 2, child: true });
              });
            }
          } catch (e2) { /* 무시 */ }
        }
      }
    } catch (e3) { /* 무시 */ }
    out.sort(function (a, b) { return b.bytes - a.bytes; });
    return out.slice(0, 16);
  }
  /* 삭제된 기능(체험단·칭호 캐시 등)의 남은 저장 조각만 조용히 정리 — 실제 데이터는 건드리지 않아요 */
  function kkDeadKeysPrune() {
    var freed = 0;
    try {
      var ls = window.localStorage, del = [];
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        if (!k) continue;
        if (/^kero_camp_/i.test(k) || /^kk-campaigns?(-|$)/i.test(k) || /^kk-titles-v\d+$/i.test(k) || /^kk-fridge-cache/i.test(k)) del.push(k);
      }
      del.forEach(function (k) { var v = ls.getItem(k) || ''; freed += (k.length + v.length) * 2; try { ls.removeItem(k); } catch (e) { /* 무시 */ } });
    } catch (e2) { /* 무시 */ }
    return freed;
  }
  function kkStorageMeterSoon() {
    if (kkStoreT) return;
    kkStoreT = window.setTimeout(function () { kkStoreT = 0; try { kkStorageMeterPaint(); } catch (e) { /* 무시 */ } }, 60);
  }

  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {
      /* 저장 공간이 꽉 찼거나 브라우저가 막은 경우 — 오류 인턴이 알려 줘요 */
      try { if (window.KH && KH.reportBug) KH.reportBug({ source: '저장 실패', message: '기기에 기록을 저장하지 못했어요 · 저장 공간을 확인해 주세요', where: 'localStorage' }); } catch (e2) { /* 무시 */ }
    }
    gistLocalChanged();
    autoBkSoon();
    autoBkPruneSoon();
    stCheckSoon();
    try { kkStorageMeterSoon(); } catch (eSm) { /* 무시 */ }
  }

  /* 저장할 때마다가 아니라 5초에 한 번만 — 용량이 80%를 넘으면 버그봇이 알려 줘요 */
  var stCheckT = 0;
  function wonText(n) {
    var v = Math.round(Number(n) || 0);
    return (v < 0 ? '-' : '') + Math.abs(v).toLocaleString('ko-KR') + '원';
  }
  function stCheckSoon() {
    if (stCheckT) return;
    stCheckT = window.setTimeout(function () {
      stCheckT = 0;
      try { if (window.KH && KH.storageCheck) KH.storageCheck(); } catch (e) { /* 무시 */ }
    }, 5000);
  }

  function day(k) {
    var key = k || currentDay;
    if (!state.days || typeof state.days !== 'object') state.days = {};
    if (!state.days[key]) state.days[key] = { sns: {} };
    var d = state.days[key];
    if (!d.sns || typeof d.sns !== 'object') d.sns = {};
    return d;
  }

  /* ---------------------------------------------------------
     3. 날짜 계산 (주 루틴 · 격주 · 반복 일정 · D-day)
  --------------------------------------------------------- */


  /* 1번 방 D-DAY 칸 — 목표 날짜까지 남은 날 (D-23 · D-DAY · D+3) */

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

  /* 케로가 한 마디 — 1~5번 방과 정원에 실제로 들어 있는 내용에서 골라요 */
  function keroLines() {
    var t = todayKey();
    var lines = [];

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

    var news = fortuneData && fortuneData.news;
    if (news && news.national && news.national.length) {
      lines.push('오늘 뉴스: ' + keroTrim(news.national[0].title, 26));
    }

    lines.push('케로가 지켜보고 있어요 🐾');
    lines.push('오늘도 화이팅이에요!');
    lines.push('심심해요… 케로를 눌러 줘요 🐶');
    return lines;
  }

  /* 베로가 한 마디 — 케로 동생다운 애교 말투로, 1~5번 방과 정원의 실제 내용을 골라요 */
  function veroLines() {
    var t = todayKey();
    var lines = [];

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
  /* D-DAY 칸 순서 — 꾹 눌러 바꾼 순서(state.ddayOrder)를 먼저 따르고,
     저장된 순서가 없으면 내용이 있는 칸부터 보여 줘요. */

  /* D-DAY 칸에 담을 수 있는 달력 일정 — 특별한 일정 + 달력에 적은 기록 */

  /* 2026-12-20 — 내장 공휴일·기념일을 D-DAY 칸에 바로 담기/빼기
     · 같은 제목·날짜가 이미 D-DAY에 있으면 중복으로 만들지 않고 그 칸을 비워요
     · 화면에 보이는 빈 칸부터 채우고, 세 칸이 다 차 있으면 덮어쓰지 않고 알려 줘요 */

  /* D-DAY 칸 — 달력 일정을 톡 누르면 바로 담기고, 직접 적어도 돼요 */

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
        playSfx('calendar');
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

  /* 부산 모기 소식 — data.json의 mosquito 상태를 먼저 보고, 없으면 계절로 판단해요 */
  function petSexBadge() {
    return '<span class="pp-sex" title="여아" aria-label="여아">\u2640</span>';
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
    document.body.style.overflow = sheetOpen ? 'hidden' : '';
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
     7. 뉴스 · 날씨 · 운세 데이터
  --------------------------------------------------------- */
  var fortuneData = null;
  var fortuneState = 'idle'; /* idle | loading | ok | fail */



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
  /* 총운 점수 — data.json의 score(또는 예전 luckyPct)를 1~100 그대로 쓰고, 없으면 날짜 시드로 1~100 */

  /* 오늘의 운세 카드 — 2026-12-23 하우스 > 데일리 > 운세 서브탭으로 옮김 (사진 2의 키워드·총운 알약 + 픽셀 카드) */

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
    var shown = state.memos.filter(function (memo) { return memo; });
    if (!shown.length) {
      html += '<div class="card"><p class="card-sub">메모장이 없어요. ＋ 추가로 만들어 보세요.</p></div>';
    }
    shown.forEach(function (memo) {
      html += memoCardHtml(memo);
    });
    html += '</div>';

    paintRoom('4', { memos: html });
  }

  function renderNew() {
    ensureNewLiveToday();
    var data = fortuneData;
    var news = data && data.news;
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
  /* 꾹 누르는 동안 이만큼 움직이면 '스크롤하겠구나'로 보고 끌기를 접어요.
     터치는 브라우저가 스크롤을 시작하는 거리(약 8px)보다 살짝 작게 잡아야,
     손가락이 살짝 흘러도 페이지가 먼저 스크롤되는 일이 없어요 (2026-12-23) */
  var HOLD_TOUCH_SLOP = 6;
  var HOLD_MOUSE_SLOP = 8;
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


  /* 1번 방 루틴 체크리스트 순서 (모닝 · 나이트 · 샤워) */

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
    if (target.closest('button, a, input, textarea, select, label, [data-hr], .mb-tools, .mb-additem, .mb-hrrow, .wn-additem, .mb-newitem, .mb-addbtn')) return null;
    /* 3번 방 문구 칸('알림' · '자주 쓰는 문구' · 글감 메모)도 꾹 누르면 순서를 바꿔요 */
    var wn = target.closest('.wn-card[data-wn], .phrase-acc[data-card]');
    if (wn) return { kind: 'workcard', el: wn, list: wn.parentNode };
    var li = target.closest('li.cb-item');
    if (li && !li.classList.contains('cb-hr')) {
      var board = li.closest('details.memo-board');
      return { kind: 'item', el: li, list: li.closest('.cb-list'), memoId: board ? board.getAttribute('data-memo') : '' };
    }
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

  function dragHoldStart(meta, x, y, slop) {
    dragHoldCancel();
    if (meta.el.classList) meta.el.classList.add('pressing');
    dragHold = {
      el: meta.el,
      x: x, y: y,
      slop: slop || HOLD_MOUSE_SLOP,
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
    if (meta.kind === 'goalrow') document.body.classList.add('kk-goal-drag');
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
    el.style.userSelect = 'none';
    el.style.webkitUserSelect = 'none';
    el.style.webkitTouchCallout = 'none';
    el.style.transition = 'transform .07s linear, box-shadow .2s ease';
    el.style.transform = dragTransform(meta.kind, 0, 0);
    /* 처음 잰 자리와 실제로 놓인 자리가 다르면 그만큼 더해서 손가락에 맞춰요 */
    var nr = el.getBoundingClientRect();
    var fixX = r.left - nr.left, fixY = r.top - nr.top;
    if (Math.abs(fixX) > 0.5 || Math.abs(fixY) > 0.5) {
      el.style.left = (r.left + fixX) + 'px';
      el.style.top = (r.top + fixY) + 'px';
    }
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* 무시 */ }
  }

  /* 목표 카드는 꾹 누르는 순간 살짝 떠오르게(살짝 커지게) 해요 — 끌기 시작했다는 시각 피드백 */
  function dragTransform(kind, dx, dy) {
    var tr = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
    if (kind === 'goalrow') tr += ' scale(1.02)';
    return tr;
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
  /* 목표 카드 순서 — 바꿔 놓은 차례를 state.bucketGoals.items 배열 순서로 바로 저장해요 */

  function dragFinish() {
    if (dragMove) {
      var d = dragMove;
      dragMove = null;
      document.body.classList.remove('kk-dragging');
      document.body.classList.remove('kk-goal-drag');
      /* 원래 자리(빈 자국)로 돌려놓고 원래 스타일을 되돌려요 */
      if (d.ph && d.ph.parentNode) d.ph.parentNode.replaceChild(d.el, d.ph);
      else if (d.list) d.list.appendChild(d.el);
      d.el.classList.remove('dragging');
      if (d.baseStyle) d.el.setAttribute('style', d.baseStyle);
      else d.el.removeAttribute('style');
      dragQuiet = Date.now() + 400;
      if (d.kind === 'memo') saveMemoOrder();
      else if (d.kind === 'item') saveItemOrder(d.memoId, d.list);
      else if (d.kind === 'workcard') saveWorkCardOrder(d.list);
      else if (d.kind === 'worknote') saveWorkNoteOrder(d.list);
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
    d.el.style.transform = dragTransform(d.kind, dx, dy);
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
    dragHoldStart(meta, e.clientX, e.clientY, HOLD_MOUSE_SLOP);
  });

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    if (dragMove) {
      if (e.cancelable) e.preventDefault();
      dragTo(e.clientY, e.clientX);
      return;
    }
    if (dragHold && (Math.abs(e.clientY - dragHold.y) > dragHold.slop || Math.abs(e.clientX - dragHold.x) > dragHold.slop)) dragHoldCancel();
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
    dragHoldStart(meta, t.clientX, t.clientY, HOLD_TOUCH_SLOP);
  }, { passive: true });

  /* 2026-12-23 — 끌고 있는 동안에는 어떤 경우에도 브라우저 스크롤을 막아요.
     window 캡처 단계에 passive:false 로 먼저 걸어 두어 다른 리스너보다 앞서 preventDefault 해요 */
  window.addEventListener('touchmove', function (e) {
    if (!dragMove) return;
    if (e.cancelable) e.preventDefault();
  }, { passive: false, capture: true });

  document.addEventListener('touchmove', function (e) {
    var t = e.touches && e.touches[0];
    if (dragMove) {
      if (e.cancelable) e.preventDefault();
      if (t) dragTo(t.clientY, t.clientX);
      return;
    }
    if (dragHold && t && (Math.abs(t.clientY - dragHold.y) > dragHold.slop || Math.abs(t.clientX - dragHold.x) > dragHold.slop)) dragHoldCancel();
  }, { passive: false });

  document.addEventListener('touchend', function () { dragFinish(); });
  document.addEventListener('touchcancel', function () { dragFinish(); });
  /* 앱이 가려지거나 포커스를 잃으면 끌기·스크롤 잠금을 바로 풀어요 */
  window.addEventListener('blur', function () { dragFinish(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) dragFinish(); });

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
    playSfx('memo');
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
        playSfx('memo');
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
    playSfx('memo');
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

  /* 2026-12-27 — 부산·근교 축제 일정은 data/festivals.json 에서 불러와요 (매주 스케줄 작업이 이 파일만 갈아 끼우면 끝) */
  var FESTIVALS_KEY = 'kk-festivals-v1';
  var festivalsData = null;
  var festivalsBusy = false;
  var FESTIVALS_FALLBACK = { date: '2026.12.27', title: '부산·근교 축제·박람회·행사', items: [
    { id: 'f1', title: '2026 서면 빛 축제', category: '축제', start: '2026-10-29', end: '2027-02-14', period: '2026.10.29 ~ 2027.02.14', place: '부산진구 서면 일원', free: true, price: '무료', link: 'https://search.naver.com/search.naver?query=2026+서면+빛+축제' },
    { id: 'f2', title: '제13회 해운대 빛축제', category: '축제', start: '2026-11-28', end: '2027-01-10', period: '2026.11.28 ~ 2027.01.10', place: '해운대구 구남로·해운대해수욕장', time: '18:00~23:00', free: true, price: '무료', link: 'https://search.naver.com/search.naver?query=제13회+해운대+빛축제' },
    { id: 'f3', title: '2026 광복로 겨울빛 트리축제', category: '축제', start: '2026-12-04', end: '2027-01-31', period: '2026.12.04 ~ 2027.01.31', place: '중구 광복로 일원', time: '17:30~22:30', free: true, price: '무료', link: 'https://search.naver.com/search.naver?query=2026+광복로+겨울빛+트리축제' },
    { id: 'f4', title: '제4회 온천천 빛 축제', category: '축제', start: '2026-12-18', end: '2027-02-10', period: '2026.12.18 ~ 2027.02.10', place: '동래구 온천천(동래역~수안초)', time: '17:00~23:00', free: true, price: '무료', link: 'https://search.naver.com/search.naver?query=제4회+온천천+빛+축제' },
    { id: 'f5', title: '제3회 밀락 루체 페스타 동백 개화전', category: '축제', start: '2026-11-14', end: '2027-01-10', period: '2026.11.14 ~ 2027.01.10', place: '수영구 민락 일원', link: 'https://search.naver.com/search.naver?query=밀락+루체+페스타+동백' },
    { id: 'f6', title: '광안리 M 드론×레이저쇼 2027 카운트다운', category: '축제', start: '2026-12-31', end: '2027-01-01', period: '2026.12.31 ~ 2027.01.01', place: '광안리해수욕장', time: '23:50~ · 드론 3,000대', free: true, price: '무료', link: 'https://search.naver.com/search.naver?query=광안리+M+드론+레이저쇼+카운트다운' },
    { id: 'f7', title: '2027 부산 시민의 종 타종행사', category: '행사', start: '2026-12-31', end: '2027-01-01', period: '2026.12.31 ~ 2027.01.01', place: '부산 시민의 종 일원', link: 'https://search.naver.com/search.naver?query=2027+부산+시민의+종+타종행사' },
    { id: 'f8', title: '간절곶 해맞이', category: '행사', start: '2026-12-31', end: '2027-01-01', period: '2026.12.31 ~ 2027.01.01', place: '울산 울주군 간절곶', link: 'https://search.naver.com/search.naver?query=간절곶+해맞이' },
    { id: 'f9', title: '거제 K-푸드로드 92데이 - 삶겹로드', category: '축제', start: '2026-12-23', end: '2026-12-28', period: '2026.12.23 ~ 2026.12.28', place: '경남 거제시 옥포', link: 'https://search.naver.com/search.naver?query=거제+K-푸드로드+92데이+삶겹로드' },
    { id: 'f10', title: '제40회 해운대 북극곰축제', category: '축제', start: '2027-01-16', end: '2027-01-17', period: '2027.01.16 ~ 2027.01.17', place: '해운대해수욕장', link: 'https://search.naver.com/search.naver?query=제40회+해운대+북극곰축제' }
  ] };
  function festivalsValid(ev) {
    return !!(ev && typeof ev === 'object' && Array.isArray(ev.items) && ev.items.length && ev.items.some(function (x) { return x && x.title; }));
  }
  function loadFestivals(force) {
    if (festivalsBusy) return;
    if (typeof fetch !== 'function') return;
    festivalsBusy = true;
    var url = 'data/festivals.json?v=' + APP_VER + (force ? '&t=' + Date.now() : '');
    fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (json) {
      festivalsBusy = false;
      if (!festivalsValid(json)) return;
      festivalsData = json;
      try { window.localStorage.setItem(FESTIVALS_KEY, JSON.stringify(json)); } catch (e1) { /* 무시 */ }
      if (currentRoom === '5') { try { renderNew(); } catch (eR) { /* 무시 */ } }
    }).catch(function () {
      festivalsBusy = false;
    });
  }
  function festivalsStored() {
    try {
      var raw = JSON.parse(window.localStorage.getItem(FESTIVALS_KEY) || 'null');
      return festivalsValid(raw) ? raw : null;
    } catch (e) { return null; }
  }
  function currentFestivals() {
    return festivalsValid(festivalsData) ? festivalsData : (festivalsStored() || FESTIVALS_FALLBACK);
  }

  function renderEvents(data) {
    var ev = currentFestivals();
    if (!festivalsValid(ev)) ev = data && data.events;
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
    var now = new Date();
    var ws = addDays(now, -((now.getDay() + 6) % 7));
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
    playSfx('list');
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
  /* 2번 방 수면 타이머 카드 — 7일 막대 그래프는 사용자 요청(2026-12-04)으로 뺐어요.
     타이머·기록 저장은 그대로 쓰고, 최근 기록은 아래 한 줄(sleepStatusText)로만 보여요. */
  /* 최근 7일 수면 기록으로 한 줄 상태 — 기록이 없으면 기록 없음만 */


  /* ---------------------------------------------------------
     10-1. 2번 방 — 뷰티
  --------------------------------------------------------- */
  /* ---------------------------------------------------------
     10-1-1. 2번 방 맨 위 — 다이어트 존 (단식 타이머 · 물 2L · 체중 그래프)
  --------------------------------------------------------- */

  /* 24시간이 넘어도 계속 누적해서 '1일 2시간 10분'처럼 적어요 */
  /* 오늘(또는 마지막 기록)이 바로 앞 기록보다 얼마나 달라졌는지 */



  /* 최근 7일 단식 기록 — 날짜별로 마친 단식 + 지금 진행 중인 시간 */



  /* 종료 버튼 — 실수로 끄지 않게 꾹(약 0.5초) 눌러야 확인 모달이 떠요 */


  /* 주의사항 — 오늘 피부 체크 날짜 옆 버튼을 누르면 열리는 팝업 */
  /* 주의사항 — 지금 보유 화장품 목록에 실제로 있는 제품만 보고 만들어요.
     목록에서 빼면 다음에 열 때 바로 사라지고, 새로 넣으면 성분에 맞게 붙어요. */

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
  function resetAiCheck() {
    geminiCheck = { state: '', text: '' };
    geminiDiscovery = { stamp: '', models: null, pending: null, pendingStamp: '', failStamp: '', failAt: 0 };
    geminiActiveModels = GEMINI_MODELS.slice();
    geminiDeadModels = {};
    geminiModelUsed = '';
    aiProviderUsed = '';
    aiModelUsed = '';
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
    if (!detail && err && err.tried) detail = String(err.tried);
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
    else if (err && (err.net || err.name === 'TypeError')) why = '네트워크 연결 실패(' + String(err.net || err.message || 'fetch').slice(0, 48) + ')';
    else why = '응답 없음(' + String((err && (err.name || err.message)) || 'Error').slice(0, 48) + ')';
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
            khBug('AI 오류', geminiErrorText(err), (opts && opts.slot ? String(opts.slot) : '제미나이') + ' · ' + (err.allTried || '') + (err && err.tried ? ' · ' + err.tried : ''));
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
    var netRetryUsed = false;
    var triedLog = [];
    function logTry(model, stage, err) {
      var tag = err && err.status ? String(err.status) : (err && err.timeout ? 'timeout' : ((err && (err.net || err.name)) || 'net'));
      triedLog.push(String(model || '').replace(/^gemini-/, 'g') + '/' + (stage === 'vertex' ? 'v' : 's') + ':' + tag);
      if (triedLog.length > 8) triedLog = triedLog.slice(-8);
    }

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
      function once() {
        return fetch(url, {
          method: 'POST', headers: headers, body: bodyStr || body,
          signal: ctl ? ctl.signal : (outer || undefined)
        });
      }
      return once().catch(function (e1) {
        /* 상태 코드 없이 끊긴 fetch(모바일 순간 끊김 등)는 한 번만 0.3초 뒤 다시 */
        if ((e1 && e1.status) || timedOut || (e1 && e1.name === 'AbortError')) throw e1;
        if ((outer && outer.aborted) || netRetryUsed) throw e1;
        netRetryUsed = true;
        return new Promise(function (res) { window.setTimeout(res, 300); }).then(function () {
          if (outer && outer.aborted) throw abortErr();
          if (timedOut) { var te1 = new Error('timeout'); te1.timeout = true; te1.status = 408; throw te1; }
          return once();
        });
      }).then(function (res) {
        if (!res.ok) {
          return geminiResponseError(res).then(function (err) { throw err; });
        }
        return res.json().catch(function () {
          var je = new Error('HTTP ' + res.status + ' 응답을 읽지 못했어요');
          je.status = res.status; je.code = 'BAD_JSON'; je.detail = 'JSON 아님';
          throw je;
        });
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
        /* 상태 없는 실패는 실제 원인(TypeError 이름·메시지·호스트)을 남겨 버그봇이 가리지 않게 */
        if (err && !err.status && !err.aborted && !err.timeout && !err.block) {
          err.net = err.net || err.name || 'Error';
          if (!err.detail) err.detail = (String(url).indexOf('aiplatform') >= 0 ? 'aiplatform' : 'generativelanguage') + ' · ' + mode + ' · ' + String(err.message || 'fetch 실패').slice(0, 90);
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
      if (i >= models.length) {
        var fe = studioErr || lastErr || new Error('all-failed');
        try { if (fe && !fe.tried && triedLog.length) fe.tried = triedLog.join(' '); } catch (eTl) { /* 무시 */ }
        return Promise.reject(fe);
      }
      var model = models[i];
      tryingModel = model;
      var ep = geminiEndpoints(model, key);
      var okReply = function (json) { geminiModelUsed = model; aiModelUsed = model; return readReply(json); };

      if (stage === 'vertex') {
        return postKeyOnly(ep.vertex, ep.vertexQuery, bodyFor(model)).then(okReply).catch(function (err) {
          if (err && err.aborted) throw err;
          lastErr = err;
          logTry(model, 'vertex', err);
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
        logTry(model, 'studio', err);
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

  function botNamesChanged() {
    try { renderVero(); } catch (e) { /* 무시 */ }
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
    document.body.style.overflow = (sheetOpen || passOpen) ? 'hidden' : '';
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
    playSfx('start');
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
        playSfx('done');
        toast('✨ 새 질문 글감 3개를 받았어요');
      })
      .catch(function (err) {
        topicBusy = false;
        refreshTopics();
        playSfx('error');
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
    playSfx('start');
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
        playSfx('done');
        toast('✨ 새 아이디어 ' + Math.min(items.length, IDEA_TOTAL) + '개를 받았어요');
      })
      .catch(function (err) {
        ideaBusy = false;
        renderVero();
        playSfx('error');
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
    if (kind === 'passport') hidePassport();
    else if (kind === 'briefing') hideBriefing();
    else if (kind === 'diyedit') applyEditMode(false);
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
    /* 없앤 하우스 방(DAILY·BEAUTY·가계부 = 1·2·8번 방) 주소로 오면 하늘(메모)로 */
    if (t === '1' || t === '2' || t === '8') t = 'home';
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
    if (t === 'home' && diyState().wing !== 'note' && typeof kkPopOpen === 'function' && typeof kkPopIsOpen === 'function' && !kkPopIsOpen()) {
      /* 하우스 기본 칸은 메모 */
      try { kkPopOpen(diyState().wing === 'office' ? 'work-boss' : 'room:4'); } catch (e) { /* 무시 */ }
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
    /* 노트 탭으로 다시 열면 하우스 방으로 끌어내리지 않아요 */
    if (diyState().wing === 'note') return;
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
    /* 케로홀딩스 — 펫케어 */
    var h = state.holding;
    if (h && typeof h === 'object') {
      var holdAdd = function (kind, text, meta) { add(kind === '펫케어' ? 'pp' : '', kind, text, meta); };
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
    /* 직접 붙인 칸 */
    d.order.forEach(function (rid) {
      /* 없앤 하우스 방(DAILY·BEAUTY·가계부 = 1·2·8번 방)에 붙어 있던 칸은 검색에서 빼요 */
      if (rid === '1' || rid === '2' || rid === '8') return;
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
    if (f.type === 'html') return f.html || '';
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
    var passOpen = !!(passportEl && !passportEl.hidden);
    var briefOpen = !!(briefingEl && !briefingEl.hidden);
    var gsOpen = !!(gsEl && !gsEl.hidden);
    document.body.style.overflow = (passOpen || briefOpen || gsOpen) ? 'hidden' : '';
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

  /* ---------------------------------------------------------
     16. 이벤트
  --------------------------------------------------------- */
  function rerender() {
    renderHome();
    try { if (window.KK_NOTE && KK_NOTE.onStateReload) KK_NOTE.onStateReload(); } catch (eNr) { /* 무시 */ }
    if (currentRoom === '3') renderWork();
    if (currentRoom === '4') renderMemoRoom();
    if (currentRoom === '5') renderNew();
    if (currentRoom === '7') renderRoom7();
    if (currentRoom && currentRoom.indexOf('rc-') === 0) renderCustomRoom(currentRoom);
    if (veroOpen()) renderVero();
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
      /* ---- 입구 베로 · 오늘의 브리핑 ---- */
      case 'open-briefing':
        openBriefing();
        break;
      case 'close-briefing':
        closeBriefing();
        break;

      /* ---- 앱 안 확인 모달 ---- */
      case 'ask-ok':
        closeAsk(true);
        break;
      case 'ask-cancel':
        closeAsk(false);
        break;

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
            playSfx('list');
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
            playSfx('delete');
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
        playSfx('list');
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
            playSfx('delete');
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
        playSfx('delete');
        break;
      }
      case 'wn-item-copy': {
        /* 글감 소재·메모 칸은 복사 버튼을 두지 않아요 (예전 화면 호환용) */
        break;
      }

      case 'toggle-sns': {
        if (d.sns[id]) delete d.sns[id];
        else d.sns[id] = true;
        save(); renderWork();
        playSfx(d.sns[id] ? 'check' : 'softTick');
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
            playSfx('list');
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
            playSfx('delete');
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
        playSfx('delete');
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
        playSfx(wl.done ? 'check' : 'softTick');
        if (wl.done) toast('다음 날 자동으로 지워질게요');
        break;
      }
      case 'wl-del': {
        state.workList = (state.workList || []).filter(function (x) { return x.id !== id; });
        save();
        /* 임의로 지운 리스트는 워크집계에서도 같이 빠져요 (완료 후 다음 날 자동 삭제와는 달라요) */
        try { if (window.KH && KH.workEntryDrop) KH.workEntryDrop(id); } catch (e) { /* 무시 */ }
        renderWork();
        playSfx('delete');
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
        playSfx('delete');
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
        var mcDone = false;
        mCheck.items.forEach(function (it) { if (it.id === itemId) { it.done = !it.done; mcDone = it.done; } });
        memoOpen[mCheck.id] = true;
        save(); renderMemoRoom();
        playSfx(mcDone ? 'check' : 'softTick');
        break;
      }
      case 'memo-item-del': {
        var mDel = findById(state.memos, id);
        if (!mDel || !Array.isArray(mDel.items)) break;
        var delId = el.getAttribute('data-item');
        mDel.items = mDel.items.filter(function (it) { return it.id !== delId; });
        memoOpen[mDel.id] = true;
        save(); renderMemoRoom();
        playSfx('delete');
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
        playSfx('calendar');
        break;
      }
      case 'uc-edit':
        openUploadCalSheet();
        break;
      case 'reload-fortune':
        toast('새 소식을 받아 오는 중이에요…');
        loadFortune(true);
        loadFestivals(true);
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
          onOk: function () { try { playSfx('delete'); } catch (eSd) { /* 무시 */ } sheetDel(); closeSheet(); }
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
      playSfx('list');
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
    if (passportEl && !passportEl.hidden && !(activeSheet)) { closePassport(); return; }
    if (activeSheet) closeSheet();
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
      rerender();
      ensureNewLiveToday();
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
  var SYNC_KEYS = ['phrases', 'officeListMemo', 'alarms', 'prompts', 'wnOrder', 'memos', 'workNotes', 'migratedWorkNotes', 'petPassport', 'diy', 'workList',
    'quoteIndex', 'ideaBoard', 'holding', 'uploadCal', 'uploadCalSeeded261222',
    'notes', 'noteBoards', 'noteUi', 'noteQuiz', 'migratedChecklists', 'officeV2'];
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
      /* v369 — 예전에는 통짜 JSON(수백 KB)을 저장했는데, 짧은 해시(h:길이:hex)로 1회 자동 변환해 용량을 회수 */
      if (gist.baseSig && gist.baseSig.charAt(0) !== 'h' && (gist.baseSig.charAt(0) === '{' || gist.baseSig.length > 200)) {
        gist.baseSig = gistSig(gist.baseSig);
        try { window.localStorage.setItem(GIST_SIG_KEY, gist.baseSig); } catch (eMig) { /* 무시 */ }
      }
      gist.keepLocalUntil = Number(window.localStorage.getItem(GIST_KEEP_KEY)) || 0;
    } catch (e) { /* 무시 */ }
  }
  /* 데이터 지문 — 같은 내용이면 항상 같은 짧은 문자열(h:글자수:16hex) */
  function gistSig(str) {
    var s = String(str || '');
    var h1 = 0xdeadbeef ^ s.length, h2 = 0x41c6ce57 ^ s.length;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    var a = (h2 >>> 0).toString(16), b = (h1 >>> 0).toString(16);
    while (a.length < 8) a = '0' + a;
    while (b.length < 8) b = '0' + b;
    return 'h:' + s.length + ':' + a + b;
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

  function gistPayload(stamp) {
    var data = {};
    /* null은 "아직 안 만든 칸"이지 "지운 칸"이 아니에요 — 다른 기기의 내용을 지우지 않게 빼요 */
    SYNC_KEYS.forEach(function (k) { if (state[k] !== undefined && state[k] !== null) data[k] = state[k]; });
    return { app: 'kerokingdom', version: 1, updatedAt: stamp || new Date().toISOString(), data: data };
  }
  function gistStampOf(g) { return String((g && (g.updated_at || g.updatedAt)) || ''); }
  /* 지금 이 기기의 데이터만(시각 빼고) 글자로 — 마지막으로 맞춘 내용과 같은지 비교할 때 써요
     · 대화 읽음(readAt)·안 읽음 배지·봇 알림 기록은 '곁저장'이라 빼요.
       폰에서 케톡을 읽기만 해도 이 기기가 '고쳤다'고 판단해 남의 새 내용을 덮어쓰면 안 되니까요. */
  function gistDataJson() {
    try { return gistDataSigOf(gistPayload('').data || {}); } catch (e) { return ''; }
  }
  /* 현재 데이터의 짧은 지문 */
  function gistSigNow() {
    var cur = gistDataJson();
    return cur ? gistSig(cur) : '';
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
    var cur = gistSigNow();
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
    var holdBefore = state.holding;
    /* 받은 칸만 갈아 끼워요 — null·빠진 칸은 이 기기 것을 그대로 둡니다 */
    SYNC_KEYS.forEach(function (k) { if (data[k] !== undefined && data[k] !== null) state[k] = data[k]; });
    /* 읽음 표시는 이 기기가 더 최근에 읽었으면 그대로 둬요 */
    mergeHoldingReadAt(state.holding, holdBefore);
    /* 예전 동기화본(글감 소재가 4번 방에 있던 시절)을 불러오면 3번 방으로 한 번 더 옮겨요 */
    if (!data.migratedWorkNotes) state.migratedWorkNotes = false;
    gist.applying = true;
    try {
      save();
      state = loadState();
    } finally {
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
    gist.baseSig = gistSigNow();
    gist.graceUntil = Date.now() + 6000;
    gist.bootNoiseSig = '';
    gistSaveCfg();
    /* 받은 내용을 화면 곳곳에 바로 다시 그려요 (팝업·상단바·케톡까지) */
    try { if (typeof kkPopRepaint === 'function') kkPopRepaint(); } catch (e4) { /* 무시 */ }
    try { if (window.KH && KH.paintTopBar) KH.paintTopBar(); } catch (e5) { /* 무시 */ }
    try { if (window.KH && KH.paintUsageWins) KH.paintUsageWins(); } catch (e6) { /* 무시 */ }
    try { if (window.KH && KH.renderTalk) KH.renderTalk(); } catch (e7) { /* 무시 */ }
    try { owCatsPaint(); } catch (e8) { /* 무시 */ }
    return true;
  }

  /* 이 기기가 마지막으로 맞춘 상태와 다른 원격 상태면 "새 내용"이에요
     · base가 있으면 Gist 서버 revision으로만 비교 (기기 시계 차이 무관)
     · 이 업데이트 전에 맞춰 둔 기기는 마지막으로 본 updatedAt과 비교 */
  /* 이 기기에 아직 안 올라간, Gist보다 새 수정이 있는지 (앱을 다시 열어도 지키도록 시각으로 비교) */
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
    var pr = Promise.resolve().then(function () {
      var body = { description: GIST_DESC, files: {} };
      var sentContent = '';
      var sentSig = '';
      try {
        var sentPayload = gistPayload(stamp);
        sentContent = JSON.stringify(sentPayload);
        sentSig = gistSig(gistDataSigOf(sentPayload.data));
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
      try { gist.baseSig = sentSig || gistSigNow(); } catch (e9) { /* 무시 */ }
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
      playSfx('syncUp');
      if (!silent) toast('☁️ Gist에 저장했어요');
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
      playSfx('error');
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
    var curRaw = gistDataJson();
    if (!curRaw) return false;
    /* v369 — 지문은 짧은 해시로만 비교해요 */
    var cur = gistSig(curRaw);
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
      playSfx('syncDown');
      if (veroOpen()) renderVero();
      toast('☁️ Gist 내용을 내려받았어요');
    }).catch(function (err) {
      gist.busy = false;
      gist.state = 'fail';
      gist.text = err.message || 'Gist를 읽지 못했어요';
      renderGistPanel();
      playSfx('error');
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
  /* v369 — 자동 백업은 localStorage(5MB) 대신 IndexedDB로 옮겨요. 화면은 메모리 캐시로 그대로 동기로 그려요 */
  var AUTO_BK_DB = 'kerokingdom-backups';
  var AUTO_BK_STORE = 'items';
  var MAX_AUTO_BK = 2;
  /* 이 기기에 남기는 자동 백업은 이틀까지만 — 그보다 오래된 건 지워요 */
  var KK_AUTO_KEEP_MS = 48 * 3600 * 1000;
  /* 백업이 저장 공간을 다 먹어 원래 기록 저장을 막지 않도록 전체 크기에도 선을 둬요 */
  var KK_AUTO_BUDGET = 500000;
  var autoBkTimer = null;
  var autoBkGuardOk = false;   /* 이번 판에서 이미 정리했나 — 저장할 때마다 다시 읽지 않게 */
  var autoBkPruneT = 0;
  var autoBkCache = [];
  var autoBkReady = false;
  var autoBkIdbOk = false;
  var autoBkDb = null;
  var autoBkBootP = null;

  function autoBkValid(x) { return !!(x && x.json && typeof x.json === 'string'); }
  function autoBkList() {
    if (autoBkReady) return autoBkCache.filter(autoBkValid);
    try {
      var arr = JSON.parse(window.localStorage.getItem(KK_AUTO_KEY) || '[]');
      if (!Array.isArray(arr)) return [];
      return arr.filter(autoBkValid);
    } catch (e) { return []; }
  }
  function autoBkBytes(s) {
    try { return new TextEncoder().encode(s).length; } catch (e) { return String(s || '').length; }
  }
  /* 최근 MAX_AUTO_BK장 안에서, 이틀이 지난 백업은 빼고, 합친 글자 수가 KK_AUTO_BUDGET을 넘지 않게 잘라요 */
  function autoBkTrim(list) {
    var now = Date.now();
    var out = (list || []).filter(function (x) {
      if (!autoBkValid(x)) return false;
      var at = Number(x.at);
      if (!isFinite(at) || !at) return false;
      return (now - at) <= KK_AUTO_KEEP_MS;
    }).sort(function (a, b) { return (Number(b.at) || 0) - (Number(a.at) || 0); }).slice(0, MAX_AUTO_BK);
    var total = out.reduce(function (a, x) { return a + String((x && x.json) || '').length; }, 0);
    while (out.length > 1 && total > KK_AUTO_BUDGET) {
      var gone = out.pop();
      total -= String((gone && gone.json) || '').length;
    }
    return out;
  }
  function autoBkListEqual(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (String(a[i].at) !== String(b[i].at) || String(a[i].json) !== String(b[i].json)) return false;
    }
    return true;
  }
  /* ---- IndexedDB 저장소 ---- */
  function autoBkIdbOpen() {
    return new Promise(function (resolve, reject) {
      try {
        if (!window.indexedDB) { reject(new Error('no-idb')); return; }
        var rq = window.indexedDB.open(AUTO_BK_DB, 1);
        rq.onupgradeneeded = function () {
          var db = rq.result;
          if (!db.objectStoreNames.contains(AUTO_BK_STORE)) db.createObjectStore(AUTO_BK_STORE, { keyPath: 'at' });
        };
        rq.onsuccess = function () { resolve(rq.result); };
        rq.onerror = function () { reject(rq.error || new Error('idb')); };
        rq.onblocked = function () { reject(new Error('blocked')); };
      } catch (e) { reject(e); }
    });
  }
  function autoBkIdbRead(db) {
    return new Promise(function (resolve, reject) {
      try {
        var tx = db.transaction(AUTO_BK_STORE, 'readonly');
        var rq = tx.objectStore(AUTO_BK_STORE).getAll();
        rq.onsuccess = function () { resolve(Array.isArray(rq.result) ? rq.result : []); };
        rq.onerror = function () { reject(rq.error || new Error('read')); };
      } catch (e) { reject(e); }
    });
  }
  function autoBkIdbWrite(db, list) {
    return new Promise(function (resolve, reject) {
      try {
        var tx = db.transaction(AUTO_BK_STORE, 'readwrite');
        var st = tx.objectStore(AUTO_BK_STORE);
        st.clear();
        (list || []).forEach(function (x) {
          st.put({ at: Number(x.at) || Date.now(), day: String(x.day || ''), size: Number(x.size) || autoBkBytes(x.json), json: String(x.json || '') });
        });
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error || new Error('write')); };
        tx.onabort = function () { reject(tx.error || new Error('abort')); };
      } catch (e) { reject(e); }
    });
  }
  /* ---- 폴백(localStorage) · 저장 ---- */
  function autoBkLsWrite(list) {
    try {
      if (list.length) window.localStorage.setItem(KK_AUTO_KEY, JSON.stringify(list));
      else window.localStorage.removeItem(KK_AUTO_KEY);
      return true;
    } catch (e) {
      /* 자리가 없어 못 쓰면 가장 최근 한 장만 남겨 보고, 그것도 안 되면 비워요 */
      try {
        if (list.length) window.localStorage.setItem(KK_AUTO_KEY, JSON.stringify(list.slice(0, 1)));
        else window.localStorage.removeItem(KK_AUTO_KEY);
      } catch (e2) { try { window.localStorage.removeItem(KK_AUTO_KEY); } catch (e3) { /* 무시 */ } }
      return false;
    }
  }
  function autoBkPersist() {
    if (!autoBkReady) return;
    var snapshot = autoBkCache.slice();
    if (autoBkIdbOk && autoBkDb) {
      autoBkIdbWrite(autoBkDb, snapshot).catch(function () {
        /* IndexedDB 오류 시 예전처럼 localStorage로 안전하게 폴백 */
        autoBkIdbOk = false;
        autoBkLsWrite(snapshot);
        try { kkStorageMeterSoon(); } catch (e0) { /* 무시 */ }
      });
      return;
    }
    autoBkLsWrite(snapshot);
    try { kkStorageMeterSoon(); } catch (e1) { /* 무시 */ }
  }
  function autoBkAfterBoot() {
    try { autoBkRun(false); } catch (e0) { /* 무시 */ }
    try { if (typeof kkStorageMeterPaint === 'function') kkStorageMeterPaint(); } catch (e1) { /* 무시 */ }
    try { if (window.KH && KH.paintTopBar) KH.paintTopBar(); } catch (e2) { /* 무시 */ }
    try { if (gist.panelOpen) renderGistPanel(); } catch (e3) { /* 무시 */ }
  }
  /* 앱을 열 때 — ① localStorage의 옛 백업을 읽어 ② IndexedDB에 합쳐 쓰고 ③ 다시 읽어 완전히 같은지 확인한 뒤에만 ④ localStorage에서 지워요 */
  function autoBkBoot() {
    if (autoBkBootP) return autoBkBootP;
    var legacyRaw = null;
    try { legacyRaw = window.localStorage.getItem(KK_AUTO_KEY); } catch (e0) { legacyRaw = null; }
    var legacy = [];
    if (legacyRaw) {
      try {
        var arr = JSON.parse(legacyRaw);
        if (Array.isArray(arr)) legacy = autoBkTrim(arr);
      } catch (e1) { legacy = []; }
    }
    autoBkBootP = autoBkIdbOpen().then(function (db) {
      autoBkDb = db;
      return autoBkIdbRead(db).then(function (idbList) {
        var merged = autoBkTrim(legacy.concat(idbList));
        return autoBkIdbWrite(db, merged).then(function () {
          return autoBkIdbRead(db);
        }).then(function (check) {
          var ok = autoBkListEqual(merged, autoBkTrim(check));
          if (!ok) throw new Error('verify-failed');
          autoBkCache = merged;
          autoBkIdbOk = true;
          autoBkReady = true;
          if (legacyRaw != null) {
            try { window.localStorage.removeItem(KK_AUTO_KEY); } catch (eRm) { /* 무시 */ }
          }
          autoBkAfterBoot();
          return true;
        });
      });
    }).catch(function () {
      /* IndexedDB를 못 쓰면 예전처럼 localStorage로 폴백 (데이터 그대로) */
      autoBkDb = null;
      autoBkIdbOk = false;
      autoBkReady = true;
      autoBkCache = legacy;
      try { if (legacyRaw != null) window.localStorage.setItem(KK_AUTO_KEY, JSON.stringify(legacy)); } catch (e2) { /* 무시 */ }
      autoBkAfterBoot();
      return false;
    });
    return autoBkBootP;
  }
  /* 이미 쌓여 있던 백업을 2장으로 줄여요 — 앱을 열 때·저장할 때 한 번씩 */
  function autoBkPrune() {
    autoBkGuardOk = true;
    if (!autoBkReady) return 0;
    var list = autoBkList();
    var kept = autoBkTrim(list);
    if (kept.length === list.length) return 0;
    autoBkCache = kept;
    autoBkPersist();
    return list.length - kept.length;
  }
  function autoBkPruneSoon() {
    if (!autoBkReady || autoBkGuardOk || autoBkPruneT) return;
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
      freed += autoBkBytes(String((list[i] && list[i].json) || ''));
    }
    autoBkCache = keep;
    autoBkPersist();
    return { removed: list.length - keep.length, freed: freed };
  }
  function autoBkRun(force) {
    if (!autoBkReady) return false;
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
    autoBkCache = list;
    autoBkPersist();
    return true;
  }
  function autoBkSoon() {
    if (!autoBkReady || autoBkTimer) return;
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
    var KNOWN = SYNC_KEYS;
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
    save();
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
      menuOrder: { office: [], house: [] }, subOrder: {}, workLastDue: ''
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
    /* 없앤 하우스 방(DAILY·BEAUTY·가계부 = 1·2·8번 방)의 옛 자리·차례 기록도 정리해요 */
    ['1', '2', '8'].forEach(function (gone) {
      delete d.objects[gone];
      delete d.rooms[gone];
    });
    if (d.menuOrder && Array.isArray(d.menuOrder.house)) {
      d.menuOrder.house = d.menuOrder.house.filter(function (x) { return ['daily', 'ledger', 'beauty'].indexOf(x) < 0; });
    }
    if (d.subOrder && typeof d.subOrder === 'object') delete d.subOrder.daily;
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
    /* 2026-12-23 — 꾹 눌러 옮긴 소제목(서브탭) 순서 (카테고리 id별) */
    if (!d.subOrder || typeof d.subOrder !== 'object' || Array.isArray(d.subOrder)) d.subOrder = {};
    /* 2026-12-17 — 없앤 냉장고 탭이 저장돼 있으면 하우스로 · 2026-12-27 노트 탭은 그대로 유지 */
    if (d.wing !== 'office' && d.wing !== 'note') d.wing = 'house';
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
    /* 2026-12-23 — 소제목 순서도 기기 동기화·백업에 함께 실어요 */
    if (src.subOrder && typeof src.subOrder === 'object' && !Array.isArray(src.subOrder)) {
      Object.keys(src.subOrder).forEach(function (cid) {
        var arr = src.subOrder[cid];
        if (!cid || !Array.isArray(arr)) return;
        var out = [];
        arr.forEach(function (k) {
          if (typeof k === 'string' && k && out.indexOf(k) < 0) out.push(k.slice(0, 32));
        });
        if (out.length) base.subOrder[cid.slice(0, 32)] = out;
      });
    }
    if (src.wing === 'office' || src.wing === 'note') base.wing = src.wing;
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
    if (!shown) html += '<p class="diy-empty">아직 칸이 없어요</p>';
    html += '</div>';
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
    if (roomId === '3') renderWork();
    else if (roomId === '4') renderMemoRoom();
    else if (roomId === '5') renderNew();
    else if (roomId === '7') renderRoom7();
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
    if (kind === 'memo') arr = state.memos;
    else if (kind === 'phrase') arr = state.phrases;
    else if (kind === 'alarm') arr = state.alarms;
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
    playSfx('memo');
  }
  function cbItemToggle(key, itemId) {
    var cb = cbFind(key);
    if (!cb) return;
    var nowDone = false;
    cb.items.forEach(function (it) { if (it.id === itemId) { it.done = !it.done; nowDone = it.done; } });
    cbUpdate(key, {});
    playSfx(nowDone ? 'check' : 'softTick');
  }
  function cbItemDel(key, itemId) {
    var cb = cbFind(key);
    if (!cb) return;
    cb.items = cb.items.filter(function (it) { return it.id !== itemId; });
    cbUpdate(key, {});
    playSfx('delete');
  }
  function cbCount(key, d) {
    var cb = cbFind(key);
    if (!cb) return;
    cb.count = (Number(cb.count) || 0) + (d < 0 ? -1 : 1);
    cbUpdate(key, {});
    playSfx(d < 0 ? 'softTick' : 'check');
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
    playSfx(cb.endAt > 0 ? 'timerStart' : 'timerStop');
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
    if (w === 'note') return 'note';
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
    /* 노트 탭 — 하우스·오피스 픽셀룸 대신 몽실노트 화면을 보여 줘요 */
    if (w === 'note') {
      try { if (kkPopKind) kkPopClose(); } catch (eNp) { /* 무시 */ }
      try { if (window.KK_NOTE && KK_NOTE.onEnter) KK_NOTE.onEnter(); } catch (eNe) { /* 무시 */ }
      return;
    }
    try { if (window.KK_NOTE && KK_NOTE.onLeave) KK_NOTE.onLeave(); } catch (eNl) { /* 무시 */ }
    renderOfficeWing();
    /* 픽셀룸이 없어졌으니 팝업칸이 곧 화면이에요 — 빈 칸으로 두지 않고
       하우스는 '메모', 오피스는 '리스트'를 바로 열어 둬요 */
    if (!kkPopKind) {
      try { kkPopOpen(w === 'office' ? 'work-boss' : 'room:4'); } catch (e) { /* 무시 */ }
    }
    try { owCatsPaint(); } catch (e) { /* 무시 */ }
    renderWorldObjects();
    worldMeasure();
    worldPlace();
    try { kkPopFollow(); } catch (e) { /* 무시 */ }
  }

  function setWing(w) {
    var d = diyState();
    w = (w === 'office' || w === 'note') ? w : 'house';
    if (d.wing === w) return;
    /* 다른 픽셀룸으로 넘어가면 열려 있던 팝업 내용은 비워요 (오른쪽 칸 틀은 그대로) */
    try { if (typeof kkPopIsOpen === 'function' && kkPopIsOpen()) kkPopClose(); } catch (e) { /* 무시 */ }
    try { if (w !== 'note' && window.KK_NOTE && KK_NOTE.onLeave) KK_NOTE.onLeave(); } catch (eNl2) { /* 무시 */ }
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
    sfx: function (t) { try { return playSfx(t); } catch (e0) { return null; } },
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
    todayLabel: todayLabel, shortDate: shortDate, md: md, wonText: wonText,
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
    storageBytes: kkStorageBytes,
    storageBreakdown: kkStorageBreakdown,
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
    closeSheet: closeSheet, setEditMode: setEditMode, openPassport: openPassport,
    paintRoomTools: paintRoomTools,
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
  /* 없앤 하우스 방(데일리·가계부·뷰티) 팝업 종류 — 예전 저장·호출 값이 오면 메모로 연다 */
  var REMOVED_POP_KINDS = ['room:1', 'daily-cal', 'daily-list', 'routine', 'challenge', 'goal', 'fortune', 'ledger', 'shop-want', 'shop-bought', 'shop-cons', 'beauty', 'pt', 'product', 'diet', 'sleep'];

  var KK_POP_TITLES = {
    'work-tally': '워크집계', 'work-alerts': '메모', 'work-sched': '일정',
    'work-dog': '반려견', 'work-list': '리스트',
    'work-boss': '리스트', 'work-prompts': '프롬포트', 'work-set': 'WORK 설정', 'wk-examples': '예시글',
    /* 2026-12-09 — 제품리뷰(제품분석 + SEO분석) 탭은 없앴어요 */
    'wk-analysis:product': '제품 분석', 'wk-approved:product': '승인건', 'wk-set:product': '설정',
    'wk-analysis:seo': 'SEO 분석', 'wk-approved:seo': '승인건', 'wk-set:seo': '설정',
    'wk-analysis:idea': '글감분석', 'wk-approved:idea': '글감분석 · 승인건', 'wk-set:idea': '글감분석 · 설정',
    'room:4': '메모', 'room:5': 'NEW',
    passport: '댕댕이수첩'
  };

  /* ≡ 메뉴 — 오피스와 하우스가 서로 다른 차례를 써요 */
  var KK_CATS = {
    office: [
      /* 오피스 상단바 맨 앞 — 프롬포트 (2026-12-15) */
      { id: 'work-prompts', label: '프롬포트', kind: 'work-prompts' },
      /* 2026-12-22 — 오피스 일정: 오늘의 업로드 5개 달력 (블로그·클립·유튜브·인스타1·인스타2) */
      { id: 'work-sched', label: '일정', kind: 'work-sched' },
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
    if (wing === 'office') {
      list.forEach(function (c) {
        if (c.id !== 'work-dog') return;
        var atSub = c.subs.length;
        c.subs.forEach(function (s, i) { if (s && s.k === 'wk-analysis:idea') atSub = i; });
        var extras = kkExtraNotes().map(function (n) { return { k: 'wn:' + n.id, t: n.title || '메모' }; });
        if (extras.length) Array.prototype.splice.apply(c.subs, [atSub, 0].concat(extras));
      });
    }
    /* 2026-12-23 — 꾹 눌러 옮긴 소제목 순서(diy.subOrder[카테고리 id])를 반영해요 */
    list.forEach(function (c) {
      if (!c.subs || !c.subs.length) return;
      c.subs = kkSubOrderApply(c.id, c.subs);
    });
    return list;
  }
  /* 소제목(서브탭) 순서 — 상단바처럼 꾹 눌러 옮긴 차례를 diy.subOrder에 저장해 새로고침·탭 전환 뒤에도 고정 */
  function kkSubOrderList(catId) {
    var d = diyState();
    if (!d.subOrder || typeof d.subOrder !== 'object') d.subOrder = {};
    var saved = Array.isArray(d.subOrder[catId]) ? d.subOrder[catId] : [];
    return saved.filter(function (k) { return typeof k === 'string' && k; });
  }
  function kkSubOrderApply(catId, items) {
    var saved = kkSubOrderList(catId);
    if (!saved.length) return items.slice();
    var byK = {};
    items.forEach(function (x) { if (x && x.k) byK[x.k] = x; });
    var out = [], seen = {};
    saved.forEach(function (k) {
      if (byK[k] && !seen[k]) { seen[k] = true; out.push(byK[k]); }
    });
    items.forEach(function (x) {
      if (x && x.k && !seen[x.k]) { seen[x.k] = true; out.push(x); }
    });
    return out;
  }
  function kkSubSaveOrder(catId, keys) {
    if (!catId || !Array.isArray(keys) || !keys.length) return;
    var d = diyState();
    if (!d.subOrder || typeof d.subOrder !== 'object') d.subOrder = {};
    d.subOrder[catId] = keys.slice();
    save();
  }
  function kkMenuOrder(wing, cats) {
    var d = diyState();
    if (!d.menuOrder || typeof d.menuOrder !== 'object') d.menuOrder = {};
    var key = wing === 'office' ? 'office' : 'house';
    var ids = cats.map(function (c) { return c.id; });
    var cur = Array.isArray(d.menuOrder[key]) ? d.menuOrder[key].filter(function (id) { return ids.indexOf(id) >= 0; }) : [];
    /* 오피스 첫 줄에 들어가는 칸 — 저장된 차례에 없으면 '프롬포트' 바로 뒤에 끼워 넣어요 */
    var firstRow = (wing === 'office' ? ['work-sched', 'work-tally', 'work-dog', 'work-boss'] : []);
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
      /* 2026-12-23 — 소제목(서브탭)도 꾹 눌러 순서를 옮기고 diy.subOrder에 저장해요 */
      var subItems = [];
      if (open.kind) subItems.push({ k: open.kind, t: open.tab || open.label, main: true });
      open.subs.forEach(function (sub) { subItems.push({ k: sub.k, t: sub.t, sub: sub, main: false }); });
      subItems = kkSubOrderApply(open.id, subItems);
      html += '<div class="ow-cats-subs" id="ow-cats-subs" data-subcat="' + esc(open.id) + '">';
      subItems.forEach(function (si) {
        if (si.main) {
          html += '<button type="button" class="ow-cats-sub main' + (act.id === open.id && !act.sub ? ' on' : '') + '" data-act="kk-pop" data-kind="' + esc(si.k) + '" data-owsub="' + esc(si.k) + '">' + esc(si.t) + '</button>';
          return;
        }
        var sub = si.sub;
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
        html += '<button type="button" class="ow-cats-sub' + (on2 ? ' on' : (open2 ? ' open' : '')) + '" data-act="kk-pop" data-kind="' + esc(sub.k) + '" data-owsub="' + esc(sub.k) + '">' + esc(sub.t) + badge + '</button>';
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
    if (owSubDrag && owSubDrag.active) return;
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

  /* ---------------------------------------------------------
     2026-12-23 — 소제목(서브탭)도 상단바처럼 꾹 눌러(350ms) 옮기기
     · 큰 제목(ow-cat)과 같은 방식으로 폰 터치·PC 마우스를 다뤄요
     · 옮긴 차례는 diy.subOrder[카테고리 id]에 저장해 새로고침·탭 전환 뒤에도 그대로
  --------------------------------------------------------- */
  var owSubDrag = null, owSubMoved = false;
  function owSubRowEl() { return document.getElementById('ow-cats-subs'); }
  document.addEventListener('pointerdown', function (e) {
    var row = owSubRowEl();
    if (!row || !e.target.closest) return;
    var chip = e.target.closest('[data-owsub]');
    if (!chip || !row.contains(chip)) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    if (e.isPrimary === false) return;
    owSubMoved = false;
    var d = {
      k: chip.getAttribute('data-owsub') || '',
      cat: row.getAttribute('data-subcat') || '',
      el: chip, x: e.clientX, y: e.clientY, active: false, pid: e.pointerId, timer: 0
    };
    d.timer = window.setTimeout(function () {
      if (owSubDrag !== d) return;
      d.active = true;
      owSubMoved = true;
      if (d.el && d.el.classList) d.el.classList.add('dragging');
      try { if (d.pid !== undefined && d.el.setPointerCapture) d.el.setPointerCapture(d.pid); } catch (err) { /* 무시 */ }
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (err2) { /* 무시 */ }
    }, 350);
    owSubDrag = d;
    chip.classList.add('pressing');
  });
  document.addEventListener('pointermove', function (e) {
    var d = owSubDrag;
    if (!d) return;
    if (!d.active) {
      if (Math.abs(e.clientX - d.x) > 9 || Math.abs(e.clientY - d.y) > 9) {
        window.clearTimeout(d.timer);
        if (d.el && d.el.classList) d.el.classList.remove('pressing');
        owSubDrag = null;
      }
      return;
    }
    if (e.cancelable) e.preventDefault();
    var row = owSubRowEl();
    if (!row) return;
    if (!d.el || !d.el.isConnected) {
      var again = row.querySelector('[data-owsub="' + d.k + '"]');
      if (!again) return;
      d.el = again;
      again.classList.add('dragging');
    }
    var chips = Array.prototype.slice.call(row.querySelectorAll('[data-owsub]')).filter(function (c) { return c !== d.el; });
    var best = null, bestD = Infinity, after = false;
    chips.forEach(function (c) {
      var r = c.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dd = (e.clientX - cx) * (e.clientX - cx) + (e.clientY - cy) * (e.clientY - cy);
      if (dd < bestD) { bestD = dd; best = c; after = e.clientX > cx; }
    });
    if (best) {
      if (after) row.insertBefore(d.el, best.nextSibling);
      else row.insertBefore(d.el, best);
    }
  }, { passive: false });
  function owSubDragEnd() {
    var d = owSubDrag;
    if (!d) return;
    owSubDrag = null;
    window.clearTimeout(d.timer);
    if (!d.active) {
      if (d.el && d.el.classList) d.el.classList.remove('pressing');
      return;
    }
    if (d.el && d.el.classList) { d.el.classList.remove('dragging'); d.el.classList.remove('pressing'); }
    var row = owSubRowEl();
    if (!row || !d.cat) return;
    var keys = Array.prototype.slice.call(row.querySelectorAll('[data-owsub]')).map(function (c) { return c.getAttribute('data-owsub'); }).filter(Boolean);
    if (!keys.length) return;
    kkSubSaveOrder(d.cat, keys);
    try { toast('소제목 순서를 저장했어요'); } catch (e1) { /* 무시 */ }
    try { owCatsPaint(); } catch (e2) { /* 무시 */ }
  }
  document.addEventListener('pointerup', owSubDragEnd);
  document.addEventListener('pointercancel', function () { owSubDragEnd(); });
  document.addEventListener('contextmenu', function (e) {
    var chip = e.target && e.target.closest ? e.target.closest('[data-owsub]') : null;
    if (chip && owSubRowEl() && owSubRowEl().contains(chip)) e.preventDefault();
  });
  document.addEventListener('click', function (e) {
    if (!owSubMoved) return;
    owSubMoved = false;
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
        playSfx('delete');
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
        playSfx('list');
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
        playSfx('list');
      },
      onDelete: editing ? function () {
        state.officeListMemo = officeMemoList().filter(function (x) { return x.id !== editing.id; });
        save();
        phraseTopRepaint();
        playSfx('delete');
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
    if (kind === 'room:4') return { room: '4' };
    if (kind === 'room:5') return { room: '5' };
    return null;
  }

  function passportPopHtml() {
    var doctor = '';
    try { if (window.KH && KH.passportDoctorHtml) doctor = KH.passportDoctorHtml(); } catch (e) { /* 무시 */ }
    return (doctor ? '<div class="pp-pop-doctor">' + doctor + '</div>' : '')
      + passportCardHtml('kero') + passportCardHtml('vero') + peanutCardHtml();
  }

  function kkPopBody(kind) {
    var KH = window.KH || {};
    /* 하우스 메뉴 */
    if (kind === 'passport') return '<div class="kk-passport">' + passportPopHtml() + '</div>';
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
    var keepMemo = (kkPopKind === 'room:4');
    Array.prototype.forEach.call(host.body.querySelectorAll('details'), function (d) {
      /* 알림 탭으로 모인 메모장(자주 쓰는 문구·소스·내 메모)은 접힌 채로 둬요 */
      if (keepMemo || (d.classList && (d.classList.contains('phrase-acc') || d.classList.contains('wn-card') || d.classList.contains('memo-board') || d.classList.contains('kh-fold') || d.classList.contains('wk-done-card')
        || d.classList.contains('wk-more') || d.classList.contains('wk-plan-more') || d.classList.contains('wk-plan') || d.classList.contains('wk-addbox') || d.classList.contains('gi-card')
        || d.classList.contains('rv-card') || d.classList.contains('wk-ex-card') || d.classList.contains('prm-item')))) return;
      try { d.open = true; } catch (e) { /* 무시 */ }
    });
    host.body.scrollTop = keep;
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
    /* 없앤 하우스 방(데일리·가계부·뷰티)의 예전 값으로 들어오면 메모를 대신 열어요 */
    if (REMOVED_POP_KINDS.indexOf(String(kind)) >= 0) kind = 'room:4';
    /* 노트 탭에서 다른 팝업을 열면 하우스·오피스 탭으로 돌아가서 열어요 */
    if (wingNow() === 'note') { try { setWing('house'); } catch (eNw) { /* 무시 */ } }
    kkPopKind = String(kind);
    kkMenuClose();
    kkPopRender();
  }

  function kkPopClose() {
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
  }

  /* ≡ 메뉴 · 팝업 이벤트 */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'kk-menu') { e.preventDefault(); if (wingNow() === 'note') { if (window.KK_NOTE && KK_NOTE.toggleDrawer) KK_NOTE.toggleDrawer(); return; } kkMenuToggle(); return; }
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
    try {
      var nd = document.getElementById('nt-drawer');
      if (nd && !nd.hidden && window.KK_NOTE && KK_NOTE.closeDrawer) { KK_NOTE.closeDrawer(); return; }
    } catch (eNd) { /* 무시 */ }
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
     18-9. 노트 탭 — 몽실노트 (2026-12-27)
     · 텍스트 + 인라인 마크(contenteditable) · 형광펜 4색 · 가림펜(암기테이프)
     · 화이트(실제 글자·공백 삭제) · 지우개(형광펜·가림펜 자국만 제거) · 되돌리기
     · 실시간 받아적기(Web Speech API, 자동 재시작) + MediaRecorder 파형 · 요약(Gemini)
     · 큰 게시판(폴더) · 1-1/1-2 번호 · 꾹 눌러 드래그 이동/순서 · 노트 안 검색
     · state.notes / state.noteBoards / state.noteUi — localStorage 즉시 저장, 수동 Gist ↑/↓ 포함
  --------------------------------------------------------- */
  var NT_ICO_WHITE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 19.8l1.1-4.4L15.8 4.9a2 2 0 0 1 2.8 0l.5.5a2 2 0 0 1 0 2.8L8.6 18.7z" fill="#ffffff" stroke="#4c4356" stroke-width="1.8" stroke-linejoin="round"/><path d="M14.2 6.5l3.3 3.3M4.2 19.8l4.4-1.1" fill="none" stroke="#4c4356" stroke-width="1.8" stroke-linecap="round"/><path d="M6.6 17.2l-1 2.2 2.2-1z" fill="#dceeff" stroke="#4c4356" stroke-width="1.2" stroke-linejoin="round"/></svg>';
  var NT_ICO_EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.6 12s3.4-6 9.4-6 9.4 6 9.4 6-3.4 6-9.4 6S2.6 12 2.6 12z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.7" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>';
  var NT_ICO_EYE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.6 12s3.4-6 9.4-6 9.4 6 9.4 6-3.4 6-9.4 6S2.6 12 2.6 12z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M4 4l16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  /* v372 — 개별 톡 열기: 반쯤 뜬 눈 + 작은 점(하나씩 톡 누르면 열림) */
  var NT_ICO_EYE_TAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.6 12s3.4-6 9.4-6 9.4 6 9.4 6-3.4 6-9.4 6S2.6 12 2.6 12z" fill="#f4efff" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="12.4" r="2.3" fill="currentColor"/><path d="M3.4 8.6h17.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  var NT_ICO_ERASER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 15.2l7.4-8a2 2 0 0 1 2.9 0l4.4 4.1a2 2 0 0 1 0 2.9l-5 5.3H8z" fill="#ffd1e3" stroke="#4c4356" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.6 9.6l5.8 5.4" stroke="#4c4356" stroke-width="1.7"/><path d="M3.5 19.5h17" stroke="#4c4356" stroke-width="1.8" stroke-linecap="round"/></svg>';
  /* v373/v374 — 펜 6종 아이콘: 기본=단색 선형 연필 · 가림=하늘색 굵은 촉 · 밑줄=연보라색 얇은 촉 ·
     물결=물결선 밑줄(은은한 민트) · 점선=점선 밑줄(은은한 피치/핑크) · 의미=심플 돋보기 */
  var NT_PEN_ICONS = {
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 19.8l1.1-4.4L15.8 4.9a2 2 0 0 1 2.8 0l.5.5a2 2 0 0 1 0 2.8L8.6 18.7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14.2 6.5l3.3 3.3M4.2 19.8l4.4-1.1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    hl: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(42 12 12)"><rect x="8.3" y="1.4" width="7.4" height="11" rx="2" fill="#ffe45c" stroke="#4c4356" stroke-width="1.6"/><rect x="8.3" y="2.8" width="7.4" height="2.5" rx="1.1" fill="#9c8a58" opacity=".65"/><path d="M8.3 12.4h7.4l-1.5 4.8H9.8z" fill="#fff5b8" stroke="#4c4356" stroke-width="1.6" stroke-linejoin="round"/></g><path d="M3.4 20.6h10.2" stroke="#ffe45c" stroke-width="2.6" stroke-linecap="round"/></svg>',
    ul: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(42 12 12)"><rect x="9.5" y="1.6" width="5" height="12" rx="1.8" fill="#d9c2ff" stroke="#4c4356" stroke-width="1.6"/><path d="M9.5 13.6h5l-.9 4.2h-3.2z" fill="#efe6ff" stroke="#4c4356" stroke-width="1.6" stroke-linejoin="round"/></g><path d="M3.6 20.6h16.8" stroke="#b79cf5" stroke-width="2" stroke-linecap="round"/></svg>',
    mask: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(42 12 12)"><rect x="8.1" y="1.6" width="7.8" height="10.4" rx="2.2" fill="#bfe8ff" stroke="#4c4356" stroke-width="1.6"/><rect x="8.1" y="3" width="7.8" height="2.5" rx="1.1" fill="#6fa6c9" opacity=".55"/><path d="M8.1 12h7.8l-1.7 5.4H9.8z" fill="#e8f7ff" stroke="#4c4356" stroke-width="1.6" stroke-linejoin="round"/></g><path d="M3.6 20.6h16.8" stroke="#bfe8ff" stroke-width="2.4" stroke-linecap="round"/></svg>',
    wave: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(42 12 12)"><rect x="9.5" y="1.6" width="5" height="12" rx="1.8" fill="#c9f0e2" stroke="#4c4356" stroke-width="1.6"/><path d="M9.5 13.6h5l-.9 4.2h-3.2z" fill="#eafaf4" stroke="#4c4356" stroke-width="1.6" stroke-linejoin="round"/></g><path d="M3.2 20.4c1.5-1.7 3-1.7 4.5 0s3 1.7 4.5 0 3-1.7 4.5 0 3 1.7 4.5 0" fill="none" stroke="#86d9b8" stroke-width="1.9" stroke-linecap="round"/></svg>',
    dashed: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(42 12 12)"><rect x="9.5" y="1.6" width="5" height="12" rx="1.8" fill="#ffd3c2" stroke="#4c4356" stroke-width="1.6"/><path d="M9.5 13.6h5l-.9 4.2h-3.2z" fill="#fff0e8" stroke="#4c4356" stroke-width="1.6" stroke-linejoin="round"/></g><path d="M3.4 20.6h16.4" fill="none" stroke="#f2a48f" stroke-width="2.1" stroke-linecap="round" stroke-dasharray="2.6 2.4"/></svg>',
    gloss: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.4" cy="10.4" r="6.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M15.2 15.2l4.9 4.9" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>'
  };
  var NT_SWIPE_PX = 16; /* v372 — 버튼 위/아래 짧은 슬라이드로 팝업 즉시 열기 기준 px */
  var ntDom = null;
  var ntInited = false;
  var ntLoadedId = '';
  var ntUndo = [];
  var ntUndoLast = 0;
  var ntDirtyT = 0;
  var ntTitleT = 0;
  var ntUiT = 0;
  var ntUiDirty = false;
  var ntDrag = null;
  var ntSelRects = [];
  var ntPenHold = null;
  var ntWhiteHold = null;
  var ntEraseTarget = 'eraser';
  var ntComposing = false;
  var ntSuppressClickUntil = 0;
  var ntLongPressFired = 0;
  var ntDragState = null;
  var ntFind = { open: false, query: '', matches: [], idx: -1 };
  var ntStrokesDirty = false;
  var ntSheet = { baseW: 0, baseH: 0, padX: 0, padY: 0, pw: 0, ph: 0, geom: null, noKeep: false };
  var ntDrawDrag = null;
  var ntEraseDrag = null;
  var ntDrawResizeObs = null;
  var ntDrawSyncT = 0;
  var ntBoxFocusId = '';
  var ntBoxJustAt = 0;
  /* v368 — 핀치(멀티터치) 중 드래그·선택 잠금 · 스탬프 · 표 크기조절 */
  var ntPinchActive = false;
  var ntStampSel = '';
  var ntStampDrag = null;
  var ntStampSaveT = 0;
  var ntStampRotHold = 0, ntStampRotAt = 0;
  var ntTbDrag = null;
  var ntTbSyncT = 0;
  var ntPtrDownAt = 0;
  var ntPlainTap = null;
  var ntBoxSeq = 0;
  /* v377 — 자유 글자 박스 선택/편집/이동 · 사진 자유 이동 · 개체 핀치 크기 조절 */
  var ntBoxSelId = '';
  var ntBoxEditId = '';
  var ntBoxPress = null;
  var ntBoxDrag = null;
  var ntPhotoPress = null;
  var ntPhotoDrag = null;
  var ntMediaCache = {};
  var ntExpanding = false;
  var ntPinchObj = null;
  var ntMiniT = 0;
  var ntPinchEndAt = 0;
  var ntFreshLoad = false;
  function ntFreePaperOf(n) { return !!(n && NT_FREE_PAPERS.indexOf(n.paper) >= 0); }
  function ntFreeNow() { return ntFreePaperOf(ntCurrentNote()); }

  function ntUi() {
    if (!state.noteUi || typeof state.noteUi !== 'object') state.noteUi = ntDefaultUi();
    var d = state.noteUi;
    if (Number(d.v) !== 2) { d.v = 2; d.tool = 'text'; }
    if (NT_TOOLS.indexOf(d.tool) < 0) d.tool = 'text';
    if (NT_COLOR_KEYS.indexOf(d.color) < 0) d.color = 'yellow';
    if (d.maskView !== 'all' && d.maskView !== 'tap' && d.maskView !== 'off') d.maskView = d.masked ? 'all' : 'off';
    d.masked = d.maskView !== 'off';
    if (typeof d.maskPen !== 'boolean') d.maskPen = false;
    if (typeof d.noteId !== 'string') d.noteId = '';
    if (typeof d.boardId !== 'string') d.boardId = '';
    if (typeof d.filter !== 'string' || (d.filter !== 'all' && d.filter !== 'star')) d.filter = 'all';
    if (typeof d.query !== 'string') d.query = '';
    if (typeof d.stampArmed !== 'string') d.stampArmed = '';
    /* v373/v374 — 형광(hl) 제거: 예전 저장본 penMode/lastPen은 가림(mask)으로 */
    if (d.penMode === 'hl') d.penMode = 'mask';
    if (NT_PEN_MODES.indexOf(d.penMode) < 0) d.penMode = 'mask';
    if (d.lastPen === 'hl') d.lastPen = 'mask';
    if (d.lastPen !== 'pen' && NT_PEN_MODES.indexOf(d.lastPen) < 0) d.lastPen = 'mask';
    if (Number(d.headerOrderV) !== NT_HEADER_VER) { d.headerOrder = NT_HEADER_DEFAULT.slice(); d.headerOrderV = NT_HEADER_VER; }
    if (!Array.isArray(d.headerOrder)) d.headerOrder = NT_HEADER_DEFAULT.slice();
    if (NT_POSTIT_SHAPES.indexOf(d.postitArmed) < 0) d.postitArmed = '';
    if (typeof d.postitColor !== 'string') d.postitColor = '';
    if (!Array.isArray(d.textColors) || d.textColors.length !== 3) d.textColors = ntNormColorList(d.textColors, 3, NT_TEXT_COLORS_DEFAULT);
    if (typeof d.textColor !== 'string') d.textColor = '';
    d.textColor = ntHexClean(d.textColor) || '';
    if (!d.hlColors || typeof d.hlColors !== 'object') d.hlColors = ntNormColorMap(null, NT_COLOR_KEYS, NT_COLORS);
    if (!d.penColors || typeof d.penColors !== 'object') d.penColors = ntNormColorMap(null, NT_PEN_COLOR_KEYS, NT_PEN_COLORS);
    if (!d.penModeColors || typeof d.penModeColors !== 'object') d.penModeColors = { mask: 'yellow', ul: 'yellow', wave: 'lavender', dashed: 'pink' };
    NT_PEN_COLORED_MODES.forEach(function (pmk) {
      if (NT_COLOR_KEYS.indexOf(d.penModeColors[pmk]) < 0) d.penModeColors[pmk] = NT_PEN_MODE_DEFAULT_COLORS[pmk] || 'yellow';
    });
    if (!Array.isArray(d.stampColors) || d.stampColors.length !== 3) d.stampColors = NT_STAMP_SLOT_DEFAULT.slice();
    if (!Array.isArray(d.postitColors) || d.postitColors.length !== 3) d.postitColors = NT_POSTIT_SLOT_DEFAULT.slice();
    if (typeof d.zoomUser !== 'boolean') d.zoomUser = false;
    if (!d.zoomUser) d.zoom = NT_ZOOM_DEFAULT;
    else {
      var zz = Number(d.zoom);
      if (!(isFinite(zz) && zz >= NT_ZOOM_MIN && zz <= NT_ZOOM_MAX)) { d.zoom = NT_ZOOM_DEFAULT; d.zoomUser = false; }
    }
    if (d.tool !== 'highlighter') d.maskPen = false;
    return d;
  }
  function ntBoards() {
    if (!Array.isArray(state.noteBoards) || !state.noteBoards.length) state.noteBoards = ntDefaultBoards();
    return state.noteBoards;
  }
  function ntNotes() {
    if (!Array.isArray(state.notes)) state.notes = [];
    return state.notes;
  }
  function ntBoardById(id) {
    var bs = ntBoards();
    for (var i = 0; i < bs.length; i++) if (bs[i].id === id) return bs[i];
    return null;
  }
  function ntNoteById(id) {
    var list = ntNotes();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function ntBoardNotes(bid) {
    return ntNotes().filter(function (n) { return n.boardId === bid; }).sort(function (a, b) {
      return ((Number(a.order) || 0) - (Number(b.order) || 0)) || ((a.created || 0) - (b.created || 0));
    });
  }
  function ntBoardNums() {
    var map = {};
    ntBoards().forEach(function (b, i) { map[b.id] = i + 1; });
    return map;
  }
  function ntHtmlText(html) {
    var d = document.createElement('div');
    d.innerHTML = ntCleanHtml(html || '');
    var out = '';
    (function walk(node) {
      for (var c = node.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) out += c.nodeValue;
        else if (c.nodeName === 'BR') out += '\n';
        else if (c.nodeName === 'DIV' || c.nodeName === 'P') { if (out && out.slice(-1) !== '\n') out += '\n'; walk(c); }
        else walk(c);
      }
    })(d);
    return out;
  }
  function ntFmtDate(ts) {
    var d = new Date(Number(ts) || Date.now());
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return (d.getMonth() + 1) + '.' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function ntCurrentNote() {
    var list = ntNotes();
    var id = ntUi().noteId;
    var n = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) { n = list[i]; break; }
    if (!n) {
      n = list.slice().sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); })[0] || null;
      if (!n) n = ntCreateNote(ntUi().boardId, true);
      ntUi().noteId = n.id;
    }
    if (!ntBoardById(n.boardId)) { n.boardId = ntBoards()[0].id; }
    if (!ntBoardById(ntUi().boardId)) ntUi().boardId = n.boardId;
    return n;
  }
  function ntCreateNote(boardId, silent, parentId) {
    var bs = ntBoards();
    var bid = ntBoardById(boardId) ? boardId : (ntBoardById(ntUi().boardId) ? ntUi().boardId : bs[0].id);
    var notes = ntNotes();
    var pid = (typeof parentId === 'string' && parentId && ntNoteById(parentId)) ? parentId : '';
    if (pid) { var pn = ntNoteById(pid); if (pn && ntBoardById(pn.boardId)) bid = pn.boardId; else pid = ''; }
    var order = 0;
    notes.forEach(function (x) { if (x.boardId === bid && (x.parentId || '') === pid && Number(x.order) >= order) order = Number(x.order) + 1; });
    var n = { id: 'nt' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36), title: '', html: '', summary: '', starred: false, paper: 'lined', paperColor: 'cream', links: [], strokes: [], boxes: [], stamps: [], postits: [], photos: [], paperAlign: 'left', parentId: pid, collapsed: true, boardId: bid, order: order, created: Date.now(), updated: Date.now() };
    notes.push(n);
    ntUi().noteId = n.id;
    ntUi().boardId = bid;
    if (!silent) save();
    return n;
  }

  /* ---------- 저장 · html 직렬화 ---------- */
  function ntGetEditorHtml() {
    if (!ntDom || !ntDom.ed) return '';
    var clone = ntDom.ed.cloneNode(true);
    Array.prototype.forEach.call(clone.querySelectorAll('.nt-interim'), function (el) { if (el.parentNode) el.parentNode.removeChild(el); });
    Array.prototype.forEach.call(clone.querySelectorAll('.nt-peek'), function (el) { el.classList.remove('nt-peek'); });
    return ntCleanHtml(clone.innerHTML);
  }
  function ntSetEditorHtml(html) {
    if (!ntDom || !ntDom.ed) return;
    try { if (ntPhotoSelMid || ntPhotoCrop) ntPhotoDeselect(); } catch (ePd) { /* 무시 */ }
    ntDom.ed.innerHTML = ntCleanHtml(html || '');
    ntHydratePhotos();
  }
  function ntFlush() {
    if (ntDirtyT) { window.clearTimeout(ntDirtyT); ntDirtyT = 0; }
    if (ntTitleT) { window.clearTimeout(ntTitleT); ntTitleT = 0; }
    var n = ntCurrentNote();
    if (!n || !ntDom) return;
    /* 아직 화면에 불러오지 않은 노트를 빈 편집기로 덮어쓰지 않게 (v367) */
    if (ntLoadedId !== n.id) return;
    var changed = false;
    var title = ntDom.title ? ntDom.title.value.trim() : '';
    if (ntPlainNow()) {
      var before = JSON.stringify(n.boxes || []);
      ntSyncBoxesFromDom(true);
      if (before !== JSON.stringify(n.boxes || [])) { changed = true; }
    } else if (ntDom.ed) {
      var html = ntGetEditorHtml();
      if (n.html !== html) { n.html = html; changed = true; }
    }
    if (n.title !== title) { n.title = title; changed = true; }
    if (ntStrokesDirty) { ntStrokesDirty = false; changed = true; }
    if (changed) {
      n.updated = Date.now();
      save();
      if (ntDom.drawer && !ntDom.drawer.hidden) ntPaintDrawer();
    }
  }
  function ntDebouncedSave() {
    if (ntDirtyT) window.clearTimeout(ntDirtyT);
    ntDirtyT = window.setTimeout(function () { ntDirtyT = 0; ntFlush(); }, 420);
  }
  function ntSaveUiSoon(ms) {
    ntUiDirty = true;
    if (ntUiT) window.clearTimeout(ntUiT);
    ntUiT = window.setTimeout(function () {
      ntUiT = 0;
      if (ntUiDirty) { ntUiDirty = false; try { save(); } catch (e) { /* 무시 */ } }
    }, ms == null ? 120 : ms);
  }
  function ntFlushAll() {
    try { ntFlush(); } catch (e) { /* 무시 */ }
    if (ntUiDirty) { ntUiDirty = false; try { save(); } catch (e2) { /* 무시 */ } }
  }
  function ntAfterEdit() {
    ntFlush();
    if (ntFind.open) ntFindRun();
    try { ntPositionLinkLayer(); } catch (eLp) { /* 무시 */ }
    try { ntSyncStageSoon(); } catch (eLs) { /* 무시 */ }
    try { ntPaintTableHandlesSoon(); } catch (eTh) { /* 무시 */ }
  }

  /* ---------- 되돌리기(<) · 다시하기(>) ---------- */
  var ntRedo = [];
  function ntSnapNow(doSync) {
    var n = ntCurrentNote();
    var sj = JSON.stringify((n && Array.isArray(n.strokes)) ? n.strokes : []);
    var stj = JSON.stringify((n && Array.isArray(n.stamps)) ? n.stamps : []);
    var pj = JSON.stringify((n && Array.isArray(n.postits)) ? n.postits : []);
    var phj = JSON.stringify((n && Array.isArray(n.photos)) ? n.photos : []);
    if (ntPlainNow()) {
      if (doSync) { try { ntSyncBoxesFromDom(false); } catch (e0) { /* 무시 */ } }
      var bj = JSON.stringify((n && n.boxes) || []);
      return { plain: true, bj: bj, sj: sj, stj: stj, pj: pj, phj: phj };
    }
    if (!ntDom || !ntDom.ed) return null;
    return { html: ntGetEditorHtml(), sj: sj, stj: stj, pj: pj, phj: phj };
  }
  function ntSameSnap(a, b) {
    if (!a || !b) return false;
    if (!!a.plain !== !!b.plain) return false;
    if (a.plain) return a.bj === b.bj && a.sj === b.sj && a.stj === b.stj && a.pj === b.pj && a.phj === b.phj;
    return a.html === b.html && a.sj === b.sj && a.stj === b.stj && a.pj === b.pj && a.phj === b.phj;
  }
  function ntPushUndo() {
    var snap = ntSnapNow(true);
    if (!snap) return;
    var lp = ntUndo[ntUndo.length - 1];
    if (ntSameSnap(lp, snap)) return;
    ntUndo.push(snap);
    if (ntUndo.length > 60) ntUndo.shift();
    /* v372 — 새 편집이 들어오면 다시하기 스택은 비워요 */
    ntRedo = [];
    ntPaintUndo();
  }
  function ntClearRedo() { if (ntRedo.length) { ntRedo = []; ntPaintUndo(); } }
  function ntPaintUndo() {
    if (ntDom && ntDom.undo) ntDom.undo.disabled = !ntUndo.length;
    if (ntDom && ntDom.redo) ntDom.redo.disabled = !ntRedo.length;
  }
  function ntApplySnap(snap) {
    var n = ntCurrentNote();
    if (!snap || !n) return;
    ntPostitSel = ''; ntPostitEdit = '';
    if (snap.plain) {
      try { n.boxes = JSON.parse(snap.bj || '[]'); } catch (e0) { n.boxes = []; }
      try { n.strokes = JSON.parse(snap.sj || '[]'); } catch (e1) { n.strokes = []; }
      try { n.stamps = JSON.parse(snap.stj || '[]'); } catch (e5) { n.stamps = []; }
      try { n.postits = JSON.parse(snap.pj || '[]'); } catch (e9) { n.postits = []; }
      try { n.photos = ntNormPhotos(JSON.parse(snap.phj || '[]')); } catch (ePh) { n.photos = []; }
      n.updated = Date.now();
      ntStrokesDirty = true;
      ntBoxEditId = ''; ntBoxSelId = '';
      ntPaintBoxes();
      try { ntPaintPhotos(); } catch (ePh1) { /* 무시 */ }
      try { ntDrawSync(); } catch (e2) { /* 무시 */ }
      try { ntPaintStamps(); } catch (e6) { /* 무시 */ }
      try { ntPaintPostits(); } catch (e10) { /* 무시 */ }
    } else {
      ntSetEditorHtml(snap.html);
      try { n.strokes = JSON.parse(snap.sj || '[]'); } catch (e3) { n.strokes = []; }
      try { n.stamps = JSON.parse(snap.stj || '[]'); } catch (e7) { n.stamps = []; }
      try { n.postits = JSON.parse(snap.pj || '[]'); } catch (e11) { n.postits = []; }
      try { n.photos = ntNormPhotos(JSON.parse(snap.phj || '[]')); } catch (ePh2) { n.photos = []; }
      try { ntPaintPhotos(); } catch (ePh3) { /* 무시 */ }
      n.updated = Date.now();
      ntStrokesDirty = true;
      try { ntDrawSync(); } catch (e4) { /* 무시 */ }
      try { ntPaintStamps(); } catch (e8) { /* 무시 */ }
      try { ntPaintPostits(); } catch (e12) { /* 무시 */ }
    }
    ntPaintUndo();
    ntAfterEdit();
    try { if (ntPlainNow() && NT_CELLS[(ntCurrentNote() || {}).paper]) ntCellLayout(); } catch (eCl3) { /* 무시 */ }
    try { ntMediaPruneSoon(); } catch (ePr) { /* 무시 */ }
    playSfx('softTick');
  }
  function ntUndoNow() {
    if (!ntUndo.length) return;
    var cur = ntSnapNow(true);
    var snap = ntUndo.pop();
    if (cur) { ntRedo.push(cur); if (ntRedo.length > 60) ntRedo.shift(); }
    ntApplySnap(snap);
  }
  function ntRedoNow() {
    if (!ntRedo.length) return;
    var cur = ntSnapNow(true);
    var snap = ntRedo.pop();
    if (cur) { ntUndo.push(cur); if (ntUndo.length > 60) ntUndo.shift(); }
    ntApplySnap(snap);
  }

  /* ---------- 도구 · 보기 상태 ---------- */
  function ntPaletteOf(ui) {
    if (ui.tool === 'pen') return 'pen';
    /* 2026-12-27 v367 — 밑줄펜도 파스텔 형광 4색을 써요 */
    return 'hl';
  }
  function ntPaletteKeys(pal) { return pal === 'pen' ? NT_PEN_COLOR_KEYS : NT_COLOR_KEYS; }
  function ntPaletteMap(pal) {
    var ui = ntUi();
    var out = {};
    if (pal === 'pen') {
      NT_PEN_COLOR_KEYS.forEach(function (k) { out[k] = (ui.penColors && ntHexClean(ui.penColors[k])) || NT_PEN_COLORS[k]; });
    } else {
      NT_COLOR_KEYS.forEach(function (k) { out[k] = (ui.hlColors && ntHexClean(ui.hlColors[k])) || NT_COLORS[k]; });
    }
    return out;
  }
  /* v373/v374 — 가림·밑줄·물결·점선은 각자 마지막에 쓴 색 슬롯을 따로 기억해요 */
  function ntCurHlKey(ui) {
    var pm = (ui.tool === 'highlighter' && NT_PEN_COLORED_MODES.indexOf(ui.penMode) >= 0) ? ui.penMode : 'mask';
    var map = (ui.penModeColors && typeof ui.penModeColors === 'object') ? ui.penModeColors : null;
    var k = map && NT_COLOR_KEYS.indexOf(map[pm]) >= 0 ? map[pm] : ui.hlColor;
    return NT_COLOR_KEYS.indexOf(k) >= 0 ? k : 'yellow';
  }
  function ntActiveColor(ui) {
    var pal = ntPaletteOf(ui);
    var keys = ntPaletteKeys(pal);
    if (pal === 'pen') return NT_PEN_COLOR_KEYS.indexOf(ui.penColor) >= 0 ? ui.penColor : 'black';
    var k = ntCurHlKey(ui);
    return keys.indexOf(k) >= 0 ? k : 'yellow';
  }
  /* v375 — T(텍스트) 팝업 4칸([B] 굵게 + 글자색 1~3)만 다시 그려요 (T 팝업 여는 것만으로 줌·스크롤을 건드리지 않게) */
  function ntPaintTPopCols() {
    if (!ntDom || !ntDom.cols) return;
    var u0 = ntUi();
    ntDom.cols.forEach(function (b, i) {
      b.classList.remove('pen-col', 'soft-col', 'mask-col', 'ul-col', 'gl-col');
      b.removeAttribute('data-color');
      if (i === 0) {
        b.classList.add('nt-bcol');
        b.setAttribute('aria-label', '굵게');
        b.setAttribute('title', '굵게');
        if (!b.querySelector('.nt-b-ico')) b.innerHTML = '<b class="nt-b-ico" aria-hidden="true">B</b>';
      } else {
        b.classList.remove('nt-bcol');
        var tcol = (u0.textColors && ntHexClean(u0.textColors[i - 1])) || NT_TEXT_COLORS_DEFAULT[i - 1];
        var ti = b.querySelector('i');
        if (!ti) { b.innerHTML = '<i></i>'; ti = b.querySelector('i'); }
        if (ti) ti.style.background = tcol;
        b.setAttribute('aria-label', '글자색 ' + i);
        b.setAttribute('title', '글자색 (꾹 누르면 색상표)');
      }
    });
  }
  function ntApplyUi() {
    if (!ntDom || !ntDom.ed) return;
    var ui = ntUi();
    var curN = ntCurrentNote();
    var paper = curN && NT_PAPERS.indexOf(curN.paper) >= 0 ? curN.paper : 'lined';
    var pcol = curN && NT_PAPER_COLORS.indexOf(curN.paperColor) >= 0 ? curN.paperColor : 'cream';
    if (ui.maskView !== 'all' && ui.maskView !== 'tap' && ui.maskView !== 'off') ui.maskView = ui.masked ? 'all' : 'off';
    ui.masked = ui.maskView !== 'off';
    var pmode = ui.tool === 'highlighter' ? ((ui.penMode === 'mask' || ui.penMode === 'ul' || ui.penMode === 'wave' || ui.penMode === 'dashed' || ui.penMode === 'gloss') ? ui.penMode : 'mask') : '';
    var textOn = ui.tool === 'text';
    var drawMode = ui.tool === 'pen';
    var erasing = ui.tool === 'eraser';
    var plain = NT_FREE_PAPERS.indexOf(paper) >= 0;
    var boxMode = NT_BOX_PAPERS.indexOf(paper) >= 0;
    var cellMode = !!NT_CELLS[paper];
    /* 템플릿(속지·종이색)은 노트 카드 전체에 적용해요 (v367) */
    ntDom.ed.className = 'nt-ed nt-tool-' + ui.tool + (textOn ? ' nt-text-on' : '') + (ui.masked ? ' nt-masked' : '') + (ui.maskPen ? ' nt-maskpen' : '') + (pmode ? ' nt-pen-' + pmode : '') + ' nt-paper-' + paper + ' nt-pc-' + pcol;
    try { ntDom.ed.setAttribute('contenteditable', textOn ? 'true' : 'false'); } catch (e) { /* 무시 */ }
    if (ntDom.card) ntDom.card.className = 'nt-card nt-paper-' + paper + ' nt-pc-' + pcol + (plain ? ' nt-plain' : '') + (boxMode ? ' nt-boxmode' : '') + (cellMode ? ' nt-cellpaper' : '') + (drawMode ? ' nt-drawmode' : '') + (erasing ? ' nt-erasing' : '') + (textOn ? ' nt-texton' : '');
    if (ntDom.paper) ntDom.paper.className = 'nt-paper nt-paper-' + paper + ' nt-pc-' + pcol + (plain ? ' nt-plain' : '') + (boxMode ? ' nt-boxmode' : '') + (cellMode ? ' nt-cellpaper' : '') + ' nt-tool-' + ui.tool + (textOn ? ' nt-text-on' : '') + (drawMode ? ' nt-draw-on' : '') + (erasing ? ' nt-erase-on' : '') + (ui.masked ? ' nt-masked' : '');
    if (ntDom.boxes) {
      var isFreeUi = !!plain && !cellMode;
      Array.prototype.forEach.call(ntDom.boxes.querySelectorAll('.nt-box'), function (b) {
        var bid = b.getAttribute('data-id') || '';
        b.setAttribute('contenteditable', (isFreeUi ? (textOn && bid === ntBoxEditId) : textOn) ? 'true' : 'false');
      });
    }
    try { ntPaintAlignBar(); } catch (eAb) { /* 무시 */ }
    var pen = ntDom.pen;
    if (pen) {
      var isHl = ui.tool === 'highlighter';
      var pMode = isHl ? ((ui.penMode === 'mask' || ui.penMode === 'ul' || ui.penMode === 'wave' || ui.penMode === 'dashed' || ui.penMode === 'gloss') ? ui.penMode : 'mask') : '';
      pen.classList.toggle('on', ui.tool === 'pen' || isHl);
      pen.classList.toggle('mask-on', pMode === 'mask');
      pen.classList.toggle('ul-on', pMode === 'ul');
      pen.classList.toggle('wave-on', pMode === 'wave');
      pen.classList.toggle('dashed-on', pMode === 'dashed');
      pen.classList.toggle('gl-on', pMode === 'gloss');
      /* v372/v374 — 글자 배지 대신 펜 6종 전용 컬러 아이콘 */
      var icoKey = ui.tool === 'pen' ? 'pen' : (isHl ? (NT_PEN_ICONS[pMode] ? pMode : 'mask') : (ui.lastPen && NT_PEN_ICONS[ui.lastPen] ? ui.lastPen : 'pen'));
      if (ntDom.penIco && ntDom.penIco.__k !== icoKey) { ntDom.penIco.__k = icoKey; ntDom.penIco.innerHTML = NT_PEN_ICONS[icoKey]; }
      pen.setAttribute('aria-pressed', (ui.tool === 'pen' || isHl) ? 'true' : 'false');
      pen.setAttribute('aria-label', pMode === 'mask' ? '가림펜' : (pMode === 'ul' ? '밑줄펜' : (pMode === 'wave' ? '물결펜' : (pMode === 'dashed' ? '점선펜' : (pMode === 'gloss' ? '의미' : '펜')))));
    }
    if (ntDom.penPop && !ntDom.penPop.hidden) { try { ntPaintPenPopColors(); } catch (ePpc0) { /* 무시 */ } }
    /* v374 — T 글자 팝업은 T 모드에서만 */
    if (ntDom.tPop && !ntDom.tPop.hidden && ui.tool !== 'text') ntDom.tPop.hidden = true;
    if (ntDom.stampBtn) {
      var sOpen = !!(ntDom.stampPop && !ntDom.stampPop.hidden);
      var sArmed = !!(ui.stampArmed || ui.postitArmed);
      ntDom.stampBtn.classList.toggle('on', sArmed || sOpen);
      ntDom.stampBtn.setAttribute('aria-pressed', sArmed ? 'true' : 'false');
    }
    if (ntDom.paper) ntDom.paper.classList.toggle('nt-stamp-arm', !!(ui.stampArmed || ui.postitArmed));
    /* v373 — 서브바: T 모드일 때만 [B·색1~3], 스탬프/포스트잇 선택 시 조절 바. 펜 모드는 색상을 펜 팝업 안에 보여줘요 */
    try { ntSyncSubbars(); } catch (eSub0) { /* 무시 */ }
    if (ntDom.cols) {
      if (ui.tool === 'text') {
        /* v370/v375 — T(텍스트) 팝업 4칸 = [B 굵게][글자색 1][글자색 2][글자색 3] (같은 칸에 [완료] 추가) */
        ntPaintTPopCols();
        ntSyncTextFmtSoon();
      } else {
        var pal = ntPaletteOf(ui);
        var keys = ntPaletteKeys(pal);
        var cmap = ntPaletteMap(pal);
        var curKey = ntActiveColor(ui);
        var isDrawMode = ui.tool === 'highlighter' || ui.tool === 'pen';
        ntDom.cols.forEach(function (b, i) {
          b.classList.remove('nt-bcol');
          if (!b.querySelector('i')) b.innerHTML = '<i></i>';
          var k = keys[i];
          b.setAttribute('data-color', k);
          var nm;
          if (pal === 'pen') nm = NT_PEN_LABELS[k] + ' 펜';
          else if (ui.tool === 'highlighter' && ui.penMode === 'mask') nm = ({ yellow: '노랑', blue: '하늘', lavender: '연보라', pink: '핑크' }[k] + ' 가림펜');
          else if (ui.tool === 'highlighter' && ui.penMode === 'ul') nm = ({ yellow: '노랑', blue: '하늘', lavender: '연보라', pink: '핑크' }[k] + ' 밑줄펜');
          else nm = ({ yellow: '노랑', blue: '하늘', lavender: '연보라', pink: '핑크' }[k] + ' 펜');
          b.setAttribute('aria-label', nm);
          var ic = b.querySelector('i');
          if (ic) ic.style.background = cmap[k];
          var on = isDrawMode && k === curKey;
          b.classList.toggle('on', on);
          b.classList.toggle('mask-col', on && ui.penMode === 'mask');
          b.classList.toggle('ul-col', on && ui.tool === 'highlighter' && ui.penMode === 'ul');
          b.classList.toggle('gl-col', on && ui.penMode === 'gloss');
          b.classList.toggle('pen-col', pal === 'pen');
          var isUlCol = ui.tool === 'highlighter' && ui.penMode === 'ul';
          b.classList.toggle('soft-col', isUlCol);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }
    }
    if (ntDom.white) {
      /* v370 — 기본은 지우개, 화이트 도구일 때만 화이트 아이콘 */
      var isWhite = ui.tool === 'whiteout';
      var eraserOn = ui.tool === 'eraser';
      ntDom.white.classList.toggle('on', isWhite || eraserOn);
      ntDom.white.classList.toggle('eraser', !isWhite);
      ntDom.white.setAttribute('aria-pressed', (isWhite || eraserOn) ? 'true' : 'false');
      ntDom.white.setAttribute('aria-label', isWhite ? '화이트 펜' : '지우개');
      ntDom.white.setAttribute('title', isWhite ? '화이트 펜 (위아래로 슬라이드: 지우개)' : '지우개 (위아래로 슬라이드: 화이트)');
      if (ntDom.whiteIco) ntDom.whiteIco.innerHTML = isWhite ? NT_ICO_WHITE : NT_ICO_ERASER;
    }
    if (ntDom.textBtn) {
      ntDom.textBtn.classList.toggle('on', textOn);
      ntDom.textBtn.setAttribute('aria-pressed', textOn ? 'true' : 'false');
    }
    if (ntDom.boxes) {
      var isFreeUi2 = !!plain && !cellMode;
      Array.prototype.forEach.call(ntDom.boxes.querySelectorAll('.nt-box'), function (b) {
        var bid2 = b.getAttribute('data-id') || '';
        b.setAttribute('contenteditable', (isFreeUi2 ? (textOn && bid2 === ntBoxEditId) : textOn) ? 'true' : 'false');
      });
    }
    var mt = ntDom.maskToggle;
    if (mt) {
      /* v368 — 가리기/보기는 상단 돋보기 왼쪽 눈 아이콘 버튼 */
      /* v372 — 눈 아이콘 3모드 순환: 전체 가림(닫힌 눈) → 개별 톡 열기(눈+점) → 전체 보기(활짝 뜬 눈) */
      var mv = ui.maskView;
      mt.innerHTML = mv === 'all' ? NT_ICO_EYE_OFF : (mv === 'tap' ? NT_ICO_EYE_TAP : NT_ICO_EYE);
      mt.setAttribute('aria-label', mv === 'all' ? '전체 가림' : (mv === 'tap' ? '개별로 열기' : '전체 보기'));
      mt.setAttribute('title', mv === 'all' ? '전체 가림 (탭: 개별로 열기)' : (mv === 'tap' ? '개별 톡 열기 (탭: 전체 보기)' : '전체 보기 (탭: 전체 가림)'));
      mt.setAttribute('aria-pressed', mv !== 'off' ? 'true' : 'false');
      mt.setAttribute('data-mv', mv);
      mt.classList.toggle('on', mv !== 'off');
    }
    ntApplyZoom();
    try { ntApplyFontSizeVar(); } catch (eFs) { /* 무시 */ }
    try { if (ntPlainNow() && NT_CELLS[(ntCurrentNote() || {}).paper]) ntCellLayout(); } catch (eCl4) { /* 무시 */ }
    try { ntStampBarApply(); } catch (eSb) { /* 무시 */ }
    try { if (ntDom.penPop && !ntDom.penPop.hidden) ntPaintPenWidth(); } catch (ePw) { /* 무시 */ }
  }
  function ntSetTool(tool, maskPen, noFocus) {
    var ui = ntUi();
    ui.tool = NT_TOOLS.indexOf(tool) >= 0 ? tool : 'text';
    if (ui.tool !== 'text') ntTextSelBak = null;
    if (ui.tool === 'highlighter') {
      if (typeof maskPen === 'boolean') ui.maskPen = maskPen;
      else ui.maskPen = (ui.penMode === 'mask');
    } else ui.maskPen = false;
    if (ui.tool !== 'text' && ntDom) {
      var ae = document.activeElement;
      if (ae === ntDom.ed || (ae && ae.closest && ae.closest('.nt-box'))) { try { ae.blur(); } catch (e) { /* 무시 */ } }
      try { if (ntBoxEditId) ntBoxEditEnd(); } catch (eBt0) { /* 무시 */ }
    }
    ntHideErasePop();
    ntApplyUi();
    /* v370 — ntApplyUi로 contenteditable=true를 먼저 켜야 focus()가 먹어요 (형광펜→T 첫 탭) */
    if (ui.tool === 'text' && ntDom && ntDom.ed && !ntPlainNow() && !noFocus) {
      try { ntDom.ed.focus(); } catch (e0) { /* 무시 */ }
    }
    save();
  }
  function ntSetTextMode() { ntSetTool('text'); }
  /* v373/v374 — 펜 6종(기본 pen · 가림 mask · 밑줄 ul · 물결 wave · 점선 dashed · 의미 gloss): 형광은 가림과 중복이라 제거 */
  var NT_PEN_ORDER = ['pen', 'mask', 'ul', 'wave', 'dashed', 'gloss'];
  function ntSetPenMode(mode) {
    var ui = ntUi();
    if (mode === 'pen') {
      ui.tool = 'pen';
      ui.maskPen = false;
    } else {
      var m2 = mode === 'hl' ? 'mask' : mode;
      ui.penMode = NT_PEN_MODES.indexOf(m2) >= 0 ? m2 : 'mask';
      ui.tool = 'highlighter';
      ui.maskPen = (ui.penMode === 'mask');
    }
    ui.lastPen = (ui.tool === 'pen') ? 'pen' : ui.penMode;
    /* v373 — 이 펜이 마지막에 쓰던 색을 그대로 이어받아요 */
    if (ui.tool === 'highlighter') {
      var km = ntCurHlKey(ui);
      ui.hlColor = km;
      ui.color = km;
    }
    if (ntDom && ntDom.ed && document.activeElement === ntDom.ed) { try { ntDom.ed.blur(); } catch (e1) { /* 무시 */ } }
    if (ntDom && ntDom.textBtn) ntDom.textBtn.classList.toggle('on', false);
    ntApplyUi();
    save();
  }
  /* v371/v373 — 펜 짧은 탭: 펜 계열이 아니면 직전 펜(기본 가림), 펜 계열이면 기본→가림→밑줄→의미→기본 순환 */
  function ntPenShortTap() {
    var ui = ntUi();
    var inPen = (ui.tool === 'pen' || ui.tool === 'highlighter');
    var next;
    if (!inPen) {
      next = (ui.lastPen && NT_PEN_ORDER.indexOf(ui.lastPen) >= 0) ? ui.lastPen : 'mask';
    } else {
      var cur = ui.tool === 'pen' ? 'pen' : (NT_PEN_MODES.indexOf(ui.penMode) >= 0 ? ui.penMode : 'mask');
      var ix = NT_PEN_ORDER.indexOf(cur);
      next = NT_PEN_ORDER[(ix + 1) % NT_PEN_ORDER.length];
    }
    ntHidePenPop();
    ntSetPenMode(next);
    playSfx('softTick');
  }
  function ntToggleMaskView() {
    var ui = ntUi();
    /* v372 — 전체 보기(off) → 전체 가림(all) → 개별 톡 열기(tap) → 전체 보기(off) 순환 */
    var cur = ui.maskView || 'off';
    var next = cur === 'off' ? 'all' : (cur === 'all' ? 'tap' : 'off');
    ui.maskView = next;
    ui.masked = next !== 'off';
    if (ntDom) {
      Array.prototype.forEach.call(ntDom.wing.querySelectorAll('mark.nt-mk.nt-peek'), function (m) { m.classList.remove('nt-peek'); });
    }
    ntApplyUi();
    save();
    playSfx('softTick');
  }

  /* ---------- v370 — 텍스트(T) 모드: 글자 굵게(B) · 글자색 3칸 · 꾹 누르면 2줄 색상표 + ＋ 커스텀 ---------- */
  var ntTextFmtT = 0;
  function ntSyncTextFmtSoon() {
    if (ntTextFmtT) window.clearTimeout(ntTextFmtT);
    ntTextFmtT = window.setTimeout(function () { ntTextFmtT = 0; try { ntSyncTextFmt(); } catch (e0) { /* 무시 */ } }, 30);
  }
  /* v375 — 선택 백업: T 팝업·색상표·T 버튼을 누르기 직전에 Selection/Range를 저장해 두고,
     버튼 탭으로 선택이 풀려도 클릭 때 되살려 정확히 그 범위에 적용 */
  var ntTextSelBak = null;
  function ntTextSelCurrent() {
    try {
      var sel = window.getSelection();
      var root = ntTextRoot();
      if (!sel || !sel.rangeCount || !root) return null;
      var r = sel.getRangeAt(0);
      if (!r || !root.contains(r.startContainer) || !root.contains(r.endContainer)) return null;
      return r;
    } catch (e0) { return null; }
  }
  function ntTextSelCapture() {
    try {
      var r = ntTextSelCurrent();
      if (!r) return;
      /* 이미 비어 있지 않은 선택을 백업해 뒀으면 접힌 커서로 덮어쓰지 않아요 */
      if (r.collapsed) {
        var old = ntTextSelValidBak();
        if (old && !old.collapsed) return;
      }
      ntTextSelBak = r.cloneRange();
    } catch (e1) { /* 무시 */ }
  }
  function ntTextSelValidBak() {
    var bak = ntTextSelBak;
    if (!bak) return null;
    var root = ntTextRoot();
    if (!root) return null;
    try {
      if (!root.contains(bak.startContainer) || !root.contains(bak.endContainer)) return null;
      if (!bak.startContainer.isConnected || !bak.endContainer.isConnected) return null;
      return bak;
    } catch (e2) { return null; }
  }
  function ntTextHostOf(node) {
    if (!ntDom) return null;
    var el = node && node.nodeType === 3 ? node.parentNode : node;
    if (el && el.closest) {
      var bx = el.closest('.nt-box');
      if (bx) return bx;
      if (el.closest('#nt-ed')) return ntDom.ed;
    }
    return null;
  }
  function ntTextFocusOn(range) {
    if (!ntDom) return false;
    var host = range ? ntTextHostOf(range.startContainer) : null;
    if (!host) {
      if (ntPlainNow() && ntDom.boxes) host = ntDom.boxes.querySelector('.nt-box[contenteditable="true"]') || ntDom.ed;
      else host = ntDom.ed;
    }
    if (!host) return false;
    if (document.activeElement !== host) { try { host.focus(); } catch (e0) { /* 무시 */ } }
    return true;
  }
  /* 현재 선택이 살아 있으면 그대로, 접혔거나 사라졌으면 백업 선택을 되살려 돌려줘요 */
  function ntTextPickRange() {
    var cur = ntTextSelCurrent();
    if (cur && !cur.collapsed) return cur;
    var bak = ntTextSelValidBak();
    if (bak && !bak.collapsed) {
      ntTextFocusOn(bak);
      try {
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(bak);
      } catch (e1) { /* 무시 */ }
      var now = ntTextSelCurrent();
      return (now && !now.collapsed) ? now : bak;
    }
    if (cur) ntTextFocusOn(cur);
    return cur;
  }
  function ntTextNodeHex(el) {
    if (!el || el.nodeType !== 1) return '';
    var root = ntTextRoot();
    if (!root || el === root || !root.contains(el)) return '';
    try { return ntHexClean(window.getComputedStyle(el).color || ''); } catch (e0) { return ''; }
  }
  function ntTextHexAtRange(range) {
    if (!range) return '';
    try {
      var root = ntTextRoot();
      if (!root) return '';
      var node = range.startContainer, off = range.startOffset;
      if (node.nodeType === 3) return ntTextNodeHex(node.parentNode);
      var el = node;
      if (el === root || el === ntDom.ed || el === ntDom.boxes) {
        var pv = off > 0 ? el.childNodes[off - 1] : null;
        var h = '';
        if (pv) {
          if (pv.nodeType === 3) h = ntTextNodeHex(pv.parentNode);
          else {
            var wl = document.createTreeWalker(pv, NodeFilter.SHOW_TEXT, null), lt = null, tt;
            while ((tt = wl.nextNode())) lt = tt;
            if (lt) h = ntTextNodeHex(lt.parentNode);
          }
        }
        if (h) return h;
        var nx = off < el.childNodes.length ? el.childNodes[off] : null;
        if (nx) {
          if (nx.nodeType === 3) h = ntTextNodeHex(nx.parentNode);
          else {
            var wf = document.createTreeWalker(nx, NodeFilter.SHOW_TEXT, null), ft = wf.nextNode();
            if (ft) h = ntTextNodeHex(ft.parentNode);
          }
        }
        return h;
      }
      return ntTextNodeHex(el);
    } catch (e1) { return ''; }
  }
  function ntSyncTextFmt() {
    if (!ntDom || !ntDom.cols || !ntDom.cols.length) return;
    var ui = ntUi();
    if (ui.tool !== 'text') return;
    var isBold = false;
    try { isBold = !!document.queryCommandState('bold'); } catch (e1) { isBold = false; }
    var range = ntTextSelCurrent();
    var curHex = '';
    if (range && !range.collapsed) curHex = ntTextHexAtRange(range);
    else curHex = ntHexClean(ui.textColor) || ntTextHexAtRange(range);
    var b0 = ntDom.cols[0];
    if (b0) { b0.classList.toggle('on', isBold); b0.setAttribute('aria-pressed', isBold ? 'true' : 'false'); }
    for (var i = 1; i < ntDom.cols.length; i++) {
      var h = ntHexClean((ui.textColors || [])[i - 1] || '');
      var on = !!h && !!curHex && h === curHex;
      ntDom.cols[i].classList.toggle('on', on);
      ntDom.cols[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function ntTextEnsureFocus() {
    if (!ntDom || !ntDom.ed) return false;
    var ae = document.activeElement;
    if (ae === ntDom.ed || (ae && ae.closest && ae.closest('.nt-box'))) return true;
    return ntTextFocusOn(ntTextSelCurrent());
  }
  /* v375 — 선택 범위의 글자들만 정확히 span.nt-tc(선택한 hex)로 감싸요 (굵게 b·마크·기존 글자색 위에 겹쳐도 보존) */
  function ntApplyTextColorRange(range, h) {
    var aligned = null;
    try { aligned = ntAlignRange(range.cloneRange()); } catch (e0) { aligned = null; }
    if (!aligned) return false;
    var texts = ntCollectRangeTextNodes(aligned);
    if (!texts.length) return false;
    ntPushUndo();
    var wrapped = [];
    texts.forEach(function (t) {
      if (!t.parentNode) return;
      var sp = document.createElement('span');
      sp.className = 'nt-tc';
      sp.setAttribute('data-c', h);
      sp.style.color = h;
      t.parentNode.insertBefore(sp, t);
      sp.appendChild(t);
      wrapped.push(sp);
    });
    if (!wrapped.length) { try { ntUndo.pop(); ntPaintUndo(); } catch (eU) { /* 무시 */ } return false; }
    try {
      var sel = window.getSelection();
      var nr = document.createRange();
      var first = wrapped[0].firstChild, lastW = wrapped[wrapped.length - 1], lastN = lastW.lastChild;
      if (first && first.nodeType === 3) nr.setStart(first, 0); else nr.setStartBefore(wrapped[0]);
      if (lastN && lastN.nodeType === 3) nr.setEnd(lastN, lastN.nodeValue.length); else nr.setEndAfter(lastW);
      sel.removeAllRanges(); sel.addRange(nr);
    } catch (e1) { /* 무시 */ }
    return true;
  }
  function ntTextToggleBold() {
    if (ntUi().tool !== 'text') return;
    var range = ntTextPickRange();
    if (range && !range.collapsed) {
      ntTextFocusOn(range);
      try { var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range); } catch (eS0) { /* 무시 */ }
    } else ntTextEnsureFocus();
    try { document.execCommand('styleWithCSS', false, false); } catch (e0) { /* 무시 */ }
    try { document.execCommand('bold'); } catch (e1) { /* 무시 */ }
    try { ntAfterEdit(); } catch (e2) { /* 무시 */ }
    try { ntTextSelCapture(); } catch (eS1) { /* 무시 */ }
    ntSyncTextFmtSoon();
    playSfx('softTick');
  }
  function ntTextApplyColor(hex) {
    if (ntUi().tool !== 'text') return;
    var h = ntHexClean(hex);
    if (!h) return;
    var ui = ntUi();
    ui.textColor = h;
    var range = ntTextPickRange();
    var applied = false;
    if (range && !range.collapsed) {
      try { applied = ntApplyTextColorRange(range, h); } catch (e0) { applied = false; }
    }
    if (!applied) {
      /* 선택 없이 커서만 있으면 활성 글자색만 기억해 두고 다음에 입력되는 글자부터 이 색으로 */
      if (range) ntTextFocusOn(range); else ntTextEnsureFocus();
    }
    try { ntAfterEdit(); } catch (e1) { /* 무시 */ }
    try { ntTextSelCapture(); } catch (e2) { /* 무시 */ }
    try { ntSyncTextFmt(); } catch (e3) { /* 무시 */ }
    try { save(); } catch (e4) { /* 무시 */ }
    playSfx('softTick');
  }
  function ntSetTextSlotColor(slotIdx, hex) {
    var ui = ntUi();
    var h = ntHexClean(hex);
    if (!h || slotIdx < 0 || slotIdx > 2) return;
    if (!Array.isArray(ui.textColors) || ui.textColors.length !== 3) ui.textColors = NT_TEXT_COLORS_DEFAULT.slice();
    ui.textColors[slotIdx] = h;
    ntApplyUi();
    ntTextApplyColor(h);
    save();
  }
  var ntPalSt = { open: false, slot: -1, kind: 'tool' };
  var ntColHold = null;
  var ntStampColLongAt = 0;
  /* v372 — 스탬프·포스트잇 상단 조절 바의 색상 칸 3개 (state.noteUi.stampColors / postitColors에 영구 저장) */
  function ntObjColors(kind) {
    var ui = ntUi();
    if (kind === 'stamp') {
      if (!Array.isArray(ui.stampColors) || ui.stampColors.length !== 3) ui.stampColors = NT_STAMP_SLOT_DEFAULT.slice();
      return ui.stampColors;
    }
    if (!Array.isArray(ui.postitColors) || ui.postitColors.length !== 3) ui.postitColors = NT_POSTIT_SLOT_DEFAULT.slice();
    return ui.postitColors;
  }
  function ntPalSlotInfo(slot, kind) {
    var ui = ntUi();
    /* v374 — 포스트잇 글자색: T 색상표 재사용 */
    if (kind === 'ptext') {
      var piT = ntSelectedPostit();
      return { mode: 'ptext', hex: (piT && ntHexClean(piT.textColor)) || '#4a3d4c' };
    }
    /* v372 — 선택된 스탬프/포스트잇의 상단 색상 칸(slot 0~2, kind='obj') */
    if (kind === 'obj') {
      var stSel = ntSelectedStamp();
      if (stSel) {
        var scols = ntObjColors('stamp');
        return { mode: 'stamp', idx: slot, hex: scols[slot] || NT_STAMP_SLOT_DEFAULT[slot] || '#1f2937' };
      }
      var piSel = ntSelectedPostit();
      if (piSel) {
        var pcols = ntObjColors('postit');
        return { mode: 'postit', idx: slot, hex: pcols[slot] || NT_POSTIT_SLOT_DEFAULT[slot] || '#fff3a6' };
      }
      return null;
    }
    /* v371 — 스탬프 색상 꾹 누르기 팔레트(slot -2) */
    if (slot === -2) {
      var sts = ntSelectedStamp();
      var scur = sts ? String(sts.color || '') : '';
      return { mode: 'stamp', hex: ntHexClean(scur) || ntHexClean(ui.stampColor) || '#1f2937' };
    }
    if (ui.tool === 'text') {
      if (slot < 1 || slot > 3) return null;
      return { mode: 'text', idx: slot - 1, hex: (ui.textColors && ui.textColors[slot - 1]) || NT_TEXT_COLORS_DEFAULT[slot - 1] };
    }
    if (ui.tool === 'pen') {
      var pk = NT_PEN_COLOR_KEYS[slot];
      if (!pk) return null;
      return { mode: 'pen', key: pk, hex: ntPenHex(pk) };
    }
    var hk = NT_COLOR_KEYS[slot];
    if (!hk) return null;
    return { mode: 'hl', key: hk, hex: ntHlHex(hk) };
  }
  function ntPalBuild() {
    if (!ntDom || !ntDom.palPop) return;
    var r1 = document.getElementById('nt-pal-row1'), r2 = document.getElementById('nt-pal-row2');
    if (!r1 || !r2) return;
    var h = '';
    NT_PALETTE_LIGHTS.forEach(function (c, i) { h += '<button type="button" class="nt-pal-c" data-nt="pal-pick" data-hx="' + c + '" style="background:' + c + '" aria-label="연한 색 ' + (i + 1) + '"></button>'; });
    r1.innerHTML = h;
    var h2 = '';
    NT_PALETTE_DARKS.forEach(function (c, i) { h2 += '<button type="button" class="nt-pal-c" data-nt="pal-pick" data-hx="' + c + '" style="background:' + c + '" aria-label="진한 색 ' + (i + 1) + '"></button>'; });
    h2 += '<label class="nt-pal-plus" aria-label="색상 직접 고르기" title="색상 직접 고르기"><span aria-hidden="true">＋</span><input type="color" id="nt-pal-custom" value="#ff9bb6" aria-label="색상 직접 고르기"></label>';
    r2.innerHTML = h2;
  }
  function ntPalMarkActive() {
    var info = ntPalSt.slot !== -1 ? ntPalSlotInfo(ntPalSt.slot, ntPalSt.kind) : null;
    if (!info || !ntDom || !ntDom.palPop) return;
    Array.prototype.forEach.call(ntDom.palPop.querySelectorAll('.nt-pal-c'), function (b) {
      var on = (b.getAttribute('data-hx') || '').toLowerCase() === String(info.hex).toLowerCase();
      b.classList.toggle('on', on);
    });
    var inp = document.getElementById('nt-pal-custom');
    if (inp) inp.value = ntHexClean(info.hex) || '#ff9bb6';
  }
  function ntPalOpen(slot, anchor, kind) {
    if (!ntDom || !ntDom.palPop) return;
    /* v373 — 펜 팝업 안 색점에서 열면 펜 팝업은 그대로 두고 색상표만 위에 띄워요 */
    var keepPen = !!(anchor && ntDom.penPop && ntDom.penPop.contains(anchor));
    ntClosePops();
    if (keepPen) { try { ntShowPenPop(); } catch (eKp) { /* 무시 */ } }
    ntPalSt = { open: true, slot: slot, kind: (kind === 'obj') ? 'obj' : (kind === 'ptext' ? 'ptext' : 'tool') };
    ntPalBuild();
    ntPalMarkActive();
    /* v375 — 펜 색상표에선 완료 한 번으로 색상표 + 펜 팝업을 함께 닫아요 */
    var palDone = document.getElementById('nt-pal-done');
    if (palDone) palDone.hidden = !keepPen;
    ntPlacePop(ntDom.palPop, anchor, 'below');
    playSfx('softTick');
  }
  function ntPalClose() {
    if (ntDom && ntDom.palPop) ntDom.palPop.hidden = true;
    var palDone = document.getElementById('nt-pal-done');
    if (palDone) palDone.hidden = true;
    ntPalSt = { open: false, slot: -1, kind: 'tool' };
  }
  function ntPalPickHex(hex, keepOpen) {
    var h = ntHexClean(hex);
    var info = ntPalSt.slot !== -1 ? ntPalSlotInfo(ntPalSt.slot, ntPalSt.kind) : null;
    if (!h || !info) return;
    var ui = ntUi();
    if (info.mode === 'stamp') {
      /* v372 — 스탬프 색: 슬롯 색을 state.noteUi.stampColors[idx]에 영구 저장 + 선택된 스탬프에 바로 적용 */
      if (typeof info.idx === 'number' && info.idx >= 0 && info.idx <= 2) ntObjColors('stamp')[info.idx] = h;
      ui.stampColor = h;
      var stc2 = ntSelectedStamp();
      if (stc2 && String(stc2.color || '').toLowerCase() !== h.toLowerCase()) {
        ntPushUndo();
        stc2.color = h;
        var nsc = ntCurrentNote(); if (nsc) nsc.updated = Date.now();
        ntPaintStamps();
      }
      try { save(); } catch (eStc) { /* 무시 */ }
      try { ntStampBarApply(); } catch (eStc2) { /* 무시 */ }
    } else if (info.mode === 'postit') {
      if (typeof info.idx === 'number' && info.idx >= 0 && info.idx <= 2) ntObjColors('postit')[info.idx] = h;
      ui.postitColor = h;
      var pi2 = ntSelectedPostit();
      if (pi2 && String(pi2.color || '').toLowerCase() !== h.toLowerCase()) {
        ntPushUndo();
        pi2.color = h;
        var nsc2 = ntCurrentNote(); if (nsc2) nsc2.updated = Date.now();
        ntPaintPostits();
      }
      try { save(); } catch (ePtc) { /* 무시 */ }
      try { ntStampBarApply(); } catch (ePtc2) { /* 무시 */ }
    } else if (info.mode === 'ptext') {
      /* v374 — 포스트잇 글자색: T 색상표에서 고른 색을 포스트잇에 영구 저장 */
      var pi4 = ntSelectedPostit();
      if (pi4 && String(pi4.textColor || '').toLowerCase() !== h.toLowerCase()) {
        ntPushUndo();
        pi4.textColor = h;
        ntPostitAfterStyle(pi4);
      }
      try { save(); } catch (ePtc3) { /* 무시 */ }
      try { ntStampBarApply(); } catch (ePtc4) { /* 무시 */ }
    } else if (info.mode === 'text') {
      ntSetTextSlotColor(info.idx, h);
    } else if (info.mode === 'pen') {
      if (!ui.penColors || typeof ui.penColors !== 'object') ui.penColors = ntNormColorMap(null, NT_PEN_COLOR_KEYS, NT_PEN_COLORS);
      ui.penColors[info.key] = h;
      ui.penColor = info.key;
      ntApplyUi(); save();
    } else {
      if (!ui.hlColors || typeof ui.hlColors !== 'object') ui.hlColors = ntNormColorMap(null, NT_COLOR_KEYS, NT_COLORS);
      ui.hlColors[info.key] = h;
      ui.hlColor = info.key;
      ui.color = info.key;
      if (ui.penModeColors && NT_PEN_COLORED_MODES.indexOf(ui.penMode) >= 0) ui.penModeColors[ui.penMode] = info.key;
      ntApplyUi(); save();
    }
    ntPalMarkActive();
    if (!keepOpen) ntPalClose();
    playSfx('memo');
  }

  /* ---------- v371 — T 꾹 누르기: 글자 크기 조절 팝업 (11~28px · 선택 영역은 span.nt-fs, 선택 없으면 기본 본문 크기) ---------- */
  var ntTextLongAt = 0;
  var ntFsOp = null;
  var ntFsSel = null;
  function ntApplyFontSizeVar() {
    if (!ntDom || !ntDom.paper) return;
    var ui = ntUi();
    var v = Math.max(11, Math.min(28, Number(ui.fontSize) || 15.5));
    try { ntDom.paper.style.setProperty('--nt-fs', v + 'px'); } catch (e0) { /* 무시 */ }
  }
  function ntFsPaintVal(v) {
    if (ntDom && ntDom.fsVal) ntDom.fsVal.textContent = (Math.round(v * 10) / 10) + 'px';
    if (ntDom && ntDom.fsRange && String(ntDom.fsRange.value) !== String(v)) ntDom.fsRange.value = String(v);
  }
  function ntFontSizePopOpen() {
    if (!ntDom || !ntDom.fsPop || !ntDom.textBtn) return;
    ntFsOp = null;
    ntFsSel = null;
    var v = Math.max(11, Math.min(28, Number(ntUi().fontSize) || 15.5));
    /* 선택 영역이 있으면 그 범위를 기억하고, 그 글자의 크기를 보여줘요 */
    try {
      var sel = window.getSelection();
      var root = ntTextRoot();
      if (sel && sel.rangeCount && root) {
        var rg = sel.getRangeAt(0);
        if (!rg.collapsed && root.contains(rg.commonAncestorContainer)) {
          ntFsSel = rg.cloneRange();
          var node = rg.startContainer;
          var el = node.nodeType === 1 ? node : node.parentNode;
          if (el && root.contains(el)) {
            var px = Math.round(parseFloat(window.getComputedStyle(el).fontSize) * 2) / 2;
            if (isFinite(px) && px >= 11 && px <= 28) v = px;
          }
        }
      }
    } catch (e1) { /* 무시 */ }
    ntClosePops();
    ntFsPaintVal(v);
    ntPlacePop(ntDom.fsPop, ntDom.textBtn, 'below');
    playSfx('softTick');
  }
  function ntSetFontSize(px) {
    var v = Math.round(Math.max(11, Math.min(28, Number(px))) * 2) / 2;
    if (!isFinite(v)) return;
    var ui = ntUi();
    ui.fontSize = v;
    var root = ntTextRoot();
    /* 1) 팝업에서 고친 영역이 이미 감싸졌으면 같은 span의 크기만 바꿔요 */
    if (ntFsOp && ntFsOp.span && ntFsOp.span.isConnected) {
      ntFsOp.span.setAttribute('data-fs', String(v));
      ntFsOp.span.style.fontSize = v + 'px';
      try { ntAfterEdit(); } catch (e2) { /* 무시 */ }
    } else if (ntFsSel && root && root.contains(ntFsSel.commonAncestorContainer) && !ntFsSel.collapsed) {
      /* 2) 선택 영역이 있으면 span.nt-fs로 감싸요 */
      try {
        ntPushUndo();
        var frag = ntFsSel.extractContents();
        var sp = document.createElement('span');
        sp.className = 'nt-fs';
        sp.setAttribute('data-fs', String(v));
        sp.style.fontSize = v + 'px';
        sp.appendChild(frag);
        ntFsSel.insertNode(sp);
        ntFsOp = { span: sp };
        var nr = document.createRange();
        nr.selectNodeContents(sp);
        nr.collapse(false);
        var s2 = window.getSelection();
        if (s2) { s2.removeAllRanges(); s2.addRange(nr); }
        ntFsSel = nr.cloneRange();
        ntAfterEdit();
      } catch (e3) { /* 무시 */ }
    }
    ntApplyFontSizeVar();
    ntFsPaintVal(v);
    try { save(); } catch (e4) { /* 무시 */ }
    playSfx('softTick');
  }
  /* ---------- 인라인 마크 (형광펜 · 가림펜) ---------- */
  function ntIsMarkEl(el) {
    return !!(el && el.nodeType === 1 && el.tagName === 'MARK' && (el.classList.contains('nt-hl') || el.classList.contains('nt-mk') || el.classList.contains('nt-ul') || el.classList.contains('nt-wv') || el.classList.contains('nt-ds') || el.classList.contains('nt-gl')));
  }
  function ntMarkKind(el) {
    if (el.classList.contains('nt-mk')) return 'mk';
    if (el.classList.contains('nt-ul')) return 'ul';
    if (el.classList.contains('nt-wv')) return 'wv';
    if (el.classList.contains('nt-ds')) return 'ds';
    if (el.classList.contains('nt-gl')) return 'gl';
    return 'hl';
  }
  function ntMarkColor(el) {
    var c = el.getAttribute('data-c') || '';
    if (NT_COLOR_KEYS.indexOf(c) < 0) {
      c = '';
      NT_COLOR_KEYS.forEach(function (k) { if (!c && el.classList.contains('nt-c-' + k)) c = k; });
    }
    return c || 'yellow';
  }
  function ntMarkHex(el) {
    try { return el && el.style ? ntHexClean(el.style.getPropertyValue('--nt-c')) : ''; } catch (e0) { return ''; }
  }
  function ntAllTextNodes() {
    var out = [];
    var root = ntTextRoot();
    if (!root) return out;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      if (n.parentNode && n.parentNode.classList && n.parentNode.classList.contains('nt-interim')) continue;
      out.push(n);
    }
    return out;
  }
  function ntResolveBoundary(node, offset) {
    var root = ntTextRoot();
    if (!node || !root) return null;
    if (node.nodeType === 3) {
      if (!root.contains(node) || (node.parentNode && node.parentNode.classList && node.parentNode.classList.contains('nt-interim'))) return null;
      return { node: node, offset: Math.max(0, Math.min(node.nodeValue.length, offset | 0)) };
    }
    if (node.nodeType === 1 && root.contains(node)) {
      if (offset < node.childNodes.length) {
        var child = node.childNodes[offset];
        if (child) {
          if (child.nodeType === 3) return { node: child, offset: 0 };
          var w2 = document.createTreeWalker(child, NodeFilter.SHOW_TEXT, null);
          var t2 = w2.nextNode();
          if (t2) return { node: t2, offset: 0 };
        }
      }
      var w3 = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
      var last = null, t3;
      while ((t3 = w3.nextNode())) last = t3;
      if (last) return { node: last, offset: last.nodeValue.length };
    }
    return null;
  }
  function ntCaretBoundaryAt(x, y) {
    var r = null;
    try { if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(x, y); } catch (e) { r = null; }
    if (!r) {
      try {
        if (document.caretPositionFromPoint) {
          var p = document.caretPositionFromPoint(x, y);
          if (p) return ntResolveBoundary(p.offsetNode, p.offset);
        }
      } catch (e2) { /* 무시 */ }
      return null;
    }
    var rt = ntTextRoot();
    if (!r.startContainer || !rt || !rt.contains(r.startContainer)) return null;
    return ntResolveBoundary(r.startContainer, r.startOffset);
  }
  /* v371 — 터치 지점이 실제 글자 위인지 판정: caretRangeFromPoint는 빈 공간에서도 가까운 줄을 돌려주므로
     그 경계 글자의 사각형 안에 터치가 들어와야 글자 위로 봐요
     v375 — 글자 한 자의 실제 getClientRects() 조각마다 ±2px 안에 들어와야 인정(줄 끝 오른쪽 여백·줄 사이·아래 빈 곳은 null) */
  function ntCharClientRects(node, idx) {
    var out = [];
    try {
      var r = document.createRange();
      r.setStart(node, idx);
      r.setEnd(node, idx + 1);
      var list = r.getClientRects();
      for (var i = 0; i < list.length; i++) {
        var rc = list[i];
        if (rc && (rc.width + rc.height > 0)) out.push(rc);
      }
      if (!out.length) {
        var b = r.getBoundingClientRect();
        if (b && (b.width + b.height > 0)) out.push(b);
      }
    } catch (e0) { /* 무시 */ }
    return out;
  }
  function ntRectsHitPoint(rects, x, y, slop) {
    var s = (slop == null) ? 2 : slop;
    for (var i = 0; i < rects.length; i++) {
      var rc = rects[i];
      if (y >= rc.top - s && y <= rc.bottom + s && x >= rc.left - s && x <= rc.right + s) return true;
    }
    return false;
  }
  /* v375 — caretRangeFromPoint 경계 주변(경계 앞·뒤 글자 + 이웃 텍스트 노드의 끝·처음 글자) 중
     실제 글자 getClientRects() 안에 포인터가 닿는 글자를 돌려줘요. 빈 공간이면 null.
     preferRight: 경계 위에 정확히 걸쳤을 때 start는 오른쪽 글자, move는 왼쪽 글자를 고름 */
  function ntCharHitFromBoundary(b, x, y, preferRight) {
    if (!b || !b.node || b.node.nodeType !== 3) return null;
    var root = ntTextRoot();
    if (!root || !root.contains(b.node)) return null;
    var off = b.offset | 0;
    var len = b.node.nodeValue ? b.node.nodeValue.length : 0;
    var cands = [];
    if (off - 1 >= 0 && off - 1 < len) cands.push({ node: b.node, index: off - 1 });
    if (off >= 0 && off < len) cands.push({ node: b.node, index: off });
    if (off <= 0 || off >= len) {
      var texts = ntAllTextNodes();
      var ti = texts.indexOf(b.node);
      if (ti >= 0) {
        if (off <= 0 && ti > 0) {
          var pv = texts[ti - 1];
          if (pv.nodeValue.length > 0) cands.push({ node: pv, index: pv.nodeValue.length - 1 });
        }
        if (off >= len && ti < texts.length - 1) {
          var nx = texts[ti + 1];
          if (nx.nodeValue.length > 0) cands.push({ node: nx, index: 0 });
        }
      }
    }
    if (!cands.length) return null;
    var best = null, bestD = 999, bestEdge = 999;
    for (var i = 0; i < cands.length; i++) {
      var cd = cands[i];
      var rects = ntCharClientRects(cd.node, cd.index);
      var md = 999, edge = 999;
      for (var j = 0; j < rects.length; j++) {
        var rc = rects[j];
        var dx = x < rc.left ? rc.left - x : (x > rc.right ? x - rc.right : 0);
        var dy = y < rc.top ? rc.top - y : (y > rc.bottom ? y - rc.bottom : 0);
        var d = Math.max(dx, dy);
        var e = preferRight ? Math.abs(rc.left - x) : Math.abs(rc.right - x);
        if (d < md || (d === md && e < edge)) { md = d; edge = e; }
      }
      if (md < bestD || (md === bestD && edge < bestEdge)) { bestD = md; bestEdge = edge; best = cd; }
    }
    if (!best || bestD > 2) return null;
    return best;
  }
  function ntCharHitAt(x, y, preferRight) {
    var b = ntCaretBoundaryAt(x, y);
    return ntCharHitFromBoundary(b, x, y, preferRight !== false);
  }
  /* v375 — 지우개 캔버스가 위에 덮여 있어도 글자 위치를 잡을 수 있게 캔버스만 잠시 통과 */
  function ntCharHitPierce(x, y, preferRight) {
    var cv = ntDom && ntDom.draw;
    var old = cv ? cv.style.pointerEvents : '';
    if (cv) cv.style.pointerEvents = 'none';
    var hit = null;
    try { hit = ntCharHitAt(x, y, preferRight); } catch (e0) { hit = null; }
    if (cv) cv.style.pointerEvents = old;
    return hit;
  }
  function ntPointOnText(x, y, b) {
    if (b === undefined) return !!ntCharHitAt(x, y, true);
    return !!ntCharHitFromBoundary(b, x, y, true);
  }
  /* v375 — 글자 위치 비교 · 시작 글자~현재 글자까지 실제 닿은 글자만 정확히 덮는 Range (뒤로 드래그도 동일) */
  function ntCharCmp(a, b) {
    if (!a || !b) return 0;
    if (a.node === b.node) return a.index - b.index;
    try {
      return (a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    } catch (e0) { return 0; }
  }
  function ntCharRange(a, b) {
    if (!a || !b) return null;
    var sa, sb;
    if (ntCharCmp(a, b) <= 0) {
      sa = { node: a.node, offset: a.index };
      sb = { node: b.node, offset: b.index + 1 };
    } else {
      sa = { node: a.node, offset: a.index + 1 };
      sb = { node: b.node, offset: b.index };
    }
    return ntRangeFromBoundaries(sa, sb);
  }
  function ntRangeFromBoundaries(a, b) {
    if (!a || !b) return null;
    var ra = document.createRange();
    ra.setStart(a.node, a.offset); ra.collapse(true);
    var rb = document.createRange();
    rb.setStart(b.node, b.offset); rb.collapse(true);
    if (ra.compareBoundaryPoints(Range.START_TO_START, rb) > 0) { var t = a; a = b; b = t; }
    if (a.node === b.node && a.offset === b.offset) return null;
    var r = document.createRange();
    try { r.setStart(a.node, a.offset); r.setEnd(b.node, b.offset); } catch (e) { return null; }
    return r.collapsed ? null : r;
  }
  function ntAlignRange(range) {
    if (!range || range.collapsed) return null;
    var sb = ntResolveBoundary(range.startContainer, range.startOffset);
    var eb = ntResolveBoundary(range.endContainer, range.endOffset);
    if (!sb || !eb) return null;
    var o1 = document.createRange();
    o1.setStart(sb.node, sb.offset); o1.collapse(true);
    var o2 = document.createRange();
    o2.setStart(eb.node, eb.offset); o2.collapse(true);
    if (o1.compareBoundaryPoints(Range.START_TO_START, o2) > 0) { var t = sb; sb = eb; eb = t; }
    var texts = ntAllTextNodes();
    var si = texts.indexOf(sb.node), ei = texts.indexOf(eb.node);
    if (si < 0 || ei < 0) return null;
    if (sb.offset >= sb.node.nodeValue.length) {
      si += 1;
      if (si >= texts.length) return null;
      sb = { node: texts[si], offset: 0 };
    }
    if (eb.offset <= 0) {
      ei -= 1;
      if (ei < 0) return null;
      eb = { node: texts[ei], offset: texts[ei].nodeValue.length };
    }
    if (sb.node === eb.node) {
      if (sb.offset >= eb.offset) return null;
      var same = sb.node;
      if (eb.offset < same.nodeValue.length) same.splitText(eb.offset);
      var mid = sb.offset > 0 ? same.splitText(sb.offset) : same;
      var srange = document.createRange();
      srange.setStart(mid, 0);
      srange.setEnd(mid, mid.nodeValue.length);
      return srange.collapsed ? null : srange;
    }
    var startNode = sb.node;
    var endNode = eb.node;
    if (eb.offset < endNode.nodeValue.length) endNode.splitText(eb.offset);
    if (sb.offset > 0) startNode = startNode.splitText(sb.offset);
    if (startNode === endNode) {
      var sr2 = document.createRange();
      sr2.setStart(startNode, 0);
      sr2.setEnd(startNode, startNode.nodeValue.length);
      return sr2.collapsed ? null : sr2;
    }
    /* document order check — after splits startNode must precede endNode */
    var chk = document.createRange();
    chk.setStart(startNode, 0); chk.collapse(true);
    var chk2 = document.createRange();
    chk2.setStart(endNode, endNode.nodeValue.length); chk2.collapse(true);
    if (chk.compareBoundaryPoints(Range.START_TO_START, chk2) > 0) return null;
    var nr = document.createRange();
    nr.setStart(startNode, 0);
    nr.setEnd(endNode, endNode.nodeValue.length);
    return nr.collapsed ? null : nr;
  }
  function ntCollectRangeTextNodes(range) {
    var texts = ntAllTextNodes();
    var out = [];
    texts.forEach(function (t) {
      var nr = document.createRange();
      nr.selectNodeContents(t);
      try {
        if (range.compareBoundaryPoints(Range.START_TO_START, nr) <= 0 && range.compareBoundaryPoints(Range.END_TO_END, nr) >= 0) out.push(t);
      } catch (e) { /* 무시 */ }
    });
    return out;
  }
  function ntIsolateTextNode(t) {
    var p = t.parentNode;
    if (!ntIsMarkEl(p)) return null;
    var before = [], after = [], seen = false;
    Array.prototype.slice.call(p.childNodes).forEach(function (c) {
      if (c === t) { seen = true; return; }
      if (!seen) before.push(c); else after.push(c);
    });
    if (before.length) {
      var b = p.cloneNode(false);
      before.forEach(function (n) { b.appendChild(n); });
      p.parentNode.insertBefore(b, p);
    }
    if (after.length) {
      var a = p.cloneNode(false);
      after.forEach(function (n) { a.appendChild(n); });
      p.parentNode.insertBefore(a, p.nextSibling);
    }
    return p;
  }
  function ntUnwrapMark(m) {
    var p = m.parentNode;
    if (!p) return;
    while (m.firstChild) p.insertBefore(m.firstChild, m);
    p.removeChild(m);
  }
  function ntApplyMarkToTextNode(t, kind, color) {
    var p = t.parentNode;
    if (!p) return;
    var hex = ntHlHex(color);
    /* 뜻 주석(nt-gl) 글자 위에 형광펜·가림펜·밑줄을 칠하면 주석 안쪽에 겹쳐요 */
    if (ntIsMarkEl(p) && ntMarkKind(p) === 'gl' && kind !== 'gl') {
      var inn = document.createElement('mark');
      inn.className = 'nt-' + kind + ' nt-c-' + color;
      inn.setAttribute('data-c', color);
      inn.style.setProperty('--nt-c', hex);
      p.insertBefore(inn, t);
      inn.appendChild(t);
      return;
    }
    if (ntIsMarkEl(p)) {
      /* v374 — 이미 색칠된 부분 안에서 일부 글자만 다시 칠하거나 색을 바꿀 때
         기존 마크 전체를 건드리지 않고, 사용자가 선택한 이 텍스트 노드만 정확히 떼어내요.
         같은 색이어도 반드시 먼저 분리해서, 선택 밖 글자가 새 마크에 휩쓸리지 않게 해요. */
      var m = ntIsolateTextNode(t) || p;
      m.className = 'nt-' + kind + ' nt-c-' + color;
      m.setAttribute('data-c', color);
      m.style.setProperty('--nt-c', hex);
      return;
    }
    var mk = document.createElement('mark');
    mk.className = 'nt-' + kind + ' nt-c-' + color;
    mk.setAttribute('data-c', color);
    mk.style.setProperty('--nt-c', hex);
    p.insertBefore(mk, t);
    mk.appendChild(t);
  }
  function ntEraseTextNodeMark(t) {
    var p = t.parentNode;
    if (!ntIsMarkEl(p)) return;
    var m = ntIsolateTextNode(t);
    if (m) ntUnwrapMark(m);
  }
  function ntCleanMarks() {
    var root = ntTextRoot();
    if (!root) return;
    var marks = Array.prototype.slice.call(root.querySelectorAll('mark.nt-hl, mark.nt-mk, mark.nt-ul, mark.nt-wv, mark.nt-ds, mark.nt-gl'));
    marks.forEach(function (m) {
      if (!m.parentNode) return;
      if (!m.textContent) { m.parentNode.removeChild(m); return; }
      if (ntMarkKind(m) === 'gl') return;
      var nx = m.nextSibling;
      while (nx && nx.nodeType === 1 && ntIsMarkEl(nx) && ntMarkKind(nx) === ntMarkKind(m) && ntMarkColor(nx) === ntMarkColor(m) && ntMarkHex(nx) === ntMarkHex(m)) {
        while (nx.firstChild) m.appendChild(nx.firstChild);
        var nn = nx.nextSibling;
        nx.parentNode.removeChild(nx);
        nx = nn;
      }
    });
  }
  function ntSplitMarksByBlock() {
    var root = ntTextRoot();
    if (!root) return;
    var marks = Array.prototype.slice.call(root.querySelectorAll('mark.nt-hl, mark.nt-mk, mark.nt-ul, mark.nt-wv, mark.nt-ds, mark.nt-gl'));
    marks.forEach(function (m) {
      if (!m.parentNode) return;
      if (!m.querySelector('div, p, br')) return;
      var frag = document.createDocumentFragment();
      var cur = null;
      Array.prototype.slice.call(m.childNodes).forEach(function (c) {
        if (c.nodeType === 1 && (c.tagName === 'DIV' || c.tagName === 'P' || c.tagName === 'BR')) {
          cur = null;
          frag.appendChild(c);
        } else {
          if (!cur) { cur = m.cloneNode(false); frag.appendChild(cur); }
          cur.appendChild(c);
        }
      });
      m.parentNode.replaceChild(frag, m);
    });
  }
  function ntApplyMark(range, kind, color) {
    var aligned = ntAlignRange(range);
    if (!aligned) return false;
    var texts = ntCollectRangeTextNodes(aligned);
    if (!texts.length) return false;
    ntPushUndo();
    texts.forEach(function (t) { ntApplyMarkToTextNode(t, kind, color); });
    ntCleanMarks();
    ntAfterEdit();
    return true;
  }
  /* 단어 뜻 주석 — mark.nt-gl + data-g (뜻). 글자·검색·복사에는 영향 없음 */
  function ntApplyGlossToTextNode(t, meaning) {
    var p = t.parentNode;
    if (!p) return null;
    if (ntIsMarkEl(p) && ntMarkKind(p) === 'gl') { p.setAttribute('data-g', meaning); return p; }
    var g = document.createElement('mark');
    g.className = 'nt-gl';
    g.setAttribute('data-g', meaning);
    p.insertBefore(g, t);
    g.appendChild(t);
    return g;
  }
  function ntApplyGlossRange(range, meaning) {
    var aligned = ntAlignRange(range);
    if (!aligned) return false;
    var texts = ntCollectRangeTextNodes(aligned);
    if (!texts.length) return false;
    ntPushUndo();
    texts.forEach(function (t) { ntApplyGlossToTextNode(t, meaning); });
    ntCleanMarks();
    ntAfterEdit();
    return true;
  }
  function ntEraseRange(range) {
    var aligned = ntAlignRange(range);
    if (!aligned) return false;
    var texts = ntCollectRangeTextNodes(aligned);
    var hit = false;
    ntPushUndo();
    texts.forEach(function (t) { if (ntIsMarkEl(t.parentNode)) { ntEraseTextNodeMark(t); hit = true; } });
    if (!hit) { ntUndo.pop(); ntPaintUndo(); return false; }
    ntCleanMarks();
    ntAfterEdit();
    return true;
  }
  function ntEraseAtBoundary(b) {
    if (!b || !b.node || b.node.nodeType !== 3) return false;
    var m = b.node.parentNode;
    if (!ntIsMarkEl(m)) return false;
    ntPushUndo();
    ntUnwrapMark(m);
    ntCleanMarks();
    ntAfterEdit();
    return true;
  }
  function ntDeleteRange(range) {
    var aligned = ntAlignRange(range);
    if (!aligned) return false;
    ntPushUndo();
    try { aligned.deleteContents(); } catch (e) { /* 무시 */ }
    ntCleanMarks();
    ntAfterEdit();
    return true;
  }

  /* ---------- 드래그 선택 오버레이 ---------- */
  function ntHexA(hex, a) {
    var s = String(hex || '#fff099').replace('#', '');
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    var r = parseInt(s.slice(0, 2), 16) || 255, g = parseInt(s.slice(2, 4), 16) || 240, b = parseInt(s.slice(4, 6), 16) || 153;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }
  function ntClearSel() {
    for (var i = 0; i < ntSelRects.length; i++) if (ntSelRects[i].parentNode) ntSelRects[i].parentNode.removeChild(ntSelRects[i]);
    ntSelRects = [];
  }
  function ntShowSel(range, tool, color, mask, ul, gloss, wavy, dash) {
    ntClearSel();
    if (!range || range.collapsed || !ntDom.sel) return;
    var rects = range.getClientRects();
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (r.width < 1 || r.height < 1) continue;
      var b = document.createElement('div');
      b.className = 'nt-selbox nt-sel-' + (gloss ? 'gloss' : ((wavy || dash) ? 'ul' : (ul ? 'ul' : (tool || 'highlighter'))));
      if (tool === 'highlighter' && gloss) b.style.background = 'rgba(226,70,95,.18)';
      else if (tool === 'highlighter' && (ul || wavy || dash)) b.style.background = 'linear-gradient(180deg,transparent 72%,' + ntHexA(ntHlHex(color), 0.9) + ' 72%,' + ntHexA(ntHlHex(color), 0.9) + ' 92%,transparent 92%)';
      else if (tool === 'highlighter') b.style.background = mask ? ntHlHex(color) : ntHexA(ntHlHex(color), 0.6);
      b.style.left = r.left.toFixed(1) + 'px';
      b.style.top = r.top.toFixed(1) + 'px';
      b.style.width = r.width.toFixed(1) + 'px';
      b.style.height = r.height.toFixed(1) + 'px';
      ntDom.sel.appendChild(b);
      ntSelRects.push(b);
    }
  }

  /* ---------- 본문 포인터 · 입력 ---------- */
  function ntOnEdPointerDown(e) {
    if (!ntDom || !ntDom.ed) return;
    if (ntPinchActive) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    var ui = ntUi();
    if (ui.tool === 'text' || ui.tool === 'pen') return;
    /* 사진 자리 표시는 모든 도구에서 탭으로 크게 보기 */
    var root0 = ntTextRoot();
    if (!root0) return;
    if (e.target && e.target.closest) {
      var tapPh = e.target.closest('span.nt-photo');
      if (tapPh && root0.contains(tapPh)) return;
      if (ntPhotoCrop) return;
    }
    /* 가린 상태에서 가림펜 단어를 톡 누르면 그 단어만 잠깐 보이게 (드래그 시작 대신 클릭으로 넘겨요) */
    if (ui.maskView === 'tap' && e.target && e.target.closest) {
      var tapMk = e.target.closest('mark.nt-mk');
      if (tapMk && root0.contains(tapMk)) return;
    }
    /* v375 — 가림·밑줄·물결·점선·의미·화이트·지우개 모두 포인터 시작 지점이 실제 글자 위(ntCharHitAt)일 때만 마크 드래그 시작.
       줄 끝 오른쪽 여백·줄 사이·아래 빈 곳이면 손대지 않아 자연 스크롤(touch-action:pan-y)만 해요. */
    var hit = ntCharHitAt(e.clientX, e.clientY);
    if (!hit) return;
    e.preventDefault();
    ntDrag = { id: e.pointerId, tool: ui.tool, color: ntActiveColor(ui), mask: ui.tool === 'highlighter' && ui.penMode === 'mask', ul: ui.tool === 'highlighter' && ui.penMode === 'ul', wave: ui.tool === 'highlighter' && ui.penMode === 'wave', dash: ui.tool === 'highlighter' && ui.penMode === 'dashed', gloss: ui.tool === 'highlighter' && ui.penMode === 'gloss', startChar: hit, curChar: hit, moved: false, x: e.clientX, y: e.clientY };
    try { root0.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  }
  function ntOnEdPointerMove(e) {
    if (!ntDrag || e.pointerId !== ntDrag.id) return;
    if (ntPinchActive) return;
    if (e.cancelable) e.preventDefault();
    if (Math.abs(e.clientX - ntDrag.x) > 4 || Math.abs(e.clientY - ntDrag.y) > 4) ntDrag.moved = true;
    /* v375 — 빈 공간(줄 끝 여백·아랫줄 빈 곳)을 지나가도 범위를 늘리지 않고 마지막으로 닿은 글자까지만 유지 */
    var hit = ntCharHitAt(e.clientX, e.clientY, false);
    if (!hit) return;
    ntDrag.curChar = hit;
    var r = ntCharRange(ntDrag.startChar, ntDrag.curChar);
    if (r) { ntDrag.moved = true; ntShowSel(r, ntDrag.tool, ntDrag.color, ntDrag.mask, ntDrag.ul, ntDrag.gloss, ntDrag.wave, ntDrag.dash); }
    else ntClearSel();
  }
  function ntOnEdPointerEnd(e) {
    if (!ntDrag || e.pointerId !== ntDrag.id) return;
    var d = ntDrag;
    ntDrag = null;
    ntClearSel();
    try { ntTextRoot().releasePointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    if (!d.moved) {
      if (d.tool === 'eraser' && d.startChar) {
        if (ntEraseAtBoundary({ node: d.startChar.node, offset: d.startChar.index })) { ntSuppressClickUntil = Date.now() + 300; }
      }
      return;
    }
    ntSuppressClickUntil = Date.now() + 300;
    var r = ntCharRange(d.startChar, d.curChar);
    if (!r) return;
    if (d.tool === 'eraser') {
      if (ntEraseRange(r)) playSfx('softTick');
    } else if (d.tool === 'whiteout') {
      if (ntDeleteRange(r)) playSfx('delete');
    } else if (d.tool === 'highlighter') {
      if (d.gloss) {
        var gw = String(r.toString() || '').replace(/\s+/g, ' ').trim();
        if (gw) ntGlossNew(r.cloneRange(), gw.slice(0, 30));
      } else if (ntApplyMark(r, d.mask ? 'mk' : (d.ul ? 'ul' : (d.wave ? 'wv' : (d.dash ? 'ds' : 'hl'))), d.color)) playSfx('marker');
    }
  }
  /* v375 — T 글자색: 선택 없이 커서만 있을 때 고른 활성 글자색(ui.textColor)으로 새로 입력된 글자를 span.nt-tc로 감싸요 */
  function ntTextColorWrap(len) {
    var ui = ntUi();
    if (ui.tool !== 'text') return false;
    var h = ntHexClean(ui.textColor);
    if (!h || !(len > 0)) return false;
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount) return false;
    var r = sel.getRangeAt(0);
    if (!r.collapsed || r.startContainer.nodeType !== 3) return false;
    var t = r.startContainer, off = r.startOffset;
    var rt = ntTextRoot();
    if (!rt || !rt.contains(t)) return false;
    var st = off - len;
    if (st < 0 || off > t.nodeValue.length) return false;
    var p = t.parentNode;
    if (p && p.classList && p.classList.contains('nt-tc')) {
      var pc = ntHexClean(p.getAttribute('data-c') || '') || ntHexClean(getComputedStyle(p).color || '');
      if (pc === h) return false;
    }
    var rg = document.createRange();
    rg.setStart(t, st); rg.setEnd(t, off);
    var sp = document.createElement('span');
    sp.className = 'nt-tc';
    sp.setAttribute('data-c', h);
    sp.style.color = h;
    try { rg.surroundContents(sp); } catch (e0) { return false; }
    try {
      var nr = document.createRange();
      var last = sp.lastChild;
      if (last && last.nodeType === 3) nr.setStart(last, last.nodeValue.length); else nr.setStartAfter(sp);
      nr.collapse(true);
      sel.removeAllRanges(); sel.addRange(nr);
    } catch (e1) { /* 무시 */ }
    return true;
  }
  function ntTextColorWrapFromInput(e) {
    if (!e || ntUi().tool !== 'text') return;
    if (e.isComposing) return;
    var it = String(e.inputType || '');
    if (it.indexOf('delete') === 0 || it === 'insertLineBreak' || it === 'insertParagraph' || it === 'insertFromDrop' || it === 'insertFromPaste') return;
    if (typeof e.data !== 'string' || !e.data || /[\n\r]/.test(e.data)) return;
    ntTextColorWrap(e.data.length);
  }
  /* 펜 색 글씨 — 펜 모드에서 검정이 아닌 필기색을 고르면 새로 입력되는 글자를 span.nt-ink로 감싸요 */
  function ntInkWrap(len, key) {
    if (!ntDom || !ntDom.ed || !(len > 0)) return;
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    var r = sel.getRangeAt(0);
    if (!r.collapsed || r.startContainer.nodeType !== 3) return;
    var t = r.startContainer, off = r.startOffset;
    var rtInk = ntTextRoot();
    if (!rtInk || !rtInk.contains(t)) return;
    var st = off - len;
    if (st < 0 || off > t.nodeValue.length) return;
    if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('nt-ink')) return;
    var rg = document.createRange();
    rg.setStart(t, st); rg.setEnd(t, off);
    var sp = document.createElement('span');
    sp.className = 'nt-ink nt-i-' + key;
    sp.setAttribute('data-ink', key);
    try { sp.style.setProperty('--nt-c', ntPenHex(key)); } catch (eI0) { /* 무시 */ }
    try { rg.surroundContents(sp); } catch (e) { return; }
    try {
      var nr = document.createRange();
      var last = sp.lastChild;
      if (last && last.nodeType === 3) nr.setStart(last, last.nodeValue.length); else nr.setStartAfter(sp);
      nr.collapse(true);
      sel.removeAllRanges(); sel.addRange(nr);
    } catch (e2) { /* 무시 */ }
  }
  function ntInkWrapFromInput(e) {
    var ui = ntUi();
    if (ui.tool !== 'pen') return;
    var key = ui.penColor;
    if (!key || key === 'black' || NT_PEN_COLOR_KEYS.indexOf(key) < 0) return;
    var data = e && typeof e.data === 'string' ? e.data : '';
    if (!data || data.length > 60 || /\n/.test(data)) return;
    if (e.inputType && String(e.inputType).indexOf('delete') === 0) return;
    ntInkWrap(data.length, key);
  }
  function ntOnEdPointerCancel(e) {
    if (ntDrag && e.pointerId === ntDrag.id) { ntDrag = null; ntClearSel(); }
  }
  /* v370 — 형광펜·밑줄·가림펜 끝에서 글자를 쓰면 새 글자가 마크 안으로 빨려들어 계속 이어지는 버그 차단:
     새로 입력된 글자를 마크 밖(바로 뒤)으로 꺼내요. 기존 마크·저장본은 그대로 보존 */
  function ntMarkEdgePullOut(len) {
    if (!(len > 0)) return false;
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount) return false;
    var r = sel.getRangeAt(0);
    if (!r.collapsed) return false;
    var rt = ntTextRoot();
    if (!rt || !rt.contains(r.startContainer)) return false;
    var node = r.startContainer, off = r.startOffset;
    if (node.nodeType !== 3) return false;
    var mk = (node.parentNode && node.parentNode.closest) ? node.parentNode.closest('mark.nt-hl, mark.nt-ul, mark.nt-wv, mark.nt-ds, mark.nt-mk') : null;
    if (!mk || !rt.contains(mk)) return false;
    if (off < len) return false;
    /* 캐럿 뒤(마크 안)에 더 남은 글자가 없어야 마크의 맨 끝으로 봐요 */
    var tail = document.createRange();
    try { tail.setStart(node, off); tail.setEnd(mk, mk.childNodes.length); } catch (e0) { return false; }
    if (String(tail.toString() || '') !== '') return false;
    var txt = String(node.nodeValue || '');
    var cut = off - len;
    var moved = txt.slice(cut, off);
    if (!moved) return false;
    var rest = txt.slice(0, cut);
    node.nodeValue = rest;
    var outNode = document.createTextNode(moved);
    if (mk.nextSibling) mk.parentNode.insertBefore(outNode, mk.nextSibling); else mk.parentNode.appendChild(outNode);
    if (!rest && !mk.textContent) { try { mk.parentNode.removeChild(mk); } catch (e1) { /* 무시 */ } }
    var nr = document.createRange();
    nr.setStart(outNode, moved.length);
    nr.collapse(true);
    try { sel.removeAllRanges(); sel.addRange(nr); } catch (e2) { return false; }
    return true;
  }
  function ntMarkEdgePullOutFromInput(e) {
    if (!e || typeof e.data !== 'string' || !e.data) return false;
    if (e.isComposing) return false;
    var it = String(e.inputType || '');
    if (it.indexOf('delete') === 0 || it === 'insertLineBreak' || it === 'insertParagraph' || it === 'insertFromDrop') return false;
    if (/[\n\r]/.test(e.data)) return false;
    return ntMarkEdgePullOut(e.data.length);
  }
  function ntInsertPlainAtCaret(text) {
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    var r = sel.getRangeAt(0);
    var rtP = ntTextRoot();
    if (!rtP || !rtP.contains(r.commonAncestorContainer)) return;
    r.deleteContents();
    var lines = String(text).replace(/\r\n?/g, '\n').split('\n');
    var frag = document.createDocumentFragment();
    var last = null;
    lines.forEach(function (ln, i) {
      if (i) {
        var br = document.createElement('br');
        frag.appendChild(br);
        last = br;
      }
      if (ln) { var tn = document.createTextNode(ln); frag.appendChild(tn); last = tn; }
    });
    if (!frag.childNodes.length) return;
    r.insertNode(frag);
    if (last) {
      var nr = document.createRange();
      if (last.nodeType === 3) nr.setStart(last, last.nodeValue.length); else nr.setStartAfter(last);
      nr.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nr);
    }
  }
  function ntAfterInput() {
    var rtA = ntTextRoot();
    if (rtA && rtA.querySelector('mark div, mark p, mark br')) {
      try { ntSplitMarksByBlock(); ntCleanMarks(); } catch (e) { /* 무시 */ }
    }
    /* v371 — 칸 속지: 글자가 길어지면 칸·행·종이가 세로로 함께 늘어요 */
    try { if (ntPlainNow() && NT_CELLS[(ntCurrentNote() || {}).paper]) ntCellLayout(); } catch (eCl2) { /* 무시 */ }
    try { if (ntFreeNow()) ntSyncStageSoon(); } catch (eCl2f) { /* 무시 */ }
    ntClearRedo(); /* v372 — 새 글 입력이 들어오면 다시하기 스택 비우기 */
    ntDebouncedSave();
    if (ntFind.open) ntFindRun();
  }

  /* ---------- 노트 안 검색 (임시 하이라이트 레이어 — 저장 HTML 건드리지 않음) ---------- */
  function ntFindReset() {
    ntFind.matches = [];
    if (ntDom && ntDom.findLayer) ntDom.findLayer.innerHTML = '';
    if (ntDom && ntDom.findCount) ntDom.findCount.textContent = '0/0';
  }
  function ntFindCollect(q) {
    var out = [];
    if (!q) return out;
    var needle = q.toLowerCase();
    ntAllTextNodes().forEach(function (t) {
      var low = String(t.nodeValue || '').toLowerCase();
      var from = 0;
      while (from <= low.length - needle.length) {
        var at = low.indexOf(needle, from);
        if (at < 0) break;
        out.push({ node: t, start: at, len: needle.length });
        from = at + Math.max(1, needle.length);
      }
    });
    return out;
  }
  function ntFindRun() {
    if (!ntDom || !ntDom.ed) return;
    var q = ntFind.query;
    ntFindReset();
    if (!q) { ntFind.idx = -1; return; }
    ntFind.matches = ntFindCollect(q);
    if (!ntFind.matches.length) { ntFind.idx = -1; if (ntDom.findCount) ntDom.findCount.textContent = '0/0'; return; }
    if (ntFind.idx < 0 || ntFind.idx >= ntFind.matches.length) ntFind.idx = 0;
    var pr = ntDom.paper ? ntDom.paper.getBoundingClientRect() : { left: 0, top: 0 };
    var zf = ntZoomGet() || 1;
    var html = '';
    ntFind.matches.forEach(function (m, i) {
      var r = document.createRange();
      try { r.setStart(m.node, m.start); r.setEnd(m.node, m.start + m.len); } catch (e) { return; }
      var rects = r.getClientRects();
      for (var k = 0; k < rects.length; k++) {
        var rr = rects[k];
        if (rr.width < 1 || rr.height < 1) continue;
        html += '<i class="nt-fbox' + (i === ntFind.idx ? ' cur' : '') + '" style="left:' + ((rr.left - pr.left) / zf).toFixed(1) + 'px;top:' + ((rr.top - pr.top) / zf).toFixed(1) + 'px;width:' + (rr.width / zf).toFixed(1) + 'px;height:' + (rr.height / zf).toFixed(1) + 'px"></i>';
      }
    });
    if (ntDom.findLayer) ntDom.findLayer.innerHTML = html;
    if (ntDom.findCount) ntDom.findCount.textContent = (ntFind.idx + 1) + '/' + ntFind.matches.length;
    ntFindScrollCur();
  }
  function ntFindScrollCur() {
    if (!ntDom || !ntDom.findLayer || !ntDom.body) return;
    var box = ntDom.findLayer.querySelector('.nt-fbox.cur');
    if (!box) return;
    var br = box.getBoundingClientRect(), sr = ntDom.body.getBoundingClientRect();
    if (br.top < sr.top + 60 || br.bottom > sr.bottom - 50) {
      ntDom.body.scrollTop += (br.top - sr.top) - sr.height * 0.38;
    }
  }
  function ntFindStep(dir) {
    if (!ntFind.matches.length) return;
    ntFind.idx = (ntFind.idx + dir + ntFind.matches.length) % ntFind.matches.length;
    ntFindRun();
  }
  function ntFindOpen() {
    ntFind.open = true;
    if (ntDom.find) ntDom.find.hidden = false;
    if (ntDom.findBtn) { ntDom.findBtn.classList.add('on'); ntDom.findBtn.setAttribute('aria-pressed', 'true'); }
    if (ntDom.findIn) {
      ntDom.findIn.value = ntFind.query;
      /* v370 — 돋보기만 눌렀을 때는 키보드를 올리지 않아요 (검색칸을 직접 누르면 입력) */
    }
    if (ntFind.query) ntFindRun();
  }
  function ntFindClose() {
    ntFind.open = false;
    ntFind.query = '';
    ntFind.idx = -1;
    if (ntDom && ntDom.find) ntDom.find.hidden = true;
    if (ntDom && ntDom.findIn) ntDom.findIn.value = '';
    if (ntDom && ntDom.findBtn) { ntDom.findBtn.classList.remove('on'); ntDom.findBtn.setAttribute('aria-pressed', 'false'); }
    ntFindReset();
  }

  /* ---------- 큰 게시판 · 이동 · 순서 ---------- */
  /* v368 — 다단계 트리(새끼치기): 부모·게시판·깊이 상관없이 자유 이동, 순환만 방지 */
  function ntNoteDescIds(id) {
    var out = {}, stack = [id];
    while (stack.length) {
      var cur = stack.pop();
      ntNotes().forEach(function (x) { if (x.parentId === cur && !out[x.id]) { out[x.id] = 1; stack.push(x.id); } });
    }
    return out;
  }
  function ntNoteHasKids(n) {
    if (!n) return false;
    return ntNotes().some(function (x) { return x.parentId === n.id; });
  }
  function ntExpandChain(n) {
    var guard = 0;
    while (n && guard++ < 60) {
      if (n.parentId) {
        var p = ntNoteById(n.parentId);
        if (p) p.collapsed = false;
        n = p;
      } else {
        var b = ntBoardById(n.boardId);
        if (b) b.collapsed = false;
        break;
      }
    }
  }
  function ntMoveNoteTo(noteId, targetBoardId, beforeNoteId, newParentId) {
    var n = ntNoteById(noteId);
    if (!n) return false;
    if (!ntBoardById(targetBoardId)) return false;
    var np = (typeof newParentId === 'string' && newParentId && newParentId !== noteId) ? newParentId : '';
    if (np) {
      var pn = ntNoteById(np);
      if (!pn) np = '';
      else {
        var desc = ntNoteDescIds(noteId);
        if (desc[np]) np = ''; /* 자기 자손 안으로 들어가는 순환 방지 */
        else targetBoardId = pn.boardId; /* 부모를 따라 게시판도 맞춰져요 */
      }
    }
    var oldBoard = n.boardId, oldParent = n.parentId || '';
    var list = ntBoardNotes(targetBoardId).filter(function (x) { return x.id !== noteId && (x.parentId || '') === np; });
    var idx = list.length;
    if (beforeNoteId && beforeNoteId !== noteId) {
      var k = -1;
      list.forEach(function (x, i) { if (x.id === beforeNoteId) k = i; });
      if (k >= 0) idx = k;
    }
    n.parentId = np;
    n.boardId = targetBoardId;
    var dset = ntNoteDescIds(noteId);
    ntNotes().forEach(function (x) { if (x.id === noteId || dset[x.id]) x.boardId = targetBoardId; });
    list.splice(idx, 0, n);
    list.forEach(function (x, i) { x.order = i; });
    if (oldBoard !== targetBoardId || oldParent !== np) {
      ntBoardNotes(oldBoard).filter(function (x) { return (x.parentId || '') === oldParent && x.id !== noteId; }).forEach(function (x, i) { x.order = i; });
    }
    n.updated = Date.now();
    return true;
  }
  function ntMoveBoard(boardId, targetBoardId, after) {
    if (!boardId || !targetBoardId || boardId === targetBoardId) return false;
    var bs = ntBoards();
    var i = -1, j = -1;
    bs.forEach(function (b, k) { if (b.id === boardId) i = k; if (b.id === targetBoardId) j = k; });
    if (i < 0 || j < 0) return false;
    var b = bs.splice(i, 1)[0];
    j = -1;
    bs.forEach(function (x, k) { if (x.id === targetBoardId) j = k; });
    bs.splice(j + (after ? 1 : 0), 0, b);
    return true;
  }
  function ntToggleBoard(boardId) {
    var b = ntBoardById(boardId);
    if (!b) return;
    b.collapsed = b.collapsed === false;
    save();
    ntPaintDrawer();
    playSfx('softTick');
  }
  function ntToggleNoteFold(noteId) {
    var n = ntNoteById(noteId);
    if (!n) return;
    n.collapsed = n.collapsed === false;
    save();
    ntPaintDrawer();
    playSfx('softTick');
  }
  function ntBoardSheet() {
    var sheetEl = document.getElementById('sheet');
    if (sheetEl) sheetEl.style.zIndex = '14700';
    openSheet({
      title: '게시판 추가',
      fields: [{ name: 'name', label: '게시판 이름', type: 'text', value: '', placeholder: '예) 공부' }],
      onSubmit: function (v) {
        var nm = String(v.name || '').replace(/\s+/g, ' ').trim().slice(0, 30);
        if (!nm) { toast('이름 없음'); return; }
        var bs = ntBoards();
        var id = 'ntb' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
        bs.push({ id: id, name: nm, collapsed: true });
        ntUi().boardId = id;
        save();
        ntPaintDrawer();
        playSfx('memo');
      }
    });
  }
  /* ✎ 하나로 합친 게시판 수정 팝업 — 이름 바꾸기 + 게시판 삭제 */
  function ntBoardEditSheet(boardId) {
    var b = ntBoardById(boardId);
    if (!b) return;
    var sheetEl = document.getElementById('sheet');
    if (sheetEl) sheetEl.style.zIndex = '14700';
    openSheet({
      title: '게시판 수정',
      fields: [{ name: 'name', label: '게시판 이름', type: 'text', value: b.name, placeholder: '예) 공부' }],
      deleteLabel: '게시판 삭제',
      deleteText: '「' + b.name + '」 게시판을 지울까요?',
      onSubmit: function (v) {
        var nm = String(v.name || '').replace(/\s+/g, ' ').trim().slice(0, 30);
        if (!nm) { toast('이름 없음'); return; }
        b.name = nm;
        save();
        ntPaintDrawer();
        playSfx('memo');
      },
      onDelete: function () { ntDeleteBoardNow(boardId); }
    });
  }
  function ntDeleteBoardNow(boardId) {
    var bs = ntBoards();
    if (bs.length <= 1) { toast('게시판 하나는 남겨요'); return; }
    var b = ntBoardById(boardId);
    if (!b) return;
    var idx = -1;
    bs.forEach(function (x, k) { if (x.id === boardId) idx = k; });
    var target = bs[idx === 0 ? 1 : 0];
    var moved = ntBoardNotes(boardId);
    var base = ntBoardNotes(target.id);
    moved.forEach(function (n) { n.boardId = target.id; n.order = base.length; base.push(n); });
    bs.splice(idx, 1);
    if (ntUi().boardId === boardId) ntUi().boardId = target.id;
    save();
    ntPaintDrawer();
    playSfx('delete');
  }
  function ntDeleteNoteNow(noteId) {
    var n = ntNoteById(noteId);
    if (!n) return;
    ntFlush();
    var list = ntNotes();
    var kids = list.filter(function (x) { return x.parentId === noteId; });
    /* 자식 노트는 지우지 않고 삭제한 노트 자리(부모)로 올려 보존해요 */
    var sibs = ntBoardNotes(n.boardId).filter(function (x) { return (x.parentId || '') === (n.parentId || '') && x.id !== noteId; });
    kids.forEach(function (k, i) { k.parentId = n.parentId || ''; k.order = sibs.length + i; });
    var bi = -1;
    list.forEach(function (x, k) { if (x.id === noteId) bi = k; });
    if (bi >= 0) list.splice(bi, 1);
    ntBoardNotes(n.boardId).filter(function (x) { return (x.parentId || '') === (n.parentId || ''); }).forEach(function (x, i) { x.order = i; });
    if (ntUi().noteId === noteId) {
      var next = ntBoardNotes(n.boardId)[0] || list.slice().sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); })[0] || null;
      if (!next) next = ntCreateNote(n.boardId, true);
      ntUi().noteId = next.id;
      ntLoadCurrent();
    }
    save();
    ntPaintDrawer();
    playSfx('delete');
  }
  /* ✎ 하나로 합친 노트 수정 팝업 — 하위 노트 추가 + 이름 바꾸기 + 노트 삭제 */
  function ntNoteEditSheet(noteId) {
    var n = ntNoteById(noteId);
    if (!n) return;
    var sheetEl = document.getElementById('sheet');
    if (sheetEl) sheetEl.style.zIndex = '14700';
    var nmNow = String(n.title || '').trim() || (ntNoteTextAll(n).trim().split('\n')[0] || '').trim().slice(0, 24) || '이 노트';
    var body = '<div class="field"><label>노트 이름</label><input type="text" name="title" value="' + esc(String(n.title || '')) + '" placeholder="제목" autocomplete="off" maxlength="80"></div>'
      + '<button type="button" class="ntm-subadd" data-nt="note-add-sub" data-id="' + esc(n.id) + '">＋ 하위 노트 추가</button>';
    openSheet({
      title: '노트 수정',
      body: body,
      deleteLabel: '노트 삭제',
      deleteText: '「' + nmNow + '」 노트를 지울까요?',
      onSubmit: function (v) {
        n.title = String(v.title || '').replace(/\s+/g, ' ').trim().slice(0, 80);
        n.updated = Date.now();
        if (ntUi().noteId === n.id && ntDom && ntDom.title) ntDom.title.value = n.title;
        save();
        ntPaintDrawer();
        playSfx('memo');
      },
      onDelete: function () { ntDeleteNoteNow(noteId); }
    });
  }
  function ntOpenNote(id) {
    if (!id) return;
    var n = ntNoteById(id);
    if (!n) return;
    ntFlush();
    if (ntq.open) ntqClose();
    var ui = ntUi();
    ui.noteId = id;
    ui.boardId = n.boardId;
    ntLoadCurrent();
    ntSaveUiSoon(0);
    ntCloseDrawer();
  }
  function ntAddNote(boardId, parentId) {
    ntFlush();
    var n = ntCreateNote(boardId || ntUi().boardId, true, parentId || '');
    ntExpandChain(n);
    if (parentId) n.collapsed = true;
    ntLoadCurrent();
    save();
    ntPaintDrawer();
    ntCloseDrawer();
    playSfx('memo');
    if (ntDom && ntDom.title) { try { ntDom.title.focus(); } catch (e) { /* 무시 */ } }
  }
  function ntAddSubNote(parentId) {
    var p = ntNoteById(parentId);
    if (!p) return;
    try { if (typeof activeSheet !== 'undefined' && activeSheet) closeSheet(); } catch (eS) { /* 무시 */ }
    if (sheet && !sheet.hidden) { try { closeSheet(); } catch (eS2) { /* 무시 */ } }
    ntAddNote(p.boardId, p.id);
  }
  /* ---------- v370 — PDF 저장 · 인쇄 (체크한 노트만, 순백 A4, 브라우저 window.print) ---------- */
  var ntPdfSel = {};
  var ntPdfUrlRevoke = [];
  function ntPdfList() {
    var out = [];
    var bs = ntBoards();
    function walk(bid, parentId, depth) {
      ntBoardNotes(bid).filter(function (n) { return (n.parentId || '') === (parentId || ''); }).forEach(function (n) {
        out.push({ n: n, depth: depth });
        walk(bid, n.id, depth + 1);
      });
    }
    bs.forEach(function (b) {
      if (!ntBoardNotes(b.id).length) return;
      out.push({ board: b });
      walk(b.id, '', 0);
    });
    return out;
  }
  function ntPdfSelectedIds() {
    var ids = [];
    ntNotes().forEach(function (n) { if (ntPdfSel[n.id]) ids.push(n.id); });
    return ids;
  }
  function ntPdfPaintCount() {
    var all = ntNotes();
    var sel = ntPdfSelectedIds().length;
    var cnt = document.getElementById('nt-pdf-count');
    if (cnt) cnt.textContent = sel + ' / ' + all.length + '개 선택';
    var btn = document.getElementById('nt-pdf-all');
    if (btn) btn.textContent = (all.length && sel === all.length) ? '전체 해제' : '전체 선택';
  }
  function ntPaintPdfSheet() {
    var list = document.getElementById('nt-pdf-list');
    if (!list) return;
    var rows = ntPdfList();
    var html = '';
    rows.forEach(function (r) {
      if (r.board) { html += '<div class="nt-pdf-board">' + esc(r.board.name) + '</div>'; return; }
      var n = r.n;
      var padL = Math.min(8 + r.depth * 14, 8 + 14 * 8);
      html += '<label class="nt-pdf-row" data-depth="' + r.depth + '" style="margin-left:' + padL + 'px">'
        + '<input type="checkbox" data-pdf-id="' + esc(n.id) + '"' + (ntPdfSel[n.id] ? ' checked' : '') + '>'
        + '<span>' + esc(ntNoteTitleOf(n)) + (n.starred ? ' ★' : '') + '</span></label>';
    });
    list.innerHTML = html || '<div class="ntb-empty" aria-hidden="true">☁</div>';
    ntPdfPaintCount();
  }
  function ntPdfSheet() {
    var sheetEl = document.getElementById('sheet');
    if (sheetEl) sheetEl.style.zIndex = '14700';
    ntPdfSel = {};
    var cur = ntUi().noteId;
    if (cur && ntNoteById(cur)) ntPdfSel[cur] = true;
    openSheet({
      title: 'PDF 저장 · 인쇄',
      hideActions: true,
      body: '<div class="nt-pdf-head"><button type="button" class="nt-pdf-all" id="nt-pdf-all" data-nt="pdf-all">전체 선택</button><span class="nt-pdf-count" id="nt-pdf-count"></span></div>'
        + '<div class="nt-pdf-list" id="nt-pdf-list"></div>'
        + '<div class="nt-pdf-acts"><button type="button" class="nt-pdf-go" id="nt-pdf-go" data-nt="pdf-print">PDF 저장 / 인쇄</button></div>',
      onSubmit: function () { ntPdfRun(); }
    });
    ntPaintPdfSheet();
    playSfx('softTick');
  }
  function ntPdfAllToggle() {
    var all = ntNotes();
    var sel = ntPdfSelectedIds().length;
    if (all.length && sel === all.length) ntPdfSel = {};
    else { ntPdfSel = {}; all.forEach(function (n) { ntPdfSel[n.id] = true; }); }
    ntPaintPdfSheet();
    playSfx('softTick');
  }
  function ntPdfChange(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var id = t.getAttribute('data-pdf-id');
    if (!id) return;
    if (t.checked) ntPdfSel[id] = true; else delete ntPdfSel[id];
    ntPdfPaintCount();
  }
  function ntPdfNoteHtml(n) {
    var paper = NT_PAPERS.indexOf(n.paper) >= 0 ? n.paper : 'lined';
    var cells = NT_CELLS[paper] || null;
    var boxMode = NT_BOX_PAPERS.indexOf(paper) >= 0;
    var h = '<section class="nt-print-page" data-pid="' + esc(n.id) + '">';
    h += '<h1 class="nt-print-title">' + esc(ntNoteTitleOf(n)) + '</h1>';
    h += '<div class="nt-print-paper' + ((boxMode && !cells) ? ' is-box' : '') + (cells ? ' is-cells' : '') + '" data-ppid="' + esc(n.id) + '" data-ppaper="' + paper + '">';
    var list = Array.isArray(n.boxes) ? n.boxes : [];
    if (cells) {
      /* v372 — 칸 속지(코넬식·4칸·6칸): A4 고정 232mm·overflow:hidden 대신 CSS 그리드로 행 높이에 맞춰 자동 확장 */
      h += '<div class="nt-pcg-wrap nt-pcg-' + paper + '">';
      for (var ci = 0; ci < cells.length; ci++) {
        var cb = null;
        for (var k = 0; k < list.length; k++) if (list[k] && list[k].cell === ci) { cb = list[k]; break; }
        var cc = cells[ci];
        var cal = (cb && (cb.align === 'center' || cb.align === 'right')) ? cb.align : 'left';
        h += '<div class="nt-pcg pcg-' + ci + (cc.num ? ' nt-pcg-num' : '') + '"><b>' + esc(cc.label || '') + '</b><div class="nt-pcg-t"' + (cal !== 'left' ? ' style="text-align:' + cal + '"' : '') + '>' + ((cb && cb.html) || '') + '</div></div>';
      }
      h += '</div>';
    } else if (!boxMode) {
      h += '<div class="nt-print-text">' + (n.html || '') + '</div>';
    } else {
      list.forEach(function (b) {
        if (!b || ntBoxEmpty(b.html)) return;
        var al = (b.align === 'center' || b.align === 'right') ? b.align : 'left';
        h += '<div class="nt-print-box" data-align="' + al + '" style="left:' + Number(b.x || 0).toFixed(1) + '%;top:' + Number(b.y || 0).toFixed(1) + '%">' + (b.html || '') + '</div>';
      });
    }
    /* v377 — 자유 배치 사진(레이어) */
    (Array.isArray(n.photos) ? n.photos : []).forEach(function (ph) {
      if (!ph || !ph.id) return;
      var pw0 = Math.max(1, Math.round(Number(ph.w) || 4)), ph0 = Math.max(1, Math.round(Number(ph.h) || 3));
      var wp0 = Math.max(4, Math.min(100, Number(ph.wp) || 80));
      h += '<span class="nt-photo nt-pf" data-mid="' + esc(ph.id) + '" data-w="' + pw0 + '" data-h="' + ph0 + '" data-wp="' + wp0 + '" style="position:absolute;margin:0;left:' + Number(ph.x || 0).toFixed(1) + '%;top:' + Number(ph.y || 0).toFixed(1) + '%;width:' + wp0 + '%;aspect-ratio:' + pw0 + ' / ' + ph0 + '"></span>';
    });
    /* 포스트잇 — 위치는 종이 비율 %, 크기는 종이 폭 비율 */
    var pbw = (ntSheet && ntSheet.baseW) || 431;
    (Array.isArray(n.postits) ? n.postits : []).forEach(function (pt) {
      if (!pt) return;
      /* v373 — 가로(w)·세로(h) 따로 저장된 크기를 인쇄에도 그대로 (aspect-ratio = w / h) */
      var psz0 = Math.round(Number(pt.size) || 132);
      var pwt = Math.max(56, Math.min(1200, Math.round(Number(pt.w) || psz0)));
      var pht = Math.max(56, Math.min(1200, Math.round(Number(pt.h) || psz0)));
      var pwp = Math.round((pwt / pbw) * 1000) / 10;
      var pcol = /^#[0-9a-f]{3,8}$/i.test(String(pt.color || '')) ? pt.color : '#fff3a6';
      var pshape = pt.shape === 'circle' ? 'circle' : 'square';
      /* v374 — 포스트잇 회전 삭제(항상 0도) · 굵게/글자색 인쇄 반영 */
      var ptc = ntHexClean(pt.textColor) || '';
      var ptStyle = (ptc ? 'color:' + ptc + ';' : '') + (pt.bold ? 'font-weight:900;' : '');
      h += '<span class="nt-pi-print nt-pi-' + pshape + '" style="left:' + Number(pt.x).toFixed(1) + '%;top:' + Number(pt.y).toFixed(1) + '%;width:' + pwp + '%;aspect-ratio:' + pwt + ' / ' + pht + ';background:' + pcol + ';transform:translate(-50%,-50%)"><div class="nt-pc-t"' + (ptStyle ? ' style="' + ptStyle + '"' : '') + '>' + (pt.html || '') + '</div></span>';
    });
    /* 스탬프(도장) — 위치는 종이 비율 %, 크기는 종이 폭 비율로 */
    (Array.isArray(n.stamps) ? n.stamps : []).forEach(function (st) {
      if (!st) return;
      var sz = Math.max(16, Math.min(360, Math.round(Number(st.size) || 84)));
      var wp = Math.round((sz / 431) * 1000) / 10;
      h += '<span class="nt-stamp nt-pst" style="left:' + Number(st.x).toFixed(1) + '%;top:' + Number(st.y).toFixed(1) + '%;width:' + wp + '%;height:' + wp + '%;transform:translate(-50%,-50%) rotate(' + (Math.round(Number(st.rot) || 0)) + 'deg)">' + ntStampSvg(st) + '</span>';
    });
    /* 링크 핀 */
    (Array.isArray(n.links) ? n.links : []).forEach(function (lk) {
      if (!lk) return;
      var host = '';
      try { host = new URL(lk.url).hostname.replace(/^www\./, ''); } catch (e0) { host = lk.url; }
      h += '<span class="nt-print-link" style="left:' + Number(lk.x).toFixed(1) + '%;top:' + Number(lk.y).toFixed(1) + '%">🔗 ' + esc(lk.label || host) + '</span>';
    });
    h += '</div></section>';
    return h;
  }
  /* v372 — 인쇄 손그림을 화면과 같은 스무딩 좌표의 인라인 SVG(벡터)로.
     기존 캔버스는 화면 미디어에서 종이 높이를 잘못 재어(68px) 인쇄 시 232mm로 세로 13배 늘어지며
     선이 10배 뚱뚱하고 뭉개졌어요. viewBox=화면 로지컬 좌표(종이 폭 0~baseW, 높이 0~baseH) + preserveAspectRatio="none"으로
     좌표·굵기(w 로지컬 px) 모두 화면과 같은 비율을 유지하고, 확대해도 선이 칼같이 선명해요. */
  function ntStrokeSvgD(pts, W) {
    var f = function (v) { return Math.round(v * 10) / 10; };
    var out = 'M' + f(pts[0][0] * W) + ' ' + f(pts[0][1]);
    if (pts.length === 2) { out += 'L' + f(pts[1][0] * W) + ' ' + f(pts[1][1]); return out; }
    for (var i = 1; i < pts.length - 1; i++) {
      out += 'Q' + f(pts[i][0] * W) + ' ' + f(pts[i][1]) + ' ' + f((pts[i][0] + pts[i + 1][0]) / 2 * W) + ' ' + f((pts[i][1] + pts[i + 1][1]) / 2);
    }
    var lp = pts[pts.length - 1];
    out += 'L' + f(lp[0] * W) + ' ' + f(lp[1]);
    return out;
  }
  function ntPrintStrokesSvg(strokes, baseW, baseH) {
    var W = Math.max(100, Math.round(Number(baseW) || 431));
    var H = Math.max(120, Math.round(Number(baseH) || 640));
    var body = '';
    strokes.forEach(function (st) {
      if (!st || !Array.isArray(st.pts) || !st.pts.length) return;
      var col = /^#[0-9a-f]{3,8}$/i.test(String(st.c || '')) ? st.c : '#1f2937';
      var w = Math.max(0.8, Math.min(40, Number(st.w) || 3));
      var pts = ntSmoothStrokePts(st, W, 1);
      if (!pts.length) return;
      if (pts.length === 1) {
        body += '<circle cx="' + (Math.round(pts[0][0] * W * 10) / 10) + '" cy="' + (Math.round(pts[0][1] * 10) / 10) + '" r="' + (Math.round(w * 5) / 10) + '" fill="' + col + '" stroke="none"/>';
        return;
      }
      body += '<path d="' + ntStrokeSvgD(pts, W) + '" fill="none" stroke="' + col + '" stroke-width="' + (Math.round(w * 10) / 10) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    });
    if (!body) return '';
    return '<svg class="nt-print-draw" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + body + '</svg>';
  }
  function ntPdfStrokeOn(ctx, st, W, sx, sy) {
    var pts = ntSmoothStrokePts(st, W, sy);
    if (!pts.length) return;
    ctx.save();
    ctx.strokeStyle = st.c || '#1f2937';
    ctx.fillStyle = st.c || '#1f2937';
    ctx.lineWidth = Math.max(0.8, Number(st.w) || 3);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var X = function (p) { return p[0] * W; }, Y = function (p) { return p[1] * sy; };
    if (pts.length === 1) { ctx.beginPath(); ctx.arc(X(pts[0]), Y(pts[0]), ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); }
    else {
      ntStrokeCurvePath(ctx, pts, X, Y);
      ctx.stroke();
    }
    ctx.restore();
  }
  function ntBuildPrint(ids) {
    var host = document.getElementById('nt-print');
    if (!host) return Promise.resolve();
    return new Promise(function (resolve) {
      try { while (ntPdfUrlRevoke.length) { try { URL.revokeObjectURL(ntPdfUrlRevoke.pop()); } catch (eR) { /* 무시 */ } } } catch (eR0) { /* 무시 */ }
      var html = '';
      ids.forEach(function (id) {
        var n = ntNoteById(id);
        if (n) html += ntPdfNoteHtml(n);
      });
      host.innerHTML = html;
      try { if (html) document.body.classList.add('nt-has-print'); else document.body.classList.remove('nt-has-print'); } catch (eHp) { /* 무시 */ }
      /* 사진 — IndexedDB에서 꺼내 인쇄본에 그림으로 */
      var spans = Array.prototype.slice.call(host.querySelectorAll('span.nt-photo'));
      var jobs = spans.map(function (sp) {
        var mid = sp.getAttribute('data-mid') || '';
        var w = Number(sp.getAttribute('data-w')) || 4, hgt = Number(sp.getAttribute('data-h')) || 3;
        var wp = Math.max(20, Math.min(100, Math.round(Number(sp.getAttribute('data-wp')) || 100)));
        sp.style.width = wp + '%';
        sp.style.aspectRatio = w + ' / ' + hgt;
        if (!mid) return Promise.resolve();
        return ntMediaGet(mid).then(function (rec) {
          if (rec && rec.blob) {
            var url = URL.createObjectURL(rec.blob);
            ntPdfUrlRevoke.push(url);
            sp.innerHTML = '<img src="' + url + '" alt="">';
          }
        }).catch(function () { /* 무시 */ });
      });
      Promise.all(jobs).then(function () {
        /* v372 — 손그림은 레이아웃 측정 없이 인라인 SVG(벡터)로 종이에 바로 넣어요 */
        var baseW = (ntSheet && ntSheet.baseW) || 431;
        var curN = ntCurrentNote();
        var curPaperH = (ntDom && ntDom.paper && ntDom.paper.offsetHeight) || 0;
        var papers = Array.prototype.slice.call(host.querySelectorAll('.nt-print-paper'));
        papers.forEach(function (pp) {
          var n = ntNoteById(pp.getAttribute('data-ppid') || '');
          if (!n) return;
          var strokes = Array.isArray(n.strokes) ? n.strokes : [];
          if (!strokes.length) return;
          var isCur = !!(curN && n.id === curN.id);
          var hlog = (isCur && curPaperH > 0) ? curPaperH : ((ntSheet && ntSheet.baseH) || Math.round(baseW * 1.48));
          var svg = ntPrintStrokesSvg(strokes, baseW, hlog);
          if (svg) { try { pp.insertAdjacentHTML('beforeend', svg); } catch (eS0) { /* 무시 */ } }
          /* 줄·도트·모눈 노트도 화면 종이 비율(가로:세로)을 유지해 손그림·글자 위치가 같게 —
             단 한 장의 A4(제목+여백 포함)에 들어가도록 세로 비율은 1.40 상한으로 제한 */
          if (!pp.classList.contains('is-box') && !pp.classList.contains('is-cells')) {
            var arH = Math.min(hlog, Math.round(baseW * 1.4));
            try { pp.style.aspectRatio = baseW + ' / ' + arH; } catch (eS1) { /* 무시 */ }
          }
        });
        resolve();
      });
    });
  }
  function ntPdfRun() {
    var ids = ntPdfSelectedIds();
    if (!ids.length) { toast('저장할 노트를 골라 주세요'); return; }
    try { ntFlushAll(); } catch (e0) { /* 무시 */ }
    try { closeSheet(); } catch (e1) { /* 무시 */ }
    try { if (ntDom && ntDom.drawer && !ntDom.drawer.hidden) ntCloseDrawer(); } catch (e2) { /* 무시 */ }
    ntBuildPrint(ids).then(function () {
      document.body.classList.add('nt-printing');
      try { window.print(); } catch (e3) { /* 무시 */ }
    }).catch(function () { toast('PDF 준비 실패'); });
  }

  /* ---------- 서랍 그리기 ---------- */
  function ntMatchQuery(n, q) {
    if (!q) return true;
    q = q.toLowerCase();
    return ((n.title || '') + '\n' + ntHtmlText(ntNoteAllHtml(n))).toLowerCase().indexOf(q) >= 0;
  }
  function ntFilterActive() {
    var ui = ntUi();
    return ui.filter !== 'all' || !!String(ui.query || '').trim();
  }
  function ntNoteMatchesFilter(n) {
    var ui = ntUi();
    if (ui.filter === 'star' && !n.starred) return false;
    if (NT_COLOR_KEYS.indexOf(ui.filter) >= 0 && ntNoteAllHtml(n).indexOf('nt-c-' + ui.filter) < 0) return false;
    return ntMatchQuery(n, String(ui.query || '').trim());
  }
  function ntNoteTitleOf(n) {
    return String(n.title || '').trim() || (ntNoteTextAll(n).trim().split('\n')[0] || '').trim().slice(0, 24) || '새 노트';
  }
  function ntPaintDrawer() {
    if (!ntDom || !ntDom.list) return;
    var ui = ntUi();
    var bs = ntBoards();
    if (ntDom.filters) {
      Array.prototype.forEach.call(ntDom.filters.querySelectorAll('[data-filter]'), function (b) {
        var on = b.getAttribute('data-filter') === ui.filter;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    var activeFilter = ntFilterActive();
    var allNotes = ntNotes();
    var html = '';
    function noteRowHtml(n, depth) {
      var hasKids = allNotes.some(function (x) { return x.parentId === n.id; });
      var fold = activeFilter ? false : (n.collapsed !== false);
      var cols = NT_COLOR_KEYS.filter(function (c) { return ntNoteAllHtml(n).indexOf('nt-c-' + c) >= 0; });
      var title = ntNoteTitleOf(n);
      var padL = Math.min(9 + depth * 13, 9 + 13 * 8);
      var out = '<div class="ntd-card' + (n.id === ui.noteId ? ' on' : '') + '" data-nt="open-note" data-id="' + esc(n.id) + '" data-parent="' + esc(n.parentId || '') + '" data-depth="' + depth + '" role="button" tabindex="0" style="padding-left:' + padL + 'px">';
      if (hasKids) out += '<button type="button" class="ntd-caret" data-nt="note-toggle" data-id="' + esc(n.id) + '" aria-label="' + (fold ? '펼치기' : '접기') + '" aria-expanded="' + (fold ? 'false' : 'true') + '">' + (fold ? '▸' : '▾') + '</button>';
      else out += '<span class="ntd-cdot" aria-hidden="true">' + (depth > 0 ? 'ㄴ' : '') + '</span>';
      out += '<span class="ntd-main"><b class="ntd-title">' + esc(title) + '</b>'
        + '<span class="ntd-meta">' + esc(ntFmtDate(n.updated)) + (n.starred ? ' <i class="ntd-s">★</i>' : '') + '</span></span>'
        + (cols.length ? '<span class="ntd-badges">' + cols.map(function (c) { return '<i class="ntd-dot c-' + c + ' sm"></i>'; }).join('') + '</span>' : '')
        + '<button type="button" class="ntd-edit" data-nt="note-edit" data-id="' + esc(n.id) + '" aria-label="노트 수정">✎</button>'
        + '</div>';
      return out;
    }
    function childrenHtml(bid, parentId, depth, shownSet) {
      var out = '';
      var kids = ntBoardNotes(bid).filter(function (n) { return (n.parentId || '') === (parentId || '') && (!shownSet || shownSet[n.id]); });
      kids.forEach(function (n) {
        out += noteRowHtml(n, depth);
        var fold = activeFilter ? false : (n.collapsed !== false);
        if (!fold) out += childrenHtml(bid, n.id, depth + 1, shownSet);
      });
      return out;
    }
    bs.forEach(function (b) {
      var all = ntBoardNotes(b.id);
      var shown = all.filter(ntNoteMatchesFilter);
      if (activeFilter && !shown.length) return;
      var collapsed = activeFilter ? false : (b.collapsed !== false);
      var shownSet = null;
      if (activeFilter) {
        /* 검색·필터 중에는 걸린 노트와 그 위 부모들을 함께 보여줘요 */
        shownSet = {};
        shown.forEach(function (n) {
          var cur = n, guard = 0;
          while (cur && guard++ < 60) { shownSet[cur.id] = 1; if (!cur.parentId) break; cur = ntNoteById(cur.parentId); }
        });
      }
      html += '<section class="ntb' + (collapsed ? ' collapsed' : '') + '" data-board="' + esc(b.id) + '">';
      html += '<div class="ntb-head" data-nt="board-toggle" data-board="' + esc(b.id) + '">'
        + '<span class="ntb-caret" aria-hidden="true">' + (collapsed ? '▸' : '▾') + '</span>'
        + '<b class="ntb-name">' + esc(b.name) + '</b>'
        + '<span class="ntb-btns">'
        + '<button type="button" class="ntb-b" data-nt="note-add-board" data-board="' + esc(b.id) + '" aria-label="노트 추가">＋</button>'
        + '<button type="button" class="ntb-b" data-nt="board-edit" data-board="' + esc(b.id) + '" aria-label="게시판 수정">✎</button>'
        + '</span></div>';
      if (!collapsed) {
        html += '<div class="ntb-list">';
        var listHtml = childrenHtml(b.id, '', 0, shownSet);
        if (!listHtml) html += '<div class="ntb-empty" aria-hidden="true">☁</div>';
        html += listHtml;
        html += '</div>';
      }
      html += '</section>';
    });
    if (!html) html = '<div class="ntb-empty" aria-hidden="true">☁</div>';
    ntDom.list.innerHTML = html;
  }

  /* ---------- 꾹 눌러 드래그 이동 · 순서 변경 (v367 — 터치 스크롤과 충돌 없이) ---------- */
  var NT_DRAG_HOLD = 330;
  function ntDrawerPointerDown(e) {
    if (!ntDom || !ntDom.drawer || ntDom.drawer.hidden) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.ntb-b') || t.closest('.ntd-edit') || t.closest('.ntd-caret') || t.closest('.ntd-sticky')) return;
    var card = t.closest('.ntd-card');
    var head = card ? null : t.closest('.ntb-head');
    if (!card && !head) return;
    if (ntDragState) ntDrawerDragCancel();
    var type = card ? 'note' : 'board';
    var id = card ? card.getAttribute('data-id') : head.getAttribute('data-board');
    var el = card || head;
    ntDragState = {
      type: type, id: id, el: el, sec: el.closest('.ntb'), x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, pid: e.pointerId, active: false,
      targetBoard: '', targetId: '', targetParent: '', targetUnder: '', mode: '', after: false, ghost: null,
      timer: window.setTimeout(function () { ntDrawerDragActivate(); }, NT_DRAG_HOLD)
    };
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  }
  function ntDrawerDragActivate() {
    var d = ntDragState;
    if (!d) return;
    d.active = true;
    ntLongPressFired = Date.now();
    try { if (navigator.vibrate) navigator.vibrate(15); } catch (err) { /* 무시 */ }
    playSfx('softTick');
    d.el.classList.add('dragging');
    d.el.style.pointerEvents = 'none';
    var r = d.el.getBoundingClientRect();
    try {
      var gh = d.el.cloneNode(true);
      gh.classList.add('nt-drag-ghost');
      gh.removeAttribute('data-nt');
      Array.prototype.forEach.call(gh.querySelectorAll('[data-nt]'), function (x) { x.removeAttribute('data-nt'); });
      gh.style.cssText += ';position:fixed;left:' + r.left.toFixed(1) + 'px;top:' + r.top.toFixed(1) + 'px;width:' + r.width.toFixed(1) + 'px;height:' + r.height.toFixed(1) + 'px;box-sizing:border-box;z-index:14900;pointer-events:none;margin:0;opacity:.94;';
      document.body.appendChild(gh);
      d.ghost = gh;
    } catch (eG) { d.ghost = null; }
    if (ntDom.panel) ntDom.panel.classList.add('nt-dragging');
  }
  function ntDrawerDragPaint(target) {
    if (!ntDom.list) return;
    Array.prototype.slice.call(ntDom.list.querySelectorAll('.drop-on,.drop-before,.drop-after')).forEach(function (x) { x.classList.remove('drop-on', 'drop-before', 'drop-after'); });
    if (!target) return;
    if (target.card) {
      if (target.child) target.card.classList.add('drop-on');
      else target.card.classList.add(target.after ? 'drop-after' : 'drop-before');
    } else if (target.sec) target.sec.classList.add('drop-on');
  }
  function ntDrawerDragMove(e) {
    var d = ntDragState;
    if (!d) return;
    d.lastX = e.clientX; d.lastY = e.clientY;
    if (!d.active) {
      if (Math.abs(e.clientX - d.x) > 10 || Math.abs(e.clientY - d.y) > 10) ntDrawerDragCancel();
      return;
    }
    if (e.cancelable) e.preventDefault();
    if (d.ghost) {
      d.ghost.style.transform = 'translate(' + (e.clientX - d.x).toFixed(1) + 'px,' + (e.clientY - d.y).toFixed(1) + 'px)';
    }
    var under = null;
    try { under = document.elementFromPoint(e.clientX, e.clientY); } catch (e0) { under = null; }
    var sec = under && under.closest ? under.closest('.ntb') : null;
    var hitCard = null, hitSec = null, hitAfter = false;
    if (d.type === 'note') {
      if (!sec) { d.targetBoard = ''; d.targetId = ''; d.targetParent = ''; d.targetUnder = ''; d.mode = ''; ntDrawerDragPaint(null); return; }
      var bid = sec.getAttribute('data-board');
      var underCard = under && under.closest ? under.closest('.ntd-card') : null;
      if (underCard === d.el) underCard = null;
      /* 자기 자신의 자손 안으로는 넣을 수 없어요 (순환 방지) */
      if (underCard) {
        var desc = ntNoteDescIds(d.id);
        if (desc[underCard.getAttribute('data-id')]) underCard = null;
      }
      var targetParent = '', beforeId = '', mode = 'root';
      if (underCard) {
        var ur = underCard.getBoundingClientRect();
        var rel = (e.clientY - ur.top) / Math.max(1, ur.height);
        var uid = underCard.getAttribute('data-id');
        var un = ntNoteById(uid);
        if (rel >= 0.28 && rel <= 0.72) {
          /* 가운데에 놓으면 그 노트의 하위(자식)로! */
          targetParent = uid; beforeId = ''; mode = 'child';
        } else {
          targetParent = (un && un.parentId) || '';
          var sibs = ntBoardNotes(bid).filter(function (x) { return (x.parentId || '') === targetParent && x.id !== d.id; });
          var sIdx = -1; sibs.forEach(function (x, i) { if (x.id === uid) sIdx = i; });
          if (rel > 0.72) {
            hitAfter = true;
            var nxt = (sIdx >= 0 && sibs[sIdx + 1]) ? sibs[sIdx + 1] : null;
            beforeId = nxt ? nxt.id : '';
          } else {
            beforeId = uid;
          }
        }
        d.targetBoard = bid;
        d.targetId = beforeId;
        d.targetParent = targetParent;
        d.targetUnder = uid;
        d.after = hitAfter;
        d.mode = mode;
        ntDrawerDragPaint({ sec: sec, card: underCard, after: hitAfter, child: mode === 'child' });
      } else {
        /* 게시판 빈 곳·아래쪽 → 그 게시판 맨 위(루트) 끝으로 */
        d.targetBoard = bid;
        d.targetId = '';
        d.targetParent = '';
        d.targetUnder = '';
        d.after = false;
        d.mode = 'root';
        ntDrawerDragPaint({ sec: sec, card: null, after: false });
      }
    } else {
      if (!sec || sec.getAttribute('data-board') === d.id) { d.targetBoard = ''; ntDrawerDragPaint(null); return; }
      var hr = sec.querySelector('.ntb-head');
      var hb = hr ? hr.getBoundingClientRect() : sec.getBoundingClientRect();
      var afterB = e.clientY > (hb.top + hb.bottom) / 2;
      d.targetBoard = sec.getAttribute('data-board');
      d.after = afterB;
      ntDrawerDragPaint({ sec: sec, card: null, after: false });
      if (afterB) sec.classList.add('drop-after'); else sec.classList.add('drop-before');
    }
  }
  function ntDrawerDragCleanup() {
    var d = ntDragState;
    if (d && d.timer) window.clearTimeout(d.timer);
    if (d && d.el) {
      if (d.el.classList) d.el.classList.remove('dragging');
      try { d.el.style.pointerEvents = ''; } catch (e0) { /* 무시 */ }
      try { d.el.style.transform = ''; } catch (e1) { /* 무시 */ }
    }
    if (d && d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
    if (ntDom && ntDom.panel) ntDom.panel.classList.remove('nt-dragging');
    if (ntDom && ntDom.list) Array.prototype.slice.call(ntDom.list.querySelectorAll('.drop-on,.drop-before,.drop-after')).forEach(function (x) { x.classList.remove('drop-on', 'drop-before', 'drop-after'); });
    ntDragState = null;
  }
  function ntDrawerDragCancel() { ntDrawerDragCleanup(); }
  function ntDrawerDragEnd(e) {
    var d = ntDragState;
    if (!d) return;
    if (!d.active) { ntDrawerDragCleanup(); return; }
    if (e && e.cancelable) e.preventDefault();
    ntLongPressFired = Date.now();
    var type = d.type, id = d.id, tb = d.targetBoard, tid = d.targetId, after = d.after, tp = d.targetParent || '';
    var moved = false;
    ntDrawerDragCleanup();
    if (type === 'note') {
      if (!tb || !ntBoardById(tb)) return;
      var before = tid && tid !== id ? tid : null;
      moved = ntMoveNoteTo(id, tb, before, tp);
      if (moved) {
        var b = ntBoardById(tb);
        if (b) b.collapsed = false;
        var pn = tp ? ntNoteById(tp) : null;
        if (pn) pn.collapsed = false;
      }
    } else {
      if (tb && tb !== id) moved = ntMoveBoard(id, tb, after);
    }
    if (moved) {
      save();
      ntPaintDrawer();
      playSfx('softTick');
    }
  }

  /* ---------- 서랍 열기 · 닫기 ---------- */
  function ntOpenDrawer() {
    if (!ntDom || !ntDom.drawer) return;
    try { ntClosePops(); } catch (eCp0) { /* 무시 */ }
    ntFlush();
    if (ntDom.dinput) ntDom.dinput.value = ntUi().query || '';
    ntPaintDrawer();
    if (ntDom.filters) { try { ntDom.filters.scrollLeft = 0; } catch (eFl) { /* 무시 */ } }
    ntDom.drawer.hidden = false;
    document.body.style.overflow = 'hidden';
    playSfx('softTick');
  }
  function ntCloseDrawer() {
    if (!ntDom || !ntDom.drawer) return;
    if (ntDom.dinput) ntUi().query = ntDom.dinput.value || '';
    ntDom.drawer.hidden = true;
    if (document.getElementById('sheet') && !document.getElementById('sheet').hidden) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    ntSaveUiSoon(0);
  }
  function ntToggleDrawer() {
    if (!ntDom || !ntDom.drawer) return;
    if (ntDom.drawer.hidden) ntOpenDrawer(); else ntCloseDrawer();
  }

  /* ---------- 현재 노트 불러오기 ---------- */
  function ntPaintStar() {
    var n = ntCurrentNote();
    if (!ntDom || !ntDom.star) return;
    ntDom.star.classList.toggle('on', !!(n && n.starred));
    ntDom.star.setAttribute('aria-pressed', n && n.starred ? 'true' : 'false');
  }
  /* v377 — 예전 도트·모눈 노트의 흐름 글(html)을 자유 글자 박스로 안전하게 옮겨요 (내용·마크·사진 그대로) */
  function ntMigrateFreeNote(n) {
    if (!n || NT_FREE_PAPERS.indexOf(n.paper) < 0) return false;
    var html = n.html || '';
    if (!html) return false;
    if (!ntBoxEmpty(html)) {
      var al = (n.paperAlign === 'center' || n.paperAlign === 'right') ? n.paperAlign : 'left';
      ntBoxesOf(n).push({ id: ntNewBoxId(), x: 4, y: 2, align: al, html: ntCleanHtml(html) });
    }
    n.html = '';
    n.updated = Date.now();
    return true;
  }
  function ntLoadCurrent() {
    if (!ntDom || !ntDom.ed) return;
    ntFindClose();
    try { ntClosePops(); } catch (eCp) { /* 무시 */ }
    try { if (ntPhotoSelMid || ntPhotoCrop) ntPhotoDeselect(); } catch (ePd0) { /* 무시 */ }
    var n = ntCurrentNote();
    ntLoadedId = n.id;
    ntFreshLoad = true;
    try { if (ntDom.paper && !NT_CELLS[n.paper]) ntDom.paper.style.height = ''; } catch (ePh0x) { /* 무시 */ }
    ntUndo = [];
    ntRedo = [];
    ntPaintUndo();
    ntBoxSelId = ''; ntBoxEditId = ''; ntBlankCreateAt = null;
    ntBoxPressCancel(); ntCancelPhotoPress();
    try { if (ntMigrateFreeNote(n)) { try { save(); } catch (eMg0) { /* 무시 */ } } } catch (eMg) { /* 무시 */ }
    if (ntDom.title) ntDom.title.value = n.title || '';
    ntTextSelBak = null;
    ntDom.ed.innerHTML = ntCleanHtml(n.html || '');
    ntPaintBoxes();
    try { ntPaintPhotos(); } catch (ePhL) { /* 무시 */ }
    ntPaintStar();
    ntSheet.geom = null;
    ntApplyUi();
    ntHydratePhotos();
    ntPaintLinks();
    ntPaintStamps();
    try { ntPaintPostits(); } catch (ePp0) { /* 무시 */ }
    ntDrawSync();
    try { ntExpandFreePaper(true); } catch (eExL) { /* 무시 */ }
    try { ntSyncStage(); } catch (eStL) { /* 무시 */ }
    try { ntUpdateMiniSb(); } catch (eMSL) { /* 무시 */ }
    try { ntMediaPruneSoon(); } catch (ePr0) { /* 무시 */ }
    ntStampSel = '';
    ntPostitSel = '';
    ntPostitEdit = '';
    ntFreshLoad = false;
    try { ntSyncStage(); } catch (eStL2) { /* 무시 */ }
    if (ntDom.shell) ntDom.shell.scrollTop = 0;
    try { ntResetBodyScroll(); } catch (eScr) { /* 무시 */ }
  }
  function ntOnEnter() {
    if (!ntInited) ntInit();
    if (!ntDom) return;
    var before = ntNotes().length;
    var n = ntCurrentNote();
    if (before === 0) { try { save(); } catch (e0) { /* 무시 */ } }
    if (ntLoadedId !== n.id) ntLoadCurrent();
    else {
      if (document.activeElement !== ntDom.title && ntDom.title) ntDom.title.value = n.title || '';
      ntApplyUi();
      ntPaintStar();
      ntPaintStamps();
      try { ntPaintPostits(); } catch (ePp1) { /* 무시 */ }
      try { ntApplyHeaderOrder(); } catch (eHo) { /* 무시 */ }
      try { ntResetBodyScroll(); } catch (eNs) { /* 무시 */ }
    }
    try { ntSyncKeyboardSoon(30); } catch (eKbE) { /* 무시 */ }
  }
  function ntOnLeave() {
    if (!ntDom) return;
    if (ntLoadedId) ntFlushAll();
    if (ntDom.drawer && !ntDom.drawer.hidden) ntCloseDrawer();
    if (ntq.open) ntqClose();
    /* v374 — 노트 탭을 떠나면 키보드 보정 배치 해제 */
    try {
      ntKbOn = false;
      if (ntDom.wing) { ntDom.wing.classList.remove('nt-kb-on'); ntDom.wing.style.removeProperty('--nt-vv-top'); ntDom.wing.style.removeProperty('--nt-vv-h'); }
    } catch (eKbL) { /* 무시 */ }
    try { if (ntPhotoSelMid || ntPhotoCrop) ntPhotoDeselect(); } catch (ePd1) { /* 무시 */ }
    /* v371 — 노트 탭을 떠나면 인쇄용 #nt-print는 비워 둠 (다른 탭에서 인쇄해도 옛 노트가 찍히지 않게) */
    try {
      var nph = document.getElementById('nt-print');
      if (nph) nph.innerHTML = '';
      document.body.classList.remove('nt-has-print');
    } catch (eNp) { /* 무시 */ }
  }
  function ntOnStateReload() {
    if (!ntInited || !ntDom) return;
    var ae = document.activeElement;
    if (ae === ntDom.ed || ae === ntDom.title || ae === ntDom.findIn) return;
    var n = ntCurrentNote();
    if (ntLoadedId !== n.id || ntGetEditorHtml() !== ntCleanHtml(n.html || '')) ntLoadCurrent();
    if (ntDom.drawer && !ntDom.drawer.hidden) ntPaintDrawer();
  }

  /* ---------- v370 — 텍스트 편집 중 다른 도구를 눌러도 키보드가 다시 올라오지 않게 포커스 즉시 해제 ---------- */
  function ntBlurEditing() {
    if (!ntDom) return false;
    var ae = document.activeElement;
    if (!ae) return false;
    var isPostit = !!(ae.closest && ae.closest('.nt-pi-text'));
    var isHost = (ae === ntDom.ed) || !!(ae.closest && (ae.closest('#nt-ed') || ae.closest('.nt-box') || isPostit));
    if (!isHost) return false;
    /* v377 — 자유 글자 박스 편집 중이면 편집 상태까지 정리해서 키보드를 내려요 */
    if (ntBoxEditId && ae.closest && ae.closest('.nt-box')) { try { ntBoxEditEnd(); } catch (eBe0) { /* 무시 */ } return true; }
    /* v374 — 포스트잇 글자 편집 중에 다른 도구를 누르면 편집을 저장하고 키보드를 내려요 */
    if (isPostit) { try { ntCommitPostitEdit(); } catch (eP0) { /* 무시 */ } }
    try { ae.blur(); } catch (e0) { /* 무시 */ }
    ntBoxJustAt = 0; /* 방금 만든 글자 박스가 제멋대로 포커스를 되찾지 않게 */
    return true;
  }
  function ntIsEditTarget(t) {
    if (!ntDom || !t || !t.closest) return false;
    if (t.closest('span.nt-photo')) return false; /* 사진은 키보드 없이 열기 */
    return !!(t.closest('#nt-ed') || t.closest('.nt-box'));
  }
  function ntKbShieldPointerDown(e) {
    if (!ntDom || wingNow() !== 'note') return;
    var ae = document.activeElement;
    if (!ae) return;
    var inPostit = !!(ae.closest && ae.closest('.nt-pi-text'));
    var host = (ae === ntDom.ed) || !!(ae.closest && (ae.closest('#nt-ed') || ae.closest('.nt-box') || ae.closest('.nt-pi-text')));
    if (!host) return;
    var t = e.target;
    if (!t || !t.closest) return;
    var ui = ntUi();
    /* v374 — 포스트잇 글자 편집 중엔 조절 바(B·글자색·배경색)·색상표를 눌러도 포커스·키보드 유지 */
    if (inPostit && (t.closest('.nt-postit.editing') || t.closest('.nt-sbar') || t.closest('#nt-pal-pop'))) {
      if (t.closest('input')) return; /* 색상 직접 고르기 입력은 기본 동작 유지 */
      if (e.cancelable) e.preventDefault();
      return;
    }
    /* v370/v374/v375 — 텍스트(T) 모드의 T 팝업([B]·글자색 3칸·완료 #nt-t-pop)과 그 색상표·T 버튼은 키보드·선택을 유지한 채 바로 적용
       (버튼이 포커스를 뺏어 blur→focus로 들썩이지 않게 pointerdown 기본 동작 차단) */
    if (ui.tool === 'text' && (t.closest('#nt-t-pop') || t.closest('#nt-slide [data-nt="color"]') || t.closest('#nt-pal-pop') || t.closest('#nt-text-btn'))) {
      if (t.closest('input')) return; /* 색상 직접 고르기 입력은 기본 동작 유지 */
      if (e.cancelable) e.preventDefault();
      return;
    }
    /* 본문 글자 영역(사진 제외)을 직접 누를 때는 글자 편집 그대로 — 도장 대기 중이거나 글자 도구가 아니면 차단 */
    if (ntIsEditTarget(t) && ui.tool === 'text' && !ui.stampArmed) return;
    /* 제목·검색·링크·뜻 입력칸은 눌러서 바로 입력 — 에디터만 blur하고 입력칸 포커스는 그대로 */
    if (!ntIsEditTarget(t) && t.closest('input,textarea,select')) { ntBlurEditing(); return; }
    /* 스탬프·표·사진·링크·템플릿·눈·돋보기·하단바·스탬프 조절바·서랍(≡) 등 — blur + 기본 포커스 이동 차단 */
    ntBlurEditing();
    if (e.cancelable) e.preventDefault();
  }

  /* ---------- 펜 롱프레스 (가림펜) · 화이트 롱프레스→위로 (지우개) ---------- */
  function ntShowErasePop(target) {
    if (!ntDom || !ntDom.erasePop) return;
    ntEraseTarget = target === 'whiteout' ? 'whiteout' : 'eraser';
    if (ntDom.eraseLbl) ntDom.eraseLbl.textContent = ntEraseTarget === 'eraser' ? '지우개' : '화이트';
    if (ntDom.eraseIco) ntDom.eraseIco.innerHTML = ntEraseTarget === 'eraser' ? NT_ICO_ERASER : NT_ICO_WHITE;
    /* v372 — 버튼이 상단 오른쪽으로 올라와서 버튼 아래에 뜨도록 (고정 위치 팝업) */
    var ep = ntDom.erasePop;
    ep.classList.remove('hot');
    ntPlacePop(ep, ntDom.white, 'below');
  }
  function ntHideErasePop() {
    if (ntDom && ntDom.erasePop) { ntDom.erasePop.hidden = true; ntDom.erasePop.classList.remove('hot'); }
  }
  /* 팝업에 떠 있는 지우개(또는 화이트)를 누르면 그 도구로 확실하게 전환 */
  function ntErasePopApply() {
    if (!ntDom || !ntDom.erasePop || ntDom.erasePop.hidden) return;
    var target = ntEraseTarget === 'whiteout' ? 'whiteout' : 'eraser';
    ntHideErasePop();
    ntSetTool(target, false);
    playSfx('softTick');
  }
  function ntBindPenHold(btn) {
    btn.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button > 0) return;
      e.preventDefault();
      if (ntPenHold) window.clearTimeout(ntPenHold.t);
      ntPenHold = {
        id: e.pointerId, x: e.clientX, y: e.clientY, long: false, moved: false,
        t: window.setTimeout(function () {
          if (!ntPenHold) return;
          ntPenHold.long = true;
          try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) { /* 무시 */ }
          ntHideErasePop();
          ntShowPenPop();
          playSfx('softTick');
        }, 350)
      };
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    });
    btn.addEventListener('pointermove', function (e) {
      if (!ntPenHold || e.pointerId !== ntPenHold.id) return;
      var dxp = Math.abs(e.clientX - ntPenHold.x), dyp = Math.abs(e.clientY - ntPenHold.y);
      /* v372 — 위/아래 짧은 슬라이드(16px+)로 기다림 없이 펜 5종 팝업 바로 열기 */
      if (!ntPenHold.moved && !ntPenHold.long && dyp >= NT_SWIPE_PX && dyp >= dxp * 0.7) {
        window.clearTimeout(ntPenHold.t);
        ntPenHold.moved = true;
        ntLongPressFired = Date.now();
        try { btn.__ntSkip = Date.now(); } catch (eSk0) { /* 무시 */ }
        try { if (e.cancelable) e.preventDefault(); } catch (errPm) { /* 무시 */ }
        try { if (navigator.vibrate) navigator.vibrate(8); } catch (errPv) { /* 무시 */ }
        ntHideErasePop();
        ntShowPenPop();
        playSfx('softTick');
        return;
      }
      if (dxp > 12 || dyp > NT_SWIPE_PX + 8) {
        window.clearTimeout(ntPenHold.t);
        ntPenHold.moved = true;
      }
    });
    function up(e) {
      if (!ntPenHold || e.pointerId !== ntPenHold.id) return;
      window.clearTimeout(ntPenHold.t);
      var h = ntPenHold;
      ntPenHold = null;
      if (h.long || h.moved) return;
      /* v371 — 짧은 탭: 펜이 아니면 직전 펜(기본 형광펜)으로, 펜 계열이면 기본→형광→밑줄→가림→의미 순환. 꾹 누르면 5종 메뉴 */
      ntPenShortTap();
    }
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', function (e) {
      if (ntPenHold && e.pointerId === ntPenHold.id) { window.clearTimeout(ntPenHold.t); ntPenHold = null; }
    });
  }
  function ntBindWhiteHold(btn) {
    btn.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button > 0) return;
      e.preventDefault();
      var cur = ntUi().tool === 'whiteout' ? 'whiteout' : 'eraser';
      if (ntWhiteHold) window.clearTimeout(ntWhiteHold.t);
      ntWhiteHold = {
        id: e.pointerId, x: e.clientX, y: e.clientY, long: false, moved: false, hot: false,
        target: cur === 'whiteout' ? 'eraser' : 'whiteout',
        t: window.setTimeout(function () {
          if (!ntWhiteHold) return;
          ntWhiteHold.long = true;
          try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
          ntShowErasePop(ntWhiteHold.target);
          playSfx('softTick');
        }, 350)
      };
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    });
    btn.addEventListener('pointermove', function (e) {
      if (!ntWhiteHold || e.pointerId !== ntWhiteHold.id) return;
      var d = ntWhiteHold;
      if (!d.long) {
        var dxw = Math.abs(e.clientX - d.x), dyw = Math.abs(e.clientY - d.y);
        /* v372 — 위/아래 짧은 슬라이드(16px+)로 지우개↔화이트 팝업 즉시 열기 */
        if (dyw >= NT_SWIPE_PX && dyw >= dxw * 0.7) {
          window.clearTimeout(d.t);
          d.long = true;
          ntLongPressFired = Date.now();
          try { btn.__ntSkip = Date.now(); } catch (eSk1) { /* 무시 */ }
          try { if (e.cancelable) e.preventDefault(); } catch (errWm) { /* 무시 */ }
          try { if (navigator.vibrate) navigator.vibrate(8); } catch (errWv) { /* 무시 */ }
          ntShowErasePop(d.target);
          playSfx('softTick');
          var pr0 = ntDom.erasePop ? ntDom.erasePop.getBoundingClientRect() : null;
          d.hot = !!(pr0 && e.clientX >= pr0.left && e.clientX <= pr0.right && e.clientY >= pr0.top && e.clientY <= pr0.bottom);
          if (ntDom.erasePop) ntDom.erasePop.classList.toggle('hot', d.hot);
          return;
        }
        if (dxw > 16 || dyw > NT_SWIPE_PX + 8) { window.clearTimeout(d.t); d.moved = true; }
        return;
      }
      var pr = ntDom.erasePop ? ntDom.erasePop.getBoundingClientRect() : null;
      d.hot = !!(pr && e.clientX >= pr.left && e.clientX <= pr.right && e.clientY >= pr.top && e.clientY <= pr.bottom);
      if (ntDom.erasePop) ntDom.erasePop.classList.toggle('hot', d.hot);
    });
    function up(e) {
      if (!ntWhiteHold || e.pointerId !== ntWhiteHold.id) return;
      window.clearTimeout(ntWhiteHold.t);
      var d = ntWhiteHold;
      ntWhiteHold = null;
      if (d.long) {
        /* 꾹 누르면 지우개 팝업이 위에 그대로 떠 있어요 — 팝업을 탭하거나 드래그해서 손을 떼면 전환 */
        if (d.hot) ntErasePopApply();
        return;
      }
      if (d.moved) return;
      ntHideErasePop();
      var wnow = ntUi().tool;
      /* v371 — 짧은 탭: 다른 도구에서 → 지우개, 지우개 → 화이트, 화이트 → 지우개 (순환) */
      if (wnow === 'eraser') ntSetTool('whiteout', false, true);
      else if (wnow === 'whiteout') ntSetTool('eraser', false, true);
      else ntSetTool('eraser', false, true);
      playSfx('softTick');
    }
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', function (e) {
      if (ntWhiteHold && e.pointerId === ntWhiteHold.id) { window.clearTimeout(ntWhiteHold.t); ntWhiteHold = null; }
    });
  }

  /* ---------- 속지 · 목차 · 펜 꾹 메뉴 · 단어 뜻 주석 ---------- */
  var ntGlossSt = { mode: '', mark: null, range: null, word: '' };
  function ntPlacePop(el, anchor, prefer) {
    if (!el || !anchor) return;
    var r = anchor.getBoundingClientRect();
    el.hidden = false;
    var w = el.offsetWidth || 200, h = el.offsetHeight || 100;
    var left = r.left + r.width / 2 - w / 2;
    /* v374 — 폭이 넓은 팝업(펜 팝업 등)은 좌우 여백이 대칭이 되게 화면 가운데로 */
    if (w >= window.innerWidth - 56) left = (window.innerWidth - w) / 2;
    left = Math.max(8, Math.min(window.innerWidth - w - 8, left));
    var top = (prefer === 'above') ? (r.top - h - 10) : (r.bottom + 8);
    if (prefer !== 'above' && top + h > window.innerHeight - 10) top = Math.max(8, r.top - h - 8);
    if (prefer === 'above' && top < 8) top = r.bottom + 8;
    el.style.left = Math.round(left) + 'px';
    el.style.top = Math.round(top) + 'px';
  }
  function ntHidePenPop() { if (ntDom && ntDom.penPop) ntDom.penPop.hidden = true; }
  function ntHideTPop() { if (ntDom && ntDom.tPop) ntDom.tPop.hidden = true; }
  function ntShowTPop() {
    if (!ntDom || !ntDom.tPop || !ntDom.textBtn) return;
    if (ntUi().tool !== 'text') return;
    ntClosePops();
    ntDom.tPop.hidden = false;
    ntPlacePop(ntDom.tPop, ntDom.textBtn, 'below');
    /* v375 — 팝업 열기만으로 레이아웃·스크롤·줌을 건드리지 않게 칸 상태만 갱신 (들썩임 0) */
    try { ntPaintTPopCols(); } catch (eTp0) { /* 무시 */ }
    try { ntSyncTextFmt(); } catch (eTp1) { /* 무시 */ }
  }
  function ntClosePops() {
    if (!ntDom) return;
    ntHidePenPop();
    if (ntDom.tPop) ntDom.tPop.hidden = true;
    if (ntDom.paperPop) ntDom.paperPop.hidden = true;
    if (ntDom.photoPop) ntDom.photoPop.hidden = true;
    if (ntDom.postitColPop) ntDom.postitColPop.hidden = true;
    if (ntDom.linkPop) ntDom.linkPop.hidden = true;
    if (ntDom.shapePop) ntDom.shapePop.hidden = true;
    if (ntDom.stampPop) ntDom.stampPop.hidden = true;
    if (ntDom.stampColPop) ntDom.stampColPop.hidden = true;
    if (ntDom.palPop) ntDom.palPop.hidden = true;
    var palDone0 = document.getElementById('nt-pal-done');
    if (palDone0) palDone0.hidden = true;
    if (ntDom.fsPop) ntDom.fsPop.hidden = true;
    if (ntDom.addPop) { ntDom.addPop.hidden = true; if (ntDom.dadd) ntDom.dadd.classList.remove('on'); }
    ntFsOp = null;
    ntPalSt = { open: false, slot: -1 };
    if (ntDom.erasePop && !ntWhiteHold) ntDom.erasePop.hidden = true;
    ntLinkSt = { id: '' };
    ntGlossClose();
    if (ntDom.paperBtn) { ntDom.paperBtn.classList.remove('on'); ntDom.paperBtn.setAttribute('aria-pressed', 'false'); }
    if (ntDom.photoBtn) { ntDom.photoBtn.classList.remove('on'); ntDom.photoBtn.setAttribute('aria-pressed', 'false'); }
    if (ntDom.shapeBtn) { ntDom.shapeBtn.classList.remove('on'); ntDom.shapeBtn.setAttribute('aria-pressed', 'false'); }
    if (ntDom.stampBtn) { ntDom.stampBtn.classList.toggle('on', !!(ntUi().stampArmed || ntUi().postitArmed)); }
  }
  function ntShowPenPop() {
    if (!ntDom || !ntDom.penPop || !ntDom.pen) return;
    if (ntDom.tPop && !ntDom.tPop.hidden) ntDom.tPop.hidden = true;
    var ui = ntUi();
    /* v374 — 펜 도구가 아닌 상태에서 열면 마지막으로 쓰던 펜을 보여줘 색점 4개와 완료가 바로 보이게 */
    var cur = ui.tool === 'pen' ? 'pen' : (ui.tool === 'highlighter' ? (ui.penMode || 'mask') : ((ui.lastPen && NT_PEN_ICONS[ui.lastPen]) ? ui.lastPen : 'mask'));
    Array.prototype.forEach.call(ntDom.penPop.querySelectorAll('[data-nt="penmode"]'), function (b) {
      var on = b.getAttribute('data-mode') === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    ntPaintPenWidth();
    ntPlacePop(ntDom.penPop, ntDom.pen, 'below');
    try { ntPaintPenPopColors(); } catch (ePpc1) { /* 무시 */ }
    /* v374 — 내용이 바뀌면 폭이 달라질 수 있어 다시 배치 */
    ntPlacePop(ntDom.penPop, ntDom.pen, 'below');
  }
  /* v373/v374 — 펜 팝업 색점 4개 + 완료 한 줄: 기본 펜=펜 4색 / 가림·밑줄·물결·점선=파스텔 4색 / 의미=숨김 */
  function ntPaintPenPopColors() {
    if (!ntDom || !ntDom.penPop || !ntDom.penColors) return;
    var ui = ntUi();
    var curMode = ui.tool === 'pen' ? 'pen' : (ui.tool === 'highlighter' ? (ui.penMode || 'mask') : ((ui.lastPen && NT_PEN_ICONS[ui.lastPen]) ? ui.lastPen : 'mask'));
    var show = !ntDom.penPop.hidden && (curMode === 'pen' || NT_PEN_COLORED_MODES.indexOf(curMode) >= 0);
    var colBox = document.getElementById('nt-pen-colors');
    var crow = document.getElementById('nt-pen-crow');
    if (colBox) colBox.hidden = !show;
    if (crow) crow.hidden = !show;
    if (!show) return;
    var pal = curMode === 'pen' ? 'pen' : 'hl';
    var keys = ntPaletteKeys(pal);
    var cmap = ntPaletteMap(pal);
    var curKey;
    if (ui.tool === 'pen' || ui.tool === 'highlighter') curKey = ntActiveColor(ui);
    else if (curMode === 'pen') curKey = NT_PEN_COLOR_KEYS.indexOf(ui.penColor) >= 0 ? ui.penColor : 'black';
    else curKey = (ui.penModeColors && NT_COLOR_KEYS.indexOf(ui.penModeColors[curMode]) >= 0) ? ui.penModeColors[curMode] : 'yellow';
    var nmMap = { yellow: '노랑', blue: '하늘', lavender: '연보라', pink: '핑크' };
    var modeNm = curMode === 'ul' ? '밑줄펜' : (curMode === 'wave' ? '물결펜' : (curMode === 'dashed' ? '점선펜' : '가림펜'));
    ntDom.penColors.forEach(function (b, i) {
      var k = keys[i];
      b.setAttribute('data-color', k);
      var ic = b.querySelector('i'); if (ic) ic.style.background = cmap[k] || '#ccc';
      var on = k === curKey;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', pal === 'pen' ? (NT_PEN_LABELS[k] + ' 펜') : (nmMap[k] + ' ' + modeNm));
    });
  }
  function ntPaintPenWidth() {
    var ui = ntUi();
    var w = Math.max(1, Math.min(12, Number(ui.penWidth) || 3));
    var sl = document.getElementById('nt-pen-width');
    if (sl && Number(sl.value) !== w) sl.value = String(w);
    var dot = document.getElementById('nt-pen-wdot');
    if (dot) { var d = Math.max(4, Math.min(15, w + 2)); dot.style.width = d + 'px'; dot.style.height = d + 'px'; dot.style.background = (ntPaletteOf(ui) === 'pen') ? ntPenHex(ui.penColor) : ntHlHex(ui.hlColor); }
    /* v371/v374 — 기본 펜 전용: 굵기 + 보정(0~100%) 슬라이더. 밑줄·물결·점선·가림·의미는 단어에 적용되므로 숨김 */
    var curMode = ui.tool === 'pen' ? 'pen' : (ui.tool === 'highlighter' ? (ui.penMode || 'mask') : ((ui.lastPen && NT_PEN_ICONS[ui.lastPen]) ? ui.lastPen : 'pen'));
    if (ntDom && ntDom.penSliders) ntDom.penSliders.hidden = (curMode !== 'pen');
    var smv = Math.round(Math.max(0, Math.min(100, Number(ui.smooth))));
    if (!isFinite(smv)) smv = 70;
    var smSl = document.getElementById('nt-pen-smooth');
    if (smSl && Number(smSl.value) !== smv) smSl.value = String(smv);
    var smLb = document.getElementById('nt-pen-smooth-val');
    if (smLb) smLb.textContent = smv + '%';
  }
  function ntPaintPaperPop() {
    if (!ntDom || !ntDom.paperPop) return;
    var n = ntCurrentNote() || {};
    var paper = NT_PAPERS.indexOf(n.paper) >= 0 ? n.paper : 'lined';
    var pc = NT_PAPER_COLORS.indexOf(n.paperColor) >= 0 ? n.paperColor : 'cream';
    Array.prototype.forEach.call(ntDom.paperPop.querySelectorAll('[data-paper]'), function (b) {
      var on = b.getAttribute('data-paper') === paper;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(ntDom.paperPop.querySelectorAll('[data-pc]'), function (b) {
      var on = b.getAttribute('data-pc') === pc;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function ntTogglePaperPop() {
    if (!ntDom || !ntDom.paperPop || !ntDom.paperBtn) return;
    if (!ntDom.paperPop.hidden) { ntClosePops(); return; }
    ntClosePops();
    ntPaintPaperPop();
    ntDom.paperBtn.classList.add('on'); ntDom.paperBtn.setAttribute('aria-pressed', 'true');
    ntPlacePop(ntDom.paperPop, ntDom.paperBtn, 'below');
    playSfx('softTick');
  }
  function ntSetPaper(paper, pc) {
    var n = ntCurrentNote();
    if (!n) return;
    var oldPaper = n.paper;
    var wasBox = NT_BOX_PAPERS.indexOf(oldPaper) >= 0;
    var oldCells = NT_CELLS[oldPaper] || null;
    if (paper && NT_PAPERS.indexOf(paper) >= 0 && paper !== oldPaper) {
      ntFlush();
      var newCells = NT_CELLS[paper] || null;
      if (newCells) {
        /* → 코넬식·4칸·6칸 — 칸마다 독립 글자 박스. 기존 글은 내용 칸(코넬식) / 첫 칸에 안전하게 옮겨요 */
        var boxes = [];
        for (var i = 0; i < newCells.length; i++) boxes.push(ntCellBoxNew(i, '', 'left'));
        var target = ntFlowTargetOf(paper);
        if (oldCells) {
          /* 칸 속지 → 칸 속지: 칸 순서대로 옮기고 넘치는 글은 마지막 칸에 합쳐요 */
          var src = [];
          for (var s = 0; s < oldCells.length; s++) {
            var sb = null;
            for (var s2 = 0; s2 < (n.boxes || []).length; s2++) if (n.boxes[s2] && n.boxes[s2].cell === s) { sb = n.boxes[s2]; break; }
            src.push(sb ? (sb.html || '') : '');
          }
          var lastT = boxes[boxes.length - 1];
          for (var d = 0; d < src.length; d++) {
            if (ntBoxEmpty(src[d])) continue;
            if (d < boxes.length) boxes[d].html = src[d];
            else lastT.html = (lastT.html || '') + '<div>' + src[d] + '</div>';
          }
        } else if (wasBox) {
          /* 무지 → 칸 속지: 글 있는 박스를 위→아래·왼→오른쪽 순으로 알맞은 칸에 */
          var order = [target];
          for (var o = 0; o < newCells.length; o++) if (o !== target) order.push(o);
          var freeList = (n.boxes || []).filter(function (b) { return b && !ntBoxEmpty(b.html); })
            .sort(function (a, b) { return ((Number(a.y) || 0) - (Number(b.y) || 0)) || ((Number(a.x) || 0) - (Number(b.x) || 0)); });
          var lastF = boxes[boxes.length - 1];
          freeList.forEach(function (b, k) {
            if (k < order.length) boxes[order[k]].html = b.html || '';
            else lastF.html = (lastF.html || '') + '<div>' + (b.html || '') + '</div>';
          });
        } else {
          /* 흐름 글 → 칸 속지: 본문 전체를 내용 칸(코넬식) / 첫 칸으로 */
          var flowHtml = n.html || '';
          if (!ntBoxEmpty(flowHtml)) boxes[target].html = ntCleanHtml(flowHtml);
          n.html = '';
          ntDom.ed.innerHTML = '';
        }
        n.boxes = boxes;
        n.paper = paper;
        ntPaintBoxes();
      } else if (NT_FREE_PAPERS.indexOf(paper) >= 0) {
        if (oldCells) {
          /* 칸 속지 → 자유 배치(도트·모눈·무지): 각 칸 글을 원래 칸 자리쯤의 자유 박스로 */
          var nb = [], maxC = oldCells.length;
          for (var c = 0; c < maxC; c++) {
            var cb = null;
            for (var k2 = 0; k2 < (n.boxes || []).length; k2++) if (n.boxes[k2] && n.boxes[k2].cell === c) { cb = n.boxes[k2]; break; }
            if (!cb || ntBoxEmpty(cb.html)) continue;
            var cc = oldCells[c];
            nb.push({ id: ntNewBoxId(), x: Math.min(94, Math.round((cc.x + 2) * 10) / 10), y: Math.min(96, Math.round((cc.y + 1) * 10) / 10), align: 'left', html: cb.html });
          }
          n.boxes = nb;
          n.paper = paper;
          ntPaintBoxes();
        } else if (wasBox) {
          /* 자유 배치 속지끼리(무지·도트·모눈) 이동: 박스·좌표 그대로 */
          n.paper = paper;
          ntPaintBoxes();
        } else {
          /* 흐름 글 → 자유 배치 박스로 옮겨요 (내용·마크 그대로) */
          var html = n.html || '';
          n.boxes = [];
          if (!ntBoxEmpty(html)) {
            n.boxes.push({ id: ntNewBoxId(), x: 5, y: 2, align: n.paperAlign || 'left', html: ntCleanHtml(html) });
          }
          n.html = '';
          n.paper = paper;
          ntDom.ed.innerHTML = '';
          ntPaintBoxes();
        }
      } else {
        /* → 줄·도트·모눈 (흐름 글) */
        if (wasBox) {
          ntSyncBoxesFromDom(false);
          var boxList = (n.boxes || []).slice();
          if (oldCells) {
            boxList.sort(function (a, b) { return (Number(a.cell) || 0) - (Number(b.cell) || 0); });
          } else {
            boxList.sort(function (a, b) { return ((Number(a.y) || 0) - (Number(b.y) || 0)) || ((Number(a.x) || 0) - (Number(b.x) || 0)); });
          }
          var parts = '';
          boxList.forEach(function (b) {
            if (ntBoxEmpty(b.html)) return;
            parts += '<div>' + (b.html || '') + '</div>';
          });
          n.boxes = [];
          n.paper = paper;
          n.html = ntCleanHtml(parts);
          ntSetEditorHtml(n.html);
          ntPaintBoxes();
        } else {
          n.paper = paper;
        }
      }
    }
    if (pc && NT_PAPER_COLORS.indexOf(pc) >= 0) n.paperColor = pc;
    n.updated = Date.now();
    ntPaintPaperPop();
    ntFreshLoad = true;
    ntApplyUi();
    ntDrawSync();
    try { ntSyncStage(); } catch (eSt) { /* 무시 */ }
    ntFreshLoad = false;
    try { ntSyncStage(); } catch (eSt2) { /* 무시 */ }
    save();
    playSfx('softTick');
  }
  function ntGlossShowEdit(v) {
    if (!ntDom || !ntDom.glossView) return;
    ntDom.glossView.hidden = !!v;
    ntDom.glossEdit.hidden = !v;
  }
  function ntGlossView(mark) {
    if (!ntDom || !ntDom.glossPop || !mark) return;
    ntClosePops();
    var word = String(mark.textContent || '').trim().slice(0, 30) || '—';
    var meaning = String(mark.getAttribute('data-g') || '');
    ntGlossSt = { mode: 'view', mark: mark, range: null, word: word };
    if (ntDom.glossWord) ntDom.glossWord.textContent = word;
    if (ntDom.glossText) ntDom.glossText.textContent = meaning || '—';
    ntGlossShowEdit(false);
    ntPlacePop(ntDom.glossPop, mark, 'below');
  }
  function ntGlossNew(range, word) {
    if (!ntDom || !ntDom.glossPop) return;
    ntClosePops();
    ntGlossSt = { mode: 'new', mark: null, range: range, word: word };
    if (ntDom.glossWord) ntDom.glossWord.textContent = word;
    if (ntDom.glossIn) ntDom.glossIn.value = '';
    ntGlossShowEdit(true);
    var r = null;
    try { r = range.getBoundingClientRect(); } catch (e0) { r = null; }
    if (r && r.width + r.height > 0) {
      ntDom.glossPop.hidden = false;
      var w = ntDom.glossPop.offsetWidth || 230, h = ntDom.glossPop.offsetHeight || 120;
      var left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
      var top = r.bottom + 8;
      if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 8);
      ntDom.glossPop.style.left = Math.round(left) + 'px';
      ntDom.glossPop.style.top = Math.round(top) + 'px';
    } else if (ntDom.ed) ntPlacePop(ntDom.glossPop, ntDom.ed, 'below');
    if (ntDom.glossIn) window.setTimeout(function () { try { ntDom.glossIn.focus(); } catch (e1) { /* 무시 */ } }, 30);
  }
  function ntGlossEditMode() {
    if (ntGlossSt.mode === 'view' && ntGlossSt.mark) {
      ntGlossSt.mode = 'edit';
      if (ntDom.glossIn) ntDom.glossIn.value = String(ntGlossSt.mark.getAttribute('data-g') || '');
      ntGlossShowEdit(true);
      if (ntDom.glossIn) window.setTimeout(function () { try { ntDom.glossIn.focus(); } catch (e1) { /* 무시 */ } }, 30);
    }
  }
  function ntGlossSave() {
    var val = ntDom && ntDom.glossIn ? String(ntDom.glossIn.value || '').replace(/\s+/g, ' ').trim().slice(0, 120) : '';
    if (!val) { if (ntGlossSt.mode === 'edit') { /* 빈 뜻은 삭제와 같아요 */ } else { ntGlossClose(); return; } }
    if (ntGlossSt.mode === 'new' && ntGlossSt.range) {
      if (!val) return;
      if (ntApplyGlossRange(ntGlossSt.range, val)) playSfx('memo');
      ntGlossClose();
      return;
    }
    if ((ntGlossSt.mode === 'edit' || ntGlossSt.mode === 'view') && ntGlossSt.mark && ntGlossSt.mark.parentNode) {
      if (!val) { ntGlossDel(); return; }
      ntPushUndo();
      ntGlossSt.mark.setAttribute('data-g', val);
      ntAfterEdit();
      playSfx('softTick');
      ntGlossClose();
    }
  }
  function ntGlossDel() {
    var m = ntGlossSt.mark;
    if (m && m.parentNode) {
      ntPushUndo();
      ntUnwrapMark(m);
      ntCleanMarks();
      ntAfterEdit();
      playSfx('delete');
    }
    ntGlossClose();
  }
  function ntGlossClose() {
    if (ntDom && ntDom.glossPop) ntDom.glossPop.hidden = true;
    ntGlossSt = { mode: '', mark: null, range: null, word: '' };
  }

  /* ---------- 노트 확대·축소 + 상·하·좌·우 자유 패닝 — 종이 전체를 transform: scale (2026-12-27 v369) ---------- */
  function ntZoomGet() {
    var z = Number(ntUi().zoom);
    return (isFinite(z) && z >= NT_ZOOM_MIN && z <= NT_ZOOM_MAX) ? z : NT_ZOOM_DEFAULT;
  }
  function ntZoomLocked(z) {
    if (typeof z !== 'number' || !isFinite(z)) z = ntZoomGet();
    return z <= NT_ZOOM_LOCK_MAX;
  }
  function ntBodyPad() {
    var body = ntDom && ntDom.body;
    var vw = body ? (body.clientWidth || 360) : 360, vh = body ? (body.clientHeight || 520) : 520;
    /* 확대 상태(>80%)에서는 종이를 사방으로 자유롭게 끌고 다닐 수 있게 넉넉한 여백을 둬요 */
    return [Math.max(80, Math.round(vw * 0.55)), Math.max(80, Math.round(vh * 0.55))];
  }
  function ntSheetMeasure() {
    if (!ntDom || !ntDom.body) return;
    /* 카드가 화면 안에 딱 맞도록 높이를 잡고, 그 안의 .nt-body 가 종이 스크롤 영역 */
    if (ntDom.shell && ntDom.card) {
      var cs = window.getComputedStyle(ntDom.shell);
      var padT = parseFloat(cs.paddingTop) || 0, padB = parseFloat(cs.paddingBottom) || 0;
      var availH = Math.floor(ntDom.shell.clientHeight - padT - padB);
      if (availH > 200) {
        var nowH = parseFloat(ntDom.card.style.height) || 0;
        if (Math.abs(nowH - availH) > 1) ntDom.card.style.height = availH + 'px';
      }
    }
    var body = ntDom.body;
    var rawW = body.clientWidth, rawH = body.clientHeight;
    /* 숨겨진(0×0) 상태에서는 실제 크기를 알 수 없으니 기존 값을 유지해요 */
    if (rawW < 1 && rawH < 1) return;
    var vw = rawW || 360, vh = rawH || 520;
    /* v369 — 80%일 때 종이 가로폭이 뷰포트 안에 쏙 들어오도록 내림(floor)으로 맞춰요 */
    var bw = Math.floor(vw / NT_ZOOM_DEFAULT);
    if (bw < 320 && vw >= 320 * NT_ZOOM_DEFAULT) bw = 320;
    ntSheet.baseW = Math.max(200, bw);
    ntSheet.baseH = Math.max(360, Math.round(Math.max(vh, 200) / NT_ZOOM_DEFAULT));
  }
  function ntSyncStageSoon() {
    if (ntDrawSyncT) window.clearTimeout(ntDrawSyncT);
    ntDrawSyncT = window.setTimeout(function () { ntDrawSyncT = 0; try { ntSyncStage(); } catch (e) { /* 무시 */ } }, 60);
  }
  function ntSyncStage() {
    if (!ntDom || !ntDom.paper || !ntDom.stage) return;
    var paper = ntDom.paper, stage = ntDom.stage, body = ntDom.body;
    var z = ntZoomGet();
    var locked = ntZoomLocked(z);
    if (!ntSheet.baseW) ntSheetMeasure();
    if (!ntSheet.baseW) return;
    var old = ntSheet.geom;
    var vwBody = body ? body.clientWidth : 360, vhBody = body ? body.clientHeight : 520;
    if (body && vwBody < 1) return; /* 숨겨진 동안에는 계산하지 않아요 */
    var cx = 0, cy = 0, keep = false;
    if (old && body && !ntSheet.noKeep && old.pw > 0 && old.ph > 0) {
      cx = (body.scrollLeft + vwBody / 2 - old.padX) / old.pw;
      cy = (body.scrollTop + vhBody / 2 - old.padY) / old.ph;
      keep = true;
    }
    paper.style.width = ntSheet.baseW + 'px';
    paper.style.minHeight = ntSheet.baseH + 'px';
    paper.style.transform = 'scale(' + z + ')';
    /* v377 — 폭·최소 높이가 잡힌 뒤에 자유 배치 글자박스·사진 높이에 맞춰 종이를 늘려요 */
    if (!ntExpanding) { try { ntExpandFreePaper(true); } catch (eExp0) { /* 무시 */ } }
    var h = paper.offsetHeight || ntSheet.baseH;
    var pw = ntSheet.baseW * z, ph = h * z;
    var pad = ntBodyPad();
    var padX = pad[0], padY = pad[1];
    var stageW, paperLeft;
    if (locked) {
      /* v369 — 80%: 좌우 여분 여백 0, 종이 가로 정중앙 고정 (종이가 뷰포트보다 크면 100% fit 보정) */
      /* v370 — 80%: 위·아래 여분 패딩(55%)도 0으로 제거 — 맨 위는 첫 글자, 맨 아래는 종이 끝까지 딱 맞춤 */
      padX = 0;
      padY = 0;
      if (pw > vwBody + 0.01) {
        var fitW = Math.max(200, Math.floor(vwBody / z));
        if (fitW !== ntSheet.baseW) {
          ntSheet.baseW = fitW;
          paper.style.width = fitW + 'px';
          h = paper.offsetHeight || ntSheet.baseH;
          pw = fitW * z; ph = h * z;
        }
      }
      stageW = Math.max(vwBody, Math.ceil(pw));
      paperLeft = Math.max(0, (stageW - pw) / 2);
    } else {
      stageW = Math.ceil(pw + padX * 2);
      paperLeft = padX;
    }
    if (body) body.classList.toggle('nt-lock-x', locked);
    stage.style.width = stageW + 'px';
    stage.style.height = Math.ceil(ph + padY * 2) + 'px';
    stage.style.marginLeft = '0px';
    stage.style.marginTop = '0px';
    paper.style.left = paperLeft + 'px';
    paper.style.top = padY + 'px';
    ntSheet.padX = padX; ntSheet.padY = padY; ntSheet.pw = pw; ntSheet.ph = ph;
    ntSheet.geom = { padX: padX, padY: padY, pw: pw, ph: ph, z: z, locked: locked };
    if (body) {
      if (locked) {
        /* 가로는 무조건 0 고정, 세로만 보던 위치 유지 */
        body.scrollLeft = 0;
        if (keep) body.scrollTop = Math.max(0, Math.round(padY + cy * ph - vhBody / 2));
      } else if (keep) {
        /* 크기·배율이 바뀌어도 보고 있던 가운데 지점을 그대로 유지해요 */
        body.scrollLeft = Math.max(0, Math.round(padX + cx * pw - vwBody / 2));
        body.scrollTop = Math.max(0, Math.round(padY + cy * ph - vhBody / 2));
      }
    }
    ntDrawSync();
    ntPaintTableHandlesSoon();
    if (!ntExpanding) ntScheduleMiniSb();
  }
  function ntResetBodyScroll() {
    if (!ntDom || !ntDom.body) return;
    var body = ntDom.body;
    var padY = ntSheet.padY || 0, ph = ntSheet.ph || 0;
    var vh = body.clientHeight || 1;
    /* v370 — 80%: 위·아래 여분 패딩 0이라 맨 위(첫 줄·종이 상단)에 딱 붙여요 */
    if (ntZoomLocked()) { body.scrollLeft = 0; body.scrollTop = 0; return; }
    /* 확대 상태는 가로 가운데. 세로는 종이 맨 위 (종이가 화면보다 짧으면 가운데) */
    body.scrollLeft = Math.max(0, Math.round((body.scrollWidth - body.clientWidth) / 2));
    body.scrollTop = ph <= vh ? Math.max(0, Math.round((body.scrollHeight - vh) / 2)) : Math.max(0, Math.round(padY - 8));
  }
  /* ---------- v374 — 키보드(visualViewport) 감지: 글자 입력 중 키보드가 올라와도 노트를 키보드 안접고 자유롭게 스크롤 ----------
     안드로이드 크롬은 키보드가 뜨면 "보이는 영역(visualViewport)"만 줄고 레이아웃(100dvh)은 그대로라
     노트 카드 아랫쪽이 키보드 뒤에 깔렸어요. → 보이는 영역 높이에 맞춰 노트 화면(.note-wing)을 맞춰 주고
     커서가 보이게 스크롤을 보정해요. 키보드가 내려가면 원래 배치로 복구. */
  var ntKbOn = false;
  var ntKbT = 0;
  function ntKbEditingNow() {
    if (!ntDom) return false;
    var ae = document.activeElement;
    if (!ae) return false;
    if (ae === ntDom.ed || ae === ntDom.title || ae === ntDom.findIn) return true;
    if (ae.closest && (ae.closest('.nt-box') || ae.closest('.nt-pi-text') || ae.closest('.nt-pop'))) return true;
    return false;
  }
  function ntKbScrollCaret() {
    if (!ntDom || !ntDom.body) return;
    var body = ntDom.body;
    var br = body.getBoundingClientRect();
    if (!br.height) return;
    var rc = null;
    try {
      var sel = window.getSelection();
      if (sel && sel.rangeCount) {
        var rg = sel.getRangeAt(0);
        if (rg.startContainer && body.contains(rg.startContainer)) {
          var cr = rg.cloneRange();
          cr.collapse(true);
          var rr = cr.getBoundingClientRect();
          if (rr && (rr.height > 0 || rr.width > 0)) rc = rr;
          else if (rg.startContainer.nodeType === 3 && rg.startOffset < rg.startContainer.nodeValue.length) {
            var cr2 = document.createRange(); cr2.setStart(rg.startContainer, rg.startOffset); cr2.setEnd(rg.startContainer, rg.startOffset + 1);
            var rr2 = cr2.getBoundingClientRect(); if (rr2 && rr2.height > 0) rc = rr2;
          }
        }
      }
    } catch (e0) { rc = null; }
    if (!rc) {
      var ae = document.activeElement;
      if (ae && ae.getBoundingClientRect) { var ar = ae.getBoundingClientRect(); if (ar.height > 0) rc = ar; }
    }
    if (!rc) return;
    var topPad = 16, botPad = 16;
    if (rc.bottom > br.bottom - botPad) body.scrollTop += (rc.bottom - br.bottom) + 44;
    else if (rc.top < br.top + topPad) body.scrollTop -= (br.top - rc.top) + 44;
  }
  function ntSyncKeyboard() {
    if (!ntDom || !ntDom.wing) return;
    if (wingNow() !== 'note') return;
    var vv = window.visualViewport;
    if (!vv) return;
    var ih = window.innerHeight || 0;
    var vh = Number(vv.height) || ih;
    var vtop = Math.max(0, Number(vv.offsetTop) || 0);
    var editing = ntKbEditingNow();
    /* 레이아웃은 그대로인데 보이는 영역만 줄어든 경우(안드로이드 크롬 기본) = 키보드 */
    var kbH = ih - vh;
    var on = !!(editing && (kbH > 110 || vtop > 24));
    var w = ntDom.wing;
    ntKbOn = on;
    if (on) {
      w.classList.add('nt-kb-on');
      w.style.setProperty('--nt-vv-top', Math.round(vtop) + 'px');
      w.style.setProperty('--nt-vv-h', Math.round(vh) + 'px');
    } else if (w.classList.contains('nt-kb-on')) {
      w.classList.remove('nt-kb-on');
      w.style.removeProperty('--nt-vv-top');
      w.style.removeProperty('--nt-vv-h');
    } else {
      return;
    }
    var body = ntDom.body;
    var st0 = body ? body.scrollTop : 0;
    ntSheetMeasure();
    ntSheet.noKeep = true;
    ntSyncStage();
    ntSheet.noKeep = false;
    if (body) body.scrollTop = st0;
    if (on) { try { ntKbScrollCaret(); } catch (eKb1) { /* 무시 */ } }
    try { if (ntPlainNow() && NT_CELLS[(ntCurrentNote() || {}).paper]) ntCellLayout(); } catch (eKb2) { /* 무시 */ }
  }
  function ntSyncKeyboardSoon(ms) {
    if (ntKbT) window.clearTimeout(ntKbT);
    ntKbT = window.setTimeout(function () { ntKbT = 0; try { ntSyncKeyboard(); } catch (e0) { /* 무시 */ } }, ms == null ? 50 : ms);
  }
  function ntApplyZoom() {
    if (!ntDom || !ntDom.ed) return;
    var z = ntZoomGet();
    if (ntDom.zoomVal) ntDom.zoomVal.textContent = Math.round(z * 100) + '%';
    if (ntDom.zoomVal) ntDom.zoomVal.setAttribute('aria-label', Math.round(z * 100) + '%로');
    if (ntDom.body) ntDom.body.classList.toggle('nt-lock-x', ntZoomLocked(z));
    ntSheetMeasure();
    ntSyncStage();
  }
  function ntSetZoom(z, soon) {
    z = Math.max(NT_ZOOM_MIN, Math.min(NT_ZOOM_MAX, Math.round(z * 100) / 100));
    var ui = ntUi();
    var body = ntDom && ntDom.body ? ntDom.body : null;
    var cx = 0.5, cy = 0;
    var oldG = ntSheet.geom;
    if (body && oldG && oldG.pw > 0 && oldG.ph > 0 && body.clientWidth) {
      cx = (body.scrollLeft + body.clientWidth / 2 - oldG.padX) / oldG.pw;
      cy = (body.scrollTop + body.clientHeight / 2 - oldG.padY) / oldG.ph;
    }
    ui.zoom = z;
    ui.zoomUser = true;
    ntSheet.noKeep = true;
    ntApplyZoom();
    ntSheet.noKeep = false;
    if (body && ntSheet.geom) {
      var g = ntSheet.geom;
      if (g.locked) {
        /* 확대 → 80% 복귀: 가로 스크롤을 즉시 0으로 정리(가로 중앙 고정) */
        body.scrollLeft = 0;
        body.scrollTop = Math.max(0, Math.round(g.padY + cy * g.ph - body.clientHeight / 2));
      } else {
        body.scrollLeft = Math.max(0, Math.round(g.padX + cx * g.pw - body.clientWidth / 2));
        body.scrollTop = Math.max(0, Math.round(g.padY + cy * g.ph - body.clientHeight / 2));
      }
    }
    if (soon) ntSaveUiSoon(120); else { try { save(); } catch (e) { /* 무시 */ } }
  }
  function ntZoomReset() { ntSetZoom(NT_ZOOM_DEFAULT, false); }

  /* ---- 레퍼런스 링크 핀 ---- */
  var ntLinkSt = { id: '' };
  function ntLinkSafe(u) {
    var str = String(u || '').trim();
    if (!str) return '';
    if (!/^https?:\/\//i.test(str)) str = 'https://' + str;
    try { var x = new URL(str); return (x.protocol === 'http:' || x.protocol === 'https:') ? x.href : ''; } catch (e) { return ''; }
  }
  function ntPositionLinkLayer() {
    /* v367 — 링크 레이어는 종이(.nt-paper) 안에 inset:0으로 들어가서 확대해도 같이 움직여요 */
    if (ntDom && ntDom.linkLayer && ntDom.paper) ntDom.linkLayer.style.width = '';
  }
  function ntPaintLinks() {
    if (!ntDom || !ntDom.linkLayer) return;
    var n = ntCurrentNote();
    var links = (n && Array.isArray(n.links)) ? n.links : [];
    ntDom.linkLayer.innerHTML = links.map(function (lk) {
      var host = '';
      try { host = new URL(lk.url).hostname.replace(/^www\./, ''); } catch (e0) { host = lk.url; }
      return '<span class="nt-link-pin" data-lid="' + esc(lk.id) + '" style="left:' + lk.x + '%;top:' + lk.y + '%">'
        + '<button type="button" class="nt-lp-main" aria-label="링크 열기"><i aria-hidden="true">🔗</i><b>' + esc(lk.label || host) + '</b></button>'
        + '<button type="button" class="nt-lp-edit" aria-label="링크 수정">✎</button></span>';
    }).join('');
    ntPositionLinkLayer();
  }
  function ntLinkClosePop() {
    if (ntDom && ntDom.linkPop) ntDom.linkPop.hidden = true;
    ntLinkSt = { id: '' };
  }
  function ntLinkOpenPop(id, anchor) {
    if (!ntDom || !ntDom.linkPop) return;
    ntClosePops();
    var n = ntCurrentNote();
    var hit = null;
    ((n && n.links) || []).forEach(function (lk) { if (id && lk.id === id) hit = lk; });
    ntLinkSt = { id: hit ? hit.id : '' };
    if (ntDom.linkUrl) ntDom.linkUrl.value = hit ? hit.url : '';
    if (ntDom.linkLabel) ntDom.linkLabel.value = hit ? (hit.label || '') : '';
    if (ntDom.linkDel) ntDom.linkDel.hidden = !hit;
    if (anchor) ntPlacePop(ntDom.linkPop, anchor, 'below');
    /* v370 — 링크 팝업을 열 때 URL 칸에 자동 포커스하지 않아요 (키보드가 튀어오르지 않게) */
    playSfx('softTick');
  }
  function ntLinkSave() {
    var url = ntLinkSafe(ntDom && ntDom.linkUrl ? ntDom.linkUrl.value : '');
    if (!url) { playSfx('error'); if (ntDom && ntDom.linkUrl) { try { ntDom.linkUrl.focus(); } catch (e0) { /* 무시 */ } } return; }
    var label = ntDom && ntDom.linkLabel ? String(ntDom.linkLabel.value || '').replace(/\s+/g, ' ').trim().slice(0, 24) : '';
    var n = ntCurrentNote();
    if (!n) return;
    if (!Array.isArray(n.links)) n.links = [];
    if (ntLinkSt.id) {
      n.links.forEach(function (lk) { if (lk.id === ntLinkSt.id) { lk.url = url; lk.label = label; } });
    } else {
      if (n.links.length >= 40) { ntLinkClosePop(); return; }
      var i = n.links.length;
      n.links.push({ id: 'nl' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), url: url, label: label,
        x: Math.max(4, 10 + (i % 4) * 22), y: Math.max(2, 6 + (i % 5) * 9) });
    }
    n.updated = Date.now();
    ntLinkClosePop();
    ntPaintLinks();
    save();
    playSfx('memo');
  }
  function ntLinkDel() {
    var n = ntCurrentNote();
    if (!n || !ntLinkSt.id) { ntLinkClosePop(); return; }
    n.links = (n.links || []).filter(function (lk) { return lk.id !== ntLinkSt.id; });
    n.updated = Date.now();
    ntLinkClosePop();
    ntPaintLinks();
    save();
    playSfx('delete');
  }
  /* ---- 경량 사진 첨부 (canvas 압축 → IndexedDB, 본문엔 참조 ID만) ---- */
  var NT_PHOTO_DB = 'kerokingdom-note-media';
  var ntPhotoDbP = null;
  var ntPhotoCur = '';
  var ntPhotoSelMid = '';       /* v371 — 선택(미니메뉴 표시)된 사진 id */
  var ntPhotoCrop = null;       /* v371 — 8점 사각 크롭 상태 */
  var ntMediaPruneT = 0;
  function ntPhotoDb() {
    if (ntPhotoDbP) return ntPhotoDbP;
    ntPhotoDbP = new Promise(function (res, rej) {
      try {
        if (!window.indexedDB) { rej(new Error('no-idb')); return; }
        var rq = window.indexedDB.open(NT_PHOTO_DB, 1);
        rq.onupgradeneeded = function () { var db = rq.result; if (!db.objectStoreNames.contains('media')) db.createObjectStore('media', { keyPath: 'id' }); };
        rq.onsuccess = function () { res(rq.result); };
        rq.onerror = function () { rej(rq.error || new Error('idb')); };
      } catch (e) { rej(e); }
    });
    ntPhotoDbP.catch(function () { ntPhotoDbP = null; });
    return ntPhotoDbP;
  }
  function ntMediaPut(rec) {
    return ntPhotoDb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction('media', 'readwrite');
        tx.objectStore('media').put(rec);
        tx.oncomplete = function () { res(rec); };
        tx.onerror = function () { rej(tx.error || new Error('put')); };
      });
    });
  }
  function ntMediaGet(id) {
    return ntPhotoDb().then(function (db) {
      return new Promise(function (res, rej) {
        var rq = db.transaction('media', 'readonly').objectStore('media').get(id);
        rq.onsuccess = function () { res(rq.result || null); };
        rq.onerror = function () { rej(rq.error || new Error('get')); };
      });
    });
  }
  function ntMediaDel(id) {
    return ntPhotoDb().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction('media', 'readwrite');
        tx.objectStore('media').delete(id);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    });
  }
  /* v371 — 안 쓰는 사진 blob 정리. 단, undo 스낵샷·다른 노트·지금 화면이 아직 가리키는 id는 남겨요 (undo 유지) */
  function ntMediaRefsCollect() {
    var refs = {};
    function scan(s) {
      if (!s) return;
      var str = String(s);
      var re = /data-mid="([a-z0-9_-]+)"/gi, m;
      while ((m = re.exec(str))) refs[m[1]] = 1;
    }
    try {
      ntNotes().forEach(function (n) {
        if (!n) return;
        scan(n.html);
        (Array.isArray(n.boxes) ? n.boxes : []).forEach(function (b) { if (b) scan(b.html); });
        (Array.isArray(n.photos) ? n.photos : []).forEach(function (p) { if (p && p.id) refs[p.id] = 1; });
      });
      ntUndo.forEach(function (u) { if (u) { scan(u.html); scan(u.bj); try { (JSON.parse(u.phj || '[]') || []).forEach(function (p) { if (p && p.id) refs[p.id] = 1; }); } catch (ePhu) { /* 무시 */ } } });
      var root = ntTextRoot();
      if (root) Array.prototype.forEach.call(root.querySelectorAll('span.nt-photo'), function (sp) { var id = sp.getAttribute('data-mid'); if (id) refs[id] = 1; });
      if (ntDom && ntDom.photoLayer) Array.prototype.forEach.call(ntDom.photoLayer.querySelectorAll('span.nt-photo'), function (sp) { var id = sp.getAttribute('data-mid'); if (id) refs[id] = 1; });
      if (ntPhotoCrop && ntPhotoCrop.sp) { var cm = ntPhotoCrop.sp.getAttribute('data-mid'); if (cm) refs[cm] = 1; }
    } catch (e) { /* 무시 */ }
    return refs;
  }
  function ntMediaPruneSoon() {
    if (ntMediaPruneT) window.clearTimeout(ntMediaPruneT);
    ntMediaPruneT = window.setTimeout(function () {
      ntMediaPruneT = 0;
      try { ntFlush(); } catch (e0) { /* 무시 */ }
      var refs = ntMediaRefsCollect();
      ntPhotoDb().then(function (db) {
        return new Promise(function (res) {
          try {
            var st = db.transaction('media', 'readonly').objectStore('media');
            var rq = st.getAllKeys ? st.getAllKeys() : null;
            if (rq) {
              rq.onsuccess = function () { res(Array.isArray(rq.result) ? rq.result : []); };
              rq.onerror = function () { res([]); };
              return;
            }
            var rq2 = st.getAll();
            rq2.onsuccess = function () { res((rq2.result || []).map(function (x) { return x && x.id; }).filter(Boolean)); };
            rq2.onerror = function () { res([]); };
          } catch (e1) { res([]); }
        });
      }).then(function (keys) {
        var dead = keys.filter(function (k) { return k && !refs[k]; });
        if (!dead.length) return;
        dead.forEach(function (k) { try { ntMediaDel(k).catch(function () { /* 무시 */ }); } catch (e2) { /* 무시 */ } });
      }).catch(function () { /* 무시 */ });
    }, 400);
  }
  function ntPhotoBlobToImg(blob) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () { try { URL.revokeObjectURL(url); } catch (e0) { /* 무시 */ } resolve(img); };
      img.onerror = function () { try { URL.revokeObjectURL(url); } catch (e1) { /* 무시 */ } reject(new Error('img')); };
      img.src = url;
    });
  }
  /* v371 — 사진 위 낙서를 잘린 영역 기준 좌표로 다시 계산 */
  function ntPhotoCropStrokes(list, x0, y0, x1, y1) {
    var w = Math.max(0.0001, x1 - x0), h = Math.max(0.0001, y1 - y0);
    var out = [];
    (list || []).forEach(function (st) {
      if (!st || !Array.isArray(st.pts) || !st.pts.length) return;
      var inside = false;
      for (var i = 0; i < st.pts.length; i++) {
        var p = st.pts[i];
        if (p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1) { inside = true; break; }
      }
      if (!inside) return;
      var pts = [];
      for (var j = 0; j < st.pts.length; j++) {
        var q = st.pts[j];
        var nx = Math.max(0, Math.min(1, (q[0] - x0) / w));
        var ny = Math.max(0, Math.min(1, (q[1] - y0) / h));
        pts.push([Math.round(nx * 1000) / 1000, Math.round(ny * 1000) / 1000]);
      }
      out.push({ c: st.c, w: st.w, hl: !!st.hl, pts: pts });
    });
    return out.slice(-200);
  }
  function ntCompressImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var w = img.naturalWidth || img.width || 1, h = img.naturalHeight || img.height || 1;
          var maxW = 900;
          if (w > maxW) { h = Math.max(1, Math.round(h * maxW / w)); w = maxW; }
          var cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          var ctx = cv.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          try { URL.revokeObjectURL(url); } catch (e0) { /* 무시 */ }
          function toBlob(type) { return new Promise(function (r) { try { cv.toBlob(function (b) { r(b); }, type, 0.72); } catch (e1) { r(null); } }); }
          toBlob('image/webp').then(function (b) {
            if (b && b.type === 'image/webp') return b;
            return toBlob('image/jpeg').then(function (b2) { return b2 || toBlob('image/png'); });
          }).then(function (blob) {
            if (!blob) { reject(new Error('blob')); return; }
            resolve({ blob: blob, type: blob.type || 'image/jpeg', w: w, h: h });
          });
        } catch (e2) { reject(e2); }
      };
      img.onerror = function () { try { URL.revokeObjectURL(url); } catch (e3) { /* 무시 */ } reject(new Error('img')); };
      img.src = url;
    });
  }
  function ntPhotoInsert(w, h, mid) {
    /* v370 — 사진을 넣을 때도 에디터 포커스·키보드 없이 커서 자리에만 들어가요 (줄노트 흐름 삽입) */
    var host0 = ntTextHost(true);
    if (!host0) return null;
    var id = (typeof mid === 'string' && mid) ? mid : ('nm' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36));
    var sp = document.createElement('span');
    sp.className = 'nt-photo';
    sp.setAttribute('contenteditable', 'false');
    sp.setAttribute('data-mid', id);
    sp.setAttribute('data-w', String(w));
    sp.setAttribute('data-h', String(h));
    sp.setAttribute('data-wp', '100');
    sp.style.aspectRatio = w + ' / ' + h;
    sp.style.width = '100%';
    ntPushUndo();
    var placed = false;
    try {
      var sel = window.getSelection();
      if (sel && sel.rangeCount) {
        var r = sel.getRangeAt(0);
        if (host0.contains(r.commonAncestorContainer)) { r.collapse(false); r.insertNode(sp); placed = true; }
      }
    } catch (e) { placed = false; }
    if (!placed) host0.appendChild(sp);
    if (!sp.nextSibling) {
      var tail = document.createElement('div');
      tail.appendChild(document.createElement('br'));
      sp.parentNode.insertBefore(tail, sp.nextSibling);
    }
    return sp;
  }
  /* v377 — 자유 배치 사진(종이 위 레이어): x·y = 종이 비율 %, wp = 종이 폭 대비 % */
  function ntPhotoLayerHtml(p) {
    var w = Math.max(1, Math.round(Number(p.w) || 4)), h = Math.max(1, Math.round(Number(p.h) || 3));
    var wp = ntR1(ntClip(Number(p.wp) || 80, 4, 100));
    return '<span class="nt-photo nt-fphoto" contenteditable="false" data-mid="' + esc(p.id) + '" data-w="' + w + '" data-h="' + h + '" data-wp="' + wp + '" style="left:' + Number(p.x || 0).toFixed(1) + '%;top:' + Number(p.y || 0).toFixed(1) + '%;width:' + wp + '%;aspect-ratio:' + w + ' / ' + h + '"></span>';
  }
  function ntPaintPhotos() {
    if (!ntDom || !ntDom.photoLayer) return;
    var n = ntCurrentNote();
    var list = n ? ntPhotosOf(n) : [];
    ntDom.photoLayer.innerHTML = list.map(ntPhotoLayerHtml).join('');
    Array.prototype.forEach.call(ntDom.photoLayer.querySelectorAll('span.nt-photo'), function (sp) {
      var mid = sp.getAttribute('data-mid') || '';
      var rec = ntMediaCache[mid];
      if (rec && rec.blob) { sp.setAttribute('data-hyd', mid); ntPhotoBuildInner(sp, rec); }
    });
    try { ntHydratePhotos(); } catch (ePh0) { /* 무시 */ }
  }
  function ntPhotoAddLayer(mid, w, h) {
    var n = ntCurrentNote();
    if (!n || !ntDom || !ntDom.paper) return null;
    var list = ntPhotosOf(n);
    var wp = 80;
    var x = 8, y = 8;
    var cnt = list.length;
    /* 지금 보고 있는 화면 가운데 쯨에 놓아요 */
    try {
      var pr = ntDom.paper.getBoundingClientRect(), br = ntDom.body.getBoundingClientRect();
      if (pr.height > 0) {
        var cy = (br.top + br.height / 2 - pr.top) / pr.height * 100;
        y = ntClip(cy - 16, 0, 96);
      }
    } catch (e0) { /* 무시 */ }
    x = ntClip(x + (cnt % 3) * 5, 0, 100 - wp);
    y = ntClip(y + (cnt % 4) * 4, 0, 96);
    var rec = { id: mid, x: ntR1(x), y: ntR1(y), wp: wp, w: Math.max(1, Math.round(w) || 4), h: Math.max(1, Math.round(h) || 3) };
    list.push(rec);
    n.updated = Date.now();
    ntPaintPhotos();
    return rec;
  }
  function ntPhotoWp(sp) {
    var v = Math.round(Number(sp.getAttribute('data-wp')));
    /* v377 — 레이어 사진은 종이 폭 대비 4~100% (최소 60px 보장) */
    if (sp.classList && (sp.classList.contains('nt-fphoto') || sp.classList.contains('nt-pf'))) return (isFinite(v) && v >= 4 && v <= 100) ? v : 80;
    return (isFinite(v) && v >= 20 && v <= 100) ? v : 100;
  }
  function ntPhotoSizeCanvas(sp) {
    var cv = sp.querySelector('.nt-photo-cv');
    if (!cv) return;
    var cw = sp.clientWidth, ch = sp.clientHeight;
    if (!cw || !ch) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var pw = Math.max(1, Math.round(cw * dpr)), ph = Math.max(1, Math.round(ch * dpr));
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    ntPhotoRedraw(sp);
  }
  function ntPhotoRedraw(sp) {
    var cv = sp.querySelector('.nt-photo-cv');
    if (!cv) return;
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var cw = cv.width, ch = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    var strokes = sp.__ntStrokes || [];
    strokes.forEach(function (st) {
      if (!st || !st.pts || !st.pts.length) return;
      ctx.save();
      ctx.strokeStyle = st.c || '#1f2937';
      ctx.fillStyle = st.c || '#1f2937';
      ctx.globalAlpha = st.hl ? 0.42 : 0.95;
      ctx.lineWidth = Math.max(1, (Number(st.w) || 3) * (cw / 300));
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var sp2 = ntSmoothStrokePts(st, cw, ch);
      if (sp2.length === 1) {
        var p0 = sp2[0];
        ctx.beginPath(); ctx.arc(p0[0] * cw, p0[1] * ch, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill();
      } else {
        ntStrokeCurvePath(ctx, sp2, function (p) { return p[0] * cw; }, function (p) { return p[1] * ch; });
        ctx.stroke();
      }
      ctx.restore();
    });
  }
  function ntPhotoSaveStrokesSoon(sp) {
    var mid = sp.getAttribute('data-mid') || '';
    if (!mid) return;
    if (sp.__ntSaveT) window.clearTimeout(sp.__ntSaveT);
    sp.__ntSaveT = window.setTimeout(function () {
      sp.__ntSaveT = 0;
      var rec = sp.__ntRec;
      if (!rec) return;
      rec.strokes = (sp.__ntStrokes || []).slice(-200).map(function (st) {
        return { c: st.c, w: st.w, hl: !!st.hl, pts: (st.pts || []).map(function (q) { return [Math.round(q[0] * 1000) / 1000, Math.round(q[1] * 1000) / 1000]; }) };
      });
      try { ntMediaPut(rec).catch(function () { /* 무시 */ }); } catch (e) { /* 무시 */ }
    }, 320);
  }
  function ntPhotoToolOnPhoto() {
    var ui = ntUi();
    if (ui.tool === 'pen') return 'pen';
    if (ui.tool === 'highlighter' && ui.penMode === 'mask') return 'hl';
    if (ui.tool === 'eraser') return 'erase';
    return '';
  }
  /* ---------- v377 — 사진 꾹 눌러 자유 이동(레이어 좌표 %, 종이 자동 확장) ---------- */
  function ntCancelPhotoPress() {
    if (ntPhotoPress) {
      if (ntPhotoPress.timer) window.clearTimeout(ntPhotoPress.timer);
      ntPhotoPress = null;
    }
  }
  function ntPhotoDetachToLayer(sp) {
    var n = ntCurrentNote();
    if (!n || !ntDom || !ntDom.paper || !sp) return null;
    var mid = sp.getAttribute('data-mid') || '';
    if (!mid) return null;
    if (ntDom.photoLayer && ntDom.photoLayer.contains(sp)) return sp;
    var pr = ntDom.paper.getBoundingClientRect();
    var z = ntZoomGet() || 1;
    var rr = sp.getBoundingClientRect();
    var W = ntDom.paper.offsetWidth || 431, H = ntDom.paper.offsetHeight || 640;
    var lx = (rr.left - pr.left) / z, ly = (rr.top - pr.top) / z;
    var wp = ntR1(ntClip((rr.width / z) / W * 100, 4, 100));
    var rec = {
      id: mid, x: ntR1(ntClip(lx / W * 100, 0, 100 - wp)), y: ntR1(ntClip(ly / H * 100, 0, 98)), wp: wp,
      w: Math.max(1, Math.round(Number(sp.getAttribute('data-w')) || 4)), h: Math.max(1, Math.round(Number(sp.getAttribute('data-h')) || 3))
    };
    var oldRec = sp.__ntRec || null;
    var plist = ntPhotosOf(n);
    var found = false;
    plist.forEach(function (p) { if (p && p.id === mid) { found = true; p.x = rec.x; p.y = rec.y; p.wp = rec.wp; p.w = rec.w; p.h = rec.h; } });
    if (!found) plist.push(rec);
    if (oldRec) ntMediaCache[mid] = oldRec;
    if (sp === ntPhotoCrop || (ntPhotoCrop && ntPhotoCrop.sp === sp)) ntPhotoCrop = null;
    if (sp.parentNode) sp.parentNode.removeChild(sp);
    ntPaintPhotos();
    var nsp = ntDom.photoLayer ? ntDom.photoLayer.querySelector('span.nt-photo[data-mid="' + mid + '"]') : null;
    if (nsp && oldRec) { nsp.setAttribute('data-hyd', mid); ntPhotoBuildInner(nsp, oldRec); }
    return nsp;
  }
  /* v378 — 개체 이동(꾹 누름·드래그) 중에는 글자 선택·드래그를 통째로 막아요 */
  function ntDragGuardStart() {
    try { document.body.classList.add('nt-dragging'); } catch (eGd0) { /* 무시 */ }
    try { if (ntDom && ntDom.paper) ntDom.paper.classList.add('nt-dragging'); } catch (eGd1) { /* 무시 */ }
    try {
      var sel = window.getSelection();
      if (sel && sel.removeAllRanges) sel.removeAllRanges();
    } catch (eGd2) { /* 무시 */ }
  }
  function ntDragGuardEnd() {
    try { document.body.classList.remove('nt-dragging'); } catch (eGd3) { /* 무시 */ }
    try { if (ntDom && ntDom.paper) ntDom.paper.classList.remove('nt-dragging'); } catch (eGd4) { /* 무시 */ }
  }
  function ntPhotoDragStart(p) {
    var sp = p && p.sp;
    if (!sp || !sp.isConnected || !ntDom || !ntDom.paper) return;
    var n = ntCurrentNote();
    if (!n) return;
    try { ntPushUndo(); } catch (eU0) { /* 무시 */ }
    var lsp = ntPhotoDetachToLayer(sp);
    if (!lsp) return;
    sp = lsp;
    var mid = sp.getAttribute('data-mid') || '';
    var rec = ntPhotoRecOf(mid);
    if (!rec) return;
    var W = ntDom.paper.offsetWidth || 431;
    var d = {
      sp: sp, rec: rec, id: p.id, x0: p.x, y0: p.y, z: ntZoomGet() || 1, W: W,
      startLX: sp.offsetLeft, startLY: sp.offsetTop,
      sw: sp.offsetWidth || (W * rec.wp / 100), sh: sp.offsetHeight || (W * rec.wp / 100),
      moved: false
    };
    ntPhotoDrag = d;
    p.drag = d;
    ntPhotoPress = null;
    ntDragGuardStart();
    try { sp.classList.add('nt-photo-lift'); } catch (eL0) { /* 무시 */ }
    try { if (navigator.vibrate) navigator.vibrate(10); } catch (eV0) { /* 무시 */ }
    /* 드래그 중에는 화면에서 고르기만 해 둬요 (메니메뉴는 숨김) */
    try { ntPhotoSelect(sp); ntPhotoMenuHide(); } catch (eS0) { /* 무시 */ }
    window.addEventListener('pointermove', ntPhotoDragMoveW, { passive: false });
    window.addEventListener('pointerup', ntPhotoDragEndW);
    window.addEventListener('pointercancel', ntPhotoDragEndW);
  }
  function ntPhotoDragMoveW(e) {
    var d = ntPhotoDrag;
    if (!d || e.pointerId !== d.id) return;
    if (e.cancelable) e.preventDefault();
    var dx = (e.clientX - d.x0) / d.z, dy = (e.clientY - d.y0) / d.z;
    if (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5) d.moved = true;
    var W = d.W, paper = ntDom.paper, sp = d.sp;
    var maxLX = Math.max(0, W - d.sw);
    var curLX = ntClip(d.startLX + dx, 0, maxLX);
    var curLY = Math.max(0, d.startLY + dy);
    var H = paper.offsetHeight || ntSheet.baseH || 640;
    d.rec.x = ntR1(ntClip(curLX / W * 100, 0, 100 - d.rec.wp));
    d.rec.y = ntR1(ntClip(curLY / H * 100, 0, 100));
    sp.style.left = d.rec.x + '%';
    sp.style.top = d.rec.y + '%';
    if (curLY + d.sh + 8 > H) {
      try { ntExpandFreePaper(false); } catch (eE1) { /* 무시 */ }
      H = paper.offsetHeight || H;
      d.rec.y = ntR1(ntClip(curLY / H * 100, 0, 100));
      sp.style.top = d.rec.y + '%';
    }
    ntPhotoMenuHide();
  }
  function ntPhotoDragEndW(e) {
    var d = ntPhotoDrag;
    if (!d || e.pointerId !== d.id) return;
    ntPhotoDrag = null;
    ntDragGuardEnd();
    window.removeEventListener('pointermove', ntPhotoDragMoveW);
    window.removeEventListener('pointerup', ntPhotoDragEndW);
    window.removeEventListener('pointercancel', ntPhotoDragEndW);
    try { d.sp.classList.remove('nt-photo-lift'); } catch (eL1) { /* 무시 */ }
    d.sp.__ntClickSkip = Date.now();
    if (ntPhotoPress && ntPhotoPress.drag === d) ntPhotoPress = null;
    var n = ntCurrentNote();
    if (n) n.updated = Date.now();
    try { ntExpandFreePaper(true); } catch (eE2) { /* 무시 */ }
    try { save(); } catch (eS2) { /* 무시 */ }
    try { ntAfterEdit(); } catch (eA2) { /* 무시 */ }
    try { ntPhotoMenuShow(d.sp, true); } catch (eM2) { /* 무시 */ }
    if (d.moved) playSfx('softTick');
  }
  function ntPhotoBind(sp) {
    if (sp.__ntBound) return;
    sp.__ntBound = true;
    var cv = sp.querySelector('.nt-photo-cv');
    var hd = sp.querySelector('.nt-photo-hd');
    if (cv) {
      var drag = null;
      function localPt(e) {
        var r = cv.getBoundingClientRect();
        return [Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width))), Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)))];
      }
      cv.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        if (ntPhotoCrop) return; /* 크롭 중에는 사진 위에 낙서하지 않아요 */
        if (e.pointerType === 'mouse' && e.button > 0) return;
        var mode = ntPhotoToolOnPhoto();
        var mid = sp.getAttribute('data-mid') || '';
        /* v377 — 글자(T)·기타 모드 또는 사진이 선택된 상태에서 꾹 누르면 이동 모드 */
        var canHold = (mode === '') || (ntPhotoSelMid === mid);
        if (canHold) {
          ntCancelPhotoPress();
          var press = { id: e.pointerId, sp: sp, x: e.clientX, y: e.clientY, long: false, timer: 0, drag: null };
          press.timer = window.setTimeout(function () {
            if (ntPhotoPress !== press) return;
            press.timer = 0;
            if (drag) {
              if (drag.mode === 'draw' && !drag.moved) { try { sp.__ntStrokes.splice(drag.idx, 1); ntPhotoRedraw(sp); } catch (eD0) { /* 무시 */ } drag = null; }
              else if (drag.mode === 'erase' && !drag.changed) drag = null;
              else return; /* 이미 그리고 있어요 */
            }
            press.long = true;
            try { ntPhotoDragStart(press); } catch (eL2) { /* 무시 */ }
          }, 300);
          ntPhotoPress = press;
        }
        if (!mode) return; /* 글자(T) 모드에서 톡 탭 = 사진 선택 (click에서 처리) */
        e.preventDefault();
        var ui = ntUi();
        var pt = localPt(e);
        if (mode === 'erase') {
          drag = { id: e.pointerId, mode: 'erase', last: pt, changed: false };
        } else {
          var isHl = mode === 'hl';
          var key = isHl ? (ui.hlColor || 'yellow') : (ui.penColor || 'black');
          var col = isHl ? ntHlHex(key) : ntPenHex(key);
          var pw = Number(ui.penWidth) || 3;
          if (!Array.isArray(sp.__ntStrokes)) sp.__ntStrokes = [];
          var st = { c: col, w: isHl ? Math.max(10, pw * 4) : pw * 2, hl: isHl, pts: [pt] };
          sp.__ntStrokes.push(st);
          drag = { id: e.pointerId, mode: 'draw', stroke: st, moved: false, x0: e.clientX, y0: e.clientY, idx: sp.__ntStrokes.length - 1 };
          ntPhotoRedraw(sp);
        }
        try { cv.setPointerCapture(e.pointerId); } catch (eC) { /* 무시 */ }
      });
      cv.addEventListener('pointermove', function (e) {
        if (ntPhotoPress && ntPhotoPress.id === e.pointerId) {
          if (ntPhotoPress.long) return; /* 이동은 window에서 처리 */
          if (Math.abs(e.clientX - ntPhotoPress.x) > 8 || Math.abs(e.clientY - ntPhotoPress.y) > 8) ntCancelPhotoPress();
        }
        if (!drag || e.pointerId !== drag.id) return;
        e.preventDefault(); e.stopPropagation();
        var pt = localPt(e);
        if (drag.mode === 'erase') {
          var arr = sp.__ntStrokes || [];
          var before = arr.length;
          var cw = sp.clientWidth || 300, ch = sp.clientHeight || 200;
          var thr = Math.max(10, (Number(ntUi().penWidth) || 3) * 4);
          var kept = arr.filter(function (st) {
            if (!st || !st.pts) return false;
            return !st.pts.some(function (q) {
              var dx = (q[0] - pt[0]) * cw, dy = (q[1] - pt[1]) * ch;
              return dx * dx + dy * dy <= thr * thr;
            });
          });
          if (kept.length !== before) { sp.__ntStrokes = kept; ntPhotoRedraw(sp); drag.changed = true; }
        } else {
          if (!drag.moved && (Math.abs(e.clientX - drag.x0) > 3 || Math.abs(e.clientY - drag.y0) > 3)) drag.moved = true;
          drag.stroke.pts.push(pt);
          ntPhotoRedraw(sp);
        }
      });
      function endDrag(e) {
        if (!drag || e.pointerId !== drag.id) return;
        e.stopPropagation();
        var d = drag; drag = null;
        try { cv.releasePointerCapture(e.pointerId); } catch (eR) { /* 무시 */ }
        if (d.mode === 'erase') { if (d.changed) { ntPhotoSaveStrokesSoon(sp); playSfx('softTick'); } return; }
        if (!d.moved) {
          /* v371 — 톡 탭(그리지 않음) = 사진 선택 → 미니메뉴(자르기·정렬·삭제). 키보드는 올라오지 않아요 */
          sp.__ntStrokes.splice(d.idx, 1);
          ntPhotoRedraw(sp);
          sp.__ntClickSkip = Date.now();
          ntPhotoTap(sp);
          return;
        }
        ntPhotoSaveStrokesSoon(sp);
        playSfx('marker');
      }
      cv.addEventListener('pointerup', function (e) {
        if (ntPhotoPress && ntPhotoPress.id === e.pointerId) {
          if (ntPhotoPress.timer) window.clearTimeout(ntPhotoPress.timer);
          if (ntPhotoPress.long) return; /* window의 ntPhotoDragEndW가 마무리 */
          ntPhotoPress = null;
        }
        endDrag(e);
      });
      cv.addEventListener('pointercancel', function (e) {
        if (ntPhotoPress && ntPhotoPress.id === e.pointerId) ntCancelPhotoPress();
        if (!drag || e.pointerId !== drag.id) return;
        if (drag.mode === 'draw' && !drag.moved) { sp.__ntStrokes.splice(drag.idx, 1); ntPhotoRedraw(sp); }
        drag = null;
      });
      cv.addEventListener('click', function (e) {
        e.stopPropagation(); e.preventDefault();
        if (ntPhotoCrop) return;
        if (Date.now() - ntPinchEndAt < 500) return;
        if (Date.now() - (sp.__ntClickSkip || 0) < 600) return; /* 펜·이동 모드 톡 탭은 이미 처리 */
        ntPhotoTap(sp);
      });
    }
    if (hd) {
      var rd = null;
      hd.addEventListener('pointerdown', function (e) {
        e.stopPropagation(); e.preventDefault();
        if (e.pointerType === 'mouse' && e.button > 0) return;
        if (ntPhotoCrop) return;
        rd = { id: e.pointerId };
        try { hd.setPointerCapture(e.pointerId); } catch (eH) { /* 무시 */ }
      });
      hd.addEventListener('pointermove', function (e) {
        if (!rd || e.pointerId !== rd.id || !ntDom || !ntDom.paper) return;
        e.stopPropagation(); e.preventDefault();
        var pwrap = sp.parentElement || ntDom.ed;
        var er = pwrap.getBoundingClientRect();
        var isF = sp.classList && sp.classList.contains('nt-fphoto');
        var minWp = isF ? Math.max(4, Math.round(60 / (ntDom.paper.offsetWidth || 431) * 1000) / 10) : 20;
        var wp = Math.round((e.clientX - er.left) / Math.max(1, er.width) * 1000) / 10;
        wp = Math.max(minWp, Math.min(100, wp));
        sp.setAttribute('data-wp', String(wp));
        sp.style.width = wp + '%';
        ntPhotoSizeCanvas(sp);
        if (ntPhotoSelMid === (sp.getAttribute('data-mid') || '')) ntPhotoMenuShow(sp, true);
      });
      function endResize(e) {
        if (!rd || e.pointerId !== rd.id) return;
        e.stopPropagation();
        rd = null;
        ntPhotoSizeCanvas(sp);
        if (sp.classList && sp.classList.contains('nt-fphoto')) {
          var rec = ntPhotoRecOf(sp.getAttribute('data-mid') || '');
          if (rec) {
            rec.wp = ntR1(ntClip(Number(sp.getAttribute('data-wp')) || rec.wp, 4, 100));
            rec.x = ntR1(ntClip(rec.x, 0, 100 - rec.wp));
            sp.style.left = rec.x + '%';
          }
          try { ntExpandFreePaper(false); } catch (eEr) { /* 무시 */ }
          try { save(); } catch (eSr) { /* 무시 */ }
        }
        try { ntAfterEdit(); } catch (eH2) { /* 무시 */ }
        if (ntPhotoSelMid === (sp.getAttribute('data-mid') || '')) ntPhotoMenuShow(sp, true);
        playSfx('softTick');
      }
      hd.addEventListener('pointerup', endResize);
      hd.addEventListener('pointercancel', function (e) { if (rd && e.pointerId === rd.id) rd = null; });
      hd.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); });
    }
  }
  function ntResizePhotoCanvases() {
    var rp = ntTextRoot();
    if (!rp) return;
    Array.prototype.forEach.call(rp.querySelectorAll('span.nt-photo'), function (sp) { ntPhotoSizeCanvas(sp); });
  }
  function ntPhotoBuildInner(sp, rec) {
    sp.innerHTML = '';
    sp.__ntBound = false;
    var cv = document.createElement('canvas');
    cv.className = 'nt-photo-cv'; cv.setAttribute('aria-hidden', 'true');
    var hd = document.createElement('span');
    hd.className = 'nt-photo-hd'; hd.setAttribute('aria-hidden', 'true');
    if (rec && rec.blob) {
      var img = document.createElement('img');
      img.src = URL.createObjectURL(rec.blob); img.alt = '';
      sp.appendChild(img);
      sp.classList.remove('ph-miss');
      sp.__ntRec = rec;
      sp.__ntStrokes = Array.isArray(rec.strokes) ? rec.strokes.slice() : [];
    } else {
      sp.classList.add('ph-miss');
      sp.__ntRec = null;
      sp.__ntStrokes = [];
    }
    sp.appendChild(cv);
    sp.appendChild(hd);
    ntPhotoBind(sp);
    ntPhotoSizeCanvas(sp);
  }
  function ntHydratePhotos() {
    if (!ntDom || !ntDom.paper) return;
    var rph = ntDom.paper;
    var list = Array.prototype.slice.call(rph.querySelectorAll('span.nt-photo'));
    list.forEach(function (sp) {
      var mid = sp.getAttribute('data-mid') || '';
      if (!mid) return;
      var w = Number(sp.getAttribute('data-w')) || 4, h = Number(sp.getAttribute('data-h')) || 3;
      sp.style.aspectRatio = w + ' / ' + h;
      if (!(sp.classList && sp.classList.contains('nt-fphoto'))) sp.style.width = ntPhotoWp(sp) + '%';
      if (sp.getAttribute('data-hyd') === mid) { ntPhotoSizeCanvas(sp); return; }
      var rec0 = ntMediaCache[mid];
      if (rec0 && rec0.blob) { sp.setAttribute('data-hyd', mid); ntPhotoBuildInner(sp, rec0); return; }
      sp.setAttribute('data-hyd', mid);
      ntMediaGet(mid).then(function (rec) {
        if (rec) ntMediaCache[mid] = rec;
        if (sp.getAttribute('data-mid') !== mid) return;
        ntPhotoBuildInner(sp, rec);
        try { ntExpandFreePaper(false); } catch (eEx) { /* 무시 */ }
      }).catch(function () {
        ntPhotoBuildInner(sp, null);
      });
    });
  }
  function ntPhotoHandleFile(file) {
    if (!file || !/^image\//.test(file.type || '')) return;
    playSfx('start');
    ntPhotoDeselect();
    ntCompressImage(file).then(function (c) {
      var mid = 'nm' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
      var rec = { id: mid, blob: c.blob, type: c.type, w: c.w, h: c.h, created: Date.now() };
      return ntMediaPut(rec).then(function () {
        ntMediaCache[mid] = rec;
        var n = ntCurrentNote();
        if (!n) throw new Error('no-note');
        ntPushUndo();
        if (ntPhotoLayerPaper(n)) {
          ntPhotoAddLayer(mid, c.w, c.h);
        } else {
          var sp = ntPhotoInsert(c.w, c.h, mid);
          if (sp) ntHydratePhotos();
        }
        try { ntAfterEdit(); } catch (eA0) { /* 무시 */ }
        try { ntExpandFreePaper(false); } catch (eE0) { /* 무시 */ }
        try { save(); } catch (eS0) { /* 무시 */ }
        playSfx('done');
      });
    }).catch(function () { playSfx('error'); });
  }
  function ntPhotoOpen(id) {
    if (!ntDom || !ntDom.photoBox || !id) return;
    ntPhotoCur = id;
    ntDom.photoBox.hidden = false;
    if (ntDom.photoImg) ntDom.photoImg.innerHTML = '';
    ntMediaGet(id).then(function (rec) {
      if (ntPhotoCur !== id || !ntDom.photoImg) return;
      if (rec && rec.blob) {
        var img = document.createElement('img');
        img.src = URL.createObjectURL(rec.blob);
        img.alt = '';
        ntDom.photoImg.innerHTML = '';
        ntDom.photoImg.appendChild(img);
      } else if (ntDom.photoImg) {
        ntDom.photoImg.innerHTML = '<div class="nt-pb-miss">🖼</div>';
      }
    }).catch(function () { if (ntDom && ntDom.photoImg) ntDom.photoImg.innerHTML = '<div class="nt-pb-miss">🖼</div>'; });
  }
  function ntPhotoClose() {
    ntPhotoCur = '';
    if (ntDom && ntDom.photoBox) ntDom.photoBox.hidden = true;
    if (ntDom && ntDom.photoImg) ntDom.photoImg.innerHTML = '';
  }
  function ntPhotoDel() {
    var id = ntPhotoCur;
    ntPhotoClose();
    var rpd = ntTextRoot();
    if (!id || !rpd) return;
    var sp = null;
    Array.prototype.forEach.call(rpd.querySelectorAll('span.nt-photo'), function (x) { if (x.getAttribute('data-mid') === id) sp = x; });
    if (sp && sp.parentNode) {
      ntPushUndo();
      sp.parentNode.removeChild(sp);
      ntCleanMarks();
      ntAfterEdit();
    }
    ntMediaDel(id).catch(function () { /* 무시 */ });
    playSfx('delete');
  }

  /* ---------- v371 — 굿노트 스타일 사진 선택 미니메뉴(자르기·정렬·삭제) + 8점 사각 크롭 ----------
     평소(비선택)에는 점선 테두리·핸들·미니메뉴 전부 숨김(순수 사진). 사진을 톡 탭했을 때만 선택 도구가 보여요. */
  var NT_AL_SVG = {
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 11h10M4 16h13M4 20h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    center: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 11h10M6 16h12M8 20h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M10 11h10M7 16h13M12 20h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  function ntPhotoAlignOf(sp) {
    var a = sp && sp.getAttribute ? sp.getAttribute('data-al') : '';
    return (a === 'center' || a === 'right') ? a : 'left';
  }
  function ntPhotoSelSpan() {
    if (!ntPhotoSelMid) return null;
    var root = (ntDom && ntDom.paper) ? ntDom.paper : ntTextRoot();
    if (!root) return null;
    var list = root.querySelectorAll('span.nt-photo');
    for (var i = 0; i < list.length; i++) if (list[i].getAttribute('data-mid') === ntPhotoSelMid) return list[i];
    return null;
  }
  function ntPhotoDeselect() {
    ntPhotoCrop = null;
    if (ntDom && ntDom.cropLayer) { ntDom.cropLayer.hidden = true; ntDom.cropLayer.setAttribute('aria-hidden', 'true'); }
    if (ntDom && ntDom.wing) { try { ntDom.wing.classList.remove('nt-cropping'); } catch (e0) { /* 무시 */ } }
    ntPhotoSelMid = '';
    if (ntDom && ntDom.photoMenu) { ntDom.photoMenu.hidden = true; ntDom.photoMenu.removeAttribute('data-mid'); }
    var root = (ntDom && ntDom.paper) ? ntDom.paper : ntTextRoot();
    if (root) Array.prototype.forEach.call(root.querySelectorAll('span.nt-photo.nt-photo-sel'), function (x) { x.classList.remove('nt-photo-sel'); });
  }
  function ntPhotoMenuPaint(sp) {
    if (!ntDom || !ntDom.photoMenu || !sp) return;
    var al = ntPhotoAlignOf(sp);
    var ic = ntDom.photoMenu.querySelector('.nt-pm-al');
    if (ic) ic.innerHTML = NT_AL_SVG[al] || NT_AL_SVG.left;
    var ab = ntDom.photoMenu.querySelector('[data-nt="photo-align"]');
    if (ab) ab.setAttribute('aria-label', '정렬 (' + ({ left: '왼쪽', center: '가운데', right: '오른쪽' }[al] || '왼쪽') + ')');
  }
  function ntPhotoMenuShow(sp, noPaint) {
    var m = ntDom && ntDom.photoMenu;
    if (!m || !sp) return;
    m.hidden = false;
    m.setAttribute('data-mid', sp.getAttribute('data-mid') || '');
    if (!noPaint) ntPhotoMenuPaint(sp);
    var r = sp.getBoundingClientRect();
    var w = m.offsetWidth || 170, h = m.offsetHeight || 40;
    var left = r.left + r.width / 2 - w / 2;
    left = Math.max(6, Math.min(window.innerWidth - w - 6, left));
    var top = r.top - h - 8;
    if (top < 6) top = Math.min(window.innerHeight - h - 6, r.bottom + 8);
    m.style.left = Math.round(left) + 'px';
    m.style.top = Math.round(top) + 'px';
  }
  function ntPhotoMenuHide() {
    if (ntDom && ntDom.photoMenu) ntDom.photoMenu.hidden = true;
  }
  function ntPhotoReposition() {
    if (ntPhotoCrop) { ntPhotoCropPaint(); return; }
    if (ntPhotoSelMid) { var sp = ntPhotoSelSpan(); if (sp) ntPhotoMenuShow(sp, true); else ntPhotoDeselect(); }
  }
  function ntPhotoSelect(sp) {
    if (!sp) return;
    var mid = sp.getAttribute('data-mid') || '';
    if (!mid) return;
    if (ntPhotoCrop) { ntPhotoCrop = null; if (ntDom && ntDom.cropLayer) ntDom.cropLayer.hidden = true; if (ntDom && ntDom.wing) { try { ntDom.wing.classList.remove('nt-cropping'); } catch (e0) { /* 무시 */ } } }
    var prev = ntPhotoSelSpan();
    if (prev && prev !== sp) prev.classList.remove('nt-photo-sel');
    try { if (ntStampSel) { ntStampSel = ''; try { ntPaintStamps(); } catch (eSt) { /* 무시 */ } } } catch (e1) { /* 무시 */ }
    try { if (ntSelectedPostit()) { ntCommitPostitEdit(); ntPostitSel = ''; ntPaintPostits(); } } catch (ePi1) { /* 무시 */ }
    try { if (ntBoxSelId || ntBoxEditId) { ntBoxDeselectAll(false); } } catch (eBx1) { /* 무시 */ }
    ntPhotoSelMid = mid;
    sp.classList.add('nt-photo-sel');
    try { ntBlurEditing(); } catch (e2) { /* 무시 */ }
    try { var sel = window.getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges(); } catch (e3) { /* 무시 */ }
    ntPhotoMenuShow(sp);
    playSfx('softTick');
  }
  function ntPhotoTap(sp) {
    if (!sp) return;
    var mid = sp.getAttribute('data-mid') || '';
    if (!mid) return;
    if (ntPhotoSelMid === mid && !ntPhotoCrop) { ntPhotoDeselect(); return; }
    ntPhotoSelect(sp);
  }
  function ntPhotoAlignCycle() {
    var sp = ntPhotoSelSpan();
    if (!sp) return;
    var cur = ntPhotoAlignOf(sp);
    var next = cur === 'left' ? 'center' : (cur === 'center' ? 'right' : 'left');
    sp.setAttribute('data-al', next);
    try { ntAfterEdit(); } catch (e0) { /* 무시 */ }
    ntPhotoMenuPaint(sp);
    ntPhotoMenuShow(sp, true);
    playSfx('softTick');
  }
  function ntPhotoDelSel() {
    var sp = ntPhotoSelSpan();
    if (!sp && ntPhotoCrop && ntPhotoCrop.sp) sp = ntPhotoCrop.sp;
    if (!sp || !sp.parentNode) { ntPhotoDeselect(); return; }
    try { ntPushUndo(); } catch (e0) { /* 무시 */ }
    var wasLayer = !!(ntDom && ntDom.photoLayer && ntDom.photoLayer.contains(sp));
    var mid = sp.getAttribute('data-mid') || '';
    try { sp.parentNode.removeChild(sp); } catch (e1) { /* 무시 */ }
    if (wasLayer && mid) {
      var nn = ntCurrentNote();
      if (nn) nn.photos = ntPhotosOf(nn).filter(function (p) { return p && p.id !== mid; });
      try { ntPaintPhotos(); } catch (ePl1) { /* 무시 */ }
    }
    try { ntCleanMarks(); } catch (e2) { /* 무시 */ }
    ntPhotoDeselect();
    try { ntAfterEdit(); } catch (e3) { /* 무시 */ }
    try { ntExpandFreePaper(true); } catch (eEx1) { /* 무시 */ }
    playSfx('delete');
    ntMediaPruneSoon();
  }
  function ntPhotoCropStart() {
    var sp = ntPhotoSelSpan();
    if (!sp || !ntDom || !ntDom.cropLayer) return;
    ntPhotoMenuHide();
    ntPhotoCrop = { sp: sp, x0: 0, y0: 0, x1: 1, y1: 1, drag: null };
    if (ntDom.wing) { try { ntDom.wing.classList.add('nt-cropping'); } catch (e0) { /* 무시 */ } }
    ntDom.cropLayer.hidden = false;
    ntDom.cropLayer.setAttribute('aria-hidden', 'false');
    try { ntBlurEditing(); } catch (e1) { /* 무시 */ }
    ntPhotoCropPaint();
    playSfx('softTick');
  }
  function ntPhotoCropPaint() {
    var c = ntPhotoCrop;
    if (!c || !ntDom || !ntDom.cropLayer) return;
    var sp = c.sp;
    if (!sp || !sp.isConnected) { ntPhotoDeselect(); return; }
    var r = sp.getBoundingClientRect();
    var dim = ntDom.cropDim, rc = ntDom.cropRect, bar = ntDom.cropBar;
    if (!dim || !rc || !bar) return;
    function px(v) { return (Math.round(v * 10) / 10) + 'px'; }
    dim.style.left = px(r.left); dim.style.top = px(r.top);
    dim.style.width = px(r.width); dim.style.height = px(r.height);
    var L = r.left + c.x0 * r.width, T = r.top + c.y0 * r.height;
    var R = r.left + c.x1 * r.width, B = r.top + c.y1 * r.height;
    if (ntDom.cropSh) {
      var sh = ntDom.cropSh;
      if (sh.t) { sh.t.style.left = '0px'; sh.t.style.top = '0px'; sh.t.style.width = '100%'; sh.t.style.height = px(Math.max(0, T - r.top)); }
      if (sh.b) { sh.b.style.left = '0px'; sh.b.style.top = px(B - r.top); sh.b.style.width = '100%'; sh.b.style.height = px(Math.max(0, r.bottom - B)); }
      if (sh.l) { sh.l.style.left = '0px'; sh.l.style.top = px(Math.max(0, T - r.top)); sh.l.style.width = px(Math.max(0, L - r.left)); sh.l.style.height = px(Math.max(0, B - T)); }
      if (sh.r) { sh.r.style.left = px(R - r.left); sh.r.style.top = px(Math.max(0, T - r.top)); sh.r.style.width = px(Math.max(0, r.right - R)); sh.r.style.height = px(Math.max(0, B - T)); }
    }
    rc.style.left = px(L); rc.style.top = px(T);
    rc.style.width = px(Math.max(0, R - L)); rc.style.height = px(Math.max(0, B - T));
    var bw = bar.offsetWidth || 130, bh = bar.offsetHeight || 38;
    var bx = (L + R) / 2 - bw / 2;
    bx = Math.max(8, Math.min(window.innerWidth - bw - 8, bx));
    var by = T - bh - 10;
    if (by < 6) by = Math.min(window.innerHeight - bh - 6, B + 10);
    bar.style.left = Math.round(bx) + 'px'; bar.style.top = Math.round(by) + 'px';
  }
  function ntPhotoCropDown(e) {
    var c = ntPhotoCrop;
    if (!c) return;
    var t = e.target;
    if (!t || !t.closest) return;
    var h = t.closest('.nt-crop-h');
    if (!h) {
      /* 크롭 영역 바깥(어둡게 가린 사진 부분)을 톡 탭하면 취소 */
      if (t.closest('#nt-crop-dim')) { e.preventDefault(); ntPhotoDeselect(); }
      return;
    }
    if (e.pointerType === 'mouse' && e.button > 0) return;
    e.preventDefault(); e.stopPropagation();
    c.drag = { id: e.pointerId, h: h.getAttribute('data-h') || '', x0: e.clientX, y0: e.clientY, r: c.sp.getBoundingClientRect(), cx0: c.x0, cy0: c.y0, cx1: c.x1, cy1: c.y1 };
    try { ntDom.cropLayer.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  }
  function ntPhotoCropMove(e) {
    var c = ntPhotoCrop;
    if (!c || !c.drag || e.pointerId !== c.drag.id) return;
    e.preventDefault();
    var d = c.drag;
    var rw = Math.max(1, d.r.width), rh = Math.max(1, d.r.height);
    var dx = (e.clientX - d.x0) / rw, dy = (e.clientY - d.y0) / rh;
    var minX = Math.max(0.08, Math.min(0.5, 26 / rw));
    var minY = Math.max(0.08, Math.min(0.5, 26 / rh));
    var x0 = d.cx0, y0 = d.cy0, x1 = d.cx1, y1 = d.cy1, hn = d.h;
    if (hn.indexOf('w') >= 0) x0 = Math.max(0, Math.min(x1 - minX, d.cx0 + dx));
    if (hn.indexOf('e') >= 0) x1 = Math.min(1, Math.max(x0 + minX, d.cx1 + dx));
    if (hn.indexOf('n') >= 0) y0 = Math.max(0, Math.min(y1 - minY, d.cy0 + dy));
    if (hn.indexOf('s') >= 0) y1 = Math.min(1, Math.max(y0 + minY, d.cy1 + dy));
    c.x0 = x0; c.y0 = y0; c.x1 = x1; c.y1 = y1;
    ntPhotoCropPaint();
  }
  function ntPhotoCropUp(e) {
    var c = ntPhotoCrop;
    if (!c || !c.drag || e.pointerId !== c.drag.id) return;
    c.drag = null;
    try { ntDom.cropLayer.releasePointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  }
  function ntPhotoCropCancel() { ntPhotoDeselect(); }
  function ntPhotoCropOk() {
    var c = ntPhotoCrop;
    if (!c || !c.sp) { ntPhotoDeselect(); return; }
    var sp = c.sp;
    var x0 = c.x0, y0 = c.y0, x1 = c.x1, y1 = c.y1;
    var rec = sp.__ntRec;
    var full = (x1 - x0) >= 0.995 && (y1 - y0) >= 0.995;
    ntPhotoCrop = null;
    ntPhotoMenuHide();
    if (ntDom && ntDom.cropLayer) ntDom.cropLayer.hidden = true;
    if (ntDom && ntDom.wing) { try { ntDom.wing.classList.remove('nt-cropping'); } catch (e0) { /* 무시 */ } }
    if (full || !rec || !rec.blob) { ntPhotoDeselect(); return; }
    ntPhotoBlobToImg(rec.blob).then(function (img) {
      var iw = img.naturalWidth || img.width || rec.w || 1;
      var ih = img.naturalHeight || img.height || rec.h || 1;
      var sx = Math.max(0, Math.round(x0 * iw)), sy = Math.max(0, Math.round(y0 * ih));
      var sw = Math.max(1, Math.round((x1 - x0) * iw)), sh = Math.max(1, Math.round((y1 - y0) * ih));
      if (sx + sw > iw) sw = Math.max(1, iw - sx);
      if (sy + sh > ih) sh = Math.max(1, ih - sy);
      var cv = document.createElement('canvas');
      cv.width = sw; cv.height = sh;
      var c2 = cv.getContext('2d');
      if (!c2) throw new Error('ctx');
      c2.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      function toBlob(type, q) {
        return new Promise(function (r) { try { cv.toBlob(function (b) { r(b); }, type, q); } catch (e) { r(null); } });
      }
      return toBlob('image/webp', 0.74).then(function (b) {
        if (b && b.type === 'image/webp') return b;
        return toBlob('image/jpeg', 0.76).then(function (b2) { return b2 || toBlob('image/png', 1); });
      }).then(function (blob) {
        if (!blob) throw new Error('blob');
        var newId = 'nm' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
        var newStrokes = ntPhotoCropStrokes(sp.__ntStrokes || [], x0, y0, x1, y1);
        var nr = { id: newId, blob: blob, type: blob.type || 'image/webp', w: sw, h: sh, strokes: newStrokes, created: Date.now() };
        return ntMediaPut(nr).then(function () {
          ntMediaCache[newId] = nr;
          /* undo 스낵샷은 사진을 바꾸기 전에 (옛 mid를 가리켜서 undo하면 원본 복원) */
          try { ntPushUndo(); } catch (e1) { /* 무시 */ }
          var isFL = !!(ntDom && ntDom.photoLayer && ntDom.photoLayer.contains(sp));
          if (isFL) {
            var pn = ntCurrentNote();
            var oldMid0 = sp.getAttribute('data-mid') || '';
            if (pn) ntPhotosOf(pn).forEach(function (p) { if (p && p.id === oldMid0) { p.id = newId; p.w = sw; p.h = sh; p.wp = Math.min(100, ntR1((sp.offsetWidth || 200) / (ntDom.paper.offsetWidth || 431) * 100)); } });
          }
          var oldUrl = '';
          var oimg = sp.querySelector('img');
          if (oimg && String(oimg.src || '').indexOf('blob:') === 0) oldUrl = oimg.src;
          sp.setAttribute('data-mid', newId);
          sp.setAttribute('data-w', String(sw));
          sp.setAttribute('data-h', String(sh));
          sp.style.aspectRatio = sw + ' / ' + sh;
          sp.setAttribute('data-hyd', newId);
          ntPhotoBuildInner(sp, nr);
          if (oldUrl) { try { URL.revokeObjectURL(oldUrl); } catch (e2) { /* 무시 */ } }
          ntPhotoDeselect();
          try { ntAfterEdit(); } catch (e3) { /* 무시 */ }
          playSfx('done');
          ntMediaPruneSoon();
        });
      });
    }).catch(function () { ntPhotoDeselect(); playSfx('error'); });
  }
  function ntPhotoDocDown(e) {
    if (!ntDom || wingNow() !== 'note') return;
    if (!ntPhotoSelMid && !ntPhotoCrop) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#nt-photo-menu') || t.closest('#nt-crop-layer') || t.closest('span.nt-photo')) return;
    ntPhotoDeselect();
  }
  function ntOnNotePaste(e) {
    try {
      if (wingNow() !== 'note' || !ntDom) return;
      if (ntq.open) return;
      if (ntDom.drawer && !ntDom.drawer.hidden) return;
      var cd = e.clipboardData || window.clipboardData;
      if (!cd) return;
      var file = null;
      var items = cd.items ? Array.prototype.slice.call(cd.items) : [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it && /^image\//.test(it.type || '')) {
          try { file = it.getAsFile ? it.getAsFile() : null; } catch (e0) { file = null; }
          if (file) break;
        }
      }
      if (!file && cd.files && cd.files.length) {
        for (var j = 0; j < cd.files.length; j++) {
          if (cd.files[j] && /^image\//.test(cd.files[j].type || '')) { file = cd.files[j]; break; }
        }
      }
      if (!file) return; /* 이미지가 아니면 일반 붙여넣기 그대로 통과 */
      e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      ntPhotoHandleFile(file);
    } catch (err) { /* 무시 */ }
  }

  /* ---------- 무지 속지 — 탭한 자리에 글자 박스 (2026-12-27 v367) · v370 칸 속지 3종(코넬식·4칸·6칸) ---------- */
  function ntPlainNow() {
    var n = ntCurrentNote();
    return !!(n && NT_BOX_PAPERS.indexOf(n.paper) >= 0);
  }
  function ntFreeBoxNow() {
    var n = ntCurrentNote();
    return !!(n && NT_FREE_PAPERS.indexOf(n.paper) >= 0);
  }
  /* v377 — 자유 배치 사진 목록 (도트·모눈·무지·칸 속지는 사진 레이어, 줄노트는 흐름 안에 넣고 꾹 누르면 레이어로 꺼내요) */
  function ntPhotosOf(n) {
    if (!n) return [];
    if (!Array.isArray(n.photos)) n.photos = [];
    return n.photos;
  }
  function ntPhotoRecOf(mid) {
    var n = ntCurrentNote();
    if (!n || !mid) return null;
    var out = null;
    ntPhotosOf(n).forEach(function (p) { if (p && p.id === mid) out = p; });
    return out;
  }
  function ntPhotoLayerPaper(n) { return !!(n && (NT_FREE_PAPERS.indexOf(n.paper) >= 0 || NT_CELLS[n.paper])); }
  function ntClip(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ntR1(v) { return Math.round(v * 10) / 10; }
  /* v377 — 자유 배치 요소(글자박스·사진·포스트잇·스탬프·링크)가 종이 밖으로 잘리지 않게 종이 세로 길이를 자동으로 늘려요.
     종이가 늘거나 줄어도 다른 요소는 화면상 같은 px 자리를 지키도록 y%를 다시 계산해요. */
  function ntExpandFreePaper(allowShrink) {
    if (ntExpanding || !ntDom || !ntDom.paper) return;
    var n = ntCurrentNote();
    if (!n || NT_CELLS[n.paper]) return;
    var paper = ntDom.paper;
    var free = NT_FREE_PAPERS.indexOf(n.paper) >= 0;
    if (!free && !ntDom.ed) return;
    var baseH0 = ntSheet.baseH || 0;
    if (!baseH0) return;
    var actualH0 = paper.offsetHeight || 0;
    if (!actualH0) return;
    var boxes = [], photos = [], postits = [], stamps = [], links = [];
    var maxB = 0, H = 0, k = 1;
    function measure() {
      var actualH = paper.offsetHeight || 0;
      var baseH = ntSheet.baseH || baseH0;
      H = Math.max(actualH, baseH);
      k = (actualH > 0) ? (H / actualH) : 1;
      maxB = 0;
      boxes.length = 0; photos.length = 0; postits.length = 0; stamps.length = 0; links.length = 0;
      if (free && ntDom.boxes) {
        Array.prototype.forEach.call(ntDom.boxes.querySelectorAll('.nt-box'), function (el) {
          var top = el.offsetTop * k;
          boxes.push({ el: el, top: top, h: el.offsetHeight, id: el.getAttribute('data-id') || '' });
          maxB = Math.max(maxB, top + el.offsetHeight);
        });
      }
      var ly = ntDom.photoLayer;
      if (ly) {
        Array.prototype.forEach.call(ly.querySelectorAll('span.nt-photo'), function (el) {
          var mid = el.getAttribute('data-mid') || '';
          var rec = ntPhotoRecOf(mid);
          if (!rec) return;
          var top = el.offsetTop * k;
          photos.push({ el: el, rec: rec, top: top, h: el.offsetHeight });
          maxB = Math.max(maxB, top + el.offsetHeight);
        });
      }
      function scanCentered(layer, sel, attr, list, src) {
        if (!layer) return;
        Array.prototype.forEach.call(layer.querySelectorAll(sel), function (el) {
          var id = el.getAttribute(attr) || '';
          var rec = null;
          list.forEach(function (x) { if (x && x.id === id) rec = x; });
          if (!rec) return;
          var cy = el.offsetTop * k, hh = el.offsetHeight;
          src.push({ el: el, rec: rec, top: cy, isCenter: true });
          maxB = Math.max(maxB, cy + hh / 2);
        });
      }
      scanCentered(ntDom.postitLayer, '.nt-postit', 'data-pid', Array.isArray(n.postits) ? n.postits : [], postits);
      scanCentered(ntDom.stampLayer, '.nt-stamp', 'data-sid', Array.isArray(n.stamps) ? n.stamps : [], stamps);
      scanCentered(ntDom.linkLayer, '.nt-link-pin', 'data-lid', Array.isArray(n.links) ? n.links : [], links);
      return { actualH: actualH, baseH: baseH, H: H, need: Math.ceil(Math.max(baseH, maxB + 14)) };
    }
    var m = measure();
    if (!free && ntDom.ed) {
      /* 줄노트(흐름 글): 글 높이는 종이가 알아서 늘지만, 레이어 사진·포스트잇·스탬프가 아래에 있으면 종이도 늘려요 */
      if (m.need > m.actualH + 1) {
        ntExpanding = true;
        try {
          paper.style.height = m.need + 'px';
          ntSheet.noKeep = true; ntSyncStage(); ntSheet.noKeep = false;
        } catch (e0f) { /* 무시 */ } finally { ntExpanding = false; }
        ntScheduleMiniSb();
      }
      return;
    }
    if (ntFreshLoad) {
      /* 노트를 새로 불러올 때: 저장된 y%는 '내용 높이까지 늘어난 종이' 기준이에요.
         px 위치를 고정하지 않고 %가 최종 높이에 맞게 풀리도록 높이만 맞춰요 (수렴할 때까지 2~4회) */
      var changed = false, guard = 0, cur = m;
      while ((cur.need > cur.actualH + 1 || cur.need < cur.actualH - 1) && guard++ < 4) {
        ntExpanding = true;
        try { paper.style.height = cur.need + 'px'; } finally { ntExpanding = false; }
        changed = true;
        var nx = measure();
        if (nx.need === cur.need) { cur = nx; break; }
        cur = nx;
      }
      if (changed) {
        ntSheet.noKeep = true; try { ntSyncStage(); } catch (eF0) { /* 무시 */ } ntSheet.noKeep = false;
      }
      ntScheduleMiniSb();
      return;
    }
    if (m.need > m.H + 1 || (allowShrink !== false && m.need < m.H - 1)) {
      ntExpanding = true;
      try {
        paper.style.height = m.need + 'px';
        /* 화면상 px 위치를 유지하도록 y% 다시 계산 */
        boxes.forEach(function (o) {
          var rec = null;
          (Array.isArray(n.boxes) ? n.boxes : []).forEach(function (b) { if (b && b.id === o.id) rec = b; });
          if (!rec) return;
          rec.y = ntR1(ntClip(o.top / m.need * 100, 0, 100));
          o.el.style.top = rec.y + '%';
        });
        photos.forEach(function (o) {
          o.rec.y = ntR1(ntClip(o.top / m.need * 100, 0, 100));
          o.el.style.top = o.rec.y + '%';
        });
        postits.concat(stamps, links).forEach(function (o) {
          o.rec.y = ntR1(ntClip(o.top / m.need * 100, 0, 100));
          o.el.style.top = o.rec.y + '%';
        });
        ntSheet.noKeep = true; ntSyncStage(); ntSheet.noKeep = false;
      } catch (e1f) { /* 무시 */ } finally { ntExpanding = false; }
    }
    ntScheduleMiniSb();
  }
  /* v377 — 종이 오른쪽 가장자리 미니 스크롤바 (스크롤 가능한 길이가 있을 때만) */
  function ntScheduleMiniSb() {
    if (ntMiniT) return;
    ntMiniT = window.setTimeout(function () { ntMiniT = 0; try { ntUpdateMiniSb(); } catch (e0) { /* 무시 */ } }, 20);
  }
  function ntUpdateMiniSb() {
    if (!ntDom) return;
    var sb = ntDom.miniSb, th = ntDom.miniSbTh, body = ntDom.body;
    if (!sb || !th || !body) return;
    var sh = body.scrollHeight, ch = body.clientHeight;
    var show = sh > ch + 4 && body.clientWidth > 0 && !(ntDom.wing && ntDom.wing.classList.contains('nt-quizzing'));
    if (!show) { sb.hidden = true; return; }
    sb.hidden = false;
    var bodyTop = body.offsetTop, bodyH = body.offsetHeight;
    var trackTop = bodyTop + 6, trackH = Math.max(40, bodyH - 12);
    var thH = Math.max(26, Math.round(trackH * ch / sh));
    var maxScroll = Math.max(1, sh - ch);
    var top = Math.round((trackH - thH) * ntClip(body.scrollTop / maxScroll, 0, 1));
    sb.style.top = trackTop + 'px';
    sb.style.height = trackH + 'px';
    th.style.height = thH + 'px';
    th.style.transform = 'translateY(' + top + 'px)';
  }
  function ntFlowTargetOf(paper) { return paper === 'cornell' ? 2 : 0; }
  function ntNewBoxId() {
    ntBoxSeq = (ntBoxSeq + 1) % 1296;
    return 'nb' + Date.now().toString(36) + ntBoxSeq.toString(36) + Math.floor(Math.random() * 1296).toString(36);
  }
  function ntCellBoxNew(cellIdx, html, align) {
    return { id: ntNewBoxId(), cell: cellIdx, x: 0, y: 0, align: align || 'left', html: html || '' };
  }
  function ntEnsureCellBoxes(n) {
    var cells = n && NT_CELLS[n.paper];
    if (!cells) return;
    var byCell = {}, extra = [];
    (Array.isArray(n.boxes) ? n.boxes : []).forEach(function (b) {
      if (!b) return;
      var ci = Number(b.cell);
      if (typeof b.cell === 'number' && isFinite(ci) && ci >= 0 && ci < cells.length && !byCell[ci]) byCell[ci] = b;
      else if (!ntBoxEmpty(b.html)) extra.push(b.html || '');
    });
    var out = [];
    for (var i = 0; i < cells.length; i++) {
      var bx = byCell[i] || ntCellBoxNew(i, '', 'left');
      bx.cell = i;
      if (!bx.id) bx.id = ntNewBoxId();
      out.push(bx);
    }
    if (extra.length) {
      var last = out[out.length - 1];
      last.html = (last.html || '') + extra.map(function (h) { return '<div>' + h + '</div>'; }).join('');
    }
    n.boxes = out;
  }
  function ntPaintGuides(paper) {
    if (!ntDom || !ntDom.guide) return;
    var cells = NT_CELLS[paper];
    if (!cells) { ntDom.guide.innerHTML = ''; return; }
    var html = '';
    cells.forEach(function (c) {
      var br = (c.x + c.w) < 99.9, bb = (c.y + c.h) < 99.9;
      html += '<i class="nt-gcell' + (br ? ' br' : '') + (bb ? ' bb' : '') + (c.num ? ' num' : '') + '" style="left:' + c.x + '%;top:' + c.y + '%;width:' + c.w + '%;height:' + c.h + '%">'
        + '<b>' + esc(c.label || '') + '</b></i>';
    });
    ntDom.guide.innerHTML = html;
  }
  function ntTextRoot() {
    if (!ntDom) return null;
    return (ntPlainNow() && ntDom.boxes) ? ntDom.boxes : ntDom.ed;
  }
  /* v371 — 칸 속지(코넬식·4칸·6칸) 세로 자동 확장: 글이 길면 같은 행 칸이 함께 늘고 종이도 길어져 .nt-body로 스크롤 */
  function ntCellRows(paper) {
    var cells = NT_CELLS[paper];
    if (!cells) return [];
    var rows = [], map = {};
    cells.forEach(function (c, i) {
      var key = String(Math.round(c.y * 1000) / 1000);
      if (!map[key]) { map[key] = { y: c.y, h: c.h, cells: [] }; rows.push(map[key]); }
      map[key].cells.push(i);
    });
    rows.sort(function (a, b) { return a.y - b.y; });
    return rows;
  }
  function ntCellLayout() {
    if (!ntDom || !ntDom.paper || !ntDom.boxes) return;
    var n = ntCurrentNote();
    var paper = n && NT_CELLS[n.paper] ? n.paper : '';
    if (!paper) {
      /* v377 — 자유 배치(도트·모눈·무지) 종이 높이는 ntSyncStage가 ntExpandFreePaper로 맡아요 */
      if (!n || NT_FREE_PAPERS.indexOf(n.paper) < 0) {
        if (ntDom.paper.style.height && ntDom.paper.style.height !== ntSheet.baseH + 'px') ntDom.paper.style.height = '';
      }
      return;
    }
    var rows = ntCellRows(paper);
    if (!rows.length) return;
    var baseH = ntSheet.baseH || 640;
    var boxEls = {};
    Array.prototype.forEach.call(ntDom.boxes.querySelectorAll('.nt-box.nt-cbox'), function (el) {
      var ci = Number(el.getAttribute('data-cell'));
      if (isFinite(ci)) boxEls[ci] = el;
    });
    /* 먼저 높이를 풀어 내용 높이를 잡아요 */
    Object.keys(boxEls).forEach(function (k) { boxEls[k].style.height = 'auto'; boxEls[k].style.top = '0px'; });
    var need = {};
    Object.keys(boxEls).forEach(function (k) { need[k] = boxEls[k].offsetHeight || 0; });
    var rowH = [], rowTop = [], y = 0;
    rows.forEach(function (row, ri) {
      var base = Math.round(baseH * row.h / 100);
      var h = base;
      row.cells.forEach(function (ci) { if (need[ci] && need[ci] > h) h = need[ci]; });
      rowH[ri] = h; rowTop[ri] = y; y += h;
    });
    var total = Math.max(baseH, Math.round(y));
    ntDom.paper.style.height = total + 'px';
    rows.forEach(function (row, ri) {
      row.cells.forEach(function (ci) {
        var el = boxEls[ci];
        if (!el) return;
        el.style.top = rowTop[ri] + 'px';
        el.style.height = rowH[ri] + 'px';
      });
    });
    /* 구분선·라벨 가이드도 같은 행 높이에 맞춰요 */
    var gcells = ntDom.guide ? ntDom.guide.querySelectorAll('.nt-gcell') : null;
    if (gcells && gcells.length) {
      rows.forEach(function (row, ri) {
        row.cells.forEach(function (ci) {
          var g = gcells[ci];
          if (!g) return;
          g.style.top = rowTop[ri] + 'px';
          g.style.height = rowH[ri] + 'px';
        });
      });
    }
    /* 종이 높이가 바뀜 → 무대 높이 갱신 (보던 스크롤 위치는 그대로) */
    try {
      var nk = ntSheet.noKeep;
      ntSheet.noKeep = true;
      ntSyncStage();
      ntSheet.noKeep = nk;
    } catch (eL) { /* 무시 */ }
  }
  function ntBoxesOf(n) {
    if (!n) return [];
    if (!Array.isArray(n.boxes)) n.boxes = [];
    return n.boxes;
  }
  function ntBoxEmpty(html) {
    var txt = ntHtmlText(html || '').replace(/\u00a0/g, ' ').trim();
    if (txt) return false;
    if (/<span class="nt-photo|<table/i.test(html || '')) return false;
    return true;
  }
  function ntPaintBoxes() {
    if (!ntDom || !ntDom.boxes) return;
    var n = ntCurrentNote();
    if (!n) return;
    var cells = NT_CELLS[n.paper] || null;
    var editable = ntUi().tool === 'text';
    var html = '';
    if (cells) {
      /* v370 — 칸 속지: 칸마다 제자리에 붙은 독립 글자 박스 (좌표는 칸 비율 %) */
      ntEnsureCellBoxes(n);
      var clist = n.boxes || [];
      for (var ci = 0; ci < cells.length; ci++) {
        var c = cells[ci], b = null;
        for (var k = 0; k < clist.length; k++) if (clist[k] && clist[k].cell === ci) { b = clist[k]; break; }
        if (!b) continue;
        var cal = (b.align === 'center' || b.align === 'right') ? b.align : 'left';
        var cin = b.html || '';
        if (!cin || cin === '<br>') cin = '<br>';
        html += '<div class="nt-box nt-cbox" data-id="' + esc(b.id) + '" data-cell="' + ci + '" data-align="' + cal + '" style="left:' + c.x + '%;top:' + c.y + '%;width:' + c.w + '%;height:' + c.h + '%" contenteditable="' + (editable ? 'true' : 'false') + '" spellcheck="false">' + cin + '</div>';
      }
      ntDom.boxes.innerHTML = html;
      ntPaintGuides(n.paper);
      try { ntPaintAlignBar(); } catch (ea0) { /* 무시 */ }
      try { ntHydratePhotos(); } catch (eHp0) { /* 무시 */ }
      try { if (ntPhotoSelMid) { var ssel0 = ntDom.boxes.querySelector('span.nt-photo[data-mid="' + ntPhotoSelMid + '"]'); if (ssel0) ssel0.classList.add('nt-photo-sel'); else ntPhotoDeselect(); } } catch (eHs0) { /* 무시 */ }
      try { ntCellLayout(); } catch (eCl0) { /* 무시 */ }
      return;
    }
    ntPaintGuides('');
    var list = (Array.isArray(n.boxes)) ? n.boxes : [];
    list.forEach(function (b) {
      var al = (b.align === 'center' || b.align === 'right') ? b.align : 'left';
      var inner = b.html || '';
      if (!inner || inner === '<br>') inner = '<br>';
      var isEdit = editable && ntBoxEditId === b.id;
      var isSel = ntBoxSelId === b.id;
      var bw = Number(b.w);
      var wstr = (isFinite(bw) && bw >= 40 && bw <= 2000) ? 'width:' + Math.round(bw) + 'px;max-width:none;' : '';
      html += '<div class="nt-box' + (isSel ? ' nt-box-sel' : '') + (isEdit ? ' nt-box-edit' : '') + '" data-id="' + esc(b.id) + '" data-align="' + al + '"' + (wstr ? ' data-w="' + Math.round(bw) + '"' : '') + ' style="left:' + Number(b.x || 0).toFixed(1) + '%;top:' + Number(b.y || 0).toFixed(1) + '%;' + wstr + '" contenteditable="' + (isEdit ? 'true' : 'false') + '" spellcheck="false">' + inner + '</div>';
    });
    ntDom.boxes.innerHTML = html;
    if (ntBoxSelId && !ntDom.boxes.querySelector('.nt-box[data-id="' + ntBoxSelId + '"]')) ntBoxSelId = '';
    if (ntBoxEditId && !ntDom.boxes.querySelector('.nt-box[data-id="' + ntBoxEditId + '"]')) ntBoxEditId = '';
    try { ntPaintAlignBar(); } catch (e0) { /* 무시 */ }
    try { ntHydratePhotos(); } catch (eHp1) { /* 무시 */ }
    try { if (ntPhotoSelMid) { var ssel1 = (ntDom.photoLayer || ntDom.boxes).querySelector('span.nt-photo[data-mid="' + ntPhotoSelMid + '"]'); if (ssel1) ssel1.classList.add('nt-photo-sel'); else ntPhotoDeselect(); } } catch (eHs1) { /* 무시 */ }
    try { ntCellLayout(); } catch (eCl1) { /* 무시 */ }
  }
  function ntSyncBoxesFromDom(allowDrop) {
    if (!ntDom || !ntDom.boxes) return;
    var n = ntCurrentNote();
    if (!n) return;
    var cells = NT_CELLS[n.paper] || null;
    if (cells) allowDrop = false; /* v370 — 칸 속지는 빈 칸도 그대로 유지 */
    var list = Array.isArray(n.boxes) ? n.boxes : (n.boxes = []);
    var old = {};
    list.forEach(function (b) { old[b.id] = b; });
    var out = [];
    var ae = document.activeElement;
    Array.prototype.forEach.call(ntDom.boxes.querySelectorAll('.nt-box'), function (el) {
      var id = el.getAttribute('data-id') || '';
      var rec = old[id] || null;
      var html = ntCleanHtml(el.innerHTML);
      var keepId = (id && (id === ntBoxSelId || id === ntBoxEditId));
      if (allowDrop && !keepId && !(rec && rec.keep) && ntBoxEmpty(html) && ae !== el && !(ntDom.boxes.contains(ae) && ae.closest && ae.closest('.nt-box') === el)) return;
      if (html === '<br>') html = '';
      var r = {
        id: id || ntNewBoxId(),
        x: rec ? rec.x : 0, y: rec ? rec.y : 0,
        align: (el.getAttribute('data-align') === 'center' || el.getAttribute('data-align') === 'right') ? el.getAttribute('data-align') : 'left',
        html: html
      };
      if (rec && isFinite(Number(rec.w)) && Number(rec.w) >= 40) r.w = Math.round(Number(rec.w));
      if (rec && rec.keep) r.keep = true;
      if (cells) {
        var ci = Number(el.getAttribute('data-cell'));
        if (isFinite(ci) && ci >= 0 && ci < cells.length) r.cell = Math.round(ci);
        else if (rec && typeof rec.cell === 'number') r.cell = rec.cell;
      }
      out.push(r);
    });
    n.boxes = out;
    if (cells) ntEnsureCellBoxes(n);
  }
  function ntAddBoxAt(clientX, clientY, opts) {
    if (!ntDom || !ntDom.paper) return null;
    var n = ntCurrentNote();
    if (!n) return null;
    /* 새 박스를 그리기 전에 지금 박스들에 적힌 글자를 먼저 저장 (덮어쓰기 방지) */
    try { ntSyncBoxesFromDom(false); } catch (eSync) { /* 무시 */ }
    var pr = ntDom.paper.getBoundingClientRect();
    var z = ntZoomGet() || 1;
    var pw = ntDom.paper.offsetWidth || 1, ph = ntDom.paper.offsetHeight || 1;
    var lx = (clientX - pr.left) / z, ly = (clientY - pr.top) / z;
    var x = Math.max(0, Math.min(96, Math.round(lx / pw * 1000) / 10));
    var y = Math.max(0, Math.min(96, Math.round(ly / ph * 1000) / 10));
    var al = (opts && opts.align) || ((n.paperAlign === 'center' || n.paperAlign === 'right') ? n.paperAlign : 'left');
    var box = { id: 'nb' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), x: x, y: y, align: al, html: '' };
    var noFocus = !!(opts && opts.noFocus);
    var isCells = !!NT_CELLS[n.paper];
    ntBoxesOf(n).push(box);
    n.updated = Date.now();
    ntBoxFocusId = box.id;
    if (isCells) {
      /* ㅎ 속지: 기존처럼 바로 편집 */
      ntPaintBoxes();
      var elc = ntDom.boxes.querySelector('.nt-box[data-id="' + box.id + '"]');
      ntBoxJustAt = noFocus ? 0 : Date.now();
      if (elc && !noFocus) { try { elc.focus(); } catch (e0c) { /* 무시 */ } }
      save();
      return box;
    }
    if (noFocus) {
      /* v377 — 새 박스는 선택 상태로만 띄워요 (포커스·키패드 없음) */
      ntBoxEditId = '';
      ntBoxSelId = (opts && opts.select === false) ? '' : box.id;
      ntBoxJustAt = 0;
      try { ntPhotoDeselect(); } catch (ePd8) { /* 무시 */ }
      ntPaintBoxes();
      save();
      return box;
    }
    ntBoxEditId = box.id;
    ntBoxSelId = box.id;
    ntBoxJustAt = Date.now();
    ntPaintBoxes();
    var el = ntDom.boxes.querySelector('.nt-box[data-id="' + box.id + '"]');
    if (el) { try { el.focus(); } catch (e0) { /* 무시 */ } }
    /* 톡 누른 직후 브라우저가 포커스를 놓아도 방금 만든 빈 박스가 바로 지워지지 않게 포커스를 지켜요 */
    if (!noFocus) window.setTimeout(function () {
      if (!ntDom || !ntPlainNow() || Date.now() - ntBoxJustAt > 900) return;
      var f = ntFocusedBoxEl();
      if (f && document.activeElement !== f) { try { f.focus(); } catch (e1) { /* 무시 */ } }
    }, 50);
    save();
    return box;
  }
  function ntFocusedBoxEl() {
    if (!ntDom || !ntDom.boxes) return null;
    var id = ntBoxFocusId || ntBoxSelId;
    if (!id) return null;
    return ntDom.boxes.querySelector('.nt-box[data-id="' + id + '"]');
  }
  function ntApplyBoxAlign(align) {
    align = (align === 'center' || align === 'right') ? align : 'left';
    var n = ntCurrentNote();
    if (!n) return;
    var boxEl = ntFocusedBoxEl();
    if (boxEl) {
      boxEl.setAttribute('data-align', align);
      var id = boxEl.getAttribute('data-id');
      ntBoxesOf(n).forEach(function (b) { if (b.id === id) b.align = align; });
      /* v370 — 정렬 버튼을 눌러도 키보드가 다시 올라오지 않게 포커스는 되찾지 않아요 */
    } else {
      n.paperAlign = align;
    }
    n.updated = Date.now();
    save();
    ntPaintAlignBar();
    playSfx('softTick');
  }
  function ntPaintAlignBar() {
    if (!ntDom || !ntDom.alignBar) return;
    var n = ntCurrentNote();
    /* v378 — 글자박스를 선택했을 때만 상단 미니 정렬 바([좌][중][우] ×)를 보여줘요. 선택이 풀리면 숨김 */
    var selEl = ntBoxSelId ? ntBoxElById(ntBoxSelId) : null;
    var show = !!(n && NT_FREE_PAPERS.indexOf(n.paper) >= 0 && selEl);
    try { ntDom.alignBar.hidden = !show; } catch (eAbH) { /* 무시 */ }
    if (!show) return;
    /* 선택한 글자박스 바로 위(위가 좁으면 아래)에 미니 바를 띄워요 (레이아웃을 밀지 않음) */
    try {
      var br = selEl.getBoundingClientRect();
      var bw = ntDom.alignBar.offsetWidth || 148, bh = ntDom.alignBar.offsetHeight || 36;
      var bl = br.left + br.width / 2 - bw / 2;
      bl = Math.max(6, Math.min((window.innerWidth || 390) - bw - 6, bl));
      var bt = br.top - bh - 8;
      if (bt < 6) bt = Math.min((window.innerHeight || 844) - bh - 6, br.bottom + 8);
      ntDom.alignBar.style.left = Math.round(bl) + 'px';
      ntDom.alignBar.style.top = Math.round(bt) + 'px';
    } catch (eAbP) { /* 무시 */ }
    var cur = selEl.getAttribute('data-align') || 'left';
    Array.prototype.forEach.call(ntDom.alignBar.querySelectorAll('[data-align]'), function (b) {
      var on = b.getAttribute('data-align') === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  /* v378 — 선택한 글자박스 삭제 (되돌리기 가능) */
  function ntBoxDelSel() {
    var id = ntBoxSelId || ntBoxEditId;
    if (!id) return;
    var n = ntCurrentNote();
    if (!n) return;
    try { ntBoxEditEnd(); } catch (eBd0f) { /* 무시 */ }
    try { ntPushUndo(); } catch (eBd0) { /* 무시 */ }
    id = id || ntBoxSelId || ntBoxEditId;
    ntBoxSelId = '';
    ntBoxEditId = '';
    ntBoxFocusId = '';
    n.boxes = (Array.isArray(n.boxes) ? n.boxes : []).filter(function (b) { return b && b.id !== id; });
    n.updated = Date.now();
    try { ntPaintBoxes(); } catch (eBd1) { /* 무시 */ }
    try { ntPaintAlignBar(); } catch (eBd2) { /* 무시 */ }
    try { save(); } catch (eBd3) { /* 무시 */ }
    try { ntExpandFreePaper(true); } catch (eBd4) { /* 무시 */ }
    playSfx('delete');
  }
  /* ---------- v377 — 자유 글자 박스(도트·모눈·무지): 1회 탭 = 선택만 · 선택된 박스 탭 = 편집(키패드) · 꾹 누르면 이동 ---------- */
  var ntBlankCreateAt = null;
  function ntBoxElById(id) {
    if (!ntDom || !ntDom.boxes || !id) return null;
    return ntDom.boxes.querySelector('.nt-box[data-id="' + id + '"]');
  }
  function ntBoxSelPaint() {
    if (!ntDom || !ntDom.boxes) return;
    var n = ntCurrentNote();
    var isCells = !!(n && NT_CELLS[n.paper]);
    var textOn = ntUi().tool === 'text';
    Array.prototype.forEach.call(ntDom.boxes.querySelectorAll('.nt-box'), function (el) {
      var id = el.getAttribute('data-id') || '';
      el.classList.toggle('nt-box-sel', !!id && id === ntBoxSelId);
      el.classList.toggle('nt-box-edit', !!id && id === ntBoxEditId);
      if (!isCells) el.setAttribute('contenteditable', (textOn && id === ntBoxEditId) ? 'true' : 'false');
    });
    try { ntPaintAlignBar(); } catch (eAb0) { /* 무시 */ }
  }
  function ntBoxEditEnd() {
    if (!ntBoxEditId) return;
    var id = ntBoxEditId;
    ntBoxEditId = '';
    var el = ntBoxElById(id);
    if (el) {
      el.classList.remove('nt-box-edit');
      el.setAttribute('contenteditable', 'false');
      try { if (document.activeElement === el) el.blur(); } catch (eE0) { /* 무시 */ }
    }
    try { ntSyncBoxesFromDom(false); } catch (eE1) { /* 무시 */ }
    try { save(); } catch (eE2) { /* 무시 */ }
    try { ntExpandFreePaper(true); } catch (eE3) { /* 무시 */ }
  }
  function ntBoxDeselectAll() {
    var had = !!(ntBoxSelId || ntBoxEditId);
    if (ntBoxEditId) ntBoxEditEnd();
    ntBoxSelId = '';
    ntBoxEditId = '';
    if (ntDom && ntDom.boxes) {
      var n = ntCurrentNote();
      var isCells = !!(n && NT_CELLS[n.paper]);
      Array.prototype.forEach.call(ntDom.boxes.querySelectorAll('.nt-box'), function (el) {
        el.classList.remove('nt-box-sel', 'nt-box-edit');
        if (!isCells) el.setAttribute('contenteditable', 'false');
        else el.setAttribute('contenteditable', ntUi().tool === 'text' ? 'true' : 'false');
      });
    }
    try { ntPaintAlignBar(); } catch (eD0) { /* 무시 */ }
    return had;
  }
  function ntSelectBox(id, silent) {
    if (!id) return;
    var el = ntBoxElById(id);
    if (!el) return;
    if (ntBoxEditId && ntBoxEditId !== id) ntBoxEditEnd();
    try { if (ntPhotoSelMid || ntPhotoCrop) ntPhotoDeselect(); } catch (eS0) { /* 무시 */ }
    try { if (ntStampSel) { ntStampSel = ''; ntPaintStamps(); } } catch (eS1) { /* 무시 */ }
    try { if (ntSelectedPostit()) { ntCommitPostitEdit(); ntPostitSel = ''; ntPaintPostits(); } } catch (eS2) { /* 무시 */ }
    ntBoxSelId = id;
    ntBoxFocusId = id;
    ntBoxSelPaint();
    if (!silent) playSfx('softTick');
  }
  function ntBoxEditEnter(id, x, y) {
    var el = ntBoxElById(id);
    if (!el) return;
    if (ntBoxEditId && ntBoxEditId !== id) ntBoxEditEnd();
    if (ntUi().tool !== 'text') ntSetTool('text', false, true);
    try { ntBlurEditing(); } catch (eK0) { /* 무시 */ }
    ntBoxSelId = id;
    ntBoxFocusId = id;
    ntBoxEditId = id;
    ntBoxJustAt = Date.now();
    el.classList.add('nt-box-sel', 'nt-box-edit');
    el.setAttribute('contenteditable', 'true');
    try { el.focus(); } catch (eF0) { /* 무시 */ }
    try {
      var r = null;
      if (typeof x === 'number' && typeof y === 'number') {
        if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(x, y);
        else if (document.caretPositionFromPoint) { var pp = document.caretPositionFromPoint(x, y); if (pp) { r = document.createRange(); r.setStart(pp.offsetNode, pp.offset); r.collapse(true); } }
      }
      var sel = window.getSelection();
      if (r && el.contains(r.startContainer)) { sel.removeAllRanges(); sel.addRange(r); }
      else { var rr = document.createRange(); rr.selectNodeContents(el); rr.collapse(false); sel.removeAllRanges(); sel.addRange(rr); }
    } catch (eC0) { /* 무시 */ }
    try { ntPaintAlignBar(); } catch (eA1) { /* 무시 */ }
    try { ntSyncKeyboardSoon(40); } catch (eK1) { /* 무시 */ }
    playSfx('softTick');
  }
  function ntBoxPressCancel() {
    if (ntBoxPress) {
      if (ntBoxPress.timer) window.clearTimeout(ntBoxPress.timer);
      ntBoxPress = null;
    }
  }
  function ntBoxTapUp(e) {
    if (!ntDom || !ntDom.boxes) return;
    if (ntPinchActive) return;
    if (Date.now() - ntPinchEndAt < 450) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    if (!ntFreeNow() || ntUi().tool !== 'text') return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('span.nt-photo')) return;
    var boxEl = t.closest('.nt-box');
    if (!boxEl || !ntDom.boxes.contains(boxEl)) return;
    var id = boxEl.getAttribute('data-id') || '';
    if (!id || ntBoxEditId === id) return;
    if (NT_CELLS[(ntCurrentNote() || {}).paper]) return; /* 칸 속지는 기존 그대로 */
    if (boxEl.__ntSkipTap && Date.now() - boxEl.__ntSkipTap < 500) return;
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    if (ntBoxDrag) return;
    if (ntBoxSelId === id) ntBoxEditEnter(id, e.clientX, e.clientY);
    else ntSelectBox(id);
  }
  function ntBoxDragStart(press) {
    var el = press.el;
    if (!el || !el.isConnected || !ntDom || !ntDom.paper) return;
    var n = ntCurrentNote();
    if (!n) return;
    if (ntBoxSelId !== press.boxId) ntSelectBox(press.boxId, true);
    try { ntPushUndo(); } catch (eD0b) { /* 무시 */ }
    var W = ntDom.paper.offsetWidth || 431;
    var d = {
      id: press.id, boxId: press.boxId, el: el, x0: press.x, y0: press.y, z: ntZoomGet() || 1,
      W: W, startLX: el.offsetLeft, startLY: el.offsetTop, moved: false
    };
    ntBoxDrag = d;
    ntBoxPress = null;
    ntDragGuardStart();
    try { el.classList.add('nt-box-lift'); } catch (eD1) { /* 무시 */ }
    try { if (navigator.vibrate) navigator.vibrate(10); } catch (eD2) { /* 무시 */ }
    window.addEventListener('pointermove', ntBoxDragMoveW, { passive: false });
    window.addEventListener('pointerup', ntBoxDragEndW);
    window.addEventListener('pointercancel', ntBoxDragEndW);
  }
  function ntBoxDragMoveW(e) {
    var d = ntBoxDrag;
    if (!d || e.pointerId !== d.id) return;
    if (e.cancelable) e.preventDefault();
    var dx = (e.clientX - d.x0) / d.z, dy = (e.clientY - d.y0) / d.z;
    if (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5) d.moved = true;
    var W = d.W, paper = ntDom.paper, el = d.el;
    var bw = el.offsetWidth || 40, bh = el.offsetHeight || 34;
    var maxLX = Math.max(0, W - bw);
    var curLX = ntClip(d.startLX + dx, 0, maxLX);
    var curLY = Math.max(0, d.startLY + dy);
    var H = paper.offsetHeight || ntSheet.baseH || 640;
    var n = ntCurrentNote();
    var rec = null;
    if (n) (Array.isArray(n.boxes) ? n.boxes : []).forEach(function (b) { if (b && b.id === d.boxId) rec = b; });
    if (!rec) return;
    rec.x = Math.max(0, Math.min(96, Math.round(curLX / W * 1000) / 10));
    rec.y = Math.max(0, Math.min(100, Math.round(curLY / H * 1000) / 10));
    el.style.left = rec.x + '%';
    el.style.top = rec.y + '%';
    if (curLY + bh + 8 > H) {
      try { ntExpandFreePaper(false); } catch (eB1) { /* 무시 */ }
      H = paper.offsetHeight || H;
      rec.y = Math.max(0, Math.min(100, Math.round(curLY / H * 1000) / 10));
      el.style.top = rec.y + '%';
    }
  }
  function ntBoxDragEndW(e) {
    var d = ntBoxDrag;
    if (!d || e.pointerId !== d.id) return;
    ntBoxDrag = null;
    ntDragGuardEnd();
    window.removeEventListener('pointermove', ntBoxDragMoveW);
    window.removeEventListener('pointerup', ntBoxDragEndW);
    window.removeEventListener('pointercancel', ntBoxDragEndW);
    try { d.el.classList.remove('nt-box-lift'); } catch (eE0) { /* 무시 */ }
    d.el.__ntSkipTap = Date.now();
    try { ntPaintAlignBar(); } catch (eAb1) { /* 무시 */ }
    var n = ntCurrentNote();
    if (n) {
      (Array.isArray(n.boxes) ? n.boxes : []).forEach(function (b) { if (b && b.id === d.boxId) b.keep = true; });
      n.updated = Date.now();
    }
    try { ntExpandFreePaper(true); } catch (eE1) { /* 무시 */ }
    try { save(); } catch (eE2) { /* 무시 */ }
    try { ntAfterEdit(); } catch (eE3) { /* 무시 */ }
    if (d.moved) playSfx('softTick');
  }
  function ntFreeBlankTap(cx, cy) {
    var n = ntCurrentNote();
    if (!n) return;
    var now = Date.now();
    /* 빈 곳 두 번 탭(첫 탭으로 만든 빈 박스를 곧바로 다시 탭) → 바로 편집 */
    if (ntBlankCreateAt && now - ntBlankCreateAt.t < 520 && Math.abs(cx - ntBlankCreateAt.x) < 40 && Math.abs(cy - ntBlankCreateAt.y) < 40) {
      var bid = ntBlankCreateAt.id;
      ntBlankCreateAt = null;
      var bel = ntBoxElById(bid);
      if (bel) { ntBoxEditEnter(bid, cx, cy); return; }
    }
    var hadSel = !!(ntBoxSelId || ntBoxEditId || ntPhotoSelMid || ntStampSel || ntPostitSel);
    if (hadSel) {
      ntBlankCreateAt = null;
      try { ntBoxDeselectAll(); } catch (e0) { /* 무시 */ }
      try { if (ntPhotoSelMid || ntPhotoCrop) ntPhotoDeselect(); } catch (e1) { /* 무시 */ }
      try { if (ntStampSel) { ntStampSel = ''; ntPaintStamps(); } } catch (e2) { /* 무시 */ }
      try { if (ntSelectedPostit()) { ntCommitPostitEdit(); ntPostitSel = ''; ntPaintPostits(); } } catch (e3) { /* 무시 */ }
      try { ntSyncBoxesFromDom(true); } catch (e4) { /* 무시 */ }
      try { save(); } catch (e5) { /* 무시 */ }
      try { ntPaintBoxes(); } catch (e6) { /* 무시 */ }
      return;
    }
    /* 아무것도 안 골랐을 때 빈 곳 탭 → 새 글자 박스(선택 상태로만, 포커스·키패드 X) */
    var box = ntAddBoxAt(cx, cy, { noFocus: true, select: true });
    if (box) ntBlankCreateAt = { id: box.id, x: cx, y: cy, t: now };
    try { ntPaintAlignBar(); } catch (e7) { /* 무시 */ }
  }
  function ntNoteAllHtml(n) {
    if (!n) return '';
    var out = String(n.html || '');
    (Array.isArray(n.boxes) ? n.boxes : []).forEach(function (b) { out += '\n' + String(b.html || ''); });
    return out;
  }
  function ntNoteTextAll(n) {
    return ntHtmlText(ntNoteAllHtml(n));
  }

  /* ---------- 기본 펜 = 자유 손그림 캔버스 (2026-12-27 v367) ---------- */
  function ntCurStrokes() {
    var n = ntCurrentNote();
    if (!n) return [];
    if (!Array.isArray(n.strokes)) n.strokes = [];
    return n.strokes;
  }
  function ntSaveStrokesSoon() {
    ntStrokesDirty = true;
    if (ntDirtyT) window.clearTimeout(ntDirtyT);
    ntDirtyT = window.setTimeout(function () { ntDirtyT = 0; try { ntFlush(); } catch (e) { /* 무시 */ } }, 300);
  }
  function ntSaveStrokesNow() {
    ntStrokesDirty = true;
    try { ntFlush(); } catch (e) { /* 무시 */ }
  }
  function ntDrawSync() {
    if (!ntDom || !ntDom.draw || !ntDom.paper) return;
    var cv = ntDom.draw, paper = ntDom.paper;
    var w = paper.offsetWidth || ntSheet.baseW || 300;
    var h = paper.offsetHeight || ntSheet.baseH || 400;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var pw = Math.max(1, Math.round(w * dpr)), ph = Math.max(1, Math.round(h * dpr));
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    cv.style.width = w + 'px';
    cv.style.height = h + 'px';
    ntDrawRedraw();
  }
  /* v371 — 기본 펜 획 보정(스무딩): 가까운 떨림 점 간격 필터(~1.7px) + 가중 이동평균 2회 → 중점 Quadratic Bézier 곡선으로 렌더링.
     저장 points는 그대로라 추가 용량 0KB, 이미 저장된 옛 strokes도 그릴 때 똑같이 매끄럽게 보여요. */
  var NT_SMOOTH_PX = 1.7;
  var ntSmoothCache = (typeof WeakMap === 'function') ? new WeakMap() : null;
  function ntSmoothStrokePts(st, kx, ky) {
    var pts = st && st.pts ? st.pts : [];
    var n = pts.length;
    if (n < 3) return pts;
    /* v371 — 보정 강도 0~100%(state.noteUi.smooth) → 0~1. 기본 70% */
    var sRaw = Number(ntUi().smooth);
    var s = isFinite(sRaw) ? Math.max(0, Math.min(1, sRaw / 100)) : 0.7;
    var kkey = (Math.round(kx * 10) / 10) + 'x' + (Math.round(ky * 10) / 10) + 's' + Math.round(s * 100);
    var hit = null;
    if (ntSmoothCache) {
      hit = ntSmoothCache.get(st);
      if (hit && hit.n === n && hit.k === kkey) return hit.out;
    }
    /* 1) 떨림 점 필터 — 픽셀 거리가 NT_SMOOTH_PX 보다 가까운 점은 건너뛰어요 (끝점은 항상 유지) */
    var f = [pts[0]];
    var lx = pts[0][0] * kx, ly = pts[0][1] * ky;
    var min2 = (NT_SMOOTH_PX * (0.6 + s * 0.6)) * (NT_SMOOTH_PX * (0.6 + s * 0.6));
    for (var i = 1; i < n; i++) {
      var x = pts[i][0] * kx, y = pts[i][1] * ky;
      var dx = x - lx, dy = y - ly;
      if (s > 0 && i < n - 1 && (dx * dx + dy * dy) < min2) continue;
      f.push(pts[i]); lx = x; ly = y;
    }
    if (f.length < 3 || s <= 0) {
      if (ntSmoothCache) ntSmoothCache.set(st, { n: n, k: kkey, out: f });
      return f;
    }
    /* 2) 가중 이동평균(1·2·1)/4 — 양 끝은 고정. 점이 촘촘한 획은 2회, 드문 획·약한 보정은 1회 */
    var segSum = 0;
    for (var s0 = 1; s0 < f.length; s0++) {
      var dx0 = (f[s0][0] - f[s0 - 1][0]) * kx, dy0 = (f[s0][1] - f[s0 - 1][1]) * ky;
      segSum += Math.sqrt(dx0 * dx0 + dy0 * dy0);
    }
    var avgSeg = segSum / Math.max(1, f.length - 1);
    var baseP = (f.length >= 6 && avgSeg <= 5) ? 2 : 1;
    var passes = s < 0.5 ? 1 : baseP;
    var cur = f;
    for (var p = 0; p < passes; p++) {
      var out = [cur[0]];
      for (var j = 1; j < cur.length - 1; j++) {
        var a = cur[j - 1], b = cur[j], c = cur[j + 1];
        out.push([(a[0] + 2 * b[0] + c[0]) * 0.25, (a[1] + 2 * b[1] + c[1]) * 0.25]);
      }
      out.push(cur[cur.length - 1]);
      cur = out;
    }
    if (ntSmoothCache) ntSmoothCache.set(st, { n: n, k: kkey, out: cur });
    return cur;
  }
  /* 부드러운 곡선 패스 — 점 i를 지나며 i와 i+1의 중점까지 quadraticCurveTo (P[0]·P[i]는 픽셀 좌표) */
  function ntStrokeCurvePath(ctx, pts, px, py) {
    if (pts.length < 3) {
      if (pts.length === 2) { ctx.beginPath(); ctx.moveTo(px(pts[0]), py(pts[0])); ctx.lineTo(px(pts[1]), py(pts[1])); }
      return;
    }
    ctx.beginPath();
    ctx.moveTo(px(pts[0]), py(pts[0]));
    for (var i = 1; i < pts.length - 1; i++) {
      ctx.quadraticCurveTo(px(pts[i]), py(pts[i]), (px(pts[i]) + px(pts[i + 1])) / 2, (py(pts[i]) + py(pts[i + 1])) / 2);
    }
    var lp = pts[pts.length - 1];
    ctx.lineTo(px(lp), py(lp));
  }
  function ntDrawStrokeOn(ctx, st, W, H) {
    var pts = ntSmoothStrokePts(st, W, 1);
    if (!pts.length) return;
    ctx.save();
    ctx.strokeStyle = st.c || '#1f2937';
    ctx.fillStyle = st.c || '#1f2937';
    ctx.lineWidth = Math.max(0.8, Number(st.w) || 3);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0][0] * W, pts[0][1], ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ntStrokeCurvePath(ctx, pts, function (p) { return p[0] * W; }, function (p) { return p[1]; });
      ctx.stroke();
    }
    ctx.restore();
  }
  function ntDrawRedraw() {
    if (!ntDom || !ntDom.draw) return;
    var cv = ntDom.draw;
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var W = cv.width, H = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var w = ntDom.paper ? (ntDom.paper.offsetWidth || 300) : 300;
    var h = ntDom.paper ? (ntDom.paper.offsetHeight || 400) : 400;
    var sx = W / w, sy = H / h;
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    ntCurStrokes().forEach(function (st) { ntDrawStrokeOn(ctx, st, w, h); });
    if (ntDrawDrag && ntDrawDrag.stroke) ntDrawStrokeOn(ctx, ntDrawDrag.stroke, w, h);
  }
  function ntDrawPoint(e) {
    if (!ntDom || !ntDom.paper) return [0, 0];
    var pr = ntDom.paper.getBoundingClientRect();
    var pw = ntDom.paper.offsetWidth || 1;
    var sc = (pr.width && pw) ? (pr.width / pw) : 1;
    if (!(sc > 0.01)) sc = 1;
    var nx = pr.width ? (e.clientX - pr.left) / pr.width : 0;
    var ny = pr.height ? ((e.clientY - pr.top) / sc) : 0;
    return [Math.max(0, Math.min(1, nx)), Math.max(0, ny)];
  }
  function ntCaretBoundaryPierce(x, y) {
    var cv = ntDom && ntDom.draw;
    var old = cv ? cv.style.pointerEvents : '';
    if (cv) cv.style.pointerEvents = 'none';
    var b = null;
    try { b = ntCaretBoundaryAt(x, y); } catch (e) { b = null; }
    if (cv) cv.style.pointerEvents = old;
    return b;
  }
  function ntEraserRadius() { return Math.max(9, (Number(ntUi().penWidth) || 3) * 2.6); }
  function ntStrokeHitsPoint(st, px, py, rad) {
    var P = (ntDom && ntDom.paper && ntDom.paper.offsetWidth) || 300;
    var pts = (st && st.pts) || [];
    var rad2 = rad * rad;
    for (var i = 0; i < pts.length; i++) {
      var ax = pts[i][0] * P, ay = pts[i][1];
      if (i > 0) {
        var bx = pts[i - 1][0] * P, by = pts[i - 1][1];
        var dx = bx - ax, dy = by - ay;
        var l2 = dx * dx + dy * dy;
        var tt = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
        var qx = ax + tt * dx, qy = ay + tt * dy;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) <= rad2) return true;
      } else if ((px - ax) * (px - ax) + (py - ay) * (py - ay) <= rad2) return true;
    }
    return false;
  }
  function ntEraserStrokeHit(clientX, clientY, drag) {
    var P = (ntDom && ntDom.paper && ntDom.paper.offsetWidth) || 300;
    var pt = ntDrawPoint({ clientX: clientX, clientY: clientY });
    var px = pt[0] * P, py = pt[1];
    var rad = ntEraserRadius();
    var list = ntCurStrokes();
    var kept = list.filter(function (st) { return !ntStrokeHitsPoint(st, px, py, rad); });
    if (kept.length !== list.length) {
      if (!drag.pushed) { ntPushUndo(); drag.pushed = true; }
      var n = ntCurrentNote();
      if (n) { n.strokes = kept; n.updated = Date.now(); }
      ntStrokesDirty = true;
      ntDrawRedraw();
      return true;
    }
    return false;
  }
  /* v374 — 지우개 시작 판정: 글자 위이거나 지우개 반경 안에 손그림 선이 있을 때만 (빈 공간은 스크롤) */
  function ntEraserStrokeHitAt(clientX, clientY) {
    var P = (ntDom && ntDom.paper && ntDom.paper.offsetWidth) || 300;
    var pt = ntDrawPoint({ clientX: clientX, clientY: clientY });
    var px = pt[0] * P, py = pt[1];
    var rad = ntEraserRadius();
    var list = ntCurStrokes();
    for (var i = 0; i < list.length; i++) if (ntStrokeHitsPoint(list[i], px, py, rad)) return true;
    return false;
  }
  /* v368 — 포인터·터치 공용 획 그리기 (한 손가락으로 바로 부드럽게) */
  function ntBeginStroke(clientX, clientY, key) {
    if (!ntDom || !ntDom.draw) return null;
    var ui = ntUi();
    var pt = ntDrawPoint({ clientX: clientX, clientY: clientY });
    var col = ntPenHex(ui.penColor);
    var w = Math.max(1.5, (Number(ui.penWidth) || 3) * 1.5);
    ntDrawDrag = { key: key, stroke: { c: col, w: Math.round(w * 10) / 10, pts: [pt] }, x0: clientX, y0: clientY, moved: false };
    ntDrawRedraw();
    return ntDrawDrag;
  }
  function ntMoveStroke(clientX, clientY, key) {
    var d = ntDrawDrag;
    if (!d || d.key !== key) return false;
    if (!d.moved && (Math.abs(clientX - d.x0) > 3 || Math.abs(clientY - d.y0) > 3)) d.moved = true;
    var pt = ntDrawPoint({ clientX: clientX, clientY: clientY });
    var last = d.stroke.pts[d.stroke.pts.length - 1];
    var P = (ntDom && ntDom.paper && ntDom.paper.offsetWidth) || 300;
    /* v371 — 가까운 떨림 점은 버려요 (픽셀 거리 ~1.8px) */
    if (!last) {
      d.stroke.pts.push(pt);
      ntDrawRedraw();
    } else {
      var ddx = (pt[0] - last[0]) * P, ddy = pt[1] - last[1];
      if (ddx * ddx + ddy * ddy >= 3.24) {
        d.stroke.pts.push(pt);
        if (d.stroke.pts.length > 3000) d.stroke.pts.shift();
        ntDrawRedraw();
      }
    }
    return true;
  }
  function ntEndStroke(key) {
    var d = ntDrawDrag;
    if (!d || d.key !== key) return false;
    ntDrawDrag = null;
    ntPushUndo();
    var n = ntCurrentNote();
    if (n) {
      ntCurStrokes().push(d.stroke);
      n.updated = Date.now();
      ntStrokesDirty = true;
      ntDrawSync();
      ntSaveStrokesSoon();
      playSfx('marker');
    }
    return true;
  }
  function ntDrawPointerDown(e) {
    if (!ntDom || !ntDom.draw) return;
    if (ntPinchActive) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    var ui = ntUi();
    ntPtrDownAt = Date.now();
    var key = 'p' + e.pointerId;
    if (ui.tool === 'pen') {
      if (ntDrawDrag) return; /* 다른 손가락이 이미 그리는 중이면 두 번째 획은 무시 */
      e.preventDefault();
      ntBeginStroke(e.clientX, e.clientY, key);
      try { ntDom.draw.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    } else if (ui.tool === 'eraser') {
      if (ntEraseDrag) return;
      var ehit = ntCharHitPierce(e.clientX, e.clientY);
      /* v374/v375 — 빈 공간(글자·손그림 선 위가 아님)에서 시작하면 지우개 대신 스크롤 */
      if (!ehit && !ntEraserStrokeHitAt(e.clientX, e.clientY)) return;
      e.preventDefault();
      ntEraseDrag = { key: key, startChar: ehit, curChar: ehit, moved: false, pushed: false, hitAny: false };
      try { ntDom.draw.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
      if (ehit && ntEraseAtBoundary({ node: ehit.node, offset: ehit.index })) { ntEraseDrag.pushed = true; ntEraseDrag.hitAny = true; }
      if (ntEraserStrokeHit(e.clientX, e.clientY, ntEraseDrag)) ntEraseDrag.hitAny = true;
    }
  }
  function ntDrawPointerMove(e) {
    var key = 'p' + e.pointerId;
    if (ntDrawDrag && ntDrawDrag.key === key) {
      if (e.cancelable) e.preventDefault();
      ntMoveStroke(e.clientX, e.clientY, key);
      return;
    }
    if (ntEraseDrag && ntEraseDrag.key === key) {
      if (ntPinchActive) return;
      if (e.cancelable) e.preventDefault();
      var er = ntEraseDrag;
      if (!er.moved) er.moved = true;
      /* v375 — 지우개 드래그도 실제 글자 위만 범위에 넣어요 (빈 공간에서 줄 끝·문단 끝으로 넓어지지 않게) */
      var ehit2 = ntCharHitPierce(e.clientX, e.clientY, false);
      if (ehit2) er.curChar = ehit2;
      if (ntEraserStrokeHit(e.clientX, e.clientY, er)) er.hitAny = true;
    }
  }
  function ntDrawPointerEnd(e) {
    var key = 'p' + e.pointerId;
    if (ntDrawDrag && ntDrawDrag.key === key) {
      try { ntDom.draw.releasePointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
      ntEndStroke(key);
      return;
    }
    if (ntEraseDrag && ntEraseDrag.key === key) {
      var er = ntEraseDrag;
      ntEraseDrag = null;
      try { ntDom.draw.releasePointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
      if (er.moved && er.startChar && er.curChar) {
        var r = ntCharRange(er.startChar, er.curChar);
        if (r) { if (ntEraseRange(r)) { er.pushed = true; er.hitAny = true; } }
      }
      if (er.pushed || er.hitAny) {
        try { ntAfterEdit(); } catch (eAe) { /* 무시 */ }
        ntSaveStrokesSoon();
        playSfx('softTick');
      }
    }
  }
  function ntDrawPointerCancel(e) {
    var key = 'p' + e.pointerId;
    if (ntDrawDrag && ntDrawDrag.key === key) { ntDrawDrag = null; ntDrawRedraw(); }
    if (ntEraseDrag && ntEraseDrag.key === key) { ntEraseDrag = null; }
  }

  /* ---------- 표 삽입 · 행/열 추가 · 양끝 크기 조절 (v368) ---------- */
  function ntToggleShapePop() {
    if (!ntDom || !ntDom.shapePop || !ntDom.shapeBtn) return;
    if (!ntDom.shapePop.hidden) { ntClosePops(); return; }
    ntClosePops();
    ntDom.shapeBtn.classList.add('on');
    ntDom.shapeBtn.setAttribute('aria-pressed', 'true');
    ntPlacePop(ntDom.shapePop, ntDom.shapeBtn, 'below');
    playSfx('softTick');
  }
  function ntTextHost(noFocus) {
    if (!ntDom) return null;
    if (ntPlainNow()) {
      if (ntUi().tool !== 'text') ntSetTool('text', false, true);
      var nowN = ntCurrentNote();
      if (nowN && NT_CELLS[nowN.paper]) {
        var ae = document.activeElement;
        var boxEl = (ae && ae.closest) ? ae.closest('.nt-box') : null;
        if (boxEl && ntDom.boxes.contains(boxEl)) return boxEl;
        /* v370 — 칸 속지: 마지막으로 고른 칸(없으면 내용 칸/첫 칸)에 넣어요 */
        var fb = ntFocusedBoxEl();
        if (!fb) fb = ntDom.boxes.querySelector('.nt-box[data-cell="' + ntFlowTargetOf(nowN.paper) + '"]') || ntDom.boxes.querySelector('.nt-box');
        if (fb) { if (!noFocus) { try { fb.focus(); } catch (eF0) { /* 무시 */ } } return fb; }
        return null;
      }
      /* v377 — 자유 배치(도트·모눈·무지): 편집 중인 박스 → 선택된 박스 → 새 박스(선택 상태) */
      var be = ntBoxEditId ? ntBoxElById(ntBoxEditId) : null;
      if (be) return be;
      var bs = ntBoxSelId ? ntBoxElById(ntBoxSelId) : null;
      if (bs) { if (!noFocus) ntBoxEditEnter(ntBoxSelId); return bs; }
      if (ntDom.paper) {
        var pr = ntDom.paper.getBoundingClientRect();
        var nb0 = ntAddBoxAt(pr.left + pr.width * 0.22, pr.top + pr.height * 0.2, { noFocus: true });
        var eln = nb0 ? ntBoxElById(nb0.id) : null;
        if (eln) { if (!noFocus) ntBoxEditEnter(nb0.id); return eln; }
      }
      return null;
    }
    if (ntUi().tool !== 'text') ntSetTool('text', false, true);
    if (!noFocus) { try { ntDom.ed.focus(); } catch (e1) { /* 무시 */ } }
    return ntDom.ed;
  }
  function ntEnsureCaretIn(host) {
    var sel = window.getSelection();
    if (sel && sel.rangeCount && host.contains(sel.getRangeAt(0).commonAncestorContainer)) return sel.getRangeAt(0);
    var r = document.createRange();
    r.selectNodeContents(host);
    r.collapse(false);
    if (sel) { sel.removeAllRanges(); sel.addRange(r); }
    return r;
  }
  function ntEdContentW() {
    if (!ntDom || !ntDom.ed) return 300;
    var ed = ntDom.ed;
    var cs = window.getComputedStyle(ed);
    var w = ed.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    return Math.max(120, w || 300);
  }
  function ntApplyTableGeom(tb) {
    if (!tb) return;
    var wp = Number(tb.getAttribute('data-wp'));
    var ml = Number(tb.getAttribute('data-ml'));
    if (!(isFinite(wp) && tb.getAttribute('data-wp') !== null && wp >= 30 && wp <= 100)) return;
    if (!(isFinite(ml) && ml >= 0 && ml <= 70)) ml = 0;
    tb.style.width = wp + '%';
    tb.style.marginLeft = ml + '%';
    tb.style.tableLayout = 'fixed';
    ntApplyTableRows(tb);
  }
  function ntApplyTableRows(tb) {
    if (!tb) return;
    var hs = String(tb.getAttribute('data-rh') || '').split(',');
    var rows = tb.rows;
    for (var i = 0; i < rows.length; i++) {
      var h = Math.round(Number(hs[i]));
      if (isFinite(h) && h >= 20 && h <= 800) rows[i].style.height = h + 'px';
    }
  }
  function ntSyncTableCols(tb) {
    if (!tb) return;
    if (tb.getAttribute('data-wp') === null) return;
    var rows = tb.rows;
    var n = 0;
    for (var i = 0; i < rows.length; i++) n = Math.max(n, rows[i].cells.length);
    if (!n) return;
    var cg = tb.querySelector('colgroup');
    if (!cg) { cg = document.createElement('colgroup'); tb.insertBefore(cg, tb.firstChild); }
    cg.innerHTML = '';
    var cw = Math.round((100 / n) * 100) / 100;
    for (var c = 0; c < n; c++) { var ce = document.createElement('col'); ce.style.width = cw + '%'; cg.appendChild(ce); }
    ntApplyTableGeom(tb);
  }
  function ntInsertTable() {
    /* v370 — 표를 넣을 때 에디터를 포커스하지 않아요 (모바일 키보드 차단) */
    var wasFocused = !!(ntDom && ((document.activeElement === ntDom.ed) || (document.activeElement && document.activeElement.closest && document.activeElement.closest('.nt-box'))));
    var host = ntTextHost(true);
    if (!host) return;
    var r = ntEnsureCaretIn(host);
    ntPushUndo();
    var tb = document.createElement('table');
    tb.className = 'nt-table';
    tb.setAttribute('data-wp', '92');
    tb.setAttribute('data-ml', '0');
    for (var i = 0; i < 2; i++) {
      var tr = document.createElement('tr');
      for (var j = 0; j < 2; j++) {
        var td = document.createElement('td');
        td.setAttribute('contenteditable', 'true');
        td.appendChild(document.createElement('br'));
        tr.appendChild(td);
      }
      tb.appendChild(tr);
    }
    ntSyncTableCols(tb);
    r.collapse(false);
    r.insertNode(tb);
    var after = document.createElement('div');
    after.appendChild(document.createElement('br'));
    if (tb.nextSibling) tb.parentNode.insertBefore(after, tb.nextSibling); else tb.parentNode.appendChild(after);
    try {
      var cr = document.createRange();
      cr.setStart(tb.rows[0].cells[0], 0);
      cr.collapse(true);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(cr);
    } catch (e2) { /* 무시 */ }
    ntAfterEdit();
    ntPaintTableHandlesSoon();
    /* v370 — 커서를 표 안에 놓으면 브라우저가 에디터에 포커스를 줄 수 있어, 원래 포커스가 없었으면 다시 해제 */
    if (!wasFocused) { try { ntBlurEditing(); } catch (eTf) { /* 무시 */ } }
    playSfx('memo');
  }
  function ntCaretTable() {
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount) return null;
    var nd = sel.getRangeAt(0).startContainer;
    var el = nd.nodeType === 1 ? nd : nd.parentNode;
    if (!el || !el.closest) return null;
    var root = ntTextRoot();
    if (!root || !root.contains(el)) return null;
    return el.closest('table.nt-table');
  }
  function ntTableOp(kind) {
    var root = ntTextRoot();
    if (!root) return;
    var tb = ntCaretTable();
    if (!tb) {
      var tbs = root.querySelectorAll('table.nt-table');
      tb = tbs.length ? tbs[tbs.length - 1] : null;
    }
    if (!tb) { toast('표 없음'); return; }
    ntPushUndo();
    if (kind === 'del') {
      if (tb.parentNode) tb.parentNode.removeChild(tb);
      ntAfterEdit();
      ntPaintTableHandlesSoon();
      playSfx('delete');
      return;
    }
    if (tb.getAttribute('data-wp') === null) {
      tb.setAttribute('data-wp', '92');
      tb.setAttribute('data-ml', '0');
    }
    var rows = tb.rows;
    var cell = null;
    var sel = window.getSelection();
    if (sel && sel.rangeCount) {
      var nd = sel.getRangeAt(0).startContainer;
      var el = nd.nodeType === 1 ? nd : nd.parentNode;
      if (el && el.closest) cell = el.closest('td,th');
      if (cell && !tb.contains(cell)) cell = null;
    }
    if (!cell) cell = rows[rows.length - 1].cells[rows[rows.length - 1].cells.length - 1];
    var ri = cell.parentNode.rowIndex;
    if (kind === 'row') {
      var cols = rows[0].cells.length;
      var nr = document.createElement('tr');
      for (var c = 0; c < cols; c++) {
        var td = document.createElement('td');
        td.setAttribute('contenteditable', 'true');
        td.appendChild(document.createElement('br'));
        nr.appendChild(td);
      }
      if (rows[ri + 1]) rows[ri + 1].parentNode.insertBefore(nr, rows[ri + 1]);
      else rows[ri].parentNode.appendChild(nr);
    } else {
      for (var k = 0; k < rows.length; k++) {
        var isHead = rows[k].cells[0] && rows[k].cells[0].tagName === 'TH';
        var nc = document.createElement(isHead ? 'th' : 'td');
        nc.setAttribute('contenteditable', 'true');
        nc.appendChild(document.createElement('br'));
        var afterCell = rows[k].cells[Math.min(cell.cellIndex, rows[k].cells.length - 1)];
        if (afterCell.nextSibling) afterCell.parentNode.insertBefore(nc, afterCell.nextSibling);
        else afterCell.parentNode.appendChild(nc);
      }
    }
    ntSyncTableCols(tb);
    ntAfterEdit();
    ntPaintTableHandlesSoon();
    playSfx('memo');
  }

  /* ---- 표 투명 히트존 (v369 — 보이는 핸들 없음 · 좌우 너비 + 위아래 행 높이 조절) ---- */
  function ntPaintTableHandlesSoon() {
    if (ntTbSyncT) window.clearTimeout(ntTbSyncT);
    ntTbSyncT = window.setTimeout(function () { ntTbSyncT = 0; try { ntPaintTableHandles(); } catch (e0) { /* 무시 */ } }, 70);
  }
  function ntPaintTableHandles() {
    if (!ntDom || !ntDom.tableLayer || !ntDom.paper) return;
    var layer = ntDom.tableLayer;
    var root = ntTextRoot();
    if (!root || ntUi().stampArmed) { layer.innerHTML = ''; return; }
    var pr = ntDom.paper.getBoundingClientRect();
    var sc = (pr.width / (ntDom.paper.offsetWidth || 1)) || 1;
    if (!(sc > 0.01)) { layer.innerHTML = ''; return; }
    var html = '';
    var EDGE = 14;
    var tbs = root.querySelectorAll('table.nt-table');
    for (var i = 0; i < tbs.length; i++) {
      var tb = tbs[i];
      var r = tb.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      var left = (r.left - pr.left) / sc, top = (r.top - pr.top) / sc;
      var w = r.width / sc, h = r.height / sc;
      var rows = tb.rows;
      if (!rows.length) continue;
      var midL = left + EDGE / 2, midW = Math.max(4, w - EDGE);
      /* 가로 행 경계존: k=0 위 테두리(첫 행), k=1..n-1 행 사이 경계, k=n 아래 테두리(마지막 행) */
      var acc = 0;
      for (var k = 0; k < rows.length; k++) {
        html += '<div class="nt-tbz nt-tbz-row" data-tbi="' + i + '" data-tbh="row" data-tbk="' + k + '" style="left:' + midL.toFixed(1) + 'px;top:' + (top + acc - EDGE / 2).toFixed(1) + 'px;width:' + midW.toFixed(1) + 'px;height:' + EDGE + 'px"></div>';
        acc += rows[k].getBoundingClientRect().height / sc;
      }
      html += '<div class="nt-tbz nt-tbz-row nt-tbz-bottom" data-tbi="' + i + '" data-tbh="row" data-tbk="' + rows.length + '" style="left:' + midL.toFixed(1) + 'px;top:' + (top + h - EDGE / 2).toFixed(1) + 'px;width:' + midW.toFixed(1) + 'px;height:' + EDGE + 'px"></div>';
      /* 세로 좌우 테두리존: 왼쪽은 너비+위치, 오른쪽은 너비 */
      html += '<div class="nt-tbz nt-tbz-left" data-tbi="' + i + '" data-tbh="left" style="left:' + (left - EDGE / 2).toFixed(1) + 'px;top:' + top.toFixed(1) + 'px;width:' + EDGE + 'px;height:' + h.toFixed(1) + 'px"></div>';
      html += '<div class="nt-tbz nt-tbz-right" data-tbi="' + i + '" data-tbh="right" style="left:' + (left + w - EDGE / 2).toFixed(1) + 'px;top:' + top.toFixed(1) + 'px;width:' + EDGE + 'px;height:' + h.toFixed(1) + 'px"></div>';
    }
    layer.innerHTML = html;
  }
  function ntTableHandleDown(e) {
    if (!ntDom || !ntDom.tableLayer) return;
    if (ntPinchActive) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    var hEl = e.target && e.target.closest ? e.target.closest('.nt-tbz') : null;
    if (!hEl) return;
    var root = ntTextRoot(); if (!root) return;
    var idx = Number(hEl.getAttribute('data-tbi')) || 0;
    var tb = root.querySelectorAll('table.nt-table')[idx];
    if (!tb) return;
    e.preventDefault();
    e.stopPropagation();
    var paper = ntDom.paper; var pr = paper.getBoundingClientRect();
    var sc = (pr.width / (paper.offsetWidth || 1)) || 1;
    var side = hEl.getAttribute('data-tbh') || 'right';
    ntPushUndo();
    if (side === 'row') {
      var rows = tb.rows;
      if (!rows.length) return;
      var kk = Math.max(0, Math.min(rows.length, Number(hEl.getAttribute('data-tbk')) || 0));
      var hs = [];
      for (var ri = 0; ri < rows.length; ri++) hs.push(Math.max(24, Math.min(800, Math.round(rows[ri].getBoundingClientRect().height / sc))));
      ntTbDrag = {
        mode: 'row', key: 'p' + e.pointerId, tb: tb, k: kk,
        target: kk === 0 ? 0 : kk - 1, dir: kk === 0 ? -1 : 1,
        hs: hs, y0: e.clientY, sc: sc || 1
      };
    } else {
      if (tb.getAttribute('data-wp') === null) { tb.setAttribute('data-wp', '92'); tb.setAttribute('data-ml', '0'); }
      ntSyncTableCols(tb);
      var r = tb.getBoundingClientRect();
      var edW = ntEdContentW();
      ntTbDrag = {
        mode: 'col', key: 'p' + e.pointerId, tb: tb, side: side,
        x0: e.clientX, sc: sc || 1, edW: edW, w0: r.width / (sc || 1), ml0: (parseFloat(tb.style.marginLeft) || 0) / 100 * edW
      };
    }
    try { ntDom.tableLayer.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  }
  function ntTableHandleMove(e) {
    var d = ntTbDrag; if (!d || d.key !== 'p' + e.pointerId) return;
    if (e.cancelable) e.preventDefault();
    if (d.mode === 'row') {
      var dy = (e.clientY - d.y0) / d.sc;
      var hs = d.hs.slice();
      hs[d.target] = Math.max(24, Math.min(800, Math.round(d.hs[d.target] + d.dir * dy)));
      d.tb.setAttribute('data-rh', hs.join(','));
      ntApplyTableRows(d.tb);
      ntPaintTableHandles();
      return;
    }
    var dx = (e.clientX - d.x0) / d.sc;
    var w = d.w0, ml = d.ml0;
    if (d.side === 'left') { w = d.w0 - dx; ml = d.ml0 + dx; }
    else { w = d.w0 + dx; }
    ml = Math.max(0, Math.min(d.edW * 0.55, ml));
    w = Math.max(Math.min(120, d.edW * 0.35), Math.min(d.edW - ml, w));
    var wp = Math.max(30, Math.min(100, Math.round(w / d.edW * 1000) / 10));
    var mlp = Math.max(0, Math.min(70, Math.round(ml / d.edW * 1000) / 10));
    if (wp + mlp > 100) wp = Math.round((100 - mlp) * 10) / 10;
    d.tb.setAttribute('data-wp', String(wp));
    d.tb.setAttribute('data-ml', String(mlp));
    ntApplyTableGeom(d.tb);
    ntPaintTableHandles();
  }
  function ntTableHandleEnd(e) {
    var d = ntTbDrag; if (!d || d.key !== 'p' + e.pointerId) return;
    ntTbDrag = null;
    try { ntDom.tableLayer.releasePointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    ntAfterEdit();
    ntPaintTableHandlesSoon();
    playSfx('softTick');
  }

  /* ---------- 스탬프(도장) — 한 번 찍으면 도장 모드 자동 해제, 이동·크기·회전·삭제 (v368) ---------- */
  var NT_STAMP_PATHS = {
    'rect': '<rect x="12" y="22" width="76" height="56" rx="5"/>',
    'circle': '<circle cx="50" cy="50" r="36"/>',
    'tri': '<path d="M50 14 L88 84 H12 Z"/>',
    'arrow-r': '<path d="M14 50 H82 M60 26 L86 50 L60 74"/>',
    'arrow-l': '<path d="M86 50 H18 M40 26 L14 50 L40 74"/>',
    'arrow-u': '<path d="M50 86 V18 M26 42 L50 16 L74 42"/>',
    'arrow-d': '<path d="M50 14 V82 M26 58 L50 84 L74 58"/>',
    'line': '<path d="M12 50 H88"/>',
    'star': '<path d="M50 10 L61 39 L92 39 L67 58 L77 88 L50 69 L23 88 L33 58 L8 39 L39 39 Z"/>',
    'check': '<path d="M16 54 L40 78 L86 24"/>'
  };
  function ntToggleStampPop() {
    if (!ntDom || !ntDom.stampPop || !ntDom.stampBtn) return;
    if (!ntDom.stampPop.hidden) { ntClosePops(); return; }
    ntClosePops();
    ntDom.stampBtn.classList.add('on');
    ntPlacePop(ntDom.stampPop, ntDom.stampBtn, 'below');
    playSfx('softTick');
  }
  function ntDisarmStamp(silent) {
    var ui = ntUi();
    if (!ui.stampArmed) return;
    ui.stampArmed = '';
    if (ntDom && ntDom.stampBtn) { ntDom.stampBtn.classList.toggle('on', !!(ui.postitArmed || (ntDom.stampPop && !ntDom.stampPop.hidden))); ntDom.stampBtn.setAttribute('aria-pressed', ui.postitArmed ? 'true' : 'false'); }
    if (ntDom && ntDom.paper) ntDom.paper.classList.toggle('nt-stamp-arm', !!ui.postitArmed);
    try { ntPaintTableHandlesSoon(); } catch (e0) { /* 무시 */ }
    if (!silent) playSfx('softTick');
  }
  function ntArmStamp(shape) {
    if (NT_STAMP_SHAPES.indexOf(shape) < 0) return;
    try { ntBlurEditing(); } catch (eA0) { /* 무시 */ }
    ntCommitPostitEdit();
    var ui = ntUi();
    ui.stampArmed = shape;
    ui.postitArmed = '';
    ntStampSel = '';
    try { if (ntPostitSel) { ntPostitSel = ''; ntPaintPostits(); } } catch (eP0) { /* 무시 */ }
    ntPaintStamps();
    if (ntDom && ntDom.stampBtn) { ntDom.stampBtn.classList.add('on'); ntDom.stampBtn.setAttribute('aria-pressed', 'true'); }
    if (ntDom && ntDom.paper) ntDom.paper.classList.add('nt-stamp-arm');
    try { ntPaintTableHandles(); } catch (e0) { /* 무시 */ }
    try { save(); } catch (e1) { /* 무시 */ }
    playSfx('softTick');
  }
  function ntStampColor() {
    var ui = ntUi();
    /* v371 — 꾹 색상표로 고른 스탬프 색이 있으면 새 도장도 그 색 */
    var sc = ntHexClean(ui.stampColor);
    if (sc) return sc;
    var k = NT_PEN_COLOR_KEYS.indexOf(ui.penColor) >= 0 ? ui.penColor : 'black';
    return ntPenHex(k);
  }
  function ntStampSvg(st) {
    var col = /^#[0-9a-f]{3,8}$/i.test(String(st.color || '')) ? st.color : '#1f2937';
    var path = NT_STAMP_PATHS[st.shape] || NT_STAMP_PATHS.rect;
    return '<svg class="nt-st-svg" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="' + col + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">' + path + '</g></svg>';
  }
  function ntSelectedStamp() {
    var n = ntCurrentNote();
    var list = (n && Array.isArray(n.stamps)) ? n.stamps : [];
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === ntStampSel) return list[i];
    return null;
  }
  function ntStampSaveSoon() {
    if (ntStampSaveT) window.clearTimeout(ntStampSaveT);
    ntStampSaveT = window.setTimeout(function () { ntStampSaveT = 0; try { save(); } catch (e0) { /* 무시 */ } }, 180);
  }
  function ntPaintStampColorPop() {
    if (!ntDom || !ntDom.stampColPop) return;
    var st = ntSelectedStamp();
    var cur = st ? String(st.color || '').toLowerCase() : '';
    Array.prototype.forEach.call(ntDom.stampColPop.querySelectorAll('[data-nt="stamp-color"]'), function (b) {
      var k = b.getAttribute('data-color') || '';
      var on = !!cur && ntPenHex(k).toLowerCase() === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  /* v373/v374 — 헤더 아래 얇은 조절 바: 스탬프/포스트잇 선택 중에만.
     T 모드는 고정 서브바 없이 T 버튼 아래 슬림 팝업(#nt-t-pop)으로 [B·색1~3]을 띄워요.
     펜 모드는 서브바 없이 펜 팝업 안 색점 4개로 (헤더는 순수 1줄 유지). */
  function ntSyncSubbars() {
    if (!ntDom) return;
    var objOn = !!(ntSelectedStamp() || ntSelectedPostit());
    var slideOn = false;
    if (ntDom.slide) {
      ntDom.slide.classList.toggle('on', slideOn);
      ntDom.slide.setAttribute('aria-hidden', slideOn ? 'false' : 'true');
    }
    var sbarOn = !!(ntDom.stampBar && !ntDom.stampBar.hidden);
    if (ntDom.subbar) {
      ntDom.subbar.hidden = !sbarOn;
      ntDom.subbar.classList.toggle('is-slide', false);
      ntDom.subbar.classList.toggle('is-sbar', sbarOn);
    }
  }
  function ntStampBarApply() {
    if (!ntDom || !ntDom.stampBar) return;
    var st = ntSelectedStamp();
    var pi = st ? null : ntSelectedPostit();
    var on = !!(st || pi);
    if (!st) ntStampSel = '';
    if (!pi && !st) ntPostitSel = '';
    ntDom.stampBar.hidden = !on;
    ntDom.stampBar.classList.toggle('nt-postit-mode', !!pi);
    if (ntDom.postitDel) ntDom.postitDel.hidden = !pi;
    if (!on) { if (ntDom.stampColPop) ntDom.stampColPop.hidden = true; if (ntDom.postitColPop) ntDom.postitColPop.hidden = true; try { ntSyncSubbars(); } catch (eSb0) { /* 무시 */ } return; }
    var tgt = st || pi;
    var minS = pi ? 56 : 16;
    var sz;
    if (pi) {
      var pwA = Math.max(56, Math.min(1200, Math.round(Number(pi.w) || Number(pi.size) || 132)));
      var phA = Math.max(56, Math.min(1200, Math.round(Number(pi.h) || Number(pi.size) || 132)));
      sz = Math.max(pwA, phA);
    } else {
      sz = Math.max(minS, Math.min(360, Math.round(Number(tgt.size) || 84)));
    }
    if (ntDom.stampSize) {
      var maxS = pi ? String(Math.max(400, Math.round(ntDom.paper ? (ntDom.paper.offsetWidth || 431) : 431))) : '360';
      if (ntDom.stampSize.min !== String(minS)) ntDom.stampSize.min = String(minS);
      if (ntDom.stampSize.max !== maxS) ntDom.stampSize.max = maxS;
      if (Number(ntDom.stampSize.value) !== sz) ntDom.stampSize.value = String(sz);
    }
    if (ntDom.stampColDot) {
      var dcol = /^#[0-9a-f]{3,8}$/i.test(String(tgt.color || '')) ? tgt.color : (pi ? '#fff3a6' : '#1f2937');
      ntDom.stampColDot.style.background = dcol;
    }
    if (ntDom.stampRot) ntDom.stampRot.setAttribute('aria-label', '회전 ' + Math.round(Number(tgt.rot) || 0) + '도');
    /* v374 — 포스트잇 조절 바: [B 굵게] · [글자색] (스탬프일 뗀 숨김) */
    if (ntDom.postitB) {
      var pbOn = !!(pi && pi.bold);
      ntDom.postitB.classList.toggle('on', pbOn);
      ntDom.postitB.setAttribute('aria-pressed', pbOn ? 'true' : 'false');
    }
    if (ntDom.postitTcdot) ntDom.postitTcdot.style.background = (pi && ntHexClean(pi.textColor)) || '#4a3d4c';
    /* v372 — 상단 조절 바 색상 칸 3개: 슬롯 색 배경 + 현재 색과 같으면 링 표시 */
    if (ntDom.objCols) {
      var cols3 = ntObjColors(pi ? 'postit' : 'stamp');
      var curCol = String(tgt.color || '').toLowerCase();
      ntDom.objCols.forEach(function (b, i) {
        var hx3 = cols3[i] || '';
        var ic3 = b.querySelector('i'); if (ic3) ic3.style.background = hx3;
        var on3 = !!hx3 && hx3.toLowerCase() === curCol;
        b.classList.toggle('on', on3);
        b.setAttribute('aria-pressed', on3 ? 'true' : 'false');
      });
    }
    if (st) { ntPaintStampColorPop(); if (ntDom.postitColPop) ntDom.postitColPop.hidden = true; }
    else { ntPostitPaintColPop(); if (ntDom.stampColPop) ntDom.stampColPop.hidden = true; }
    try { ntSyncSubbars(); } catch (eSb1) { /* 무시 */ }
  }
  function ntPaintStamps() {
    if (!ntDom || !ntDom.stampLayer) return;
    var layer = ntDom.stampLayer;
    var n = ntCurrentNote();
    var list = (n && Array.isArray(n.stamps)) ? n.stamps : [];
    var alive = false;
    var html = '';
    list.forEach(function (st) {
      if (st.id === ntStampSel) alive = true;
      var sel = st.id === ntStampSel;
      var sz = Math.max(16, Math.min(360, Math.round(Number(st.size) || 84)));
      html += '<div class="nt-stamp' + (sel ? ' sel' : '') + '" data-sid="' + esc(st.id) + '" style="left:' + Number(st.x).toFixed(1) + '%;top:' + Number(st.y).toFixed(1) + '%;width:' + sz + 'px;height:' + sz + 'px;transform:translate(-50%,-50%) rotate(' + (Math.round(Number(st.rot) || 0)) + 'deg)">'
        + ntStampSvg(st)
        + (sel ? '<button type="button" class="nt-st-x" data-sth="x" aria-label="스탬프 삭제">×</button>' : '')
        + '</div>';
    });
    if (!alive) ntStampSel = '';
    layer.innerHTML = html;
    try { ntStampBarApply(); } catch (eSb) { /* 무시 */ }
  }
  function ntPlaceStamp(clientX, clientY) {
    var ui = ntUi();
    var shape = ui.stampArmed;
    if (!shape || NT_STAMP_SHAPES.indexOf(shape) < 0) return;
    var n = ntCurrentNote(); if (!n || !ntDom || !ntDom.paper) return;
    var pr = ntDom.paper.getBoundingClientRect();
    if (!pr.width || !pr.height) return;
    var x = Math.max(2, Math.min(98, Math.round((clientX - pr.left) / pr.width * 1000) / 10));
    var y = Math.max(2, Math.min(98, Math.round((clientY - pr.top) / pr.height * 1000) / 10));
    if (!Array.isArray(n.stamps)) n.stamps = [];
    ntPushUndo();
    var id = 'ns' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    n.stamps.push({ id: id, shape: shape, x: x, y: y, size: 84, rot: 0, color: ntStampColor() });
    n.updated = Date.now();
    ntStampSel = '';
    /* 한 번 찍으면 도장 모드는 바로 자동 해제! (실수로 연타 도장 방지) */
    ntDisarmStamp(true);
    ntPaintStamps();
    try { save(); } catch (e0) { /* 무시 */ }
    playSfx('memo');
  }
  function ntStampPointerDown(e) {
    if (!ntDom || !ntDom.stampLayer) return;
    if (ntPinchActive) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    var stEl = e.target && e.target.closest ? e.target.closest('.nt-stamp') : null;
    if (!stEl) return;
    var sid = stEl.getAttribute('data-sid');
    var n = ntCurrentNote(); if (!n) return;
    var list = Array.isArray(n.stamps) ? n.stamps : (n.stamps = []);
    var st = null; list.forEach(function (x) { if (x.id === sid) st = x; });
    if (!st) return;
    e.preventDefault();
    e.stopPropagation();
    var act = e.target && e.target.getAttribute ? e.target.getAttribute('data-sth') : '';
    if (act === 'x') {
      ntPushUndo();
      n.stamps = list.filter(function (x) { return x.id !== sid; });
      if (ntStampSel === sid) ntStampSel = '';
      n.updated = Date.now();
      ntPaintStamps();
      try { save(); } catch (e0) { /* 무시 */ }
      playSfx('delete');
      return;
    }
    var paper = ntDom.paper; var pr = paper.getBoundingClientRect();
    var sc = (pr.width / (paper.offsetWidth || 1)) || 1;
    var lw = paper.offsetWidth || 1, lh = paper.offsetHeight || 1;
    if (ntStampSel !== sid) {
      ntStampSel = sid;
      /* v372 — 스탬프를 고르면 포스트잇 선택·편집은 해제 */
      if (ntPostitSel || ntPostitEdit) { try { ntCommitPostitEdit(); } catch (ePc0) { /* 무시 */ } ntPostitSel = ''; ntPaintPostits(); }
      try { if (ntBoxSelId || ntBoxEditId) ntBoxDeselectAll(); } catch (eS0x) { /* 무시 */ }
      try { if (ntPhotoSelMid || ntPhotoCrop) ntPhotoDeselect(); } catch (eS0y) { /* 무시 */ }
      ntPaintStamps();
    }
    ntPushUndo();
    ntStampDrag = { mode: 'move', key: 'p' + e.pointerId, st: st, x0: e.clientX, y0: e.clientY, sx: Number(st.x) || 0, sy: Number(st.y) || 0, lw: lw, lh: lh, sc: sc || 1 };
    ntDragGuardStart();
    try { ntDom.stampLayer.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  }
  function ntStampPointerMove(e) {
    var d = ntStampDrag; if (!d || d.key !== 'p' + e.pointerId) return;
    if (e.cancelable) e.preventDefault();
    var st = d.st;
    if (d.mode === 'move') {
      var dx = (e.clientX - d.x0) / d.sc, dy = (e.clientY - d.y0) / d.sc;
      st.x = Math.round(Math.max(0, Math.min(100, d.sx + dx / d.lw * 100)) * 10) / 10;
      st.y = Math.round(Math.max(0, Math.min(100, d.sy + dy / d.lh * 100)) * 10) / 10;
    } else if (d.mode === 'size') {
      var r = Math.max(10, Math.hypot(e.clientX - d.cx, e.clientY - d.cy));
      st.size = Math.max(16, Math.min(360, Math.round(d.size0 * r / d.r0)));
    } else if (d.mode === 'rot') {
      var a = Math.atan2(e.clientY - d.cy, e.clientX - d.cx) * 180 / Math.PI;
      var nr = d.rot0 + (a - d.a0);
      while (nr > 180) nr -= 360; while (nr < -180) nr += 360;
      st.rot = Math.round(nr);
    }
    ntPaintStamps();
  }
  function ntStampPointerEnd(e) {
    var d = ntStampDrag; if (!d || d.key !== 'p' + e.pointerId) return;
    ntStampDrag = null;
    ntDragGuardEnd();
    try { ntDom.stampLayer.releasePointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    var n = ntCurrentNote();
    if (n) n.updated = Date.now();
    ntPaintStamps();
    try { save(); } catch (e0) { /* 무시 */ }
    playSfx('softTick');
  }

  /* ---------- v372 — 포스트잇 (사각·원형) · 상단 아이콘 꾹 눌러 순서 변경 ---------- */
  var ntPostitSel = '';
  var ntPostitEdit = '';
  var ntPostitDrag = null;
  var ntPostitSaveT = 0;
  var ntHdrHold = null;
  var ntHdrDragEndAt = 0;

  function ntPostitsOf(n) {
    if (!n) return [];
    if (!Array.isArray(n.postits)) n.postits = [];
    return n.postits;
  }
  function ntSelectedPostit() {
    var n = ntCurrentNote();
    var list = (n && Array.isArray(n.postits)) ? n.postits : [];
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === ntPostitSel) return list[i];
    return null;
  }
  function ntPostitSaveSoon() {
    if (ntPostitSaveT) window.clearTimeout(ntPostitSaveT);
    ntPostitSaveT = window.setTimeout(function () { ntPostitSaveT = 0; try { save(); } catch (e0) { /* 무시 */ } }, 220);
  }
  function ntArmPostit(shape) {
    if (NT_POSTIT_SHAPES.indexOf(shape) < 0) return;
    try { ntBlurEditing(); } catch (eA0) { /* 무시 */ }
    ntCommitPostitEdit();
    var ui = ntUi();
    ui.postitArmed = shape;
    ui.stampArmed = '';
    ntStampSel = '';
    ntPostitSel = '';
    ntPaintStamps();
    if (ntDom && ntDom.stampBtn) { ntDom.stampBtn.classList.add('on'); ntDom.stampBtn.setAttribute('aria-pressed', 'true'); }
    if (ntDom && ntDom.paper) ntDom.paper.classList.add('nt-stamp-arm');
    ntPaintPostits();
    try { ntPaintTableHandles(); } catch (e0) { /* 무시 */ }
    try { save(); } catch (e1) { /* 무시 */ }
    playSfx('softTick');
  }
  function ntDisarmPostit(silent) {
    var ui = ntUi();
    if (!ui.postitArmed) return;
    ui.postitArmed = '';
    if (ntDom && ntDom.paper) ntDom.paper.classList.toggle('nt-stamp-arm', !!ui.stampArmed);
    if (ntDom && ntDom.stampBtn) {
      ntDom.stampBtn.classList.toggle('on', !!(ui.stampArmed || (ntDom.stampPop && !ntDom.stampPop.hidden)));
      ntDom.stampBtn.setAttribute('aria-pressed', ui.stampArmed ? 'true' : 'false');
    }
    if (!silent) playSfx('softTick');
  }
  /* v373 — 포스트잇 8방향 완전 투명 히트존(상·하·좌·우 4면 + 4모서리): 보이는 핸들·테두리 점 없음 */
  function ntPostitZonesHtml(pw, ph) {
    var C = Math.max(10, Math.min(20, Math.round(Math.min(pw, ph) * 0.2)));
    var E = Math.max(8, Math.min(16, Math.round(Math.min(pw, ph) * 0.15)));
    var midW = Math.max(8, pw - C * 2);
    var midH = Math.max(8, ph - C * 2);
    function z(k, s) { return '<i class="nt-phz nt-phz-' + k + '" data-ph="' + k + '" aria-hidden="true" style="' + s + '"></i>'; }
    return z('n', 'left:' + C + 'px;top:0;width:' + midW + 'px;height:' + E + 'px')
      + z('s', 'left:' + C + 'px;bottom:0;width:' + midW + 'px;height:' + E + 'px')
      + z('w', 'left:0;top:' + C + 'px;width:' + E + 'px;height:' + midH + 'px')
      + z('e', 'right:0;top:' + C + 'px;width:' + E + 'px;height:' + midH + 'px')
      + z('nw', 'left:0;top:0;width:' + C + 'px;height:' + C + 'px')
      + z('ne', 'right:0;top:0;width:' + C + 'px;height:' + C + 'px')
      + z('sw', 'left:0;bottom:0;width:' + C + 'px;height:' + C + 'px')
      + z('se', 'right:0;bottom:0;width:' + C + 'px;height:' + C + 'px');
  }
  function ntPostitWH(p) {
    var sz0 = Math.round(Number(p.size) || 132);
    var pw = Math.max(56, Math.min(1200, Math.round(Number(p.w) || sz0)));
    var ph = Math.max(56, Math.min(1200, Math.round(Number(p.h) || sz0)));
    return [pw, ph];
  }
  function ntPostitHtml(p) {
    var col = /^#[0-9a-f]{3,8}$/i.test(String(p.color || '')) ? p.color : '#fff3a6';
    var wh = ntPostitWH(p), pw = wh[0], ph = wh[1];
    var shape = p.shape === 'circle' ? 'circle' : 'square';
    var sel = p.id === ntPostitSel;
    var edit = p.id === ntPostitEdit;
    /* v374 — 포스트잇 회전 삭제(항상 0도) · 굵게(bold)·글자색(textColor) 영구 저장 */
    var tc = ntHexClean(p.textColor) || '';
    var bold = !!p.bold;
    return '<div class="nt-postit nt-pi-' + shape + (sel ? ' sel' : '') + (edit ? ' editing' : '') + (bold ? ' nt-pi-bold' : '') + '" data-pid="' + esc(p.id) + '" style="left:' + Number(p.x).toFixed(1) + '%;top:' + Number(p.y).toFixed(1) + '%;width:' + pw + 'px;height:' + ph + 'px;background:' + col + ';transform:translate(-50%,-50%)">'
      + '<div class="nt-pi-text" contenteditable="' + (edit ? 'true' : 'false') + '" spellcheck="false" aria-label="포스트잇 글자"' + (tc ? ' style="color:' + tc + '"' : '') + '>' + (p.html || '') + '</div>'
      + ntPostitZonesHtml(pw, ph)
      + '</div>';
  }
  /* v374 — 포스트잇 굵게·글자색 변경: 편집 중이면 포커스를 잃지 않게 그 자리에서 스타일만 바꾸고,
     아니면 다시 그려요 */
  function ntPostitAfterStyle(p) {
    if (!p) return;
    var n = ntCurrentNote(); if (n) n.updated = Date.now();
    if (ntDom && ntDom.postitLayer && ntPostitEdit === p.id) {
      var el = ntDom.postitLayer.querySelector('.nt-postit[data-pid="' + p.id + '"]');
      if (el) {
        el.classList.toggle('nt-pi-bold', !!p.bold);
        var te = el.querySelector('.nt-pi-text');
        if (te) te.style.color = ntHexClean(p.textColor) || '';
        return;
      }
    }
    ntPaintPostits();
  }
  function ntPaintPostits() {
    if (!ntDom || !ntDom.postitLayer) return;
    var n = ntCurrentNote();
    var list = (n && Array.isArray(n.postits)) ? n.postits : [];
    var alive = false;
    var html = '';
    list.forEach(function (p) {
      if (!p || !p.id) return;
      if (p.id === ntPostitSel) alive = true;
      html += ntPostitHtml(p);
    });
    if (!alive) { ntPostitSel = ''; ntPostitEdit = ''; }
    ntDom.postitLayer.innerHTML = html;
    try { ntStampBarApply(); } catch (eP0) { /* 무시 */ }
  }
  function ntPlacePostit(clientX, clientY) {
    var ui = ntUi();
    var shape = ui.postitArmed;
    if (NT_POSTIT_SHAPES.indexOf(shape) < 0) return;
    var n = ntCurrentNote(); if (!n || !ntDom || !ntDom.paper) return;
    var pr = ntDom.paper.getBoundingClientRect();
    if (!pr.width || !pr.height) return;
    var x = Math.max(4, Math.min(96, Math.round((clientX - pr.left) / pr.width * 1000) / 10));
    var y = Math.max(4, Math.min(96, Math.round((clientY - pr.top) / pr.height * 1000) / 10));
    var list = ntPostitsOf(n);
    ntPushUndo();
    var id = 'npi' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    var col = ntHexClean(ui.postitColor) || (shape === 'circle' ? '#ffd3e2' : '#fff3a6');
    list.push({ id: id, shape: shape, x: x, y: y, w: 132, h: 132, size: 132, rot: 0, color: col, bold: false, textColor: '', html: '' });
    n.updated = Date.now();
    ntStampSel = '';
    ntPostitSel = id; /* 방금 찍은 포스트잇은 선택 상태(조절 바 보임) */
    ntPostitEdit = '';
    ntDisarmPostit(true);
    ntPaintStamps();
    ntPaintPostits();
    try { save(); } catch (e0) { /* 무시 */ }
    playSfx('memo');
  }
  function ntDeletePostit(pid) {
    var n = ntCurrentNote(); if (!n || !pid) return;
    var list = ntPostitsOf(n);
    var idx = -1; for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === pid) { idx = i; break; }
    if (idx < 0) return;
    ntPushUndo();
    list.splice(idx, 1);
    if (ntPostitSel === pid) { ntPostitSel = ''; ntPostitEdit = ''; }
    n.updated = Date.now();
    ntPaintPostits();
    try { save(); } catch (e0) { /* 무시 */ }
    playSfx('delete');
  }
  function ntApplyPostitColor(hex) {
    var h = ntHexClean(hex); if (!h) return;
    var ui = ntUi();
    ui.postitColor = h;
    var p = ntSelectedPostit();
    if (p && String(p.color || '').toLowerCase() !== h) {
      ntPushUndo();
      p.color = h;
      var n = ntCurrentNote(); if (n) n.updated = Date.now();
      ntPaintPostits();
    }
    if (ntDom && ntDom.postitColPop) ntDom.postitColPop.hidden = true;
    try { ntStampBarApply(); } catch (e1) { /* 무시 */ }
    try { save(); } catch (e2) { /* 무시 */ }
    playSfx('softTick');
  }
  function ntPostitPaintColPop() {
    if (!ntDom || !ntDom.postitColPop) return;
    var p = ntSelectedPostit();
    var cur = p ? String(p.color || '').toLowerCase() : (ntUi().postitColor || '').toLowerCase();
    Array.prototype.forEach.call(ntDom.postitColPop.querySelectorAll('[data-nt="postit-color"]'), function (b) {
      var on = (b.getAttribute('data-hx') || '').toLowerCase() === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function ntCommitPostitEdit() {
    if (!ntPostitEdit) return;
    var pid = ntPostitEdit;
    ntPostitEdit = '';
    var n = ntCurrentNote();
    var list = (n && Array.isArray(n.postits)) ? n.postits : [];
    var p = null; list.forEach(function (x) { if (x && x.id === pid) p = x; });
    var el = ntDom && ntDom.postitLayer ? ntDom.postitLayer.querySelector('.nt-postit[data-pid="' + pid + '"]') : null;
    if (el) {
      var te = el.querySelector('.nt-pi-text');
      if (te && p) p.html = ntCleanHtml(te.innerHTML).slice(0, 4000);
      el.classList.remove('editing');
      if (te) { te.setAttribute('contenteditable', 'false'); try { te.blur(); } catch (e0) { /* 무시 */ } }
    }
    if (n && p) n.updated = Date.now();
    try { save(); } catch (e1) { /* 무시 */ }
  }
  function ntPostitStartEdit(pid) {
    if (!ntDom || !ntDom.postitLayer || !pid) return;
    ntCommitPostitEdit();
    ntPostitEdit = pid;
    var el = ntDom.postitLayer.querySelector('.nt-postit[data-pid="' + pid + '"]');
    if (!el) { ntPostitEdit = ''; return; }
    el.classList.add('editing');
    var te = el.querySelector('.nt-pi-text');
    if (te) {
      te.setAttribute('contenteditable', 'true');
      try {
        te.focus();
        var r = document.createRange(); r.selectNodeContents(te); r.collapse(false);
        var s = window.getSelection(); if (s) { s.removeAllRanges(); s.addRange(r); }
      } catch (e0) { /* 무시 */ }
    }
  }
  function ntPostitPointerDown(e) {
    if (!ntDom || !ntDom.postitLayer || ntPinchActive) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    var tgt = e.target;
    var el = tgt && tgt.closest ? tgt.closest('.nt-postit') : null;
    if (!el || !ntDom.postitLayer.contains(el)) return;
    var pid = el.getAttribute('data-pid');
    var n = ntCurrentNote(); if (!n) return;
    var list = ntPostitsOf(n);
    var p = null; list.forEach(function (x) { if (x && x.id === pid) p = x; });
    if (!p) return;
    var act = tgt.getAttribute ? tgt.getAttribute('data-pih') : '';
    if (act === 'x') { e.preventDefault(); e.stopPropagation(); ntDeletePostit(pid); return; }
    var zoneEl = tgt.closest ? tgt.closest('.nt-phz') : null;
    var phKey = zoneEl ? (zoneEl.getAttribute('data-ph') || '') : '';
    /* 편집 중인 포스트잇의 글자를 직접 누르면(히트존 밖) 기본 커서 이동 그대로 */
    if (!phKey && ntPostitEdit === pid && tgt.closest('.nt-pi-text')) { e.stopPropagation(); return; }
    e.preventDefault();
    e.stopPropagation();
    ntCommitPostitEdit();
    var wasSel = (ntPostitSel === pid);
    if (!wasSel) {
      ntStampSel = '';
      try { if (ntBoxSelId || ntBoxEditId) ntBoxDeselectAll(); } catch (eP0x) { /* 무시 */ }
      try { if (ntPhotoSelMid || ntPhotoCrop) ntPhotoDeselect(); } catch (eP0y) { /* 무시 */ }
      ntPostitSel = pid;
      try { ntBlurEditing(); } catch (eB0) { /* 무시 */ }
      ntPaintStamps();
      ntPaintPostits();
      el = ntDom.postitLayer.querySelector('.nt-postit[data-pid="' + pid + '"]') || el;
    }
    var paper = ntDom.paper; var pr = paper.getBoundingClientRect();
    var sc = (pr.width / (paper.offsetWidth || 1)) || 1;
    var wh = ntPostitWH(p);
    ntPostitDrag = {
      key: 'p' + e.pointerId, pid: pid, el: el, mode: phKey ? 'resize' : 'move', ph: phKey,
      x0: e.clientX, y0: e.clientY, sx: Number(p.x) || 0, sy: Number(p.y) || 0,
      w0: wh[0], h0: wh[1], rot: Number(p.rot) || 0,
      lw: paper.offsetWidth || 1, lh: paper.offsetHeight || 1, sc: sc || 1, moved: false, wasSel: wasSel
    };
    ntDragGuardStart();
    try { ntDom.postitLayer.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  }
  function ntPostitPointerMove(e) {
    var d = ntPostitDrag; if (!d || d.key !== 'p' + e.pointerId) return;
    if (e.cancelable) e.preventDefault();
    var n = ntCurrentNote(); if (!n) return;
    var list = ntPostitsOf(n); var p = null; list.forEach(function (x) { if (x && x.id === d.pid) p = x; });
    if (!p) return;
    var dx = (e.clientX - d.x0) / d.sc, dy = (e.clientY - d.y0) / d.sc;
    if (!d.moved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) { d.moved = true; ntPushUndo(); }
    if (!d.moved) return;
    if (d.mode === 'resize') {
      /* 회전각을 반영해 포스트잇 로컬 좌표계로 포인터 이동량을 변환 */
      var rad = d.rot * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad);
      var lx = dx * cos + dy * sin, ly = -dx * sin + dy * cos;
      var ph = d.ph;
      var hasE = ph.indexOf('e') >= 0, hasW = ph.indexOf('w') >= 0, hasS = ph.indexOf('s') >= 0, hasN = ph.indexOf('n') >= 0;
      var MIN = 56;
      var maxW = Math.max(MIN, Math.round(d.lw)), maxH = Math.max(MIN, Math.round(d.lh));
      var nw = d.w0, nh = d.h0, dcx = 0, dcy = 0;
      if (hasE) { nw = Math.max(MIN, Math.min(maxW, d.w0 + lx)); dcx = (nw - d.w0) / 2; }
      else if (hasW) { nw = Math.max(MIN, Math.min(maxW, d.w0 - lx)); dcx = (d.w0 - nw) / 2; }
      if (hasS) { nh = Math.max(MIN, Math.min(maxH, d.h0 + ly)); dcy = (nh - d.h0) / 2; }
      else if (hasN) { nh = Math.max(MIN, Math.min(maxH, d.h0 - ly)); dcy = (d.h0 - nh) / 2; }
      p.w = Math.round(nw); p.h = Math.round(nh); p.size = Math.max(p.w, p.h);
      var wcx = dcx * cos - dcy * sin, wcy = dcx * sin + dcy * cos;
      p.x = Math.round(Math.max(0, Math.min(100, d.sx + wcx / d.lw * 100)) * 10) / 10;
      p.y = Math.round(Math.max(0, Math.min(100, d.sy + wcy / d.lh * 100)) * 10) / 10;
      if (d.el) {
        d.el.style.left = p.x + '%'; d.el.style.top = p.y + '%';
        d.el.style.width = p.w + 'px'; d.el.style.height = p.h + 'px';
      }
      return;
    }
    p.x = Math.round(Math.max(0, Math.min(100, d.sx + dx / d.lw * 100)) * 10) / 10;
    p.y = Math.round(Math.max(0, Math.min(100, d.sy + dy / d.lh * 100)) * 10) / 10;
    if (d.el) { d.el.style.left = p.x + '%'; d.el.style.top = p.y + '%'; }
  }
  function ntPostitPointerEnd(e) {
    var d = ntPostitDrag; if (!d || d.key !== 'p' + e.pointerId) return;
    ntPostitDrag = null;
    ntDragGuardEnd();
    try { ntDom.postitLayer.releasePointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    if (Date.now() - ntPinchEndAt < 450) { ntPaintPostits(); return; }
    var n = ntCurrentNote();
    if (d.moved) {
      if (n) n.updated = Date.now();
      ntPaintPostits();
      try { save(); } catch (e0) { /* 무시 */ }
      playSfx('softTick');
      return;
    }
    if (d.mode === 'resize') { ntPaintPostits(); playSfx('softTick'); return; }
    if (d.wasSel) ntPostitStartEdit(d.pid);
    playSfx('softTick');
  }
  function ntHeaderOrderNow() {
    var out = [];
    if (!ntDom || !ntDom.hmid) return out;
    Array.prototype.forEach.call(ntDom.hmid.querySelectorAll('.nt-ico-btn[data-hid]'), function (b) { out.push(b.getAttribute('data-hid')); });
    return out;
  }
  function ntApplyHeaderOrder() {
    if (!ntDom || !ntDom.hmid) return;
    var order = ntNormHeaderOrder(ntUi().headerOrder);
    var map = {};
    Array.prototype.forEach.call(ntDom.hmid.querySelectorAll('.nt-ico-btn[data-hid]'), function (b) { map[b.getAttribute('data-hid')] = b; });
    order.forEach(function (id) { if (map[id]) ntDom.hmid.appendChild(map[id]); });
  }
  /* v372 — 사진 팝오버 '붙여넣기': navigator.clipboard.read()로 클립보드 이미지를 읽어 기존 WebP·IndexedDB 파이프라인으로 삽입 */
  function ntPasteFromClipboard() {
    var cbr = (navigator.clipboard && navigator.clipboard.read) ? navigator.clipboard : null;
    if (!cbr) { try { toast('이 브라우저에서는 클립보드 사진을 읽을 수 없어요'); } catch (e0) { /* 무시 */ } return; }
    cbr.read().then(function (items) {
      var blobP = null;
      (items || []).forEach(function (it) {
        if (blobP || !it) return;
        var types = Array.prototype.slice.call(it.types || []);
        for (var j = 0; j < types.length; j++) {
          if (String(types[j]).indexOf('image/') === 0) {
            try { blobP = it.getType(types[j]); } catch (e1) { blobP = null; }
            break;
          }
        }
      });
      if (!blobP) { try { toast('클립보드에 사진이 없어요'); } catch (e2) { /* 무시 */ } return; }
      return blobP.then(function (blob) {
        if (!blob || !/^image\//.test(blob.type || '')) { try { toast('클립보드에 사진이 없어요'); } catch (e3) { /* 무시 */ } return; }
        ntPhotoHandleFile(blob);
      });
    }).catch(function () {
      try { toast('클립보드 읽기 권한이 필요해요'); } catch (e4) { /* 무시 */ }
    });
  }

  /* ---------- 초기화 · 이벤트 연결 ---------- */
  /* ---------- v377 — 선택된 개체(사진 · 글자박스 · 포스트잇 · 스탬프) 두 손가락 핀치 크기 조절 ---------- */
  function ntPinchTarget() {
    if (!ntDom || wingNow() !== 'note') return null;
    if (ntPhotoSelMid && !ntPhotoCrop) {
      var sp = ntPhotoSelSpan();
      if (sp) return { type: 'photo', el: sp, mid: ntPhotoSelMid };
    }
    if (ntBoxSelId && !ntBoxEditId && ntFreeNow()) {
      var be = ntBoxElById(ntBoxSelId);
      if (be) return { type: 'box', el: be, id: ntBoxSelId };
    }
    var pi = ntSelectedPostit();
    if (pi) return { type: 'postit', rec: pi };
    var st = ntSelectedStamp();
    if (st) return { type: 'stamp', rec: st };
    return null;
  }
  function ntPinchObjBegin() {
    var tgt = ntPinchTarget();
    if (!tgt || !ntDom || !ntDom.paper) return null;
    var n = ntCurrentNote();
    if (!n) return null;
    /* 스낵샷(ntPushUndo)이 박스 배열 객체를 새로 만들 수 있어서 반드시 먼저 찍고 레코드를 잡아요 */
    try { ntPushUndo(); } catch (eU0p0) { /* 무시 */ }
    var W = ntDom.paper.offsetWidth || 431;
    var o = { t: tgt, changed: false };
    if (tgt.type === 'photo') {
      var rec = ntPhotoRecOf(tgt.mid);
      if (rec) {
        o.wp0 = Number(rec.wp) || 80; o.x0 = Number(rec.x) || 0; o.y0 = Number(rec.y) || 0;
        o.minWp = Math.max(4, 60 / W * 100); o.maxWp = 100;
        o.el = tgt.el; o.rec = rec;
      } else {
        /* 줄노트·박스 안에 흐름으로 들어가 있는 사진: data-wp(%)를 직접 조절 */
        o.inline = true;
        o.wp0 = Math.max(20, Math.min(100, Number(tgt.el.getAttribute('data-wp')) || 100));
        o.minWp = 20; o.maxWp = 100;
        o.el = tgt.el;
      }
    } else if (tgt.type === 'box') {
      var brec = null;
      (Array.isArray(n.boxes) ? n.boxes : []).forEach(function (b) { if (b && b.id === tgt.id) brec = b; });
      if (!brec) return null;
      o.el = tgt.el; o.rec = brec;
      o.w0 = tgt.el.offsetWidth || 40;
      o.left = tgt.el.offsetLeft || 0;
      o.minW = 60; o.maxW = Math.max(60, W - o.left);
    } else if (tgt.type === 'postit') {
      var ph0 = ntPostitWH(tgt.rec);
      o.w0 = ph0[0]; o.h0 = ph0[1];
      o.el = ntDom.postitLayer ? ntDom.postitLayer.querySelector('.nt-postit[data-pid="' + tgt.rec.id + '"]') : null;
    } else if (tgt.type === 'stamp') {
      o.s0 = Math.max(16, Math.min(360, Math.round(Number(tgt.rec.size) || 84)));
      o.el = ntDom.stampLayer ? ntDom.stampLayer.querySelector('.nt-stamp[data-sid="' + tgt.rec.id + '"]') : null;
    } else return null;
    return o;
  }
  function ntPinchObjApply(o, r) {
    if (!o || !o.t) return;
    if (!(r > 0) || !isFinite(r)) r = 1;
    if (o.t.type === 'photo') {
      var wp = ntR1(ntClip(o.wp0 * r, o.minWp, o.maxWp));
      if (o.inline) {
        if (o.el) { o.el.setAttribute('data-wp', String(Math.round(wp))); o.el.style.width = wp + '%'; ntPhotoSizeCanvas(o.el); }
      } else {
        o.rec.wp = wp;
        o.rec.x = ntR1(ntClip(o.x0, 0, 100 - wp));
        if (o.el) { o.el.style.width = wp + '%'; o.el.style.left = o.rec.x + '%'; ntPhotoSizeCanvas(o.el); }
      }
      try { ntExpandFreePaper(false); } catch (eP0p) { /* 무시 */ }
    } else if (o.t.type === 'box') {
      var nw = Math.round(ntClip(o.w0 * r, o.minW, o.maxW));
      o.rec.w = nw;
      if (o.el) { o.el.style.width = nw + 'px'; o.el.style.maxWidth = 'none'; o.el.setAttribute('data-w', String(nw)); }
      try { ntExpandFreePaper(false); } catch (eB0p) { /* 무시 */ }
    } else if (o.t.type === 'postit') {
      var pw = Math.round(ntClip(o.w0 * r, 56, 1200)), phh = Math.round(ntClip(o.h0 * r, 56, 1200));
      o.t.rec.w = pw; o.t.rec.h = phh; o.t.rec.size = Math.max(pw, phh);
      if (o.el) { o.el.style.width = pw + 'px'; o.el.style.height = phh + 'px'; }
      try { ntExpandFreePaper(false); } catch (eP1p) { /* 무시 */ }
    } else if (o.t.type === 'stamp') {
      var sz = Math.round(ntClip(o.s0 * r, 16, 360));
      o.t.rec.size = sz;
      if (o.el) { o.el.style.width = sz + 'px'; o.el.style.height = sz + 'px'; }
      try { ntExpandFreePaper(false); } catch (eS1p) { /* 무시 */ }
    }
    o.changed = true;
  }
  function ntPinchObjEnd() {
    var o = ntPinchObj;
    ntPinchObj = null;
    if (!o) return;
    var n = ntCurrentNote();
    if (n) n.updated = Date.now();
    if (o.t.type === 'postit') { try { ntPaintPostits(); } catch (e0e) { /* 무시 */ } }
    else if (o.t.type === 'stamp') { try { ntPaintStamps(); ntStampBarApply(); } catch (e1e) { /* 무시 */ } }
    else if (o.t.type === 'box') { if (o.rec) o.rec.keep = true; try { ntPaintBoxes(); } catch (e2e) { /* 무시 */ } }
    else if (o.t.type === 'photo') { try { ntPhotoMenuHide(); } catch (e3e) { /* 무시 */ } }
    try { ntExpandFreePaper(true); } catch (e4e) { /* 무시 */ }
    try { save(); } catch (e5e) { /* 무시 */ }
    try { ntAfterEdit(); } catch (e6e) { /* 무시 */ }
    if (o.changed) playSfx('softTick');
  }
  function ntInit() {
    if (ntInited) return;
    var wing = document.getElementById('note-wing');
    if (!wing) return;
    ntDom = {
      wing: wing,
      shell: wing.querySelector('.nt-shell'),
      card: document.getElementById('nt-card'),
      body: document.getElementById('nt-body'),
      stage: document.getElementById('nt-stage'),
      paper: document.getElementById('nt-paper'),
      ed: document.getElementById('nt-ed'),
      boxes: document.getElementById('nt-boxes'),
      photoLayer: document.getElementById('nt-photo-layer'),
      miniSb: document.getElementById('nt-mini-sb'),
      miniSbTh: document.getElementById('nt-mini-sb-th'),
      guide: document.getElementById('nt-guide'),
      draw: document.getElementById('nt-draw'),
      findLayer: document.getElementById('nt-find-layer'),
      title: document.getElementById('nt-title'),
      star: document.getElementById('nt-star'),
      findBtn: document.getElementById('nt-find-btn'),
      find: document.getElementById('nt-find'),
      findIn: document.getElementById('nt-find-input'),
      findCount: document.getElementById('nt-find-count'),
      findPrev: document.getElementById('nt-find-prev'),
      findNext: document.getElementById('nt-find-next'),
      findClose: document.getElementById('nt-find-close'),
      undo: document.getElementById('nt-undo'),
      tools: document.getElementById('nt-hrow'),
      hrow: document.getElementById('nt-hrow'),
      hmid: document.getElementById('nt-hmid'),
      slide: document.getElementById('nt-slide'),
      subbar: document.getElementById('nt-subbar'),
      tPop: document.getElementById('nt-t-pop'),
      penIco: document.getElementById('nt-pen-ico'),
      pen: document.getElementById('nt-t-pen'),
      cols: Array.prototype.slice.call(document.querySelectorAll('#nt-t-pop [data-nt="color"]')),
      penColors: Array.prototype.slice.call(document.querySelectorAll('#nt-pen-colors .nt-pw-c')),
      white: document.getElementById('nt-t-white'),
      whiteIco: wing.querySelector('#nt-t-white .nt-wt-ico'),
      maskToggle: document.getElementById('nt-mask-toggle'),
      zoomVal: document.getElementById('nt-zoom-val'),
      photoBtn: document.getElementById('nt-photo-btn'),
      photoPop: document.getElementById('nt-photo-pop'),
      photoInput: document.getElementById('nt-photo-input'),
      photoBox: document.getElementById('nt-photo-box'),
      photoImg: document.getElementById('nt-photo-img'),
      photoMenu: document.getElementById('nt-photo-menu'),
      cropLayer: document.getElementById('nt-crop-layer'),
      cropDim: document.getElementById('nt-crop-dim'),
      cropRect: document.getElementById('nt-crop-rect'),
      cropBar: document.getElementById('nt-crop-bar'),
      cropSh: null,
      linkBtn: document.getElementById('nt-link-btn'),
      linkPop: document.getElementById('nt-link-pop'),
      linkUrl: document.getElementById('nt-link-url'),
      linkLabel: document.getElementById('nt-link-label'),
      linkDel: document.getElementById('nt-link-del'),
      linkLayer: document.getElementById('nt-link-layer'),
      paperBtn: document.getElementById('nt-paper-btn'),
      penPop: document.getElementById('nt-pen-pop'),
      paperPop: document.getElementById('nt-paper-pop'),
      glossPop: document.getElementById('nt-gloss-pop'),
      glossWord: document.getElementById('nt-gloss-word'),
      glossText: document.getElementById('nt-gloss-text'),
      glossView: document.getElementById('nt-gloss-view'),
      glossEdit: document.getElementById('nt-gloss-edit'),
      glossIn: document.getElementById('nt-gloss-in'),
      erasePop: document.getElementById('nt-erase-pop'),
      eraseLbl: document.getElementById('nt-erase-lbl'),
      eraseIco: wing.querySelector('#nt-erase-pop .nt-erase-ico'),
      sel: document.getElementById('nt-sel'),
      drawer: document.getElementById('nt-drawer'),
      panel: document.querySelector('#nt-drawer .kkd-panel'),
      dinput: document.getElementById('ntd-input'),
      dadd: document.getElementById('ntd-add'),
      addPop: document.getElementById('nt-add-pop'),
      boardAdd: document.getElementById('ntd-board-add'),
      filters: document.getElementById('ntd-filters'),
      list: document.getElementById('ntd-list'),
      textBtn: document.getElementById('nt-text-btn'),
      shapeBtn: document.getElementById('nt-shape-btn'),
      shapePop: document.getElementById('nt-shape-pop'),
      stampBtn: document.getElementById('nt-stamp-btn'),
      stampPop: document.getElementById('nt-stamp-pop'),
      stampLayer: document.getElementById('nt-stamp-layer'),
      postitLayer: document.getElementById('nt-postit-layer'),
      postitColPop: document.getElementById('nt-postit-col-pop'),
      postitDel: document.getElementById('nt-postit-del'),
      stampBar: document.getElementById('nt-stamp-bar'),
      stampSize: document.getElementById('nt-stamp-size'),
      stampRot: document.getElementById('nt-stamp-rot'),
      stampCol: document.getElementById('nt-stamp-col'),
      stampColDot: document.getElementById('nt-stamp-col-dot'),
      stampColPop: document.getElementById('nt-stamp-col-pop'),
      objCols: Array.prototype.slice.call(wing.querySelectorAll('#nt-stamp-bar [data-nt="objcolor"]')),
      postitB: document.getElementById('nt-postit-b'),
      postitTc: document.getElementById('nt-postit-tc'),
      postitTcdot: document.getElementById('nt-postit-tcdot'),
      redo: document.getElementById('nt-redo'),
      palPop: document.getElementById('nt-pal-pop'),
      penSliders: document.getElementById('nt-pen-sliders'),
      penSmooth: document.getElementById('nt-pen-smooth'),
      penSmoothVal: document.getElementById('nt-pen-smooth-val'),
      fsPop: document.getElementById('nt-fs-pop'),
      fsRange: document.getElementById('nt-fs-range'),
      fsVal: document.getElementById('nt-fs-val'),
      tableLayer: document.getElementById('nt-table-layer'),
      alignBar: document.getElementById('nt-align-bar'),
      quizInline: document.getElementById('nt-quiz-inline'),
      quizBody: document.getElementById('ntq-body'),
      quizFoot: document.getElementById('ntq-foot'),
      quizClose: document.getElementById('ntq-close')
    };
    if (!ntDom.ed) return;
    ntInited = true;
    if (ntDom.cropLayer) {
      var shs = ntDom.cropLayer.querySelectorAll('.nt-crop-sh');
      ntDom.cropSh = { t: null, b: null, l: null, r: null };
      Array.prototype.forEach.call(shs, function (x) { var k = x.getAttribute('data-sh') || ''; if (k && ntDom.cropSh.hasOwnProperty(k)) ntDom.cropSh[k] = x; });
    }

    /* 제목 · 별표 · 되돌리기 · 요약 */
    ntDom.title.addEventListener('input', function () {
      var n = ntCurrentNote();
      if (!n) return;
      n.title = ntDom.title.value.trim();
      n.updated = Date.now();
      if (ntTitleT) window.clearTimeout(ntTitleT);
      ntTitleT = window.setTimeout(function () { ntTitleT = 0; save(); if (ntDom.drawer && !ntDom.drawer.hidden) ntPaintDrawer(); }, 300);
    });
    ntDom.title.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ntDom.title.blur(); } });
    ntDom.title.addEventListener('blur', function () { ntFlush(); });
    ntDom.star.addEventListener('click', function () {
      var n = ntCurrentNote();
      if (!n) return;
      n.starred = !n.starred;
      n.updated = Date.now();
      ntPaintStar();
      save();
      if (ntDom.drawer && !ntDom.drawer.hidden) ntPaintDrawer();
      playSfx('softTick');
    });
    ntDom.undo.addEventListener('click', ntUndoNow);
    if (ntDom.redo) ntDom.redo.addEventListener('click', ntRedoNow);

    /* 노트 안 검색 */
    ntDom.findBtn.addEventListener('click', function () {
      if (ntFind.open) ntFindClose(); else ntFindOpen();
    });
    ntDom.findIn.addEventListener('input', function () {
      ntFind.query = ntDom.findIn.value || '';
      ntFind.idx = 0;
      ntFindRun();
    });
    ntDom.findIn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); ntFindStep(e.shiftKey ? -1 : 1); }
      else if (e.key === 'Escape') { e.preventDefault(); ntFindClose(); }
    });
    ntDom.findPrev.addEventListener('click', function () { ntFindStep(-1); });
    ntDom.findNext.addEventListener('click', function () { ntFindStep(1); });
    ntDom.findClose.addEventListener('click', ntFindClose);

    /* 하단 T · 헤더 미니 버튼 — 표 · 스탬프 · 템플릿 */
    if (ntDom.textBtn) {
      /* v371 — T 짧은 탭: 글자 입력 모드 · T 꾹 누르기(350ms): 글자 크기 조절 팝업 */
      var ntTextHold = null;
      ntDom.textBtn.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button > 0) return;
        /* v375 — T 버튼을 누르기 직전 글자 선택을 백업 (탭으로 선택이 풀려도 색·굵게를 그 범위에 적용) */
        try { ntTextSelCapture(); } catch (eTsb) { /* 무시 */ }
        if (ntTextHold) window.clearTimeout(ntTextHold.t);
        ntTextHold = {
          id: e.pointerId, x: e.clientX, y: e.clientY,
          t: window.setTimeout(function () {
            if (!ntTextHold) return;
            ntTextHold = null;
            ntTextLongAt = Date.now();
            try { if (navigator.vibrate) navigator.vibrate(10); } catch (errT0) { /* 무시 */ }
            ntFontSizePopOpen();
          }, 350)
        };
      });
      ntDom.textBtn.addEventListener('pointermove', function (e) {
        if (!ntTextHold || e.pointerId !== ntTextHold.id) return;
        var tdx = Math.abs(e.clientX - ntTextHold.x), tdy = Math.abs(e.clientY - ntTextHold.y);
        /* v374 — 위/아래 짧은 슬라이드(16px+)로 T 글자 팝업([B]·글자색 3칸) 즉시 열기 */
        if (tdy >= NT_SWIPE_PX && tdy >= tdx * 0.7) {
          window.clearTimeout(ntTextHold.t);
          ntTextHold = null;
          ntTextLongAt = Date.now();
          try { ntDom.textBtn.__ntSkip = Date.now(); } catch (eSk2) { /* 무시 */ }
          try { if (e.cancelable) e.preventDefault(); } catch (errTd) { /* 무시 */ }
          if (ntUi().tool !== 'text') { ntSetTool('text', false); playSfx('softTick'); }
          try { ntTextPickRange(); } catch (eTr1) { /* 무시 */ }
          ntShowTPop();
          try { ntSyncTextFmt(); } catch (eTr2) { /* 무시 */ }
          return;
        }
        if (tdx > 14 || tdy > NT_SWIPE_PX + 8) { window.clearTimeout(ntTextHold.t); ntTextHold = null; }
      });
      function ntTextHoldEnd(e) { if (ntTextHold && e.pointerId === ntTextHold.id) { window.clearTimeout(ntTextHold.t); ntTextHold = null; } }
      ntDom.textBtn.addEventListener('pointerup', ntTextHoldEnd);
      ntDom.textBtn.addEventListener('pointercancel', ntTextHoldEnd);
      ntDom.textBtn.addEventListener('click', function (e) {
        if (Date.now() - ntTextLongAt < 600) { try { e.preventDefault(); e.stopPropagation(); } catch (eT1) { /* 무시 */ } return; }
        var wasText = ntUi().tool === 'text';
        var popOpen = !!(ntDom.tPop && !ntDom.tPop.hidden);
        ntSetTool('text', false);
        if (wasText && popOpen) ntHideTPop();
        else {
          /* v375 — T 버튼 탭으로 선택이 풀렸으면 백업 선택을 되살린 뒤 T 팝업 표시 */
          try { ntTextPickRange(); } catch (eTr3) { /* 무시 */ }
          ntShowTPop();
        }
        try { ntSyncTextFmt(); } catch (eTr4) { /* 무시 */ }
        playSfx('softTick');
      });
      if (ntDom.fsRange) {
        ntDom.fsRange.addEventListener('input', function () { try { ntSetFontSize(parseFloat(ntDom.fsRange.value)); } catch (eF0) { /* 무시 */ } });
        ntDom.fsRange.addEventListener('change', function () { try { ntSetFontSize(parseFloat(ntDom.fsRange.value)); } catch (eF1) { /* 무시 */ } });
      }
    }
    if (ntDom.shapeBtn) ntDom.shapeBtn.addEventListener('click', function (e) { e.stopPropagation(); ntToggleShapePop(); });
    if (ntDom.stampBtn) ntDom.stampBtn.addEventListener('click', function (e) { e.stopPropagation(); ntToggleStampPop(); });
    if (ntDom.paperBtn) ntDom.paperBtn.addEventListener('click', function (e) { e.stopPropagation(); ntTogglePaperPop(); });
    /* v370 — 텍스트 편집 중 스탬프·표·사진·링크·템플릿·눈·돋보기·하단바·서랍을 누르면 키보드가 바로 닫히고 다시 열리지 않게 */
    document.addEventListener('pointerdown', ntKbShieldPointerDown, true);
    /* v375 — T 팝업·색상표·T 버튼을 누르기 직전에 선택 범위를 백업하고, 본문 다른 곳을 누르면 백업을 비워요 */
    document.addEventListener('pointerdown', function (e) {
      if (!ntDom || wingNow() !== 'note') return;
      var t = e.target;
      var ctrl = !!(t && t.closest && (t.closest('#nt-t-pop') || t.closest('#nt-pal-pop') || t.closest('#nt-text-btn')));
      if (ctrl) { try { ntTextSelCapture(); } catch (eTrC) { /* 무시 */ } return; }
      ntTextSelBak = null;
    }, true);
    /* v370/v373 — 색상 칸 꾹 누르기(350ms)/위아래 슬라이드: 2줄 색상표 + ＋ 직접 고르기 (T 서브바·펜 팝업 색점 공통) */
    function ntBindColHold(btn, i, isTextBar) {
      btn.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button > 0) return;
        if (isTextBar && ntUi().tool === 'text' && i === 0) return; /* B 버튼은 색이 아니에요 */
        if (ntColHold) { window.clearTimeout(ntColHold.t); ntColHold = null; }
        ntColHold = {
          id: e.pointerId, x: e.clientX, y: e.clientY, long: false,
          t: window.setTimeout(function () {
            if (!ntColHold) return;
            ntColHold.long = true;
            ntLongPressFired = Date.now();
            try { btn.__ntSkip = Date.now(); } catch (eSk3) { /* 무시 */ }
            try { if (navigator.vibrate) navigator.vibrate(10); } catch (errV) { /* 무시 */ }
            ntPalOpen(i, btn);
          }, 350)
        };
      });
      btn.addEventListener('pointermove', function (e) {
        if (!ntColHold || e.pointerId !== ntColHold.id) return;
        var cdx = Math.abs(e.clientX - ntColHold.x), cdy = Math.abs(e.clientY - ntColHold.y);
        /* v372 — 위/아래 짧은 슬라이드(16px+)로 2줄 색상표 즉시 열기 */
        if (cdy >= NT_SWIPE_PX && cdy >= cdx * 0.7) {
          window.clearTimeout(ntColHold.t);
          ntColHold = null;
          if (isTextBar && ntUi().tool === 'text' && i === 0) return; /* B 버튼은 색이 아니에요 */
          ntLongPressFired = Date.now();
          try { btn.__ntSkip = Date.now(); } catch (eSk4) { /* 무시 */ }
          try { if (e.cancelable) e.preventDefault(); } catch (errCd) { /* 무시 */ }
          ntPalOpen(i, btn);
          return;
        }
        if (cdx > 12 || cdy > NT_SWIPE_PX + 8) { window.clearTimeout(ntColHold.t); ntColHold = null; }
      });
      function colUp(e) {
        if (!ntColHold || e.pointerId !== ntColHold.id) return;
        window.clearTimeout(ntColHold.t);
        ntColHold = null;
      }
      btn.addEventListener('pointerup', colUp);
      btn.addEventListener('pointercancel', colUp);
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    if (ntDom.cols && ntDom.cols.length) {
      ntDom.cols.forEach(function (btn, i) { ntBindColHold(btn, i, true); });
    }
    if (ntDom.penColors && ntDom.penColors.length) {
      ntDom.penColors.forEach(function (btn, i) { ntBindColHold(btn, i, false); });
    }
    if (ntDom.palPop) {
      ntDom.palPop.addEventListener('input', function (e) {
        var t = e.target;
        if (t && t.id === 'nt-pal-custom') { try { ntPalPickHex(t.value, true); } catch (ePc) { /* 무시 */ } }
      });
      ntDom.palPop.addEventListener('change', function (e) {
        var t = e.target;
        if (t && t.id === 'nt-pal-custom') { try { ntPalPickHex(t.value, true); } catch (ePc2) { /* 무시 */ } }
      });
    }
    document.addEventListener('selectionchange', function () {
      if (!ntDom || wingNow() !== 'note' || ntUi().tool !== 'text') return;
      ntSyncTextFmtSoon();
    });
    /* v370 — PDF 체크박스 변경 · 인쇄 끝나면 nt-printing 해제 (v371: 안드로이드 비동기 인쇄 대비 — body.nt-has-print는 유지) */
    document.addEventListener('change', ntPdfChange);
    window.addEventListener('afterprint', function () { try { document.body.classList.remove('nt-printing'); } catch (eAp) { /* 무시 */ } });
    document.addEventListener('pointerdown', function (e) {
      if (!ntDom || wingNow() !== 'note') return;
      if (!ntDom.penPop) return;
      if (ntDom.penPop.hidden && ntDom.paperPop.hidden && (!ntDom.photoPop || ntDom.photoPop.hidden) && ntDom.glossPop.hidden && ntDom.shapePop.hidden && ntDom.stampPop.hidden && ntDom.erasePop.hidden && (!ntDom.palPop || ntDom.palPop.hidden) && (!ntDom.fsPop || ntDom.fsPop.hidden) && (!ntDom.postitColPop || ntDom.postitColPop.hidden) && (!ntDom.stampColPop || ntDom.stampColPop.hidden) && (!ntDom.addPop || ntDom.addPop.hidden) && (!ntDom.linkPop || ntDom.linkPop.hidden) && (!ntDom.tPop || ntDom.tPop.hidden)) return;
      var t = e.target;
      if (t && t.closest && (t.closest('.nt-pop') || t.closest('#nt-pen-pop') || t.closest('#nt-paper-btn') || t.closest('#nt-photo-btn') || t.closest('#nt-shape-btn') || t.closest('#nt-stamp-btn') || t.closest('#nt-t-pen') || t.closest('#nt-t-white') || t.closest('#nt-text-btn') || t.closest('#nt-erase-pop') || t.closest('#ntd-add') || t.closest('mark.nt-gl'))) return;
      /* v374 — T 팝업은 글자 편집·선택 중인 본문을 누를 때는 유지 (B·글자색은 선택 후 적용) */
      if (ntDom.tPop && !ntDom.tPop.hidden && ntUi().tool === 'text' && ntDom.penPop.hidden && t && t.closest && (t.closest('#nt-ed') || t.closest('.nt-box'))) return;
      ntClosePops();
      if (!ntWhiteHold) ntHideErasePop();
    }, true);
    /* v369 — 스탬프 선택 중 바깥(스탬프·하단 조절바·색상팔레트 밖)을 누르면 선택 해제 → 원래 펜 툴바 복귀 */
    document.addEventListener('pointerdown', function (e) {
      if (!ntDom || wingNow() !== 'note') return;
      var t = e.target;
      if (!t || !t.closest) return;
      /* v372 — 포스트잇 선택·편집 중 바깥을 누르면 선택 해제 + 테두리·조절 바 숨김 */
      if (ntPostitSel || ntPostitEdit) {
        if (!(t.closest('.nt-postit') || t.closest('.nt-sbar') || t.closest('#nt-postit-col-pop') || t.closest('.nt-stamp-col-pop') || t.closest('#nt-pal-pop') || t.closest('#nt-stamp-col'))) {
          ntCommitPostitEdit();
          ntPostitSel = '';
          try { ntPaintPostits(); } catch (eDs0) { /* 무시 */ }
        }
      }
      if (!ntStampSel) return;
      if (t.closest('.nt-stamp') || t.closest('.nt-sbar') || t.closest('#nt-stamp-col') || t.closest('.nt-stamp-col-pop') || t.closest('#nt-pal-pop')) return;
      ntStampSel = '';
      try { ntPaintStamps(); } catch (eDs) { /* 무시 */ }
    }, true);
    (function () {
      var sl = document.getElementById('nt-pen-width');
      if (sl) sl.addEventListener('input', function () {
        var w = Math.round(Number(sl.value) || 3);
        w = Math.max(1, Math.min(12, w));
        ntUi().penWidth = w;
        ntPaintPenWidth();
        ntSaveUiSoon(120);
      });
      if (sl) sl.addEventListener('change', function () { try { save(); } catch (eSl) { /* 무시 */ } playSfx('softTick'); });
      var sms = document.getElementById('nt-pen-smooth');
      if (sms) sms.addEventListener('input', function () {
        var v = Math.round(Number(sms.value));
        if (!isFinite(v)) v = 70;
        v = Math.max(0, Math.min(100, v));
        ntUi().smooth = v;
        ntSmoothCache = (typeof WeakMap === 'function') ? new WeakMap() : null; /* 보정 강도가 바뀌면 캐시 비우기 */
        ntPaintPenWidth();
        try { ntDrawRedraw(); } catch (eSm0) { /* 무시 */ }
        ntSaveUiSoon(120);
      });
      if (sms) sms.addEventListener('change', function () { try { save(); } catch (eSm1) { /* 무시 */ } playSfx('softTick'); });
    })();
    /* v369/v372 — 스탬프·포스트잇 조절 바: 크기 슬라이더(연속) · 회전 ↻(탭/길게 반복) · 색상 */
    (function () {
      var ss = ntDom.stampSize;
      if (ss) {
        var szUndo = false, szStart = null;
        ss.addEventListener('pointerdown', function () { szUndo = false; szStart = null; });
        ss.addEventListener('input', function () {
          var st = ntSelectedStamp(), pi = st ? null : ntSelectedPostit();
          if (!st && !pi) return;
          var tgt = st || pi;
          if (!szUndo) { ntPushUndo(); szUndo = true; szStart = null; }
          var nv = Math.round(Number(ss.value) || (pi ? 132 : 84));
          if (pi) {
            /* v373 — 포스트잇은 가로·세로 비율을 유지한 채 통째로 키우거나 줄여요 */
            var wh0 = ntPostitWH(tgt);
            if (!szStart) szStart = { w: wh0[0], h: wh0[1] };
            var base = Math.max(szStart.w, szStart.h) || 132;
            var k = Math.max(56, Math.min(1200, nv)) / base;
            tgt.w = Math.max(56, Math.min(1200, Math.round(szStart.w * k)));
            tgt.h = Math.max(56, Math.min(1200, Math.round(szStart.h * k)));
            tgt.size = Math.max(tgt.w, tgt.h);
          } else {
            tgt.size = Math.max(16, Math.min(360, nv));
          }
          var ns = ntCurrentNote(); if (ns) ns.updated = Date.now();
          if (pi) ntPaintPostits(); else ntPaintStamps();
          ntStampSaveSoon();
        });
        ss.addEventListener('change', function () {
          szUndo = false; szStart = null;
          if (ntStampSaveT) { window.clearTimeout(ntStampSaveT); ntStampSaveT = 0; }
          try { save(); } catch (e0) { /* 무시 */ }
          playSfx('softTick');
        });
      }
      var rb = ntDom.stampRot;
      function rotEnd() { if (ntStampRotHold) { window.clearTimeout(ntStampRotHold); ntStampRotHold = 0; } }
      function rotStep() {
        /* v374 — 회전은 스탬프(도장) 전용. 포스트잇은 회전 기능 삭제 */
        var st = ntSelectedStamp();
        if (!st) return false;
        var tgt = st;
        var nr = (Number(tgt.rot) || 0) + 15;
        while (nr > 180) nr -= 360; while (nr <= -180) nr += 360;
        tgt.rot = Math.round(nr);
        var n = ntCurrentNote(); if (n) n.updated = Date.now();
        ntStampRotAt = Date.now();
        ntPaintStamps();
        ntStampSaveSoon();
        return true;
      }
      if (rb) {
        rb.addEventListener('pointerdown', function (e) {
          if (!ntSelectedStamp()) return;
          if (e.pointerType === 'mouse' && e.button > 0) return;
          e.preventDefault();
          ntPushUndo();
          rotStep();
          playSfx('softTick');
          rotEnd();
          function repeat() {
            if (!rotStep()) { ntStampRotHold = 0; return; }
            ntStampRotHold = window.setTimeout(repeat, 150);
          }
          ntStampRotHold = window.setTimeout(repeat, 420);
          try { rb.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
        });
        rb.addEventListener('pointerup', rotEnd);
        rb.addEventListener('pointercancel', rotEnd);
        rb.addEventListener('click', function (e) {
          if (e.detail === 0 && Date.now() - ntStampRotAt > 80) { if (ntSelectedStamp()) { ntPushUndo(); rotStep(); playSfx('softTick'); } }
        });
      }
      if (ntDom.stampCol) {
        /* v371/v372 — 스탬프 색상 꾹 누르기(350ms)/위아래 슬라이드: 2줄 파스텔 색상표 + ＋ 직접 고르기 */
        var ntStcHold = null;
        ntDom.stampCol.addEventListener('pointerdown', function (e) {
          if (e.pointerType === 'mouse' && e.button > 0) return;
          if (!ntSelectedStamp()) return;
          if (ntStcHold) window.clearTimeout(ntStcHold.t);
          ntStcHold = {
            id: e.pointerId, x: e.clientX, y: e.clientY,
            t: window.setTimeout(function () {
              if (!ntStcHold) return;
              ntStcHold = null;
              ntStampColLongAt = Date.now();
              try { if (navigator.vibrate) navigator.vibrate(10); } catch (errC) { /* 무시 */ }
              if (ntDom.stampColPop) ntDom.stampColPop.hidden = true;
              ntPalOpen(-2, ntDom.stampCol);
            }, 350)
          };
        });
        ntDom.stampCol.addEventListener('pointermove', function (e) {
          if (!ntStcHold || e.pointerId !== ntStcHold.id) return;
          var sdx = Math.abs(e.clientX - ntStcHold.x), sdy = Math.abs(e.clientY - ntStcHold.y);
          if (sdy >= NT_SWIPE_PX && sdy >= sdx * 0.7) {
            window.clearTimeout(ntStcHold.t); ntStcHold = null;
            ntStampColLongAt = Date.now();
            if (ntDom.stampColPop) ntDom.stampColPop.hidden = true;
            ntPalOpen(-2, ntDom.stampCol);
            return;
          }
          if (sdx > 14 || sdy > 14) { window.clearTimeout(ntStcHold.t); ntStcHold = null; }
        });
        function ntStcHoldEnd(e) { if (ntStcHold && e.pointerId === ntStcHold.id) { window.clearTimeout(ntStcHold.t); ntStcHold = null; } }
        ntDom.stampCol.addEventListener('pointerup', ntStcHoldEnd);
        ntDom.stampCol.addEventListener('pointercancel', ntStcHoldEnd);
        ntDom.stampCol.addEventListener('click', function (e) {
          e.stopPropagation();
          if (Date.now() - ntStampColLongAt < 600) return;
          if (ntSelectedStamp()) {
            if (!ntDom.stampColPop) return;
            if (!ntDom.stampColPop.hidden) { ntDom.stampColPop.hidden = true; return; }
            ntClosePops();
            ntPaintStampColorPop();
            ntPlacePop(ntDom.stampColPop, ntDom.stampCol, 'above');
            playSfx('softTick');
            return;
          }
          if (ntSelectedPostit()) {
            if (!ntDom.postitColPop) return;
            if (!ntDom.postitColPop.hidden) { ntDom.postitColPop.hidden = true; return; }
            ntClosePops();
            ntPostitPaintColPop();
            ntPlacePop(ntDom.postitColPop, ntDom.stampCol, 'above');
            playSfx('softTick');
          }
        });
      }
    })();
    if (ntDom.glossIn) ntDom.glossIn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); ntGlossSave(); }
      else if (e.key === 'Escape') { e.preventDefault(); ntGlossClose(); }
    });

    /* 사진 첨부 · 링크 · 확대(핀치·더블탭) */
    if (ntDom.photoBtn && ntDom.photoInput) {
      /* v372 — 사진 아이콘 탭 → [붙여넣기] · [업로드] 미니 팝오버 */
      ntDom.photoBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!ntDom.photoPop) { try { ntDom.photoInput.value = ''; ntDom.photoInput.click(); } catch (ePb) { /* 무시 */ } return; }
        if (!ntDom.photoPop.hidden) { ntClosePops(); return; }
        ntClosePops();
        ntDom.photoBtn.classList.add('on'); ntDom.photoBtn.setAttribute('aria-pressed', 'true');
        ntPlacePop(ntDom.photoPop, ntDom.photoBtn, 'below');
        playSfx('softTick');
      });
      ntDom.photoInput.addEventListener('change', function () {
        var f = ntDom.photoInput.files && ntDom.photoInput.files[0];
        if (f) ntPhotoHandleFile(f);
        try { ntDom.photoInput.value = ''; } catch (ePi) { /* 무시 */ }
      });
    }
    /* v371 — 클립보드 사진 붙여넣기 · 사진 선택 미니메뉴/8점 크롭 이벤트 */
    document.addEventListener('paste', ntOnNotePaste, true);
    document.addEventListener('pointerdown', ntPhotoDocDown, true);
    if (ntDom.cropLayer) {
      ntDom.cropLayer.addEventListener('pointerdown', ntPhotoCropDown);
      ntDom.cropLayer.addEventListener('pointermove', ntPhotoCropMove);
      ntDom.cropLayer.addEventListener('pointerup', ntPhotoCropUp);
      ntDom.cropLayer.addEventListener('pointercancel', ntPhotoCropUp);
      ntDom.cropLayer.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    if (ntDom.body) ntDom.body.addEventListener('scroll', function () { if (ntPhotoSelMid || ntPhotoCrop) ntPhotoReposition(); if (ntBoxSelId) { try { ntPaintAlignBar(); } catch (eAbS0) { /* 무시 */ } } ntScheduleMiniSb(); }, { passive: true });
    if (ntDom.photoLayer) {
      /* v377 — 레이어 사진 톡 탭 = 선택 (pointerdown은 사진 cv가 stopPropagation) */
      ntDom.photoLayer.addEventListener('click', function (e) {
        if (ntPhotoCrop) return;
        var ph = e.target && e.target.closest ? e.target.closest('span.nt-photo') : null;
        if (!ph || !ntDom.photoLayer.contains(ph)) return;
        try { e.preventDefault(); } catch (ePhC0) { /* 무시 */ }
        if (Date.now() - ntPinchEndAt < 500) return;
        if (Date.now() - (ph.__ntClickSkip || 0) < 600) return;
        ntPhotoTap(ph);
      });
      ntDom.photoLayer.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    window.addEventListener('scroll', function () { if (wingNow() === 'note' && (ntPhotoSelMid || ntPhotoCrop)) ntPhotoReposition(); if (wingNow() === 'note' && ntBoxSelId) { try { ntPaintAlignBar(); } catch (eAbS1) { /* 무시 */ } } }, { passive: true });
    if (ntDom.linkBtn) ntDom.linkBtn.addEventListener('click', function (e) { e.stopPropagation(); ntLinkOpenPop('', ntDom.linkBtn); });
    if (ntDom.linkUrl) ntDom.linkUrl.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ntLinkSave(); } });
    if (ntDom.linkLabel) ntDom.linkLabel.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ntLinkSave(); } else if (e.key === 'Escape') { e.preventDefault(); ntLinkClosePop(); } });
    if (ntDom.linkLayer) {
      var nlDrag = null;
      ntDom.linkLayer.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button > 0) return;
        var pin = e.target && e.target.closest ? e.target.closest('.nt-link-pin') : null;
        if (!pin) return;
        var lid = pin.getAttribute('data-lid') || '';
        var editBtn = e.target.closest('.nt-lp-edit');
        if (editBtn) { e.preventDefault(); ntLinkOpenPop(lid, pin); return; }
        e.preventDefault();
        nlDrag = { id: e.pointerId, pin: pin, lid: lid, x0: e.clientX, y0: e.clientY, moved: false, long: false, px: 0, py: 0,
          t: window.setTimeout(function () { if (!nlDrag) return; nlDrag.long = true; ntLinkOpenPop(lid, pin); playSfx('softTick'); }, 480) };
        try { pin.setPointerCapture(e.pointerId); } catch (eL1) { /* 무시 */ }
      });
      ntDom.linkLayer.addEventListener('pointermove', function (e) {
        if (!nlDrag || e.pointerId !== nlDrag.id) return;
        var dx = e.clientX - nlDrag.x0, dy = e.clientY - nlDrag.y0;
        if (!nlDrag.moved && dx * dx + dy * dy > 49) { nlDrag.moved = true; window.clearTimeout(nlDrag.t); }
        if (nlDrag.moved && !nlDrag.long) {
          var lr = ntDom.linkLayer.getBoundingClientRect();
          var x = Math.max(0, Math.min(96, Math.round((e.clientX - lr.left) / Math.max(1, lr.width) * 1000) / 10));
          var y = Math.max(0, Math.min(96, Math.round((e.clientY - lr.top) / Math.max(1, lr.height) * 1000) / 10));
          nlDrag.pin.style.left = x + '%';
          nlDrag.pin.style.top = y + '%';
          nlDrag.px = x; nlDrag.py = y;
        }
      });
      ntDom.linkLayer.addEventListener('pointerup', function (e) {
        if (!nlDrag || e.pointerId !== nlDrag.id) return;
        var d = nlDrag; nlDrag = null;
        window.clearTimeout(d.t);
        if (d.moved && !d.long) {
          var n = ntCurrentNote();
          if (n && Array.isArray(n.links)) n.links.forEach(function (lk) { if (lk.id === d.lid) { lk.x = d.px; lk.y = d.py; } });
          if (n) n.updated = Date.now();
          save(); playSfx('softTick');
        } else if (!d.moved && !d.long) {
          var n2 = ntCurrentNote(); var hit = null;
          ((n2 && n2.links) || []).forEach(function (lk) { if (lk.id === d.lid) hit = lk; });
          if (hit) { var u = ntLinkSafe(hit.url); if (u) { try { window.open(u, '_blank', 'noopener,noreferrer'); } catch (eL2) { /* 무시 */ } } playSfx('softTick'); }
        }
      });
      ntDom.linkLayer.addEventListener('pointercancel', function (e) { if (nlDrag && e.pointerId === nlDrag.id) { window.clearTimeout(nlDrag.t); nlDrag = null; } });
    }
    if (ntDom.wing) {
      var nzPinch0 = 0, nzZ0 = 1, nzOn = false, nzTap = 0, nzX = 0, nzY = 0, nzMidX = 0, nzMidY = 0;
      function ntPinchEnter() {
        if (ntPinchActive) return;
        ntPinchActive = true; nzOn = true;
        try { ntDom.wing.classList.add('nt-pinching'); } catch (eP0) { /* 무시 */ }
        /* 확대/축소하는 순간 글자 드래그·선택·획이 절대 끼어들지 않게 전부 취소 */
        ntDrawDrag = null; ntEraseDrag = null; ntStampDrag = null; ntTbDrag = null; ntPostitDrag = null;
        try { ntCancelPhotoPress(); } catch (eP0a) { /* 무시 */ }
        try { ntBoxPressCancel(); } catch (eP0b) { /* 무시 */ }
        if (ntDrag) { ntDrag = null; try { ntClearSel(); } catch (eP1) { /* 무시 */ } }
        try { var sel = window.getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges(); } catch (eP2) { /* 무시 */ }
        try { ntDrawRedraw(); } catch (eP3) { /* 무시 */ }
      }
      function ntPinchLeave() {
        if (!ntPinchActive) return;
        ntPinchActive = false; nzOn = false; ntPinchEndAt = Date.now();
        try { ntDom.wing.classList.remove('nt-pinching'); } catch (eP4) { /* 무시 */ }
        /* v377 — 선택 개체 핀치가 끝나면 크기 확정 저장 */
        if (ntPinchObj) { try { ntPinchObjEnd(); } catch (ePoL) { /* 무시 */ } }
      }
      ntDom.wing.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches.length >= 2) {
          var a = e.touches[0], b = e.touches[1];
          if (!ntPinchActive) {
            var d00 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1;
            nzPinch0 = d00;
            nzZ0 = ntZoomGet();
            nzMidX = (a.clientX + b.clientX) / 2; nzMidY = (a.clientY + b.clientY) / 2;
            ntPinchObj = null;
            try { ntPinchObj = ntPinchObjBegin(); } catch (ePo0) { ntPinchObj = null; }
            if (ntPinchObj) ntPinchObj.d0 = d00;
            ntPinchEnter();
          }
          if (e.cancelable) e.preventDefault();
          return;
        }
        if (e.touches && e.touches.length === 1) {
          var t = e.touches[0];
          var inText = e.target && e.target.closest && (e.target.closest('#nt-ed') || e.target.closest('.nt-boxes'));
          if (!(ntUi().tool === 'text' && inText)) {
            var now = Date.now();
            if (now - nzTap < 320 && Math.abs(t.clientX - nzX) < 28 && Math.abs(t.clientY - nzY) < 28 && !ntUi().stampArmed) {
              ntZoomReset(); playSfx('softTick'); nzTap = 0;
            } else { nzTap = now; nzX = t.clientX; nzY = t.clientY; }
          }
        }
      }, { passive: false, capture: true });
      ntDom.wing.addEventListener('touchmove', function (e) {
        if (e.touches && e.touches.length >= 2 && ntPinchActive) {
          if (e.cancelable) e.preventDefault();
          var a = e.touches[0], b = e.touches[1];
          var dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1;
          if (ntPinchObj) {
            try { ntPinchObjApply(ntPinchObj, dist / (ntPinchObj.d0 || 1)); } catch (ePo1) { /* 무시 */ }
            return;
          }
          var mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2;
          ntSetZoom(nzZ0 * dist / nzPinch0, true);
          /* 두 손가락으로 함께 끌면 노트도 그대로 따라 움직여요 (자유 패닝) */
          var body = ntDom.body;
          if (body) {
            var dx = mx - nzMidX, dy = my - nzMidY;
            if (Math.abs(dx) + Math.abs(dy) > 0.5) {
              if (!ntZoomLocked()) body.scrollLeft -= dx; /* 80% 가로 고정 */
              body.scrollTop -= dy;
              nzMidX = mx; nzMidY = my;
            }
          }
        }
      }, { passive: false, capture: true });
      ntDom.wing.addEventListener('touchend', function (e) { if (!e.touches || e.touches.length < 2) ntPinchLeave(); }, { passive: true, capture: true });
      ntDom.wing.addEventListener('touchcancel', function (e) { if (!e.touches || e.touches.length < 2) ntPinchLeave(); }, { passive: true, capture: true });
      window.addEventListener('resize', function () {
        if (ntDom && wingNow() === 'note') {
          try { ntSyncKeyboard(); } catch (eKbR) { /* 무시 */ }
          ntSheetMeasure();
          ntSyncStage();
          try { if (ntPlainNow() && NT_CELLS[(ntCurrentNote() || {}).paper]) ntCellLayout(); } catch (eCl5) { /* 무시 */ }
          try { ntPositionLinkLayer(); } catch (eR) { /* 무시 */ }
          ntPaintStamps();
          /* v373 — 포스트잇 글자 편집 중(키보드가 올라와 화면이 줄어든 순간)엔 다시 그리지 않아 포커스·키보드를 지켜요 */
          if (!ntPostitEdit) { try { ntPaintPostits(); } catch (ePpR) { /* 무시 */ } }
          try { if (ntPhotoSelMid || ntPhotoCrop) ntPhotoReposition(); } catch (eRp) { /* 무시 */ }
        }
      });
      /* v374 — 키보드(visualViewport) 변화·포커스 이동을 노트 스크롤 영역에 바로 연결 */
      if (window.visualViewport) {
        try {
          window.visualViewport.addEventListener('resize', function () { ntSyncKeyboardSoon(30); });
          window.visualViewport.addEventListener('scroll', function () { ntSyncKeyboardSoon(30); });
        } catch (eVv0) { /* 무시 */ }
      }
      document.addEventListener('focusin', function (e) {
        if (!ntDom || wingNow() !== 'note') return;
        if (!ntKbEditingNow()) return;
        ntSyncKeyboardSoon(40);
        window.setTimeout(function () { try { ntSyncKeyboard(); } catch (eKbF) { /* 무시 */ } }, 340);
      });
      document.addEventListener('focusout', function (e) {
        if (!ntDom || wingNow() !== 'note') return;
        window.setTimeout(function () { try { ntSyncKeyboard(); } catch (eKbO) { /* 무시 */ } }, 140);
      });
    }

    /* 하단 도구 — 꾹 누르면 메뉴, 한 번 더 누르면 해제(텍스트 입력) */
    ntBindPenHold(ntDom.pen);
    ntBindWhiteHold(ntDom.white);
    if (ntDom.maskToggle) ntDom.maskToggle.addEventListener('click', ntToggleMaskView);
    if (ntDom.erasePop) {
      ntDom.erasePop.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); });
      ntDom.erasePop.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); ntErasePopApply(); });
    }
    if (ntDom.tools) {
      ntDom.tools.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      ntDom.tools.addEventListener('selectstart', function (e) { e.preventDefault(); });
      ntDom.tools.addEventListener('dragstart', function (e) { e.preventDefault(); });
    }
    /* v378 — 이동 중에는 selectstart·contextmenu를 막고, 비편집 개체 위에서도 글자 선택이 시작되지 않게 */
    function ntObjNoSelectTarget(t) {
      if (!t || !t.closest) return false;
      try {
        return !!(t.closest('.nt-photo') || t.closest('.nt-stamp') || t.closest('.nt-postit:not(.editing)') || t.closest('.nt-box:not([contenteditable="true"])') || t.closest('.nt-phz') || t.closest('.nt-tbz') || t.closest('.nt-link-pin'));
      } catch (eNs0) { return false; }
    }
    document.addEventListener('selectstart', function (e) {
      if (document.body.classList.contains('nt-dragging') || ntObjNoSelectTarget(e.target)) { e.preventDefault(); }
    }, true);
    document.addEventListener('contextmenu', function (e) {
      if (document.body.classList.contains('nt-dragging') || ntObjNoSelectTarget(e.target)) { e.preventDefault(); }
    }, true);
    window.addEventListener('blur', function () { ntDragGuardEnd(); });
    /* v372 — 펜 팝업 5종 버튼에 전용 컬러 SVG 아이콘 채우기 */
    if (ntDom.penPop) {
      Array.prototype.forEach.call(ntDom.penPop.querySelectorAll('[data-nt="penmode"]'), function (b) {
        var ico = b.querySelector('.nt-pm-ico');
        var md = b.getAttribute('data-mode') || '';
        if (ico && NT_PEN_ICONS[md]) ico.innerHTML = NT_PEN_ICONS[md];
      });
    }
    /* v372 — 상단 아이콘 순서 복원 + 꾹 눌러 좌우 드래그로 순서 변경 (영구 저장) */
    ntApplyHeaderOrder();
    if (ntDom.hmid) {
      ntDom.hmid.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button > 0) return;
        var btn = e.target && e.target.closest ? e.target.closest('.nt-ico-btn[data-hid]') : null;
        if (!btn || !ntDom.hmid.contains(btn)) return;
        if (ntHdrHold) window.clearTimeout(ntHdrHold.t);
        var pidH = e.pointerId, x0H = e.clientX, y0H = e.clientY;
        var h = {
          id: pidH, btn: btn, x: x0H, y: y0H, active: false, changed: false,
          t: window.setTimeout(function () {
            if (!ntHdrHold || ntHdrHold.id !== pidH) return;
            ntHdrHold.active = true;
            ntHdrDragEndAt = Date.now();
            ntLongPressFired = Date.now();
            btn.classList.add('nt-hlift');
            ntDom.hmid.classList.add('nt-hdrag');
            try { btn.setPointerCapture(pidH); } catch (errH) { /* 무시 */ }
            try { if (navigator.vibrate) navigator.vibrate(12); } catch (errH2) { /* 무시 */ }
            playSfx('softTick');
          }, 300)
        };
        ntHdrHold = h;
      });
      /* v373 — 아이콘을 DOM에서 옮길 때 버튼 포인터 캡처가 풀리므로 document에서 추적 (좌우로 빠르게 끌어도 끊김 없음) */
      function ntHdrMove(e) {
        var h = ntHdrHold; if (!h || e.pointerId !== h.id) return;
        if (!h.active) {
          if (Math.abs(e.clientX - h.x) > 9 || Math.abs(e.clientY - h.y) > 9) { window.clearTimeout(h.t); ntHdrHold = null; }
          return;
        }
        if (e.cancelable) e.preventDefault();
        var btn = h.btn;
        var before = ntHeaderOrderNow().join(',');
        var sibs = Array.prototype.slice.call(ntDom.hmid.querySelectorAll('.nt-ico-btn[data-hid]'));
        var placed = false;
        for (var i = 0; i < sibs.length; i++) {
          var s = sibs[i]; if (s === btn) continue;
          var r = s.getBoundingClientRect();
          if (e.clientX < r.left + r.width / 2) {
            if (s.compareDocumentPosition(btn) & Node.DOCUMENT_POSITION_FOLLOWING) ntDom.hmid.insertBefore(btn, s);
            placed = true; break;
          }
        }
        if (!placed) ntDom.hmid.appendChild(btn);
        if (ntHeaderOrderNow().join(',') !== before) h.changed = true;
      }
      document.addEventListener('pointermove', ntHdrMove, { passive: false });
      function ntHdrEnd(e) {
        var h = ntHdrHold; if (!h || (e && e.pointerId !== h.id)) return;
        window.clearTimeout(h.t); ntHdrHold = null;
        if (!h.active) return;
        h.btn.classList.remove('nt-hlift');
        ntDom.hmid.classList.remove('nt-hdrag');
        try { h.btn.releasePointerCapture(e.pointerId); } catch (errH3) { /* 무시 */ }
        ntHdrDragEndAt = Date.now();
        ntLongPressFired = Date.now();
        try { h.btn.__ntSkip = Date.now(); } catch (eH4a) { /* 무시 */ }
        if (h.changed) {
          ntUi().headerOrder = ntHeaderOrderNow();
          try { save(); } catch (eH4) { /* 무시 */ }
          playSfx('memo');
        }
      }
      document.addEventListener('pointerup', ntHdrEnd);
      document.addEventListener('pointercancel', ntHdrEnd);
      ntDom.hmid.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    /* 꾹 누른 드래그가 끝난 직후 그 아이콘의 click은 팝업을 열지 않게 (다른 버튼은 정상 동작) */
    document.addEventListener('click', function (e) {
      var hb = (e.target && e.target.closest) ? e.target.closest('#nt-hmid .nt-ico-btn') : null;
      if (hb && hb.__ntSkip && Date.now() - hb.__ntSkip < 400) { try { e.preventDefault(); e.stopPropagation(); } catch (eH5) { /* 무시 */ } }
    }, true);
    /* v372 — 상단 조절 바 색상 칸 3개: 짧은 탭=즉시 변경 · 슬라이드/꾹(350ms)=2줄 파스텔 색상표 + ＋ */
    if (ntDom.objCols && ntDom.objCols.length) {
      ntDom.objCols.forEach(function (btn, i) {
        var ntObjHold = null;
        btn.addEventListener('pointerdown', function (e) {
          if (e.pointerType === 'mouse' && e.button > 0) return;
          if (ntObjHold) window.clearTimeout(ntObjHold.t);
          ntObjHold = {
            id: e.pointerId, x: e.clientX, y: e.clientY,
            t: window.setTimeout(function () {
              if (!ntObjHold) return;
              ntObjHold = null;
              ntLongPressFired = Date.now();
              try { btn.__ntSkip = Date.now(); } catch (eSk5) { /* 무시 */ }
              try { if (navigator.vibrate) navigator.vibrate(10); } catch (errOc) { /* 무시 */ }
              ntPalOpen(i, btn, 'obj');
            }, 350)
          };
        });
        btn.addEventListener('pointermove', function (e) {
          if (!ntObjHold || e.pointerId !== ntObjHold.id) return;
          var odx = Math.abs(e.clientX - ntObjHold.x), ody = Math.abs(e.clientY - ntObjHold.y);
          if (ody >= NT_SWIPE_PX && ody >= odx * 0.7) {
            window.clearTimeout(ntObjHold.t); ntObjHold = null;
            ntLongPressFired = Date.now();
            try { btn.__ntSkip = Date.now(); } catch (eSk6) { /* 무시 */ }
            try { if (e.cancelable) e.preventDefault(); } catch (errOc2) { /* 무시 */ }
            ntPalOpen(i, btn, 'obj');
            return;
          }
          if (odx > 12 || ody > NT_SWIPE_PX + 8) { window.clearTimeout(ntObjHold.t); ntObjHold = null; }
        });
        function objHoldEnd(e) { if (ntObjHold && e.pointerId === ntObjHold.id) { window.clearTimeout(ntObjHold.t); ntObjHold = null; } }
        btn.addEventListener('pointerup', objHoldEnd);
        btn.addEventListener('pointercancel', objHoldEnd);
        btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      });
    }

    /* 본문 편집 · 드래그 칠하기 — 흐름 편집기(#nt-ed)와 무지 글자 박스(#nt-boxes) 둘 다 */
    function ntTextHostHandlers(root) {
      root.addEventListener('compositionstart', function () { ntComposing = true; });
      root.addEventListener('compositionend', function (e) {
        ntComposing = false;
        try { if (e && typeof e.data === 'string' && e.data) ntMarkEdgePullOut(e.data.length); } catch (eMc) { /* 무시 */ }
        try { if (e && typeof e.data === 'string' && e.data) ntTextColorWrap(e.data.length); } catch (eMc2) { /* 무시 */ }
        ntAfterInput();
      });
      root.addEventListener('beforeinput', function (e) {
        if (ntUi().tool !== 'text') return;
        if (e.inputType && String(e.inputType).indexOf('history') === 0) return;
        var now = Date.now();
        if (now - ntUndoLast > 1200) { ntPushUndo(); ntUndoLast = now; }
        else if (ntRedo.length) ntClearRedo();
      });
      root.addEventListener('input', function (e) {
        if (ntComposing) return;
        try { ntMarkEdgePullOutFromInput(e); } catch (eMi) { /* 무시 */ }
        try { ntTextColorWrapFromInput(e); } catch (eTc0) { /* 무시 */ }
        ntAfterInput();
      });
      root.addEventListener('paste', function (e) {
        if (ntUi().tool !== 'text') { e.preventDefault(); return; }
        var text = '';
        try { text = (e.clipboardData || window.clipboardData).getData('text/plain') || ''; } catch (err) { text = ''; }
        e.preventDefault();
        ntPushUndo();
        ntInsertPlainAtCaret(text);
        try { if (text && !/[\n\r]/.test(text)) ntMarkEdgePullOut(text.length); } catch (eMp) { /* 무시 */ }
        ntAfterInput();
      });
      root.addEventListener('pointerdown', ntOnEdPointerDown);
      root.addEventListener('pointermove', ntOnEdPointerMove);
      root.addEventListener('pointerup', ntOnEdPointerEnd);
      root.addEventListener('pointercancel', ntOnEdPointerOnCancelWrap);
      /* v371 — 글자 위에서 시작한 형광·밑줄·가림·의미 마크 드래그일 때만 스크롤을 막아요. 빈 공간은 그대로 패닝 */
      root.addEventListener('touchstart', function (e) {
        if (ntDrag && e.cancelable) e.preventDefault();
      }, { passive: false });
      root.addEventListener('click', function (e) {
        if (Date.now() < ntSuppressClickUntil) { e.preventDefault(); return; }
        if (ntUi().maskView !== 'tap') return;
        var m = e.target && e.target.closest ? e.target.closest('mark.nt-mk') : null;
        if (!m || !root.contains(m)) return;
        m.classList.toggle('nt-peek');
        e.preventDefault();
      });
      root.addEventListener('click', function (e) {
        if (Date.now() < ntSuppressClickUntil) return;
        if (ntPhotoCrop) return;
        var ph = e.target && e.target.closest ? e.target.closest('span.nt-photo') : null;
        if (ph && root.contains(ph)) { try { e.preventDefault(); } catch (ePh) { /* 무시 */ } if (Date.now() - (ph.__ntClickSkip || 0) < 600) return; ntPhotoTap(ph); return; }
        var g = e.target && e.target.closest ? e.target.closest('mark.nt-gl') : null;
        if (g && root.contains(g)) { try { e.preventDefault(); } catch (e0) { /* 무시 */ } ntGlossView(g); }
      });
      root.addEventListener('contextmenu', function (e) {
        if (ntUi().tool !== 'text') e.preventDefault();
      });
    }
    ntTextHostHandlers(ntDom.ed);
    if (ntDom.boxes) {
      ntTextHostHandlers(ntDom.boxes);
      /* v377 — 자유 글자 박스(도트·모눈·무지): 꾹 눌러 이동 · 한 번 탭 = 선택 · 선택된 박스 탭 = 편집 */
      ntDom.boxes.addEventListener('pointerdown', function (e) {
        if (ntPinchActive || !ntDom || !ntFreeNow() || ntUi().tool !== 'text') return;
        if (e.pointerType === 'mouse' && e.button > 0) return;
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('span.nt-photo')) return;
        var boxEl = t.closest('.nt-box');
        if (!boxEl || !ntDom.boxes.contains(boxEl)) return;
        var id = boxEl.getAttribute('data-id') || '';
        if (!id || ntBoxEditId === id) return;
        if (NT_CELLS[(ntCurrentNote() || {}).paper]) return;
        ntBoxPressCancel(); ntCancelPhotoPress();
        var wasSel = (ntBoxSelId === id);
        if (wasSel) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); }
        var press = { id: e.pointerId, boxId: id, el: boxEl, x: e.clientX, y: e.clientY, timer: 0, long: false, wasSel: wasSel };
        press.timer = window.setTimeout(function () {
          if (ntBoxPress !== press) return;
          press.timer = 0; press.long = true;
          try { ntBoxDragStart(press); } catch (eBs0) { /* 무시 */ }
        }, 300);
        ntBoxPress = press;
      });
      ntDom.boxes.addEventListener('pointermove', function (e) {
        var p = ntBoxPress;
        if (!p || p.id !== e.pointerId || p.long) return;
        if (Math.abs(e.clientX - p.x) > 8 || Math.abs(e.clientY - p.y) > 8) ntBoxPressCancel();
      });
      ntDom.boxes.addEventListener('pointerup', function (e) {
        var p = ntBoxPress;
        if (p && p.id === e.pointerId) { if (p.timer) window.clearTimeout(p.timer); ntBoxPress = null; if (p.long) return; }
        if (ntBoxDrag) return;
        try { ntBoxTapUp(e); } catch (eBt1) { /* 무시 */ }
      });
      ntDom.boxes.addEventListener('pointercancel', function (e) { if (ntBoxPress && ntBoxPress.id === e.pointerId) ntBoxPressCancel(); });
      ntDom.boxes.addEventListener('contextmenu', function (e) { if (ntFreeNow() && ntUi().tool === 'text') e.preventDefault(); });
      ntDom.boxes.addEventListener('focusin', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('.nt-box') : null;
        if (b) ntBoxFocusId = b.getAttribute('data-id') || '';
        ntPaintAlignBar();
      });
      ntDom.boxes.addEventListener('focusout', function () {
        window.setTimeout(function () {
          if (!ntDom || !ntPlainNow()) return;
          if (Date.now() - ntBoxJustAt < 900) { var fj = ntFocusedBoxEl(); if (fj && document.activeElement !== fj) { try { fj.focus(); } catch (eFj) { /* 무시 */ } } return; }
          var curN = ntCurrentNote();
          var isCellP = !!(curN && NT_CELLS[curN.paper]);
          var before = JSON.stringify(curN && curN.boxes || []);
          ntSyncBoxesFromDom(true);
          var after = JSON.stringify(ntCurrentNote() && ntCurrentNote().boxes || []);
          if (before !== after) {
            save();
            /* v370 — 칸 속지에서 다른 칸을 누른 직위엔 다시 그리지 않아 포커스를 뺏지 않게 */
            var aeNow = document.activeElement;
            var anotherFocused = !!(aeNow && aeNow.closest && aeNow.closest('.nt-box'));
            if (!(isCellP && anotherFocused)) ntPaintBoxes();
          }
          ntPaintAlignBar();
        }, 120);
      });
    }
    /* 스탬프 도장 대기 — 한 번 톡 누르면 그 자리에 찍고 곧바로 도장 모드 자동 해제 */
    if (ntDom.paper) {
      ntDom.paper.addEventListener('pointerdown', function (e) {
        if (ntPinchActive) return;
        var ui = ntUi();
        if (ui.postitArmed) {
          if (e.pointerType === 'mouse' && e.button > 0) return;
          var tp0 = e.target;
          if (tp0 && tp0.closest && (tp0.closest('.nt-tbz') || tp0.closest('.nt-stamp') || tp0.closest('.nt-postit'))) return;
          if (e.cancelable) e.preventDefault();
          e.stopPropagation();
          ntPlacePostit(e.clientX, e.clientY);
          return;
        }
        if (ui.stampArmed) {
          if (e.pointerType === 'mouse' && e.button > 0) return;
          var ts0 = e.target;
          if (ts0 && ts0.closest && (ts0.closest('.nt-tbz') || ts0.closest('.nt-stamp') || ts0.closest('.nt-postit'))) return;
          if (e.cancelable) e.preventDefault();
          e.stopPropagation();
          ntPlaceStamp(e.clientX, e.clientY);
          return;
        }
        if (ntStampSel) {
          var ts1 = e.target && e.target.closest ? e.target.closest('.nt-stamp') : null;
          if (!ts1) { ntStampSel = ''; ntPaintStamps(); }
        }
      }, true);
      ntDom.paper.addEventListener('pointerdown', function (e) {
        if (ntPinchActive || ntUi().stampArmed || ntUi().postitArmed) return;
        if (!ntFreeBoxNow() || ntUi().tool !== 'text') return;
        if (e.pointerType === 'mouse' && e.button > 0) return;
        var t = e.target;
        if (t && t.closest && (t.closest('.nt-box') || t.closest('.nt-link-pin') || t.closest('span.nt-photo') || t.closest('.nt-stamp') || t.closest('.nt-postit') || t.closest('.nt-tbz'))) return;
        if (t && t.closest && t.closest('.nt-link-layer')) return;
        /* v368 — 톡 누른 자리(움직이지 않은 탭)에만 글자 박스. 끌면 그대로 자유 패닝 */
        ntPlainTap = { key: 'p' + e.pointerId, x: e.clientX, y: e.clientY };
      });
      ntDom.paper.addEventListener('pointerup', function (e) {
        var d = ntPlainTap;
        if (!d || d.key !== 'p' + e.pointerId) return;
        ntPlainTap = null;
        if (ntPinchActive || ntUi().stampArmed || ntUi().postitArmed) return;
        if (Math.abs(e.clientX - d.x) > 9 || Math.abs(e.clientY - d.y) > 9) return;
        if (!ntFreeBoxNow() || ntUi().tool !== 'text') return;
        if (e.cancelable) e.preventDefault();
        /* v377 — 빈 칸 탭: 선택 해제(편집 종료) 또는 새 글자박스(선택 상태, 키패드 X) / 두 번 탭이면 바로 편집 */
        try { ntFreeBlankTap(e.clientX, e.clientY); } catch (eFbt) { /* 무시 */ }
        try { ntPaintAlignBar(); } catch (eFbt2) { /* 무시 */ }
      });
      ntDom.paper.addEventListener('pointercancel', function () { ntPlainTap = null; });
    }
    /* 기본 펜 자유 손그림 캔버스 — 포인터 + (포인터가 안 오는 브라우저용) 터치 폴백 */
    if (ntDom.draw) {
      ntDom.draw.addEventListener('pointerdown', ntDrawPointerDown);
      ntDom.draw.addEventListener('pointermove', ntDrawPointerMove);
      ntDom.draw.addEventListener('pointerup', ntDrawPointerEnd);
      ntDom.draw.addEventListener('pointercancel', ntDrawPointerCancel);
      ntDom.draw.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      ntDom.draw.addEventListener('touchstart', function (e) {
        if (!e.touches || e.touches.length !== 1) return;
        if (ntPinchActive) return;
        if (Date.now() - ntPtrDownAt < 120) return;
        if (ntUi().tool !== 'pen' || ntDrawDrag) return;
        if (e.cancelable) e.preventDefault();
        var t0 = e.changedTouches[0];
        ntBeginStroke(t0.clientX, t0.clientY, 't' + t0.identifier);
      }, { passive: false });
      ntDom.draw.addEventListener('touchmove', function (e) {
        if (!ntDrawDrag || String(ntDrawDrag.key).charAt(0) !== 't') return;
        if (e.cancelable) e.preventDefault();
        var t1 = e.changedTouches[0];
        ntMoveStroke(t1.clientX, t1.clientY, 't' + t1.identifier);
      }, { passive: false });
      ntDom.draw.addEventListener('touchend', function (e) {
        if (!ntDrawDrag || String(ntDrawDrag.key).charAt(0) !== 't') return;
        var t2 = e.changedTouches[0];
        ntEndStroke('t' + t2.identifier);
      });
      ntDom.draw.addEventListener('touchcancel', function (e) {
        if (ntDrawDrag && String(ntDrawDrag.key).charAt(0) === 't') { ntDrawDrag = null; ntDrawRedraw(); }
      });
      /* v374 — 글자·선 위에서 시작한 지우개 드래그일 때만 스크롤을 막아요. 빈 공간은 그대로 스크롤 */
      ntDom.draw.addEventListener('touchstart', function (e) {
        if (ntEraseDrag && e.cancelable) e.preventDefault();
      }, { passive: false });
    }
    /* 스탬프 레이어 — 선택 · 이동 · 크기 · 회전 · 삭제 */
    if (ntDom.stampLayer) {
      ntDom.stampLayer.addEventListener('pointerdown', ntStampPointerDown);
      ntDom.stampLayer.addEventListener('pointermove', ntStampPointerMove);
      ntDom.stampLayer.addEventListener('pointerup', ntStampPointerEnd);
      ntDom.stampLayer.addEventListener('pointercancel', ntStampPointerEnd);
      ntDom.stampLayer.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    /* v372 — 포스트잇 레이어: 선택 · 이동 · 탭해서 글자 입력 · 삭제 */
    if (ntDom.postitLayer) {
      ntDom.postitLayer.addEventListener('pointerdown', ntPostitPointerDown);
      ntDom.postitLayer.addEventListener('pointermove', ntPostitPointerMove);
      ntDom.postitLayer.addEventListener('pointerup', ntPostitPointerEnd);
      ntDom.postitLayer.addEventListener('pointercancel', ntPostitPointerEnd);
      ntDom.postitLayer.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      ntDom.postitLayer.addEventListener('input', function (e) {
        var t = e.target;
        if (!ntPostitEdit || !t || !t.closest || !t.closest('.nt-pi-text')) return;
        var n = ntCurrentNote(); if (!n) return;
        var list = ntPostitsOf(n); var p = null; list.forEach(function (x) { if (x && x.id === ntPostitEdit) p = x; });
        if (!p) return;
        p.html = ntCleanHtml(t.innerHTML).slice(0, 4000);
        n.updated = Date.now();
        ntPostitSaveSoon();
      });
      ntDom.postitLayer.addEventListener('focusout', function (e) {
        var t = e.target;
        if (ntPostitEdit && t && t.closest && t.closest('.nt-pi-text')) {
          window.setTimeout(function () {
            var ae = document.activeElement;
            if (ntPostitEdit && !(ae && ae.closest && ae.closest('.nt-postit.editing'))) ntCommitPostitEdit();
          }, 80);
        }
      });
    }
    /* 표 리사이즈 핸들 레이어 */
    if (ntDom.tableLayer) {
      ntDom.tableLayer.addEventListener('pointerdown', ntTableHandleDown);
      ntDom.tableLayer.addEventListener('pointermove', ntTableHandleMove);
      ntDom.tableLayer.addEventListener('pointerup', ntTableHandleEnd);
      ntDom.tableLayer.addEventListener('pointercancel', ntTableHandleEnd);
      ntDom.tableLayer.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    /* 종이 크기 변화 → 스테이지·캔버스·표 핸들 크기 따라가기 */
    if (window.ResizeObserver) {
      try {
        ntDrawResizeObs = new ResizeObserver(function () { ntSyncStageSoon(); ntPaintTableHandlesSoon(); });
        if (ntDom.paper) ntDrawResizeObs.observe(ntDom.paper);
        if (ntDom.ed) ntDrawResizeObs.observe(ntDom.ed);
      } catch (eRo) { /* 무시 */ }
    }

    /* 서랍 */
    /* v373 — 검색창 옆 + 버튼: 카테고리 만들기 / 노트 만들기 선택 팝업 */
    ntDom.dadd.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!ntDom.addPop) { ntAddNote(ntUi().boardId); return; }
      if (!ntDom.addPop.hidden) { ntDom.addPop.hidden = true; ntDom.dadd.classList.remove('on'); return; }
      ntClosePops();
      ntDom.addPop.hidden = false;
      ntDom.dadd.classList.add('on');
      ntPlacePop(ntDom.addPop, ntDom.dadd, 'below');
      playSfx('softTick');
    });
    ntDom.dinput.addEventListener('input', function () {
      ntUi().query = ntDom.dinput.value || '';
      ntSaveUiSoon(180);
      ntPaintDrawer();
    });
    ntDom.drawer.addEventListener('contextmenu', function (e) {
      if (e.target.closest && (e.target.closest('.ntd-card') || e.target.closest('.ntb-head'))) e.preventDefault();
    });
    document.addEventListener('pointerdown', ntDrawerPointerDown);
    document.addEventListener('pointermove', ntDrawerDragMove, { passive: false });
    document.addEventListener('pointerup', ntDrawerDragEnd);
    document.addEventListener('pointercancel', ntDrawerDragCancel);
    document.addEventListener('touchmove', function (e) {
      if (ntDragState && ntDragState.active) { if (e.cancelable) e.preventDefault(); }
    }, { passive: false });

    /* data-nt 클릭 위임 */
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-nt]') : null;
      if (!el) return;
      var act = el.getAttribute('data-nt');
      if (Date.now() - ntLongPressFired < 450) {
        /* v372 — 슬라이드·꾹 누르기 직후엔 그 버튼 자신의 click만 무시 (팝업 안 버튼은 바로 탭 가능) */
        if (el && el.__ntSkip && Date.now() - el.__ntSkip < 500) { e.preventDefault(); e.stopPropagation(); return; }
      }
      if (act === 'color') {
        var ui = ntUi();
        if (ui.tool === 'text') {
          /* v370 — T(텍스트) 모드: 0번=B 굵게, 1~3번=글자색 슬롯 */
          var slot = Number(el.getAttribute('data-slot'));
          if (!isFinite(slot)) slot = (ntDom && ntDom.cols) ? ntDom.cols.indexOf(el) : 0;
          if (slot <= 0) ntTextToggleBold();
          else if (slot <= 3) {
            var tslot = (ui.textColors && ui.textColors[slot - 1]) || NT_TEXT_COLORS_DEFAULT[slot - 1];
            ntTextApplyColor(tslot);
          }
          return;
        }
        var key = el.getAttribute('data-color') || '';
        if (ui.tool === 'pen') {
          if (NT_PEN_COLOR_KEYS.indexOf(key) >= 0) ui.penColor = key;
        } else {
          if (ui.penMode === 'gloss' || NT_PEN_MODES.indexOf(ui.penMode) < 0) ui.penMode = 'mask';
          if (ui.tool !== 'highlighter') ui.penMode = 'mask';
          if (NT_COLOR_KEYS.indexOf(key) >= 0) ui.hlColor = key;
          ui.color = ui.hlColor;
          ui.tool = 'highlighter';
          ui.maskPen = (ui.penMode === 'mask');
          if (ui.penModeColors && NT_PEN_COLORED_MODES.indexOf(ui.penMode) >= 0 && NT_COLOR_KEYS.indexOf(ui.hlColor) >= 0) ui.penModeColors[ui.penMode] = ui.hlColor;
          if (ntDom) { var aeC = document.activeElement; if (aeC === ntDom.ed || (aeC && aeC.closest && aeC.closest('.nt-box'))) { try { aeC.blur(); } catch (eCb) { /* 무시 */ } } }
        }
        ui.color = ui.hlColor;
        if (!(ntDom && ntDom.penPop && ntDom.penPop.contains(el))) ntHidePenPop();
        ntApplyUi();
        save();
        playSfx('softTick');
        return;
      }
      switch (act) {
        case 'penmode': {
          /* v374 — 어떤 펜을 눌러도 팝업은 그대로 유지: 아래 색점 4개 + 완료 줄(또는 기본 펜 굵기·보정)이 바로 갱신돼요.
             닫기는 완료 버튼 또는 빈 공간 탭 (의미(돋보기)는 색점·완료 줄 숨김) */
          var pmPick = el.getAttribute('data-mode') || 'mask';
          ntSetPenMode(pmPick);
          ntShowPenPop();
          break;
        }
        case 'penmode-done': ntClosePops(); break;
        case 'pal-done': ntClosePops(); break;
        case 'tpop-done': ntClosePops(); break;
        case 'postit-pick': ntArmPostit(el.getAttribute('data-shape') || 'square'); ntClosePops(); break;
        case 'postit-del': ntDeletePostit(ntPostitSel); break;
        case 'postit-bold': {
          var pbold = ntSelectedPostit();
          if (pbold) {
            ntPushUndo();
            pbold.bold = !pbold.bold;
            ntPostitAfterStyle(pbold);
            try { save(); } catch (ePb0) { /* 무시 */ }
            try { ntStampBarApply(); } catch (ePb1) { /* 무시 */ }
            playSfx('softTick');
          }
          break;
        }
        case 'postit-tcolor': {
          var ptcol = ntSelectedPostit();
          if (!ptcol || !ntDom.palPop) break;
          if (!ntDom.palPop.hidden) { ntClosePops(); break; }
          ntPalOpen(-3, el, 'ptext');
          break;
        }
        case 'objcolor': {
          var oslot = Number(el.getAttribute('data-slot'));
          if (!isFinite(oslot)) oslot = 0;
          if (ntSelectedStamp()) {
            var sc3 = ntObjColors('stamp');
            if (sc3[oslot]) {
              var hst = sc3[oslot];
              var st3 = ntSelectedStamp();
              if (st3 && String(st3.color || '').toLowerCase() !== hst.toLowerCase()) {
                ntPushUndo();
                st3.color = hst;
                var nst3 = ntCurrentNote(); if (nst3) nst3.updated = Date.now();
                ntPaintStamps();
                try { save(); } catch (eOc0) { /* 무시 */ }
              }
              try { ntUi().stampColor = hst; } catch (eOc1) { /* 무시 */ }
              try { ntStampBarApply(); } catch (eOc2) { /* 무시 */ }
              playSfx('softTick');
            }
          } else if (ntSelectedPostit()) {
            var pc3 = ntObjColors('postit');
            if (pc3[oslot]) {
              var hpt = pc3[oslot];
              var pi3 = ntSelectedPostit();
              if (pi3 && String(pi3.color || '').toLowerCase() !== hpt.toLowerCase()) {
                ntPushUndo();
                pi3.color = hpt;
                var npt3 = ntCurrentNote(); if (npt3) npt3.updated = Date.now();
                ntPaintPostits();
                try { save(); } catch (eOc3) { /* 무시 */ }
              }
              try { ntUi().postitColor = hpt; } catch (eOc4) { /* 무시 */ }
              try { ntStampBarApply(); } catch (eOc5) { /* 무시 */ }
              playSfx('softTick');
            }
          }
          break;
        }
        case 'photo-paste': ntClosePops(); ntPasteFromClipboard(); break;
        case 'photo-upload': ntClosePops(); try { ntDom.photoInput.value = ''; ntDom.photoInput.click(); } catch (ePu) { /* 무시 */ } break;
        case 'zoom-in': ntSetZoom(ntZoomGet() + 0.1, false); playSfx('softTick'); break;
        case 'zoom-out': ntSetZoom(ntZoomGet() - 0.1, false); playSfx('softTick'); break;
        case 'zoom-reset': ntZoomReset(); playSfx('softTick'); break;
        case 'photo-close': ntPhotoClose(); break;
        case 'photo-del': ntPhotoDel(); break;
        case 'photo-crop': ntPhotoCropStart(); break;
        case 'photo-align': ntPhotoAlignCycle(); break;
        case 'photo-del-sel': ntPhotoDelSel(); break;
        case 'crop-cancel': ntPhotoCropCancel(); break;
        case 'crop-ok': ntPhotoCropOk(); break;
        case 'link-save': ntLinkSave(); break;
        case 'link-cancel': ntLinkClosePop(); break;
        case 'link-del': ntLinkDel(); break;
        case 'paper': ntSetPaper(el.getAttribute('data-paper') || 'lined', ''); break;
        case 'paper-color': ntSetPaper('', el.getAttribute('data-pc') || 'cream'); break;
        case 'box-align': ntApplyBoxAlign(el.getAttribute('data-align') || 'left'); break;
        case 'box-del': ntBoxDelSel(); break;
        case 'pal-pick': ntPalPickHex(el.getAttribute('data-hx') || '', false); break;
        case 'fs-step': {
          var fstep = Number(el.getAttribute('data-step')) || 1;
          var fcur = parseFloat(ntDom && ntDom.fsRange ? ntDom.fsRange.value : 0) || (Number(ntUi().fontSize) || 15.5);
          try { ntSetFontSize(fcur + fstep); } catch (eFs2) { /* 무시 */ }
          break;
        }
        case 'insert-table': ntInsertTable(); ntClosePops(); break;
        case 'table-row': ntTableOp('row'); ntClosePops(); break;
        case 'table-col': ntTableOp('col'); ntClosePops(); break;
        case 'table-del': ntTableOp('del'); ntClosePops(); break;
        case 'stamp-pick': ntArmStamp(el.getAttribute('data-shape') || ''); ntClosePops(); break;
        case 'stamp-color': {
          var stc = ntSelectedStamp();
          if (stc) {
            var ck = el.getAttribute('data-color') || '';
            if (NT_PEN_COLORS[ck]) {
              if (String(stc.color || '').toLowerCase() !== ntPenHex(ck).toLowerCase()) {
                ntPushUndo();
                stc.color = ntPenHex(ck);
                var ncst = ntCurrentNote(); if (ncst) ncst.updated = Date.now();
                ntPaintStamps();
              }
              try { ntUi().stampColor = ntPenHex(ck); save(); } catch (eSc0) { /* 무시 */ }
              playSfx('softTick');
            }
          }
          break;
        }
        case 'gloss-edit': ntGlossEditMode(); break;
        case 'gloss-save': ntGlossSave(); break;
        case 'gloss-cancel': ntGlossClose(); break;
        case 'gloss-del': ntGlossDel(); break;
        case 'gloss-close': ntGlossClose(); break;
        case 'drawer-close': ntCloseDrawer(); break;
        case 'filter': {
          var uif = ntUi();
          uif.filter = el.getAttribute('data-filter') || 'all';
          ntSaveUiSoon(0);
          ntPaintDrawer();
          playSfx('softTick');
          break;
        }
        case 'add-board':
        case 'board-add':
          if (ntDom && ntDom.addPop) ntDom.addPop.hidden = true;
          if (ntDom && ntDom.dadd) ntDom.dadd.classList.remove('on');
          ntBoardSheet();
          break;
        case 'add-note':
          if (ntDom && ntDom.addPop) ntDom.addPop.hidden = true;
          if (ntDom && ntDom.dadd) ntDom.dadd.classList.remove('on');
          ntAddNote(ntUi().boardId);
          break;
        case 'quiz-open': ntqOpen(); break;
        case 'pdf-open': ntPdfSheet(); break;
        case 'pdf-all': ntPdfAllToggle(); break;
        case 'pdf-print': ntPdfRun(); break;
        case 'board-toggle': ntToggleBoard(el.getAttribute('data-board')); break;
        case 'board-edit': ntBoardEditSheet(el.getAttribute('data-board')); break;
        case 'note-add-board': ntAddNote(el.getAttribute('data-board')); break;
        case 'note-toggle': ntToggleNoteFold(el.getAttribute('data-id')); break;
        case 'note-add-sub': ntAddSubNote(el.getAttribute('data-id')); break;
        case 'open-note': ntOpenNote(el.getAttribute('data-id')); break;
        case 'note-edit': ntNoteEditSheet(el.getAttribute('data-id')); break;
      }
    });

    /* 노트 탭 단축키 — Ctrl+Z 되돌리기 · Ctrl+Y / Ctrl+Shift+Z 다시하기 */
    document.addEventListener('keydown', function (e) {
      if (wingNow() !== 'note') return;
      if (!(e.ctrlKey || e.metaKey)) return;
      var keyLow = String(e.key).toLowerCase();
      var isUndo = (keyLow === 'z' && !e.shiftKey);
      var isRedo = ((keyLow === 'z' && e.shiftKey) || (keyLow === 'y' && !e.shiftKey));
      if (!isUndo && !isRedo) return;
      var ae = document.activeElement;
      if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable)) return;
      if (ntDom.drawer && !ntDom.drawer.hidden) return;
      e.preventDefault();
      if (isRedo) ntRedoNow(); else ntUndoNow();
    });

    /* 화면 끄기 · 새로고침 직전 즉시 저장 */
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') ntFlushAll(); });
    window.addEventListener('pagehide', ntFlushAll);
    window.addEventListener('beforeunload', ntFlushAll);
  }
  function ntOnEdPointerOnCancelWrap(e) { ntOnEdPointerCancel(e); }

  function ntQuizState() {
    if (!state.noteQuiz || typeof state.noteQuiz !== 'object') state.noteQuiz = { last: null, history: [] };
    if (!Array.isArray(state.noteQuiz.history)) state.noteQuiz.history = [];
    return state.noteQuiz;
  }

  /* ---------------------------------------------------------
     2026-12-27 — 노트 문제풀기 (선택 노트 10문제 퀴즈)
     · 혼합(AI): 선택 노트 본문을 묶어 제미나이 1회 호출(4지선다·OX·빈칸·단답 + 정답 + 오답 해설)
     · 빈칸(무료): AI 호출 0회 — 형광펜/가림펜 칠한 단어·구절로 빈칸 문제 (원문 문맥 = 해설)
     · 채점 → 점수 · 맞음/틀림 · 내 답·정답·오답 해설 · 틀린 문제만 다시 풀기 · 다시 풀기
     · 최근 결과·오답 기록은 state.noteQuiz (localStorage + 수동 Gist ↑/↓)
  --------------------------------------------------------- */
  var NTQ_SYS = '너는 학습한 노트로 퀴즈를 내는 선생님이야. 아래 노트 내용만 근거로 한국어 10문제를 만들어줘. '
    + '문제 유형(type)은 "mc"(4지선다), "ox"(O/X), "blank"(빈칸형 단답), "short"(단답형)를 골고루 섞어서 총 10문제. '
    + '각 문제는 {"type":"mc|ox|blank|short","q":"문제","choices":["보기1","보기2","보기3","보기4"],"answer":"정답","why":"왜 틀렸는지 알려 주는 짧은 오답 해설"} 형식이야. '
    + 'mc는 choices 4개 필수를 넣고, ox는 choices를 빼고 answer를 "O" 또는 "X"로, blank·short는 choices를 빼고 answer를 짧은 단어·구절로. '
    + 'why에는 정답 근거와 헷갈리기 쉬운 오답 포인트를 반드시 한두 문장으로 써줘. 노트에 없는 내용은 내지 마. '
    + '설명 없이 JSON만 출력: {"questions":[...]}';
  var ntq = {
    open: false, step: 'pick', checked: {}, mode: 'ai', collapsed: {}, starOnly: false,
    questions: [], answers: [], results: null, graded: false, busy: false, noteIds: []
  };
  /* v372 — 문제풀기 노트 트리: 기본 전부 접힘 */
  function ntqBoardCollapsed(bid) { return ntq.collapsed[bid] !== false; }
  function ntqPaintStar() {
    var sb = document.getElementById('ntq-star');
    if (!sb) return;
    sb.classList.toggle('on', !!ntq.starOnly);
    sb.setAttribute('aria-pressed', ntq.starOnly ? 'true' : 'false');
  }
  function ntqEls() {
    return {
      root: document.getElementById('nt-quiz-inline'),
      title: document.getElementById('ntq-title'),
      body: document.getElementById('ntq-body'),
      foot: document.getElementById('ntq-foot')
    };
  }
  function ntqBlankQuestions(ids, max) {
    var out = [], seen = {};
    ids.forEach(function (id) {
      var n = ntNoteById(id);
      if (!n) return;
      var d = document.createElement('div');
      d.innerHTML = ntCleanHtml(ntNoteAllHtml(n));
      var full = ntHtmlText(d.innerHTML);
      var marks = Array.prototype.slice.call(d.querySelectorAll('mark.nt-hl, mark.nt-mk'));
      marks.forEach(function (m) {
        if (out.length >= max) return;
        var ans = String(m.textContent || '').replace(/\s+/g, ' ').trim();
        if (!ans || ans.length > 40) return;
        var lines = String(full || '').split(/\n+/).map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
        var hits = lines.filter(function (ln) { return ln.indexOf(ans) >= 0; });
        var sent = '';
        if (hits.length) {
          sent = hits[0];
          if (sent.length > 200) {
            var idx = sent.indexOf(ans);
            var st = Math.max(0, idx - 70), en = Math.min(sent.length, idx + ans.length + 70);
            sent = (st > 0 ? '…' : '') + sent.slice(st, en) + (en < sent.length ? '…' : '');
          }
        }
        if (!sent) return;
        var key = ans + '|' + sent;
        if (seen[key]) return;
        seen[key] = 1;
        var pos = sent.indexOf(ans);
        var blanked = sent.slice(0, pos) + '＿＿＿＿' + sent.slice(pos + ans.length);
        out.push({ type: 'blank', q: '빈칸에 들어갈 말은?  “' + blanked + '”', choices: [], answer: ans, why: '원문: ' + sent });
      });
    });
    return out.slice(0, max);
  }
  function ntqParseQuestions(raw, max) {
    var s = String(raw || '').trim();
    s = s.replace(/^```(?:json)?/i, '').replace(/```\s*$/i, '').trim();
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a >= 0 && b > a) s = s.slice(a, b + 1);
    var obj = null;
    try { obj = JSON.parse(s); } catch (e) { try { obj = JSON.parse(s.replace(/,\s*([}\]])/g, '$1')); } catch (e2) { obj = null; } }
    var list = obj && Array.isArray(obj.questions) ? obj.questions : (Array.isArray(obj) ? obj : []);
    var out = [];
    list.forEach(function (q) {
      if (!q || typeof q !== 'object') return;
      var type = String(q.type || '').toLowerCase();
      var qt = String(q.q || q.question || '').trim();
      var ans = q.answer != null ? String(q.answer).trim() : '';
      if (!qt || !ans) return;
      var why = String(q.why || q.explain || q.explanation || '').trim();
      var item = { type: 'short', q: qt, choices: [], answer: ans, why: why };
      var ch = Array.isArray(q.choices) ? q.choices.map(function (c) { return String(c == null ? '' : c).trim(); }).filter(Boolean).slice(0, 4) : [];
      if (type === 'ox' || (ch.length < 2 && /^(o|x|○|×|맞음|틀림|맞다|아니다|true|false)$/i.test(ans))) {
        item.type = 'ox';
        var up = ans.toUpperCase();
        item.answer = (up === 'O' || up === '○' || up === 'TRUE' || up === '맞음' || up === '맞다') ? 'O' : 'X';
        item.choices = [];
      } else if (type === 'mc' || ch.length >= 2) {
        if (ch.length >= 2) {
          item.type = 'mc';
          item.choices = ch;
          var ansHit = ans;
          var found = ch.some(function (c) { return c === ans; });
          if (!found) {
            var mnum = ans.match(/^([1-4])[.)]?$/);
            if (mnum) ansHit = ch[Number(mnum[1]) - 1] || ans;
            else {
              var ml = ans.match(/^([A-Da-d])[.)]?$/);
              if (ml) ansHit = ch[ml[1].toUpperCase().charCodeAt(0) - 65] || ans;
            }
          }
          item.answer = ansHit;
        } else item.type = type === 'blank' ? 'blank' : 'short';
      } else if (type === 'blank' || type === 'fill') {
        item.type = 'blank';
      } else {
        item.type = 'short';
      }
      out.push(item);
    });
    return out.slice(0, max);
  }
  function ntqSourceText(ids, maxLen) {
    var out = '';
    ids.forEach(function (id) {
      var n = ntNoteById(id);
      if (!n) return;
      var title = String(n.title || '').trim() || '노트';
      var txt = ntHtmlText(ntNoteAllHtml(n)).trim();
      if (!txt) return;
      var chunk = '[' + title + ']\n' + txt + '\n\n';
      if (out.length + chunk.length > maxLen) chunk = chunk.slice(0, Math.max(0, maxLen - out.length));
      out += chunk;
    });
    return out.slice(0, maxLen);
  }
  function ntqSelectedIds() {
    var ids = [];
    ntBoards().forEach(function (b) {
      ntBoardNotes(b.id).forEach(function (n) {
        if (ntq.checked[n.id] && ntHtmlText(ntNoteAllHtml(n)).trim()) ids.push(n.id);
      });
    });
    return ids;
  }
  function ntqPaintPick() {
    var els = ntqEls();
    if (!els.body) return;
    els.title.textContent = '문제풀기';
    ntqPaintStar();
    var bs = ntBoards();
    var html = '<div class="ntq-pick">';
    bs.forEach(function (b, bi) {
      var all = ntBoardNotes(b.id);
      /* v372 — ★ 별표 필터: 별표 찍힌 노트만 표시 */
      if (ntq.starOnly) all = all.filter(function (n) { return !!n.starred; });
      if (ntq.starOnly && !all.length) return;
      var collapsed = ntq.starOnly ? false : ntqBoardCollapsed(b.id); /* ★ 필터일 땐 별표 노트가 바로 보이게 펼침 */
      var hasText = all.filter(function (n) { return ntHtmlText(ntNoteAllHtml(n)).trim(); });
      var selCount = hasText.filter(function (n) { return ntq.checked[n.id]; }).length;
      var allOn = hasText.length > 0 && selCount === hasText.length;
      html += '<section class="ntq-board' + (collapsed ? ' collapsed' : '') + '">';
      html += '<div class="ntq-bhead">'
        + '<button type="button" class="ntq-fold" data-ntq="fold" data-board="' + esc(b.id) + '" aria-expanded="' + (collapsed ? 'false' : 'true') + '" aria-label="접기">' + (collapsed ? '▸' : '▾') + '</button>'
        + '<label class="ntq-checkwrap"><input type="checkbox" data-ntq="board-check" data-board="' + esc(b.id) + '"' + (allOn ? ' checked' : '') + (hasText.length ? '' : ' disabled') + ' aria-label="게시판 전체 선택"><b>' + esc(b.name) + '</b></label>'
        + '<span class="ntq-cnt">' + selCount + '/' + hasText.length + '</span></div>';
      if (!collapsed) {
        html += '<div class="ntq-notes">';
        all.forEach(function (n, ni) {
          var has = !!ntHtmlText(ntNoteAllHtml(n)).trim();
          var title = String(n.title || '').trim() || (ntHtmlText(ntNoteAllHtml(n)).trim().split('\n')[0] || '').trim().slice(0, 24) || '새 노트';
          var ndep = 0, ncur = n, nguard = 0;
          while (ncur && ncur.parentId && nguard++ < 20) { ndep++; ncur = ntNoteById(ncur.parentId); }
          html += '<label class="ntq-nrow' + (has ? '' : ' off') + '" style="padding-left:' + (10 + ndep * 16) + 'px">'
            + (ndep > 0 ? '<span class="ntq-br" aria-hidden="true">ㄴ</span>' : '')
            + '<input type="checkbox" data-ntq="note-check" data-id="' + esc(n.id) + '"' + (ntq.checked[n.id] && has ? ' checked' : '') + (has ? '' : ' disabled') + '><span class="ntq-ntitle">' + esc(title) + '</span></label>';
        });
        if (!all.length) html += '<div class="ntq-empty" aria-hidden="true">☁</div>';
        html += '</div>';
      }
      html += '</section>';
    });
    if (ntq.starOnly && html.indexOf('class="ntq-board') < 0) html += '<div class="ntq-empty ntq-nostar">★</div>';
    html += '</div>';
    els.body.innerHTML = html;
    els.body.scrollTop = 0;
    var totalSel = ntqSelectedIds().length;
    els.foot.innerHTML = '<div class="ntq-modes" role="group" aria-label="모드">'
      + '<button type="button" class="ntq-mode' + (ntq.mode === 'ai' ? ' on' : '') + '" data-ntq="mode" data-mode="ai" aria-pressed="' + (ntq.mode === 'ai' ? 'true' : 'false') + '">혼합(AI)</button>'
      + '<button type="button" class="ntq-mode' + (ntq.mode === 'blank' ? ' on' : '') + '" data-ntq="mode" data-mode="blank" aria-pressed="' + (ntq.mode === 'blank' ? 'true' : 'false') + '">빈칸(무료)</button>'
      + '</div><button type="button" class="ntq-go" data-ntq="start"' + (totalSel ? '' : ' disabled') + '>문제풀기 <em>(10문제)</em></button>';
  }
  function ntqPaintLoading() {
    var els = ntqEls();
    els.title.textContent = '문제풀기';
    els.body.innerHTML = '<div class="ntq-loading"><span class="ntq-spin"></span><b>10문제</b></div>';
    els.foot.innerHTML = '';
  }
  function ntqPaintQuiz(keepScroll) {
    var els = ntqEls();
    if (!els.body) return;
    var prevScroll = els.body.scrollTop || 0;
    els.title.textContent = '문제풀기';
    var html = '';
    if (ntq.graded && ntq.results) {
      html += '<div class="ntq-score' + (ntq.results.score === ntq.results.total ? ' perfect' : '') + '"><b>' + ntq.results.score + ' / ' + ntq.results.total + '</b>' + (ntq.results.score === ntq.results.total ? '<i>★</i>' : '') + '</div>';
    }
    html += '<ol class="ntq-list">';
    ntq.questions.forEach(function (q, i) {
      var a = ntq.answers[i] == null ? '' : ntq.answers[i];
      var res = (ntq.graded && ntq.results) ? ntq.results.items[i] : null;
      var cls = 'ntq-q' + (res ? (res.ok ? ' ok' : ' no') : '');
      html += '<li class="' + cls + '" data-qi="' + i + '">';
      html += '<div class="ntq-qh"><span class="ntq-num">' + (i + 1) + '</span><span class="ntq-type">' + (q.type === 'mc' ? '객관식' : (q.type === 'ox' ? 'OX' : (q.type === 'blank' ? '빈칸' : '단답'))) + '</span>' + (res ? '<span class="ntq-mark">' + (res.ok ? '✓' : '✕') + '</span>' : '') + '</div>';
      html += '<p class="ntq-qt">' + esc(q.q) + '</p>';
      if (q.type === 'mc') {
        html += '<div class="ntq-choices">';
        q.choices.forEach(function (c) {
          var on = a === c;
          var extra = '';
          if (res) { if (c === q.answer) extra += ' ans'; if (on && !res.ok) extra += ' wrong'; }
          html += '<button type="button" class="ntq-choice' + (on ? ' on' : '') + extra + '" data-ntq="pick" data-qi="' + i + '" data-val="' + esc(c) + '" aria-pressed="' + (on ? 'true' : 'false') + '"' + (ntq.graded ? ' disabled' : '') + '>' + esc(c) + '</button>';
        });
        html += '</div>';
      } else if (q.type === 'ox') {
        html += '<div class="ntq-ox">';
        ['O', 'X'].forEach(function (v) {
          var on = String(a).toUpperCase() === v;
          var extra = '';
          if (res) { if (q.answer === v) extra += ' ans'; if (on && !res.ok) extra += ' wrong'; }
          html += '<button type="button" class="ntq-oxb' + (on ? ' on' : '') + extra + '" data-ntq="pick" data-qi="' + i + '" data-val="' + v + '" aria-pressed="' + (on ? 'true' : 'false') + '"' + (ntq.graded ? ' disabled' : '') + '>' + (v === 'O' ? '○' : '✕') + '</button>';
        });
        html += '</div>';
      } else {
        html += '<input type="text" class="ntq-in" data-ntq="answer" data-qi="' + i + '" value="' + esc(a) + '" placeholder="' + (q.type === 'blank' ? '빈칸' : '답') + '" autocomplete="off"' + (ntq.graded ? ' disabled' : '') + '>';
      }
      if (res) {
        html += '<div class="ntq-fb">';
        if (res.ok) html += '<span class="ntq-fb-line ok">✓ 정답</span>';
        else {
          html += '<div class="ntq-fb-line"><em>내 답</em> ' + esc(String(a || '').trim() || '(빈칸)') + '</div>';
          html += '<div class="ntq-fb-line"><em>정답</em> <b>' + esc(q.answer) + '</b></div>';
          if (q.why) html += '<div class="ntq-fb-why"><em>왜 틀렸을까</em> ' + esc(q.why) + '</div>';
        }
        html += '</div>';
      }
      html += '</li>';
    });
    html += '</ol>';
    els.body.innerHTML = html;
    els.body.scrollTop = keepScroll ? prevScroll : 0;
    ntqPaintFoot();
  }
  function ntqPaintFoot() {
    var els = ntqEls();
    if (!els.foot) return;
    if (!ntq.graded) {
      els.foot.innerHTML = '<button type="button" class="ntq-back" data-ntq="back">노트 선택</button><button type="button" class="ntq-go" data-ntq="grade">채점</button>';
    } else {
      var wrong = ntq.results ? ntq.results.wrongCount : 0;
      els.foot.innerHTML = '<button type="button" class="ntq-back" data-ntq="retry-all">다시 풀기</button>'
        + (wrong > 0 ? '<button type="button" class="ntq-mid" data-ntq="retry-wrong">틀린 문제만 다시 풀기</button>' : '')
        + '<button type="button" class="ntq-go" data-ntq="close">노트로 돌아가기</button>';
    }
  }
  function ntqNorm(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase().replace(/[.,!?~'"“”‘’()\[\]]/g, '');
  }
  function ntqGrade() {
    if (!ntq.questions.length || ntq.busy) return;
    var items = [], score = 0, wrongItems = [];
    ntq.questions.forEach(function (q, i) {
      var my = String(ntq.answers[i] == null ? '' : ntq.answers[i]).trim();
      var ok = false;
      if (q.type === 'ox') ok = my.toUpperCase() === String(q.answer).toUpperCase();
      else if (q.type === 'mc') ok = my === q.answer;
      else ok = !!ntqNorm(my) && (ntqNorm(my) === ntqNorm(q.answer) || ntqNorm(my).replace(/\s+/g, '') === ntqNorm(q.answer).replace(/\s+/g, ''));
      if (ok) score++;
      else wrongItems.push({ q: q.q, my: my, ans: q.answer, why: q.why || '' });
      items.push({ ok: ok });
    });
    ntq.graded = true;
    ntq.results = { score: score, total: ntq.questions.length, items: items, wrongCount: wrongItems.length };
    var qs = ntQuizState();
    var rec = { at: Date.now(), score: score, total: ntq.questions.length, mode: ntq.mode, noteIds: ntq.noteIds.slice(0, 30), wrong: wrongItems.slice(0, 10) };
    qs.last = rec;
    qs.history.unshift(rec);
    if (qs.history.length > 20) qs.history = qs.history.slice(0, 20);
    save();
    ntqPaintQuiz();
    playSfx('done');
    if (score === ntq.questions.length) window.setTimeout(function () { playSfx('goal'); }, 430);
    var sc = document.querySelector('.ntq-score');
    if (sc && sc.scrollIntoView) { try { sc.scrollIntoView({ block: 'start' }); } catch (e) { /* 무시 */ } }
  }
  function ntqRetryWrong() {
    if (!ntq.results) return;
    var nq = [], na = [];
    ntq.questions.forEach(function (q, i) {
      if (!ntq.results.items[i].ok) { nq.push(q); na.push(''); }
    });
    if (!nq.length) return;
    ntq.questions = nq;
    ntq.answers = na;
    ntq.graded = false;
    ntq.results = null;
    ntqPaintQuiz();
    playSfx('start');
  }
  function ntqRetryAll() {
    ntq.answers = ntq.questions.map(function () { return ''; });
    ntq.graded = false;
    ntq.results = null;
    ntqPaintQuiz();
    playSfx('start');
  }
  function ntqStart() {
    if (ntq.busy) return;
    var ids = ntqSelectedIds();
    if (!ids.length) { toast('노트 선택'); return; }
    ntq.noteIds = ids;
    ntq.busy = true;
    ntq.graded = false;
    ntq.results = null;
    ntq.questions = [];
    ntq.answers = [];
    ntqPaintLoading();
    playSfx('start');
    if (ntq.mode === 'blank' || !aiOn()) {
      var qs = ntqBlankQuestions(ids, 10);
      ntq.busy = false;
      if (!qs.length) { toast('마크 없음'); ntqPaintPick(); return; }
      ntq.questions = qs;
      ntq.answers = qs.map(function () { return ''; });
      ntqPaintQuiz();
      return;
    }
    var src = ntqSourceText(ids, 5200);
    var slotId = ntq.noteIds.slice();
    callGemini(NTQ_SYS, [], '노트 내용:\n' + src, { json: true, maxTokens: 3200, temperature: 0.5, quiet: true, silent: true, timeoutMs: 45000, fast: true })
      .then(function (res) {
        if (!ntq.open || ntq.step !== 'quiz' || slotId.join(',') !== ntq.noteIds.join(',')) return;
        var list = ntqParseQuestions(res, 10);
        if (!list.length) throw new Error('empty-questions');
        ntq.questions = list;
        ntq.answers = list.map(function () { return ''; });
        ntq.busy = false;
        ntqPaintQuiz();
        playSfx('done');
      })
      .catch(function () {
        if (!ntq.open || ntq.step !== 'quiz') return;
        ntq.busy = false;
        var qs2 = ntqBlankQuestions(ntq.noteIds, 10);
        if (qs2.length) {
          ntq.questions = qs2;
          ntq.answers = qs2.map(function () { return ''; });
          toast('빈칸 모드');
          ntqPaintQuiz();
        } else {
          toast('문제 생성 실패');
          ntqPaintPick();
        }
        playSfx('error');
      });
  }
  function ntqOpen() {
    var els = ntqEls();
    if (!els.root) return;
    try { ntFlush(); } catch (e0) { /* 무시 */ }
    if (ntDom && ntDom.drawer && !ntDom.drawer.hidden) ntCloseDrawer();
    try { if (ntDom) ntClosePops(); } catch (e1) { /* 무시 */ }
    ntq.open = true;
    ntq.step = 'pick';
    ntq.graded = false;
    ntq.results = null;
    ntq.busy = false;
    ntq.collapsed = {}; /* v372 — 열 때마다 게시판·노트 트리 기본 전부 접힘 */
    ntq.starOnly = false;
    ntq.questions = [];
    ntq.answers = [];
    var cur = ntUi().noteId;
    var n = cur ? ntNoteById(cur) : null;
    if (n && ntNoteTextAll(n).trim()) ntq.checked[n.id] = true;
    if (ntDom && ntDom.wing) ntDom.wing.classList.add('nt-quizzing');
    els.root.hidden = false;
    ntqPaintPick();
    playSfx('softTick');
  }
  function ntqClose() {
    var els = ntqEls();
    if (els.root) els.root.hidden = true;
    ntq.open = false;
    if (ntDom && ntDom.wing) ntDom.wing.classList.remove('nt-quizzing');
    if (ntDom) { try { ntApplyUi(); ntSyncStage(); } catch (e2) { /* 무시 */ } }
  }
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var act = el.getAttribute('data-ntq');
    if (act === 'board-check') {
      var bid = el.getAttribute('data-board');
      var on = !!el.checked;
      ntBoardNotes(bid).forEach(function (n) { if (ntHtmlText(n.html).trim()) { if (on) ntq.checked[n.id] = true; else delete ntq.checked[n.id]; } });
      ntqPaintPick();
    } else if (act === 'note-check') {
      var id = el.getAttribute('data-id');
      if (el.checked) ntq.checked[id] = true; else delete ntq.checked[id];
      ntqPaintPick();
    }
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute || el.getAttribute('data-ntq') !== 'answer') return;
    var qi = Number(el.getAttribute('data-qi'));
    if (qi >= 0 && qi < ntq.questions.length) ntq.answers[qi] = el.value;
  });
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-ntq]') : null;
    if (!el) return;
    var act = el.getAttribute('data-ntq');
    if (el.tagName === 'INPUT') return;
    if (act === 'close') { ntqClose(); return; }
    if (!ntq.open) return;
    switch (act) {
      case 'fold': {
        var bid = el.getAttribute('data-board');
        ntq.collapsed[bid] = !ntqBoardCollapsed(bid);
        ntqPaintPick();
        break;
      }
      case 'star': {
        ntq.starOnly = !ntq.starOnly;
        if (ntq.starOnly || ntq.step !== 'pick') { ntq.step = 'pick'; ntq.graded = false; ntq.results = null; ntq.questions = []; ntq.answers = []; }
        ntqPaintPick();
        playSfx('softTick');
        break;
      }
      case 'mode': ntq.mode = el.getAttribute('data-mode') === 'blank' ? 'blank' : 'ai'; ntqPaintPick(); playSfx('softTick'); break;
      case 'start': ntq.step = 'quiz'; ntqStart(); break;
      case 'pick': {
        if (ntq.graded) break;
        var qi = Number(el.getAttribute('data-qi'));
        if (qi >= 0 && qi < ntq.questions.length) {
          var val = el.getAttribute('data-val') || '';
          ntq.answers[qi] = ntq.questions[qi].type === 'ox' ? String(val).toUpperCase() : val;
          /* v368 — 답을 눌러도 화면이 1px도 튀지 않게 그 문제 버튼만 바로 바꿔요 */
          var qli = el.closest ? el.closest('.ntq-q') : null;
          var bEl = ntqEls().body;
          var keepSc = bEl ? bEl.scrollTop : 0;
          if (qli) {
            Array.prototype.forEach.call(qli.querySelectorAll('[data-ntq="pick"]'), function (b) {
              var on = b === el;
              b.classList.toggle('on', on);
              b.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            if (bEl && bEl.scrollTop !== keepSc) bEl.scrollTop = keepSc;
          } else {
            ntqPaintQuiz(true);
            if (ntqEls().body) ntqEls().body.scrollTop = keepSc;
          }
          playSfx('softTick');
        }
        break;
      }
      case 'grade': ntqGrade(); break;
      case 'back': ntq.step = 'pick'; ntq.graded = false; ntq.results = null; ntqPaintPick(); break;
      case 'retry-all': ntqRetryAll(); break;
      case 'retry-wrong': ntqRetryWrong(); break;
    }
  });

  window.KK_NOTE = {
    init: ntInit,
    onEnter: ntOnEnter,
    onLeave: ntOnLeave,
    onStateReload: ntOnStateReload,
    toggleDrawer: ntToggleDrawer,
    openDrawer: ntOpenDrawer,
    closeDrawer: ntCloseDrawer,
    flush: ntFlushAll,
    openQuiz: ntqOpen,
    quizState: function () { return { open: ntq.open, step: ntq.step, graded: ntq.graded, n: ntq.questions.length, mode: ntq.mode, results: ntq.results }; },
    state: function () {
      return {
        notes: ntNotes().length, boards: ntBoards().length, loadedId: ntLoadedId, findOpen: ntFind.open,
        zoom: ntZoomGet(), tool: ntUi().tool,
        strokes: (function () { var n = ntCurrentNote(); return (n && n.strokes) ? n.strokes.length : 0; })(),
        quizOpen: ntq.open
      };
    }
  };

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
     2026-12-27 — 케로왕국 효과음 · 알림음 모듈 (Web Audio API, 0원)
     · 기본 클릭 물방울 '뾱!' + 행동별 파스텔 알림음 playSfx(type)
     · 등록·완료음이 울리는 같은 틱에는 '뾱!'을 양보해 겹치지 않게 (kkSfxChimeUntil)
     · 무음 · 오디오 컨텍스트 미지원 · 차단 환경에서는 조용히 통과
  --------------------------------------------------------- */
  var kkSfxCtx = null;
  var kkSfxLastAt = 0;
  var kkSfxCount = 0;
  var kkSfxChimeUntil = 0;
  var kkSfxLastType = '';
  var kkSfxCounts = {};
  var kkSfxMarkerAt = 0;
  var KK_SFX_CD = 35;          /* 연속 클릭 쿨다운 35ms */
  var KK_SFX_TAP_PX = 10;      /* 이보다 더 끌면 드래그 */
  var KK_SFX_HOLD_MS = 400;    /* 이보다 오래 누르고 있으면 롱프레스 */
  var KK_SFX_TAP_SEL = 'button, a[href], summary, label, select, input[type="checkbox"], input[type="radio"], input[type="range"], input[type="color"], input[type="file"], [role="button"], [role="tab"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="option"], [role="link"], [role="radio"], [onclick], [data-act], [data-kh], [data-nt], [data-owcat], .tab, .subtab';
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
    if (now < kkSfxChimeUntil) return false;          /* 알림 차임벨이 울리는 중 — 뾱!은 양보 */
    if (now - kkSfxLastAt < KK_SFX_CD) return false;  /* 35ms 쿨다운 */
    var ctx = kkSfxCtxGet();
    if (!ctx) return false;
    kkSfxLastAt = now;
    kkSfxCount++;
    kkSfxLastType = 'bubble';
    kkSfxCounts.bubble = (kkSfxCounts.bubble || 0) + 1;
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
  /* ---------- 행동별 파스텔 알림음 팔레트 ---------- */
  function kkSfxTone(ctx, freq, start, dur, vol, wave, freqEnd) {
    try {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = wave || 'sine';
      var t0 = ctx.currentTime + 0.015 + (start || 0);
      var d = Math.max(0.02, dur || 0.12);
      var v = Math.max(0.0002, vol || 0.09);
      osc.frequency.setValueAtTime(freq, t0);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + d * 0.8);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(v, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + d + 0.03);
    } catch (e) { /* 무시 */ }
  }
  /* 패턴: [주파수(Hz), 시작(s), 길이(s), 볼륨, 파형, 끝주파수(선택)] */
  var KK_SFX_PATTERNS = {
    memo:      [[1174.66, 0, 0.11, 0.10, 'sine'], [1567.98, 0.085, 0.17, 0.11, 'sine']],
    ledgerIn:  [[1318.51, 0, 0.10, 0.10, 'triangle'], [1760, 0.07, 0.12, 0.10, 'triangle'], [2637.02, 0.14, 0.18, 0.05, 'sine']],
    ledgerOut: [[987.77, 0, 0.07, 0.09, 'triangle', 783.99], [1318.51, 0.06, 0.12, 0.05, 'sine']],
    calendar:  [[1046.5, 0, 0.14, 0.10, 'sine'], [1318.51, 0.10, 0.22, 0.11, 'sine']],
    list:      [[784, 0, 0.06, 0.09, 'triangle', 1046.5], [1567.98, 0.06, 0.15, 0.10, 'sine']],
    check:     [[880, 0, 0.08, 0.10, 'sine', 1174.66], [1318.51, 0.07, 0.16, 0.09, 'sine']],
    goal:      [[1046.5, 0, 0.10, 0.09, 'triangle'], [1318.51, 0.055, 0.10, 0.09, 'triangle'], [1567.98, 0.11, 0.18, 0.10, 'triangle']],
    timerStart:[[783.99, 0, 0.07, 0.10, 'sine', 1046.5], [1046.5, 0.06, 0.12, 0.08, 'sine']],
    timerStop: [[783.99, 0, 0.07, 0.09, 'sine', 587.33], [587.33, 0.07, 0.14, 0.08, 'sine']],
    fortune:   [[1046.5, 0, 0.16, 0.07, 'sine'], [1174.66, 0.06, 0.16, 0.07, 'sine'], [1318.51, 0.12, 0.16, 0.08, 'sine'], [1567.98, 0.18, 0.18, 0.08, 'sine'], [2093.0, 0.25, 0.26, 0.07, 'sine'], [2637.02, 0.32, 0.22, 0.03, 'sine']],
    delete:    [[587.33, 0, 0.08, 0.08, 'sine', 392], [392, 0.07, 0.14, 0.06, 'sine']],
    softTick:  [[1760, 0, 0.022, 0.04, 'triangle'], [1318.51, 0.028, 0.03, 0.03, 'triangle']],
    start:     [[523.25, 0, 0.08, 0.07, 'sine', 659.25], [783.99, 0.07, 0.14, 0.05, 'sine']],
    done:      [[1318.51, 0, 0.50, 0.11, 'sine'], [1567.98, 0.12, 0.52, 0.11, 'sine'], [2093.0, 0.24, 0.56, 0.11, 'sine'], [2637.02, 0.37, 0.52, 0.07, 'sine']],
    error:     [[392, 0, 0.14, 0.08, 'triangle'], [329.63, 0.13, 0.22, 0.07, 'triangle']],
    approve:   [[1046.5, 0, 0.12, 0.10, 'sine'], [1318.51, 0.09, 0.12, 0.10, 'sine'], [1567.98, 0.18, 0.26, 0.09, 'sine']],
    reject:    [[659.25, 0, 0.12, 0.08, 'sine'], [493.88, 0.12, 0.22, 0.07, 'sine']],
    chatIn:    [[1318.51, 0, 0.08, 0.09, 'sine'], [1760, 0.11, 0.12, 0.09, 'sine'], [1760, 0.20, 0.10, 0.05, 'sine']],
    syncUp:    [[659.25, 0, 0.08, 0.08, 'sine'], [880, 0.07, 0.08, 0.08, 'sine'], [1046.5, 0.14, 0.16, 0.09, 'sine']],
    syncDown:  [[1046.5, 0, 0.08, 0.08, 'sine'], [880, 0.07, 0.08, 0.08, 'sine'], [659.25, 0.14, 0.16, 0.08, 'sine']]
  };
  var KK_SFX_BELL = { done: 1, fortune: 1, calendar: 1, approve: 1, syncUp: 1, syncDown: 1 };
  /* 행동별 알림음 재생 — playSfx('memo' | 'ledgerIn' | 'ledgerOut' | 'calendar' | 'list' | 'check' | 'goal' | 'timerStart' | 'timerStop' | 'fortune' | 'delete' | 'softTick' | 'start' | 'done' | 'error' | 'approve' | 'reject' | 'chatIn' | 'syncUp' | 'syncDown' | 'marker') */
  function playSfx(type) {
    type = String(type || 'bubble');
    if (type === 'bubble') return playBubble();
    if (type === 'marker') return kkSfxMarker();
    var pat = KK_SFX_PATTERNS[type];
    if (!pat) pat = KK_SFX_PATTERNS.memo;
    var ctx = kkSfxCtxGet();
    if (!ctx) return false;
    var now = kkSfxNow();
    var end = 0;
    pat.forEach(function (n) { end = Math.max(end, (n[1] || 0) * 1000 + (n[2] || 0.12) * 1000); });
    try {
      pat.forEach(function (n) {
        kkSfxTone(ctx, n[0], n[1] || 0, n[2] || 0.12, n[3] || 0.09, n[4] || 'sine', n[5] || 0);
        if (KK_SFX_BELL[type]) kkSfxTone(ctx, n[0] * 2, (n[1] || 0) + 0.006, (n[2] || 0.12) * 0.55, (n[3] || 0.09) * 0.22, 'sine', 0);
      });
    } catch (e) { return false; }
    kkSfxCount++;
    kkSfxCounts[type] = (kkSfxCounts[type] || 0) + 1;
    kkSfxLastType = type;
    /* 같은 틱의 클릭 물방울 '뾱!'은 양보하게 해요 */
    kkSfxChimeUntil = Math.max(kkSfxChimeUntil, now + Math.max(200, end + 60));
    return true;
  }
  /* 형광펜/가림펜 '사각사각—쓱' 마커 소리 (밴드패스 노이즈, 0.13초) */
  function kkSfxMarker() {
    var now = kkSfxNow();
    if (now - kkSfxMarkerAt < 90) return false;
    var ctx = kkSfxCtxGet();
    if (!ctx) return false;
    kkSfxMarkerAt = now;
    try {
      /* 2026-12-27 v367 — 거친 노이즈 마커 소리를 포근한 파스텔 톤(부드러운 sine·triangle 스윕, 아주 낮은 볼륨)으로 교체 */
      kkSfxTone(ctx, 740, 0, 0.115, 0.032, 'sine', 560);
      kkSfxTone(ctx, 1120, 0.012, 0.075, 0.014, 'triangle', 950);
    } catch (e) { return false; }
    kkSfxCount++;
    kkSfxCounts.marker = (kkSfxCounts.marker || 0) + 1;
    kkSfxLastType = 'marker';
    kkSfxChimeUntil = Math.max(kkSfxChimeUntil, now + 140);
    return true;
  }
  window.playSfx = playSfx;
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
    /* 같은 클릭으로 행동 알림음이 울리는지 잠깐 뒤 확인 — 알림음이 우선 */
    window.setTimeout(function () { playBubble(); }, 16);
  }, true);
  window.KK_SFX = {
    play: playBubble,
    sfx: playSfx,
    info: function () {
      return {
        count: kkSfxCount, lastAt: kkSfxLastAt, chimeUntil: kkSfxChimeUntil,
        state: kkSfxCtx ? kkSfxCtx.state : 'none', last: kkSfxLastType, counts: kkSfxCounts
      };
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
    try { kkDeadKeysPrune(); } catch (eDk) { /* 무시 */ }
    gistLoadCfg();
    day();
    try { autoBkBoot(); } catch (eBk) { /* 무시 */ }
    officeTabMigrate();
    renderHome();
    try { if (window.KK_NOTE && KK_NOTE.init) KK_NOTE.init(); } catch (eN0) { /* 무시 */ }
    applyWing();
    worldInit();
    paintHiddenRoomsButton();
    petStart();
    renderWork();
    loadFortune(false);
    loadFestivals(false);
    ensureNewLiveToday();
    scheduleMidnight();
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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
