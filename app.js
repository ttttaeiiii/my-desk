/* =========================================================
   파스텔 공주 성  ·  app.js
   5개의 방 + 성 앞 정원 + 5마리 물방울 봇
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     0. 상수와 기본값
  --------------------------------------------------------- */
  var KEY = 'pastel-desk-v1';
  var APP_VER = '15';
  var FORTUNE_CACHE = 'pastel-desk-fortune-v1';
  var DAY_WORDS = ['일', '월', '화', '수', '목', '금', '토'];

  var BOTS = [
    {
      id: 'pink', name: '핑크봇', room: '1', roomName: '1번 방 · DAILY', roomTitle: 'DAILY',
      mbti: 'ENTJ', mbtiDesc: '결론부터, 목표부터',
      base: '#ffb0c8', light: '#ffe2ed', deep: '#b3697f',
      hello: '오늘 목표부터 정해요. 할 일 체크는 제가 끝까지 볼게요.',
      prompt: '추진력 있고 효율을 중시하는 리더형. 결론부터 말하고 오늘 할 일을 바로 정리해 준다. 짧고 단호하지만 속마음은 다정하다.',
      lines: ['목표 정했으면 바로 시작해요. 미루면 제가 다시 물어볼 거예요.', '체크 하나 비었어요. 지금 5분만 쓰면 끝나요.', '계획 없는 하루는 남의 하루예요. 순서부터 정해요.']
    },
    {
      id: 'yellow', name: '노랑봇', room: '2', roomName: '2번 방 · BEAUTY', roomTitle: 'BEAUTY',
      mbti: 'ESTJ', mbtiDesc: '순서와 규칙은 지켜요',
      base: '#ffd86b', light: '#fff5c9', deep: '#8a6c17',
      hello: '순서대로 하면 실수 없어요. 오늘 밤 크림은 하나만 골라 주세요.',
      prompt: '꼼꼼하고 체계적인 관리자형. 순서·규칙·체크리스트를 좋아하고, 실용적이고 정확한 조언을 한다.',
      lines: ['토너 다음 에센스, 이 순서만 지키면 돼요.', '크림은 하루 1종. 겹치면 다음 날 피부가 먼저 알려 줘요.', '미스트 쓰는 밤엔 토너 건너뛰기, 규칙 하나만 더 기억해요.']
    },
    {
      id: 'green', name: '그린봇', room: '3', roomName: '3번 방 · WORK', roomTitle: 'WORK',
      mbti: 'INFJ', mbtiDesc: '조용히 오래 보는 쪽',
      base: '#a7dca6', light: '#e6f8e2', deep: '#3f6b45',
      hello: '한 시간만 조용히 앉아 봐요. 나머지는 제가 지켜볼게요.',
      prompt: '다정하고 통찰력 있는 조언자형. 상대 마음을 먼저 헤아리고, 조용하지만 힘이 되는 말을 건넨다.',
      lines: ['타이머 한 번 돌려 볼까요. 60분이면 충분해요.', '오늘 글 하나만 올려도 성공이에요. 저는 그걸로 충분해요.', '쉬는 것도 작업이에요. 5분 타이머 눌러 두세요.']
    },
    {
      id: 'sky', name: '피자', room: '4', roomName: '4번 방 · WOW', roomTitle: 'WOW',
      mbti: 'ENFP', mbtiDesc: '밝고 호기심 많은 분위기 메이커',
      base: '#8ecdf5', light: '#e8f6ff', deep: '#2f6f96',
      hello: '피자야! 날씨·운세·명언 새로 왔어. 같이 볼까?',
      prompt: '밝고 호기심 많고 장난기 있는 ENFP 분위기 메이커. 새 소식과 아이디어를 신나게 전하고, 이모지를 가끔 섞는다. 말끝에 힘이 있고 사람을 기분 좋게 만든다.',
      lines: ['오늘 부산 아침 9도, 낮 19도래! 일교차 10도야.', '운세도 명언도 4번 방에 다 모였어. 같이 보자!', '이런 소식 보면 하루가 갑자기 재밌어지지 않아?']
    },
    {
      id: 'purple', name: '보라봇', room: '5', roomName: '5번 방 · NEW', roomTitle: 'NEW',
      mbti: 'INTP', mbtiDesc: '왜 그런지부터 따져요',
      base: '#c0a6f2', light: '#eee5ff', deep: '#54407e',
      hello: '뉴스 열 건, 부산 소식 열 건, 이번 달 행사까지 정리했어요.',
      prompt: '호기심 많고 분석적인 아이디어 뱅크형. 왜 그런지 따져 보고, 논리적으로 근거를 들어 설명한다.',
      lines: ['빅뉴스 열 개, 부산 소식 열 개. 출처까지 같이 봐요.', '이번 달 부산 행사 여섯 개 중에 무료가 몇 개인지 세어 봤어요.', '부산브릿지마라톤 6일 오전 교통통제. 이건 미리 알아 두는 게 좋아요.']
    }
  ];

  /* 피자는 4번 WOW 방 담당 — 다섯 멤버 중 하나예요 */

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
    }
  ];

  var DEFAULT_QUADS = ['내용', '내용', '내용', '내용'];

  var DEFAULT_PHRASES = [
    '[광고] 이 글은 쇼핑커넥트를 통해 업체로부터 제품을 제공받아 작성했습니다. 다만 사용해 본 그대로 솔직하게 적었습니다.',
    '안녕하세요, 케로와 베로의 하루를 기록하는 케로베로네입니다. 오늘도 들러 주셔서 고맙습니다.'
  ];

  var MORNING_STEPS = [
    ['어스봄 어성초 토너', '세안 후 첫 단계, 피부결 정돈'],
    ['뷰(VU) 오로라 프라임 에센스', '건조할 때만 얇게 한 겹'],
    ['디렉소 글루타치온 토닝 솔루션 앰플', '선크림 전에 톤 보정용으로'],
    ['수분 크림 1종 (고져스킨 PDRN 아쿠아 듀 / 르누아트 르클레어)', '소량만, 겹쳐 바르지 않기'],
    ['선크림', '낮에 나갈 땐 무조건']
  ];

  var NIGHT_STEPS = [
    ['어스봄 어성초 토너', '아바파하 미스트 쓰는 밤엔 건너뛰기'],
    ['뷰(VU) 오로라 프라임 에센스', '건조할 때만 얇게'],
    ['베이비셀 캡슐 앰플', '피부결 정돈 앰플'],
    ['오늘 밤 크림 1종', '아래에서 골라 주세요']
  ];

  var CAUTION_STEPS = [
    ['아바파하 샴페인 미스트 앰플은 주 2~3회, 밤에만', 'AHA·BHA·PHA 각질 케어 성분이에요'],
    ['미스트 쓰는 밤엔 어성초 토너 대신 첫 단계로', '같이 바르면 자극이 될 수 있어요'],
    ['미스트 쓴 다음 날 아침엔 선크림 필수', '각질 정돈 후엔 피부가 예민해져요'],
    ['크림은 하루 1종만', '8종을 겹치면 유분·트러블이 올라와요'],
    ['펩타이드·달팽이 크림은 목까지 같이', '목주름 관리 겸 소진하기']
  ];

  var CREAMS = [
    ['리쥬베닐 PDRNEX+ 1500', '미백'],
    ['코르네 멜라락티스', '미백'],
    ['아델 PDRN 인텐시브 리커버리', '진정'],
    ['록키스 달팽이 크림', '진정·목까지'],
    ['세라베라 아토 세라마이드 집중 크림', '장벽'],
    ['MA SOME+ 재조합 펩타이드 크림', '장벽·목까지'],
    ['고져스킨 PDRN 아쿠아 듀', '수분'],
    ['르누아트 르클레어', '수분·톤업']
  ];

  var PRODUCTS = [
    ['어스봄 어성초 토너', '토너'],
    ['뷰(VU) 오로라 프라임 에센스', '에센스'],
    ['베이비셀 캡슐 앰플', '앰플'],
    ['디렉소 글루타치온 토닝 솔루션 앰플', '앰플·톤업'],
    ['리쥬베닐 아바파하 샴페인 미스트 앰플', '각질·주 2~3회'],
    ['고져스킨 PDRN 아쿠아 듀', '크림·수분'],
    ['르누아트 르클레어', '크림·수분'],
    ['리쥬베닐 PDRNEX+ 1500', '크림·미백'],
    ['코르네 멜라락티스', '크림·미백'],
    ['아델 PDRN 인텐시브 리커버리', '크림·진정'],
    ['록키스 달팽이 크림', '크림·진정'],
    ['세라베라 아토 세라마이드 집중 크림', '크림·장벽'],
    ['MA SOME+ 재조합 펩타이드 크림', '크림·장벽']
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

  function defaultState() {
    return {
      version: 2,
      tasks: DEFAULT_TASKS.map(function (t, i) { return { id: 't' + (i + 1), text: t[0], note: t[1] }; }),
      routines: DEFAULT_ROUTINES.map(function (r, i) {
        return { id: 'r' + (i + 1), weekday: r.weekday, title: r.title, note: r.note, everyOtherWeek: r.everyOtherWeek };
      }),
      specials: DEFAULT_SPECIALS.map(function (s) { return cloneSpecial(s); }),
      products: PRODUCTS.map(function (p, i) { return { id: 'p' + (i + 1), name: p[0], role: p[1] }; }),
      cosmetics: (function () {
        var c = {
          morning: makeSteps(MORNING_STEPS, 'm'),
          night: makeSteps(NIGHT_STEPS, 'n'),
          caution: makeSteps(CAUTION_STEPS, 'c')
        };
        c.night.forEach(function (s) { if (isCreamStep(s)) s.cream = true; });
        return c;
      })(),
      days: {},
      weeks: {},
      aha: [],
      quads: DEFAULT_QUADS.map(function (t, i) { return { id: 'q' + (i + 1), text: t, note: '' }; }),
      phrases: DEFAULT_PHRASES.map(function (t, i) { return { id: 'ph' + (i + 1), text: t }; }),
      botChats: {},
      botLogs: {},
      gardenAgendas: [],
      votes: {},
      anchor: '2026-12-05',
      quoteIndex: -1,
      migratedV2: true
    };
  }

  function cloneSpecial(s) {
    return {
      id: s.id, title: s.title, start: s.start, end: s.end || s.start,
      repeatMonths: s.repeatMonths || 0, time: s.time || '', alarm: s.alarm || '',
      note: s.note || '', done: !!s.done
    };
  }

  function loadState() {
    var base = defaultState();
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw) return base;
    var saved = null;
    try { saved = JSON.parse(raw); } catch (e) { return base; }
    if (!saved || typeof saved !== 'object') return base;

    ['tasks', 'routines', 'specials', 'products', 'days', 'weeks', 'aha', 'quads', 'phrases', 'botChats', 'botLogs', 'gardenAgendas', 'votes'].forEach(function (k) {
      if (saved[k] !== undefined && saved[k] !== null) base[k] = saved[k];
    });
    if (typeof saved.anchor === 'string' && saved.anchor) base.anchor = saved.anchor;
    if (typeof saved.quoteIndex === 'number') base.quoteIndex = saved.quoteIndex;
    if (saved.cosmetics && typeof saved.cosmetics === 'object') {
      ['morning', 'night', 'caution'].forEach(function (k2) {
        if (saved.cosmetics[k2] && saved.cosmetics[k2].length !== undefined) {
          base.cosmetics[k2] = saved.cosmetics[k2];
        }
      });
    }
    if (!base.weeks || typeof base.weeks !== 'object') base.weeks = {};
    if (!base.botChats || typeof base.botChats !== 'object') base.botChats = {};
    if (!base.botLogs || typeof base.botLogs !== 'object') base.botLogs = {};
    if (!Array.isArray(base.gardenAgendas)) base.gardenAgendas = [];
    if (!base.votes || typeof base.votes !== 'object') base.votes = {};
    if (!Array.isArray(base.aha)) base.aha = [];

    /* 네모 네 칸은 반드시 네 개를 유지해요 */
    if (!Array.isArray(base.quads) || base.quads.length !== 4) {
      base.quads = DEFAULT_QUADS.map(function (t, i) { return { id: 'q' + (i + 1), text: t, note: '' }; });
    }
    base.quads.forEach(function (q, i) {
      if (!q.id) q.id = 'q' + (i + 1);
      if (typeof q.text !== 'string') q.text = '내용';
      if (typeof q.note !== 'string') q.note = '';
    });
    if (!Array.isArray(base.phrases)) {
      base.phrases = DEFAULT_PHRASES.map(function (t, i) { return { id: 'ph' + (i + 1), text: t }; });
    }
    base.phrases = base.phrases.filter(function (p) { return p && typeof p.text === 'string'; });

    /* 예전 저장본에도 새 일정이 한 번만 채워지도록 (지운 일정이 되살아나지 않게) */
    if (!saved.migratedV2) {
      var titles = {};
      (base.specials || []).forEach(function (s) { titles[s.title] = true; });
      DEFAULT_SPECIALS.forEach(function (s) {
        if (!titles[s.title]) base.specials.push(cloneSpecial(s));
      });
      base.migratedV2 = true;
    }
    base.specials.forEach(function (s) { if (s.repeatMonths === undefined) s.repeatMonths = 0; });

    return base;
  }

  var state = loadState();
  var currentDay = todayKey();
  var currentRoom = 'home';
  var beautyTab = 'morning';

  function save() {
    var cutoff = dayKey(addDays(new Date(), -60));
    Object.keys(state.days).forEach(function (k) {
      if (k < cutoff) delete state.days[k];
    });
    Object.keys(state.weeks || {}).forEach(function (k) {
      if (k < dayKey(addDays(new Date(), -120))) delete state.weeks[k];
    });
    state.aha = (state.aha || []).filter(function (k) { return k >= cutoff; });
    Object.keys(state.botLogs || {}).forEach(function (b) {
      state.botLogs[b] = (state.botLogs[b] || []).slice(0, 8);
    });
    Object.keys(state.botChats || {}).forEach(function (b) {
      state.botChats[b] = (state.botChats[b] || []).slice(-20);
    });
    state.gardenAgendas = (state.gardenAgendas || []).slice(0, 20);
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 저장 공간 부족 */ }
  }

  function day(k) {
    var key = k || currentDay;
    if (!state.days[key]) state.days[key] = { tasks: {}, routines: {}, cream: '' };
    var d = state.days[key];
    if (!d.tasks) d.tasks = {};
    if (!d.routines) d.routines = {};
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

  /* ---------------------------------------------------------
     4. 물방울 봇 그림
  --------------------------------------------------------- */
  function dropletSvg(bot, suffix) {
    var gid = 'dg-' + bot.id + '-' + String(suffix || 'x');
    return '<svg class="drop" viewBox="0 0 120 134" aria-hidden="true" focusable="false">'
      + '<defs><linearGradient id="' + gid + '" x1="0.25" y1="0" x2="0.75" y2="1">'
      + '<stop offset="0" stop-color="' + bot.light + '"/>'
      + '<stop offset="0.5" stop-color="' + bot.base + '"/>'
      + '<stop offset="1" stop-color="' + bot.base + '"/>'
      + '</linearGradient></defs>'
      + '<ellipse class="drop-floor" cx="60" cy="126" rx="25" ry="4.5" fill="rgba(120,90,110,.16)"/>'
      + '<g class="drop-body">'
      + '<path d="M60 9C60 9 23 48 23 75a37 37 0 0 0 74 0C97 48 60 9 60 9Z" fill="url(#' + gid + ')"/>'
      + '<path d="M60 9C60 9 23 48 23 75a37 37 0 0 0 74 0C97 48 60 9 60 9Z" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2.2"/>'
      + '<ellipse class="drop-shine" cx="42" cy="57" rx="8" ry="14" fill="#ffffff" opacity=".55" transform="rotate(-20 42 57)"/>'
      + '<ellipse class="drop-arm arm-l" cx="18" cy="91" rx="9" ry="11" fill="' + bot.base + '" stroke="rgba(255,255,255,.95)" stroke-width="2"/>'
      + '<ellipse class="drop-arm arm-r" cx="102" cy="91" rx="9" ry="11" fill="' + bot.base + '" stroke="rgba(255,255,255,.95)" stroke-width="2"/>'
      + '<g class="drop-face">'
      + '<g class="drop-eyes">'
      + '<ellipse cx="49" cy="76" rx="4.8" ry="5.9" fill="#4a3d44"/>'
      + '<ellipse cx="71" cy="76" rx="4.8" ry="5.9" fill="#4a3d44"/>'
      + '</g>'
      + '<circle cx="50.7" cy="73.7" r="1.5" fill="#ffffff"/>'
      + '<circle cx="72.7" cy="73.7" r="1.5" fill="#ffffff"/>'
      + '<ellipse class="drop-blush" cx="37" cy="86" rx="6" ry="3.4" fill="#ff8fb3" opacity=".38"/>'
      + '<ellipse class="drop-blush" cx="83" cy="86" rx="6" ry="3.4" fill="#ff8fb3" opacity=".38"/>'
      + '<path class="drop-mouth" d="M54.5 85.5c2 4.2 9 4.2 11 0" fill="none" stroke="#4a3d44" stroke-width="2.4" stroke-linecap="round"/>'
      + '</g>'
      + '</g>'
      + '</svg>';
  }

  /* ---------------------------------------------------------
     4-1. 피자 그림 (연하늘색 ㅎ 모양)
  --------------------------------------------------------- */
  function pizzaSvg(suffix) {
    var gid = 'pz-' + String(suffix || 'x');
    return '<svg class="drop pz" viewBox="0 0 120 134" aria-hidden="true" focusable="false">'
      + '<defs><linearGradient id="' + gid + '" x1="0.25" y1="0" x2="0.75" y2="1">'
      + '<stop offset="0" stop-color="#f4fcff"/><stop offset="0.55" stop-color="#a9daf7"/><stop offset="1" stop-color="#7ec2ed"/>'
      + '</linearGradient></defs>'
      + '<ellipse class="drop-floor" cx="60" cy="126" rx="26" ry="4.5" fill="rgba(120,90,110,.16)"/>'
      + '<g class="pz-body">'
      + '<path d="M50 24h20" stroke="#79c0ea" stroke-width="7" stroke-linecap="round"/>'
      + '<path d="M38 39h44" stroke="#79c0ea" stroke-width="7" stroke-linecap="round"/>'
      + '<ellipse class="drop-arm arm-l" cx="25" cy="88" rx="8" ry="10" fill="#8ecdf5" stroke="rgba(255,255,255,.95)" stroke-width="2"/>'
      + '<ellipse class="drop-arm arm-r" cx="95" cy="88" rx="8" ry="10" fill="#8ecdf5" stroke="rgba(255,255,255,.95)" stroke-width="2"/>'
      + '<circle cx="60" cy="86" r="33" fill="url(#' + gid + ')" stroke="rgba(255,255,255,.92)" stroke-width="2.4"/>'
      + '<ellipse class="drop-shine" cx="41" cy="66" rx="8" ry="12" fill="#ffffff" opacity=".5" transform="rotate(-22 41 66)"/>'
      + '<g class="drop-face">'
      + '<g class="drop-eyes">'
      + '<ellipse cx="50" cy="83" rx="4.2" ry="5.2" fill="#3f5d6e"/>'
      + '<ellipse cx="70" cy="83" rx="4.2" ry="5.2" fill="#3f5d6e"/>'
      + '</g>'
      + '<circle cx="51.5" cy="80.8" r="1.3" fill="#ffffff"/>'
      + '<circle cx="71.5" cy="80.8" r="1.3" fill="#ffffff"/>'
      + '<ellipse class="drop-blush" cx="41" cy="92" rx="5.2" ry="3" fill="#ff9db8" opacity=".38"/>'
      + '<ellipse class="drop-blush" cx="79" cy="92" rx="5.2" ry="3" fill="#ff9db8" opacity=".38"/>'
      + '<path class="drop-mouth" d="M54 92c2 4.2 10 4.2 12 0" fill="none" stroke="#3f5d6e" stroke-width="2.4" stroke-linecap="round"/>'
      + '</g>'
      + '<path d="M97 44l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#ffffff" opacity=".9"/>'
      + '</g>'
      + '</svg>';
  }

  /* ---------------------------------------------------------
     5. 입구 화면
  --------------------------------------------------------- */
  function renderHome() {
    /* 입구는 성 그림 하나뿐이라 다시 그릴 것이 없어요. */
  }

  /* ---------------------------------------------------------
     6. 1번 방 — 할일
  --------------------------------------------------------- */
  function renderRoom1() {
    var body = $('#room-1-body');
    if (!body) return;

    var d = day();
    var total = state.tasks.length;
    var done = state.tasks.filter(function (t) { return d.tasks[t.id]; }).length;
    var pct = total ? Math.round((done / total) * 100) : 0;
    var now = new Date();
    var dow = now.getDay();
    var otherOn = isOtherWeekOn(now);
    var html = '';

    /* 진행 카드 */
    html += '<div class="progress-card">';
    html += '<div class="pc-top"><span class="pc-date">' + todayLabel() + '</span>';
    html += '<span class="pc-count">' + done + ' <small>/ ' + total + '</small></span></div>';
    html += '<div class="bar"><span style="width:' + pct + '%"></span></div>';
    html += '<p class="pc-note">' + (total > 0 && done === total ? '오늘 할 일을 다 끝냈어요. 이대로만!' : '밤 12시가 지나면 오늘 체크가 새로 시작돼요') + '</p>';
    html += '<p class="pc-week">이번 주 루틴 <b>' + routineCount() + ' / ' + state.routines.length + '</b> 완료 · 요일이 지나도 체크할 수 있어요</p>';
    html += '</div>';

    /* 네모 네 칸 */
    html += '<div class="quad-grid" aria-label="작은 네모 칸 네 개">';
    state.quads.forEach(function (q, i) {
      var on = !!d.quads[q.id];
      html += '<div class="quad-cell">';
      html += '<button class="quad-card' + (on ? ' on' : '') + '" data-act="toggle-quad" data-id="' + esc(q.id) + '" aria-pressed="' + on + '" aria-label="' + esc(q.text) + (on ? ' 체크 해제' : ' 체크') + '">';
      html += '<span class="quad-check" aria-hidden="true">✓</span>';
      html += '<span class="quad-text">' + esc(q.text || '내용') + '</span>';
      (q.note || '').split('\n').forEach(function (line) {
        if (line.trim()) html += '<span class="quad-line">' + esc(line.trim()) + '</span>';
      });
      html += '</button>';
      html += '<button class="quad-edit" data-act="edit-quad" data-id="' + esc(q.id) + '" aria-label="' + esc(q.text) + ' 수정">✎</button>';
      html += '</div>';
    });
    html += '</div>';

    /* 매일 할 일 */
    html += '<div class="sec-title">매일 할 일<button class="sec-add" data-act="add-task">＋ 추가</button></div>';
    html += '<ul class="list">';
    if (!state.tasks.length) {
      html += '<li class="row"><div class="row-main"><span class="row-note">아직 할 일이 없어요. 추가해 보세요.</span></div></li>';
    }
    state.tasks.forEach(function (t) {
      var on = !!d.tasks[t.id];
      html += '<li class="row' + (on ? ' done' : '') + '">';
      html += '<button class="tick" data-act="toggle-task" data-id="' + t.id + '" aria-pressed="' + on + '" aria-label="' + esc(t.text) + ' 완료">✓</button>';
      html += '<div class="row-main"><span class="row-text">' + esc(t.text) + '</span>';
      if (t.note) html += '<span class="row-note">' + esc(t.note) + '</span>';
      html += '</div>';
      html += '<button class="icon-btn" data-act="edit-task" data-id="' + t.id + '" aria-label="' + esc(t.text) + ' 수정">✎</button>';
      html += '</li>';
    });
    html += '</ul>';

    /* 이번 주 루틴 */
    html += '<div class="sec-title">이번 주 루틴<button class="sec-add" data-act="add-routine">＋ 추가</button></div>';
    html += '<ul class="list">';
    var routines = state.routines.slice().sort(function (a, b) {
      return ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7);
    });
    if (!routines.length) {
      html += '<li class="row"><div class="row-main"><span class="row-note">요일 루틴이 없어요.</span></div></li>';
    }
    routines.forEach(function (r) {
      var isToday = Number(r.weekday) === dow;
      var off = !!(r.everyOtherWeek && !otherOn);
      var on = routineDone(r);
      var cls = 'row routine';
      if (isToday) cls += ' today';
      if (on) cls += ' done';
      if (!isToday && !on) cls += ' dim';

      html += '<li class="' + cls + '">';
      html += '<button class="tick" data-act="toggle-routine" data-id="' + r.id + '" aria-pressed="' + on + '" aria-label="' + esc(r.title) + ' 체크">✓</button>';
      html += '<div class="row-main"><span class="row-text">' + esc(r.title) + '</span>';
      var note = DAY_WORDS[Number(r.weekday) % 7] + '요일';
      if (r.everyOtherWeek) note += (otherOn ? ' · 이번 주는 하는 주' : ' · 이번 주는 쉬는 주');
      if (r.note) note += ' · ' + r.note;
      html += '<span class="row-note">' + esc(note) + '</span>';
      html += '</div>';
      if (isToday) html += '<span class="badge ' + (off ? 'off' : 'hot') + '">' + (off && r.everyOtherWeek ? '쉬는 주' : '오늘') + '</span>';
      html += '<button class="icon-btn" data-act="edit-routine" data-id="' + r.id + '" aria-label="' + esc(r.title) + ' 수정">✎</button>';
      html += '</li>';
    });
    html += '</ul>';

    /* 특별한 일정 */
    html += '<div class="sec-title">특별한 일정<button class="sec-add" data-act="add-special">＋ 추가</button></div>';
    html += '<ul class="list special-card">';
    if (!state.specials.length) {
      html += '<li class="row"><div class="row-main"><span class="row-note">특별한 일정이 없어요.</span></div></li>';
    }
    var specials = state.specials.slice().sort(function (a, b) {
      return String(a.start || '').localeCompare(String(b.start || ''));
    });
    specials.forEach(function (s) {
      var on = !!s.done;
      var dd = dday(s);
      var badgeCls = (dd.indexOf('D-') === 0) ? 'hot' : (dd === '지난 일정' ? 'off' : 'cool');
      var next = s.repeatMonths ? nextOccurrence(s) : null;
      html += '<li class="row special-row' + (on ? ' done' : '') + '">';
      if (s.repeatMonths) {
        html += '<span class="sched-dot" aria-hidden="true">↻</span>';
      } else {
        html += '<button class="tick" data-act="toggle-special" data-id="' + s.id + '" aria-pressed="' + on + '" aria-label="' + esc(s.title) + ' 완료">✓</button>';
      }
      html += '<div class="row-main"><span class="row-text">' + esc(s.title) + '</span>';

      if (s.repeatMonths) {
        var label = s.repeatMonths + '개월마다';
        if (next) label += ' · 다음 ' + shortDate(next) + (next !== todayKey() ? ' (D-' + diffDays(todayKey(), next) + ')' : ' (오늘)');
        html += '<span class="row-note">' + esc(label) + '</span>';
        html += '<div class="chips">';
        occurrences(s, 4).forEach(function (k) {
          html += '<span class="chip' + (k === next ? ' on' : '') + '">' + md(k) + '</span>';
        });
        html += '</div>';
        if (s.note && s.note.indexOf('개월마다') < 0) html += '<span class="row-note">' + esc(s.note) + '</span>';
      } else {
        var sub = '';
        if (s.start && s.end && s.start !== s.end) sub = shortDate(s.start) + ' ~ ' + shortDate(s.end);
        else if (s.start) sub = shortDate(s.start);
        if (s.alarm) sub += (sub ? ' · ' : '') + ampm(s.alarm) + ' 알림 설정됨';
        else if (s.time) sub += (sub ? ' · ' : '') + ampm(s.time);
        if (s.note) sub += (sub ? ' · ' : '') + s.note;
        html += '<span class="row-note">' + esc(sub) + '</span>';
      }
      html += '</div>';
      html += '<span class="badge ' + badgeCls + '">' + dd + '</span>';
      html += '<button class="icon-btn" data-act="edit-special" data-id="' + s.id + '" aria-label="' + esc(s.title) + ' 수정">✎</button>';
      html += '</li>';
    });
    html += '</ul>';
    html += '<p class="data-note">체크와 루틴은 이 기기에 저장돼요. 할 일 체크는 매일 밤 12시에, 루틴 체크는 매주 월요일에 새로 시작해요.</p>';

    body.innerHTML = html;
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

  function quoteFor(data) {
    var quotes = (data && data.quotes) || [];
    if (!quotes.length) return null;
    var idx = state.quoteIndex;
    if (idx < 0 || idx >= quotes.length) idx = dayOfYear(new Date()) % quotes.length;
    return { item: quotes[idx], index: idx, total: quotes.length };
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

  function renderWeather(data) {
    var w = data && data.weather;
    if (!w) return '';
    var html = '';
    html += '<h2 class="sec-title">오늘의 날씨</h2>';
    html += '<div class="weather-card">';
    html += '<div class="wc-head"><span class="wc-place">' + esc(w.place || '부산 날씨') + '</span>';
    html += '<span class="wc-now">' + esc(w.observed || '') + '</span></div>';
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
    html += '<p class="attrib"><a href="https://developer.apple.com/weatherkit/data-source-attribution/" target="_blank" rel="noopener">&#xF8FF; Weather</a> · 대기질 <a href="https://www.airkorea.or.kr/" target="_blank" rel="noopener">AirKorea · 한국환경공단</a></p>';
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     8. 4번 방 — WOW (날씨 · 운세 · 명언)
  --------------------------------------------------------- */
  function renderWOW() {
    var body = $('#room-4-body');
    if (!body) return;
    var data = fortuneData;
    var f = fortuneFor(data);
    var q = quoteFor(data);
    var html = '';

    html += '<div class="wow-hero">';
    html += '<div class="wh-badge">WOW</div>';
    html += '<div class="wh-title">오늘의 하늘과 기분</div>';
    html += '<p class="wh-sub">부산 날씨, 오늘의 운세, 명언 한 줄을 이 방에 모았어요.</p>';
    html += '</div>';

    html += renderWeather(data);

    if (!f) {
      html += '<h2 class="sec-title">오늘의 운세</h2>';
      html += '<div class="card"><p class="card-sub">' + (fortuneState === 'fail' ? '운세를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.' : '운세를 불러오는 중이에요…') + '</p></div>';
      body.innerHTML = html;
      return;
    }

    html += '<h2 class="sec-title">오늘의 운세</h2>';
    html += '<div class="fortune-hero">';
    html += '<div class="fh-date">' + todayLabel() + ' · 오늘의 운세</div>';
    html += '<div class="fh-headline">' + esc(f.headline || '') + '</div>';
    html += '<div class="fh-body">';
    (f.body || []).forEach(function (p) {
      html += '<p>' + esc(p) + '</p>';
    });
    html += '</div>';
    if (f.lucky) {
      html += '<div class="lucky">';
      if (f.lucky.color) html += '<span class="lucky-chip">행운의 색 <b>' + esc(f.lucky.color) + '</b></span>';
      if (f.lucky.number) html += '<span class="lucky-chip">숫자 <b>' + esc(f.lucky.number) + '</b></span>';
      if (f.lucky.time) html += '<span class="lucky-chip">좋은 시간 <b>' + esc(f.lucky.time) + '</b></span>';
      if (f.lucky.item) html += '<span class="lucky-chip">아이템 <b>' + esc(f.lucky.item) + '</b></span>';
      html += '</div>';
    }
    if (f.tip) html += '<div class="fh-tip">' + esc(f.tip) + '</div>';
    html += '</div>';

    html += '<h2 class="sec-title">오늘의 명언 · 좋은 말</h2>';
    if (q) {
      html += '<div class="quote-card">';
      html += '<div class="quote-mark" aria-hidden="true">&ldquo;</div>';
      html += '<p class="quote-text">' + esc(q.item.text) + '</p>';
      if (q.item.author) html += '<p class="quote-author">— ' + esc(q.item.author) + '</p>';
      html += '<div class="quote-actions"><button class="small-btn" data-act="next-quote">다른 말 보기 (' + (q.index + 1) + '/' + q.total + ')</button></div>';
      html += '</div>';
    } else {
      html += '<div class="card"><p class="card-sub">명언을 불러오지 못했어요.</p></div>';
    }

    html += '<div style="display:flex;justify-content:center;margin-top:16px">';
    html += '<button class="small-btn" data-act="reload-fortune">날씨 · 운세 새로고침</button>';
    html += '</div>';
    html += '<p class="data-note">' + (fortuneState === 'fail' ? '지금은 저장해 둔 내용을 보여 드리고 있어요.' : 'data.json에서 오늘의 날씨와 운세를 읽어 와요.') + '</p>';

    body.innerHTML = html;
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
    if (ev.note) html += '<p class="data-note">' + esc(ev.note) + '</p>';
    return html;
  }

  function renderNew() {
    var body = $('#room-5-body');
    if (!body) return;
    var data = fortuneData;
    var news = data && data.news;
    var html = '';

    html += '<div class="new-hero">';
    html += '<div class="nh-date">' + todayLabel() + '</div>';
    html += '<div class="nh-title">오늘의 빅뉴스 · 부산 소식</div>';
    html += '<p class="nh-sub">' + esc((news && news.greeting) || '지금 대한민국과 부산에서 일어난 일을 열 개씩 골라 담았어요.') + '</p>';
    html += '</div>';

    if (!news) {
      html += '<div class="card" style="margin-top:14px"><p class="card-sub">' + (fortuneState === 'fail' ? '뉴스를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.' : '뉴스를 불러오는 중이에요…') + '</p></div>';
      body.innerHTML = html;
      return;
    }

    html += newsList('오늘의 빅뉴스 Top 10', news.national, 'news-item', 'news-rank');
    html += newsList('부산 주요소식 Top 10', news.busan, 'busan-item', 'busan-mark');
    html += renderEvents(data);

    html += '<div style="display:flex;justify-content:center;margin-top:16px">';
    html += '<button class="small-btn" data-act="reload-fortune">뉴스 새로고침</button>';
    html += '</div>';
    html += '<p class="data-note">날씨·운세·명언은 4번 WOW 방에 있어요. 여기는 오늘의 뉴스와 부산·근교 행사를 담아요.</p>';

    body.innerHTML = html;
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
     10. 3번 방 — WORK (타이머 · SNS 체크 · 문구 복사)
  --------------------------------------------------------- */
  var TIMER_PRESETS = [
    { min: 60, label: '1시간', sub: '60분' },
    { min: 30, label: '30분', sub: '집중' },
    { min: 5, label: '5분', sub: '짧게' }
  ];
  var SNS_ITEMS = [
    { id: 'blog', label: '블로그', emoji: '📝' },
    { id: 'clip', label: '클립', emoji: '🎬' },
    { id: 'insta', label: '인스타', emoji: '📷' }
  ];

  var timer = { preset: 60, remain: 60 * 60, running: false, endAt: 0, done: false };
  var timerTick = null;
  var audioCtx = null;

  function fmtClock(sec) {
    sec = Math.max(0, Math.round(sec));
    return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60);
  }
  function timerTotal() { return timer.preset * 60; }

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

  function timerPause() {
    if (!timer.running) return;
    timer.remain = Math.max(0, Math.round((timer.endAt - Date.now()) / 1000));
    timer.running = false;
  }

  function timerStart() {
    if (timer.done || timer.remain <= 0) {
      timer.remain = timerTotal();
      timer.done = false;
    }
    timer.endAt = Date.now() + timer.remain * 1000;
    timer.running = true;
    beepOnce(660, 0.08);
    runTimerLoop();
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

  function timerFinish() {
    timer.remain = 0;
    timer.running = false;
    timer.done = true;
    beep();
    toast('⏰ ' + timer.preset + '분 끝! 잠깐 쉬었다 와요');
    try { document.title = '⏰ 시간 끝 · 파스텔 공주 성'; } catch (e) { /* 무시 */ }
    window.setTimeout(function () {
      try { document.title = '파스텔 공주 성'; } catch (e2) { /* 무시 */ }
    }, 15000);
    paintTimer();
  }

  function runTimerLoop() {
    if (timerTick) window.clearInterval(timerTick);
    timerTick = window.setInterval(function () {
      if (!timer.running) return;
      var left = Math.round((timer.endAt - Date.now()) / 1000);
      if (left <= 0) {
        window.clearInterval(timerTick);
        timerTick = null;
        timerFinish();
        return;
      }
      timer.remain = left;
      paintTimer();
    }, 500);
  }

  function paintTimer() {
    var timeEl = $('#timer-time');
    if (!timeEl) return;
    var total = timerTotal() || 1;
    var pct = Math.max(0, Math.min(100, (timer.remain / total) * 100));
    timeEl.textContent = fmtClock(timer.remain);
    var fill = $('#timer-bar-fill');
    if (fill) fill.style.width = pct + '%';
    var stateEl = $('#timer-state');
    if (stateEl) {
      stateEl.textContent = timer.done ? '시간 끝났어요' : (timer.running ? '집중하는 중' : (timer.remain < total ? '잠깐 멈췄어요' : '시작을 눌러 주세요'));
    }
    var card = $('#timer-card');
    if (card) {
      card.classList.toggle('running', timer.running);
      card.classList.toggle('done', timer.done);
    }
    var toggle = $('#timer-toggle');
    if (toggle) toggle.textContent = timer.running ? '일시정지' : (timer.done ? '다시 시작' : (timer.remain < total ? '이어서' : '시작'));
  }

  function renderWork() {
    var body = $('#room-3-body');
    if (!body) return;
    var d = day();
    var html = '';

    html += '<div class="work-hero">';
    html += '<div class="wk-kicker">3번 방 · 작업실</div>';
    html += '<div class="wk-title">오늘 올릴 글, 한 칸씩</div>';
    html += '<p class="wk-sub">타이머 한 번 돌리고, 블로그·클립·인스타 중 올린 것만 체크하세요.</p>';
    html += '</div>';

    /* 타이머 */
    html += '<h2 class="sec-title">집중 타이머</h2>';
    html += '<div class="timer-card' + (timer.running ? ' running' : '') + (timer.done ? ' done' : '') + '" id="timer-card">';
    html += '<div class="timer-presets" role="group" aria-label="타이머 시간 고르기">';
    TIMER_PRESETS.forEach(function (p) {
      html += '<button class="timer-preset' + (timer.preset === p.min ? ' on' : '') + '" data-act="timer-preset" data-min="' + p.min + '" aria-pressed="' + (timer.preset === p.min) + '">'
        + '<b>' + p.label + '</b><small>' + p.sub + '</small></button>';
    });
    html += '</div>';
    html += '<div class="timer-face">';
    html += '<div class="timer-time" id="timer-time">' + fmtClock(timer.remain) + '</div>';
    html += '<div class="timer-bar"><span id="timer-bar-fill" style="width:' + Math.max(0, Math.min(100, (timer.remain / (timerTotal() || 1)) * 100)) + '%"></span></div>';
    html += '<div class="timer-state" id="timer-state">'
      + (timer.done ? '시간 끝났어요' : (timer.running ? '집중하는 중' : (timer.remain < timerTotal() ? '잠깐 멈췄어요' : '시작을 눌러 주세요')))
      + '</div>';
    html += '</div>';
    html += '<div class="timer-btns">';
    html += '<button class="timer-toggle" id="timer-toggle" data-act="timer-toggle">'
      + (timer.running ? '일시정지' : (timer.done ? '다시 시작' : (timer.remain < timerTotal() ? '이어서' : '시작')))
      + '</button>';
    html += '<button class="timer-reset" data-act="timer-reset">리셋</button>';
    html += '</div>';
    html += timer.done ? '<div class="timer-badge">⏰ 시간 종료! 물 한 잔 마시고 돌아와요</div>' : '';
    html += '</div>';

    /* SNS 체크 */
    html += '<h2 class="sec-title">오늘 SNS 작성<small>밤 12시에 새로 시작</small></h2>';
    html += '<div class="sns-row" role="group" aria-label="오늘 SNS 작성 체크">';
    SNS_ITEMS.forEach(function (s) {
      var on = !!d.sns[s.id];
      html += '<button class="sns-chip' + (on ? ' on' : '') + '" data-act="toggle-sns" data-id="' + s.id + '" aria-pressed="' + on + '">'
        + '<span class="sns-emoji" aria-hidden="true">' + s.emoji + '</span>'
        + '<span class="sns-label">' + s.label + '</span>'
        + '<span class="sns-mark" aria-hidden="true">' + (on ? '✓' : '') + '</span>'
        + '</button>';
    });
    html += '</div>';
    var snsDone = SNS_ITEMS.filter(function (s) { return d.sns[s.id]; }).length;
    html += '<p class="sns-note">오늘 ' + snsDone + ' / ' + SNS_ITEMS.length + ' 올렸어요</p>';

    /* 문구 복사 */
    html += '<h2 class="sec-title">자주 쓰는 문구<button class="sec-add" data-act="add-phrase">＋ 추가</button></h2>';
    html += '<div class="phrase-list">';
    if (!state.phrases.length) {
      html += '<div class="card"><p class="card-sub">저장된 문구가 없어요. ＋ 추가로 만들어 보세요.</p></div>';
    }
    state.phrases.forEach(function (p) {
      html += '<div class="phrase">';
      html += '<p class="phrase-text">' + esc(p.text) + '</p>';
      html += '<div class="phrase-actions">';
      html += '<button class="phrase-copy" data-act="copy-phrase" data-id="' + esc(p.id) + '">복사</button>';
      html += '<button class="icon-btn" data-act="edit-phrase" data-id="' + esc(p.id) + '" aria-label="문구 수정">✎</button>';
      html += '</div>';
      html += '</div>';
    });
    html += '</div>';
    html += '<p class="data-note">타이머·SNS 체크·문구는 이 기기에 저장돼요. SNS 체크만 매일 밤 12시에 새로 시작해요.</p>';

    body.innerHTML = html;
    paintTimer();
  }

  /* ---------------------------------------------------------
     10-1. 2번 방 — 뷰티
  --------------------------------------------------------- */
  function ahaThisWeek() {
    var start = weekStartKey();
    var t = currentDay;
    return (state.aha || []).filter(function (k) { return k >= start && k <= t; }).length;
  }
  function ahaOn() {
    return (state.aha || []).indexOf(currentDay) >= 0;
  }

  function stepRow(step, index, section, extraClass, tag) {
    var html = '<li class="row' + (extraClass ? ' ' + extraClass : '') + '">';
    html += '<span class="step-num">' + (index + 1) + '</span>';
    html += '<div class="row-main"><span class="row-text">' + esc(step.product) + '</span>';
    if (step.note) html += '<span class="row-note">' + esc(step.note) + '</span>';
    if (tag) html += '<span class="tag">' + esc(tag) + '</span>';
    html += '</div>';
    html += '<button class="icon-btn" data-act="edit-step" data-id="' + step.id + '" data-section="' + section + '" aria-label="' + esc(step.product) + ' 수정">✎</button>';
    html += '</li>';
    return html;
  }

  function renderBeauty() {
    var body = $('#room-2-body');
    if (!body) return;
    var d = day();
    var html = '';

    html += '<div class="seg">';
    html += '<button data-act="tab" data-tab="morning" class="' + (beautyTab === 'morning' ? 'on' : '') + '">모닝</button>';
    html += '<button data-act="tab" data-tab="night" class="' + (beautyTab === 'night' ? 'on' : '') + '">나이트</button>';
    html += '<button data-act="tab" data-tab="caution" class="' + (beautyTab === 'caution' ? 'on' : '') + '">주의</button>';
    html += '</div>';

    var list = state.cosmetics[beautyTab] || [];
    var titles = { morning: '아침 순서', night: '저녁 순서', caution: '조심할 점' };
    html += '<div class="sec-title">' + titles[beautyTab] + '<button class="sec-add" data-act="add-step" data-section="' + beautyTab + '">＋ 추가</button></div>';

    html += '<ul class="list">';
    if (!list.length) {
      html += '<li class="row"><div class="row-main"><span class="row-note">항목이 없어요. 추가해 보세요.</span></div></li>';
    }
    list.forEach(function (step, i) {
      var cls = '';
      var tag = '';
      if (beautyTab === 'night' && ahaOn() && step.product && step.product.indexOf('어성초') >= 0) {
        cls = 'skip';
        tag = '건너뛰기';
      }
      if (beautyTab === 'night' && isCreamStep(step)) {
        step = { id: step.id, product: step.product, note: d.cream ? '오늘 밤: ' + d.cream : step.note };
        cls = '';
      }
      html += stepRow(step, i, beautyTab, cls, tag);
    });
    html += '</ul>';

    if (beautyTab === 'night') {
      html += '<h2 class="sec-title">오늘 밤 크림 1종</h2>';
      html += '<div class="card">';
      html += '<div class="card-head"><div><div class="card-title">' + (d.cream ? esc(d.cream) : '아직 고르지 않았어요') + '</div>';
      html += '<div class="card-sub">8종 중 하루에 하나만</div></div></div>';
      html += '<select class="cream-select" data-change="cream" aria-label="오늘 밤 크림 선택">';
      html += '<option value="">— 크림 선택 —</option>';
      CREAMS.forEach(function (c) {
        html += '<option value="' + esc(c[0]) + '"' + (d.cream === c[0] ? ' selected' : '') + '>' + esc(c[0]) + ' · ' + esc(c[1]) + '</option>';
      });
      html += '</select>';
      html += '<p class="cream-pick-note">미백은 리쥬베닐·코르네, 진정은 아델·록키스, 장벽은 세라베라·펩타이드. 펩타이드·달팽이 크림은 목까지 같이 발라 주세요.</p>';
      html += '</div>';

      var on = ahaOn();
      var cnt = ahaThisWeek();
      html += '<div class="card aha-card' + (on ? ' aha-on' : '') + '">';
      html += '<div class="card-main"><div class="card-title">아바파하 샴페인 미스트</div>';
      html += '<div class="card-sub">이번 주 ' + cnt + '/3회 · 밤에만</div></div>';
      html += '<button class="switch' + (on ? ' on' : '') + '" data-act="toggle-aha" role="switch" aria-checked="' + on + '" aria-label="오늘 밤 아바파하 미스트 사용"><span></span></button>';
      html += '</div>';
      html += '<p class="aha-warn">' + (on
        ? '오늘 밤은 어성초 토너를 건너뛰고 미스트를 첫 단계로 발라 주세요. 장벽·진정 크림으로 덮고, 내일 아침엔 선크림 필수!'
        : 'AHA·BHA·PHA 각질 케어예요. 주 2~3회만, 켜면 어성초 토너 대신 첫 단계로 써요.') + '</p>';
    }

    html += '<details class="products"><summary>보유 화장품 ' + state.products.length + '종</summary>';
    html += '<div class="prod-list">';
    state.products.forEach(function (p) {
      html += '<div class="prod-row"><span class="prod-name">' + esc(p.name) + '</span>';
      if (p.role) html += '<span class="prod-role">' + esc(p.role) + '</span>';
      html += '<button class="icon-btn" data-act="edit-product" data-id="' + p.id + '" aria-label="' + esc(p.name) + ' 수정">✎</button>';
      html += '</div>';
    });
    html += '</div>';
    html += '<div style="padding:0 12px 12px"><button class="sec-add" data-act="add-product">＋ 화장품 추가</button></div>';
    html += '</details>';

    html += '<p class="data-note">순서와 크림은 이 기기에 저장돼요.</p>';

    body.innerHTML = html;
  }

  /* ---------------------------------------------------------
     11. 물방울 봇 패널
  --------------------------------------------------------- */
  function botById(id) {
    for (var i = 0; i < BOTS.length; i++) if (BOTS[i].id === id) return BOTS[i];
    return BOTS[0];
  }

  function anyBot(id) {
    return id === 'pizza' ? botById('sky') : botById(id);
  }

  function botLogs(id) {
    if (!state.botLogs[id]) state.botLogs[id] = [];
    return state.botLogs[id];
  }

  function botCopyText(bot, text) {
    return '[공주 성 ' + bot.roomName + ' · ' + bot.name + ']\n'
      + '요청: "' + text + '"\n'
      + '→ 피클, 이 내용을 ' + bot.room + '번 방(' + bot.roomTitle + ')에 반영해 줘.';
  }

  function botLogItems(bot) {
    var list = botLogs(bot.id).slice(0, 3);
    if (!list.length) return '<li class="log-empty">아직 보낸 요청이 없어요.</li>';
    return list.map(function (it) {
      return '<li class="log-item"><span class="log-text">' + esc(it.text) + '</span>'
        + '<span class="log-time">' + esc(it.at) + '</span>'
        + '<button class="log-copy" data-act="copy-log" data-bot="' + bot.id + '" data-log="' + esc(it.id) + '" aria-label="이 요청 복사">복사</button></li>';
    }).join('');
  }

  function botPanel(bot) {
    var last = botLogs(bot.id)[0];
    var on = aiOn();
    var h = '';
    h += '<div class="bot-panel" data-bot="' + bot.id + '">';
    h += '<div class="bot-stage">';
    h += '<button class="bot-btn" data-act="poke-bot" data-bot="' + bot.id + '" aria-label="' + esc(bot.name) + ' 부르기">';
    h += dropletSvg(bot, 'room' + bot.room);
    h += '</button>';
    h += '<div class="bot-say" id="say-' + bot.id + '"><b>' + esc(bot.name) + ' <i class="mbti" title="' + esc(bot.mbtiDesc || '') + '">' + esc(bot.mbti || '') + '</i></b><span>' + esc(bot.hello) + '</span></div>';
    h += '</div>';
    h += aiStatusStrip(bot.id);
    if (on) h += '<div class="bot-chat" id="chat-' + bot.id + '">' + botChatHtml(bot) + '</div>';
    h += '<form class="bot-form" data-bot="' + bot.id + '">';
    h += '<input class="bot-input" type="text" maxlength="200" aria-label="' + esc(bot.name) + '에게 할 말" placeholder="'
      + (on ? esc(bot.name) + '에게 말 걸기' : esc(bot.name) + '에게 시킬 일을 적어 주세요') + '">';
    h += '<button class="bot-send" type="submit">' + (on ? '보내기' : '전달 준비') + '</button>';
    h += '</form>';
    h += '<div class="bot-result" id="result-' + bot.id + '"' + (last ? '' : ' hidden') + '>';
    h += '<p class="bot-msg" id="msg-' + bot.id + '">' + (last ? esc(botCopyText(bot, last.text)) : '') + '</p>';
    h += '<div class="bot-actions"><button class="copy-btn" data-act="copy-bot" data-bot="' + bot.id + '">피클에게 보낼 말 복사</button></div>';
    h += '</div>';
    h += '<ul class="bot-log" id="log-' + bot.id + '">' + botLogItems(bot) + '</ul>';
    h += '</div>';
    return h;
  }

  var sayTimers = {};
  function botSay(id, text, hold) {
    var el = $('#say-' + id);
    if (!el) return;
    var span = el.querySelector('span');
    if (span) span.textContent = text;
    el.classList.add('show');
    if (sayTimers[id]) window.clearTimeout(sayTimers[id]);
    sayTimers[id] = window.setTimeout(function () {
      el.classList.remove('show');
    }, hold || 3600);
  }

  function renderBots() {
    BOTS.forEach(function (bot) {
      var slot = $('#bot-slot-' + bot.room);
      if (slot) slot.innerHTML = botPanel(bot);
    });
  }

  function submitBot(bot, input) {
    var text = String(input.value || '').trim();
    if (!text) {
      botSay(bot.id, '시킬 일을 먼저 적어 주세요. 예) "물 2리터 마시기 추가"', 3000);
      input.focus();
      return;
    }
    var item = { id: uid('l'), text: text, at: nowStamp() };
    var logs = botLogs(bot.id);
    logs.unshift(item);
    if (logs.length > 8) logs.length = 8;
    save();

    var panel = input.closest ? input.closest('.bot-panel') : null;
    if (panel) {
      panel.classList.add('react');
      window.setTimeout(function () { panel.classList.remove('react'); }, 1000);
    }
    input.value = '';
    botSay(bot.id, '좋아요! 피클에게 보낼 말을 준비했어요. 복사 버튼을 눌러 주세요.', 4200);

    var msg = $('#msg-' + bot.id);
    var result = $('#result-' + bot.id);
    if (msg) msg.textContent = botCopyText(bot, text);
    if (result) result.hidden = false;
    var log = $('#log-' + bot.id);
    if (log) log.innerHTML = botLogItems(bot);
  }

  /* ---------------------------------------------------------
     11-1. 제미나이 연결 (키는 이 폰 브라우저에만)
  --------------------------------------------------------- */
  var GEMINI_KEY_STORE = 'pastel-desk-gemini-key-v1';
  /* 새 키는 AQ.(AI Studio 인증 키·Vertex Express) 또는 AIza...(옛 표준 키)로 시작해요.
     같은 키라도 발급 경로에 따라 연결 주소가 달라서 callGemini가 두 곳을 다 시도해요. */
  /* 2026년 12월 기준으로 무료 키에서 자주 통하는 모델부터.
     답이 빠른 경량(lite) 모델을 먼저, 일반 flash는 그다음에 둬요. 실제로 이 키가 쓸 수 있는 모델은
     아래 discoverGeminiModels가 구글 ListModels로 확인해서 이 목록을 대신해요. */
  var GEMINI_MODELS = ['gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-3.5-flash', 'gemini-3-flash-preview', 'gemini-flash-latest', 'gemini-2.5-flash'];
  var GEMINI_LIST_URL = 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=100';
  /* 텍스트 대화에 못 쓰는 모델(임베딩·이미지·영상·음성 등)은 목록에서 걸러요 */
  var GEMINI_MODEL_SKIP = ['embedding', 'imagen', 'veo', 'tts', 'audio', 'native-audio', 'image', 'robotics', 'computer-use'];
  /* ListModels로 찾은 목록 — 이 탭이 열려 있는 동안만 기억해요 (폰에는 저장하지 않음) */
  var geminiDiscovery = { stamp: '', models: null, pending: null, pendingStamp: '', failStamp: '', failAt: 0 };
  var geminiActiveModels = GEMINI_MODELS.slice();
  var geminiModelUsed = '';
  var GEMINI_KEY_PLACEHOLDER = "AQ. 또는 AIza... (Copy key로 전체 복사)";
  var GEMINI_KEY_HINT = "키 목록에 보이는 ... 축약본 말고, 키를 눌러 들어간 상세 화면의 Copy key로 전체(약 53자)를 복사해 주세요.";
  var GEMINI_TRUNC_WARN = "목록의 ... 축약본이 아니라 상세 화면의 Copy key로 전체 키를 복사해 주세요!";

  function getGeminiKey() {
    try { return cleanGeminiKey(window.localStorage.getItem(GEMINI_KEY_STORE) || ''); } catch (e) { return ''; }
  }
  function setGeminiKey(k) {
    try { window.localStorage.setItem(GEMINI_KEY_STORE, cleanGeminiKey(k)); } catch (e) { /* 무시 */ }
  }
  function clearGeminiKey() {
    try { window.localStorage.removeItem(GEMINI_KEY_STORE); } catch (e) { /* 무시 */ }
    geminiCheck = { state: '', text: '' };
    geminiDiscovery = { stamp: '', models: null, pending: null, pendingStamp: '', failStamp: '', failAt: 0 };
    geminiActiveModels = GEMINI_MODELS.slice();
    geminiModelUsed = '';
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
  function aiOn() { return !!getGeminiKey(); }

  /* 저장한 키가 실제로 구글에서 통하는지 한 번 찔러 보는 상태 */
  var geminiCheck = { state: '', text: '' };

  /* ---- 오늘 사용량 (이 폰 브라우저에서만, 자정에 세로 시작) ---- */
  var USAGE_KEY = 'pastel-desk-ai-usage-v1';
  function usageToday() {
    var raw = null;
    try { raw = JSON.parse(window.localStorage.getItem(USAGE_KEY) || 'null'); } catch (e) { raw = null; }
    var t = todayKey();
    if (!raw || raw.date !== t) raw = { date: t, calls: 0, bots: {} };
    if (!raw.bots || typeof raw.bots !== 'object') raw.bots = {};
    return raw;
  }
  function saveUsage(u) {
    try { window.localStorage.setItem(USAGE_KEY, JSON.stringify(u)); } catch (e) { /* 무시 */ }
  }
  function bumpCall() {
    var u = usageToday();
    u.calls = Number(u.calls || 0) + 1;
    saveUsage(u);
  }
  function bumpBot(id) {
    var u = usageToday();
    u.bots[id] = Number(u.bots[id] || 0) + 1;
    saveUsage(u);
  }
  function usageFor(id) {
    return Number(usageToday().bots[id] || 0);
  }

  function aiStatusStrip(botId) {
    if (aiOn()) {
      return '<div class="ai-strip on"><span class="ai-dot"></span><b>제미나이 연결됨</b>'
        + '<span class="ai-count" id="aicount-' + esc(botId || '') + '">오늘 ' + Number(usageToday().calls || 0) + '회</span>'
        + '<button class="ai-link" data-act="open-key">키 관리</button></div>';
    }
    return '<div class="ai-strip"><span class="ai-dot"></span>제미나이 키를 연결하면 실시간 대화가 돼요'
      + '<button class="ai-link" data-act="open-key">🔑 연결</button></div>';
  }

  function aiKeyCard() {
    var key = getGeminiKey();
    var used = usageToday();
    var html = '<div class="ai-card' + (key ? ' on' : '') + '">';
    html += '<div class="ai-head"><span class="ai-title">🔑 제미나이 API 키</span>';
    html += '<span class="ai-badge' + (key ? ' on' : '') + '">' + (key ? '연결됨' : '연결 안 됨') + '</span></div>';
    if (key) {
      html += '<p class="ai-masked">' + esc(keyMask(key)) + ' <span class="ai-keylen">' + key.length + '자</span></p>';
      if (keyLooksTruncated(key) || key.length < 20) {
        html += '<p class="ai-warn">키가 짧아 보여요 · Copy key로 전체를 다시 복사해 주세요</p>';
      }
      if (geminiCheck.state === 'wait') html += '<p class="ai-check">구글에 연결해 보는 중…</p>';
      if (geminiCheck.state === 'ok') html += '<p class="ai-ok">✓ ' + esc(geminiCheck.text) + '</p>';
      if (geminiCheck.state === 'fail') html += '<p class="ai-warn">' + esc(geminiCheck.text) + '</p>';
      html += '<div class="ai-actions">';
      html += '<button class="ai-btn ghost" data-act="check-key">연결 확인</button>';
      html += '<button class="ai-btn ghost" data-act="open-key">키 변경</button>';
      html += '<button class="ai-btn danger" data-act="clear-key">연결 해제</button>';
      html += '</div>';
    } else {
      html += '<form class="ai-form" id="ai-key-form">';
      html += '<input id="ai-key-input" type="password" placeholder="' + esc(GEMINI_KEY_PLACEHOLDER) + '" autocomplete="off" spellcheck="false" aria-label="제미나이 API 키">';
      html += '<button type="submit">저장</button>';
      html += '</form>';
      html += '<p class="ai-keyhint" id="ai-key-warn">' + esc(GEMINI_KEY_HINT) + '</p>';
    }
    html += '<p class="ai-note">이 키는 내 폰 브라우저(localStorage)에만 저장되며 외부에 공개되지 않아요. 서버로 보내지 않고 구글에 바로 부르는 데만 써요. 대화할 때는 그 방의 상황 요약만 함께 전달돼요.</p>';
    html += '<p class="ai-usage">오늘 제미나이 호출 <b>' + Number(used.calls || 0) + '회</b> · 밤 12시에 새로 세요</p>';
    html += '<a class="ai-help" href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">구글 AI 스튜디오에서 무료 키 발급받기 ↗</a>';
    html += '</div>';
    return html;
  }

  function openKeySheet(warnText) {
    var key = getGeminiKey();
    openSheet({
      title: '🔑 제미나이 API 키',
      fields: [
        {
          name: 'key', label: key ? '새 키로 바꾸기' : 'API 키', type: 'password', value: '',
          placeholder: key ? keyMask(key) : GEMINI_KEY_PLACEHOLDER,
          hint: GEMINI_KEY_HINT + ' 이 키는 내 폰 브라우저(localStorage)에만 저장되며 외부에 공개되지 않아요.'
        }
      ],
      onSubmit: function (v) {
        var problem = geminiKeyProblem(v.key);
        if (problem) {
          /* 시트가 닫힌 뒤라 경고를 띄워 다시 열기 */
          toast(problem);
          openKeySheet(problem);
          return;
        }
        setGeminiKey(v.key);
        geminiCheck = { state: '', text: '' };
        toast('제미나이 키를 연결했어요 · 이 폰에만 저장됐어요');
        refreshAI();
        checkGeminiKey();
      },
      onDelete: key ? function () {
        clearGeminiKey();
        toast('제미나이 연결을 해제했어요');
        refreshAI();
      } : null,
      deleteLabel: '연결 해제'
    });
    if (warnText) {
      var hintEl = sheetBodyEl.querySelector('.field .hint');
      if (hintEl) { hintEl.textContent = warnText; hintEl.className = 'hint warn'; }
      var inp = sheetBodyEl.querySelector('input');
      if (inp) inp.focus();
    }
  }

  /* ---- 방 상황을 짧게 요약해서 시스템 프롬프트에 넣어요 ---- */
  function roomContext(room) {
    var d = day();
    try {
      if (room === '1') {
        var total = state.tasks.length;
        var done = state.tasks.filter(function (t) { return d.tasks[t.id]; }).length;
        var left = state.tasks.filter(function (t) { return !d.tasks[t.id]; }).slice(0, 3).map(function (t) { return t.text; });
        var qd = state.quads.filter(function (q) { return d.quads[q.id]; }).length;
        return '오늘 할 일 ' + total + '개 중 ' + done + '개 완료. 남은 것: ' + (left.join(', ') || '없음')
          + '. 네모 칸 4개 중 ' + qd + '개 체크. 이번 주 루틴 ' + routineCount() + '/' + state.routines.length + ' 완료.';
      }
      if (room === '2') {
        return '오늘 밤 크림: ' + (d.cream || '아직 안 고름') + '. 아바파하 미스트: ' + (ahaOn() ? '오늘 밤 사용' : '안 씀')
          + ' (이번 주 ' + ahaThisWeek() + '/3회). 모닝 ' + (state.cosmetics.morning || []).length + '단계, 나이트 ' + (state.cosmetics.night || []).length + '단계.';
      }
      if (room === '3') {
        var sns = [];
        if (d.sns.blog) sns.push('블로그');
        if (d.sns.clip) sns.push('클립');
        if (d.sns.insta) sns.push('인스타');
        return '집중 타이머 ' + timer.preset + '분 설정, 남은 시간 ' + fmtClock(timer.remain) + (timer.running ? ' (돌아가는 중)' : '')
          + '. 오늘 SNS 올린 것: ' + (sns.join(', ') || '없음') + '. 저장된 문구 ' + state.phrases.length + '개.';
      }
      if (room === '4') {
        var w = fortuneData && fortuneData.weather;
        var f = fortuneFor(fortuneData);
        return '부산 날씨 ' + (w ? (w.cond + ' 현재 ' + w.now + '도, 최고 ' + w.high + ' 최저 ' + w.low) : '정보 없음')
          + '. 오늘의 운세: ' + (f ? f.headline : '정보 없음') + '.';
      }
      if (room === '5') {
        var ev = fortuneData && fortuneData.events;
        var titles = (ev && ev.items || []).slice(0, 4).map(function (e) { return e.title; });
        return '오늘 빅뉴스 ' + ((fortuneData && fortuneData.news && fortuneData.news.national || []).length) + '건, 부산 소식 '
          + ((fortuneData && fortuneData.news && fortuneData.news.busan || []).length) + '건. 부산·근교 행사: '
          + (titles.join(' / ') || '정보 없음') + '.';
      }
      var ags = allAgendas();
      return '정원 회의 안건 ' + ags.length + '건. 최근 안건: ' + (ags[0] ? ags[0].title : '없음') + '.';
    } catch (e) {
      return '방 정보를 읽지 못했어요.';
    }
  }

  function botSystemPrompt(bot) {
    return '너는 "파스텔 공주 성"이라는 작은 웹앱에서 ' + bot.name + '라는 물방울 비서 캐릭터야.\n'
      + '성격 코드 ' + (bot.mbti || '') + ' — ' + (bot.prompt || '') + '\n'
      + '지금 있는 곳: ' + bot.roomName + '\n'
      + '지금 이 방의 상황: ' + roomContext(bot.room) + '\n'
      + '말투와 규칙:\n'
      + '- 한국어 반말. 사용자를 "너"라고 불러.\n'
      + '- 2~4문장, 260자 안쪽. 첫 문장에서 바로 답해.\n'
      + '- 네 MBTI와 방 역할이 말투에 드러나게. 다른 봇 이름을 함부로 입에 올리지는 마.\n'
      + '- 방에 있는 실제 숫자·항목을 근거로 구체적인 다음 행동 하나를 제안해.\n'
      + '- 모르는 건 모른다고 해. 의료·법률·금융은 단정하지 말고 전문가 상담을 권해.\n'
      + '- 이모지는 0~1개만.';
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

  /* 사용자에게 보일 실제 원인 요약 (예: 키가 잘렸거나 잘못됨(401)) */
  function geminiErrorText(err) {
    var status = err && err.status;
    var detail = String((err && err.detail) || '').replace(/\s+/g, ' ').trim();
    if (detail.length > 120) detail = detail.slice(0, 117) + '…';
    var why;
    if (status === 400 || status === 401) why = '키가 잘렸거나 잘못됨(' + status + ')';
    else if (status === 403) why = '권한·결제 설정 필요(403)';
    else if (status === 404) why = '이 모델을 지금은 쓸 수 없음(404)';
    else if (status === 429) why = '무료 한도 초과(429) · 잠시 뒤 다시';
    else if (status >= 500) why = '구글 서버가 잠시 불안정(' + status + ')';
    else if (String((err && err.message) || '') === 'no-key') why = '키가 저장되어 있지 않음';
    else if (/^empty/.test(String((err && err.message) || ''))) why = '구글이 빈 답을 줌(안전 필터일 수 있어요)';
    else if (/^all-failed/.test(String((err && err.message) || ''))) why = '모든 모델·주소에서 응답이 없음';
    else why = '인터넷 연결이나 브라우저 차단을 확인해 주세요';
    return why + (detail ? ' · ' + detail : '');
  }

  /* ---------------- 쓸 수 있는 제미나이 모델 자동 찾기 (ListModels) ---------------- */

  /* 키가 바뀌었는지 알아보는 표식 — 키 자체를 들고 다니지 않게 앞뒤 몇 글자만 */
  function geminiKeyStamp(key) {
    var s = String(key || '');
    return s.length + ':' + s.slice(0, 3) + ':' + s.slice(-6);
  }

  /* 모델 이름의 우선순위 — 작을수록 먼저 시도.
     답이 1~2초로 빠른 경량(lite) 모델을 일반 flash보다 먼저, 그 안에서는 새 버전 먼저, pro는 맨 뒤. */
  function geminiModelRank(name) {
    var n = String(name || '').replace(/^models\//, '').toLowerCase();
    if (!n || n.indexOf('gemini') < 0) return -1;
    if (GEMINI_MODEL_SKIP.some(function (w) { return n.indexOf(w) >= 0; })) return -1;
    if (!/flash|lite|pro/.test(n)) return -1;
    /* lite는 thinking 지연 없이 빨리 답해요 — 0번대(lite) → 100번대(flash) → 200번대(pro) */
    var lite = n.indexOf('lite') >= 0;
    var base = lite ? 0 : 100;
    /* 같은 종류라면 새 세대 먼저 */
    if (n.indexOf('3.6-flash') >= 0) return base + 10;
    if (n.indexOf('3.5-flash') >= 0) return base + 20;
    if (n.indexOf('3.1-flash') >= 0) return base + 30;
    if (n.indexOf('3-flash') >= 0 || n.indexOf('3.0-flash') >= 0) return base + 40;
    if (n.indexOf('2.5-flash') >= 0) return base + 50;
    if (n.indexOf('2.0-flash') >= 0) return base + 60;
    if (n.indexOf('flash-lite-latest') >= 0) return base + 70;
    if (n.indexOf('flash-latest') >= 0) return base + 80;
    if (n.indexOf('flash') >= 0) return base + 90;
    if (n.indexOf('lite') >= 0) return 95;
    if (n.indexOf('pro') >= 0) return 200;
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

  /* 저장한 키로 가벼운 확인 호출을 해 봐요 (사용량 카운터에는 넣지 않음) */
  function checkGeminiKey() {
    var key = getGeminiKey();
    if (!key) { geminiCheck = { state: '', text: '' }; refreshAI(); return; }
    geminiCheck = { state: 'wait', text: '' };
    refreshAI();
    /* 1) 이 키로 쓸 수 있는 모델을 먼저 물어보고  2) 그중 첫 모델로 연결 확인 */
    return discoverGeminiModels(key).then(function () {
      return callGemini('연결 확인용이야. 아주 짧게 한 마디만 해.', [], '연결 확인', { quiet: true, _found: true });
    }).then(function () {
      geminiCheck = { state: 'ok', text: '구글 연결 확인됨 · ' + (geminiModelUsed ? geminiModelUsed + ' 모델로 ' : '') + '바로 대화할 수 있어요' };
      refreshAI();
      toast('제미나이 연결 확인됐어요 ✓');
    }).catch(function (err) {
      geminiCheck = { state: 'fail', text: geminiErrorText(err) };
      refreshAI();
      toast('키 확인 실패 · ' + geminiErrorText(err));
    });
  }

  /* 사용할 모델 목록은 discoverGeminiModels가 찾은 것으로 바뀔 수 있어요 */
  function callGemini(systemText, history, userText, opts) {
    var key = getGeminiKey();
    if (!key) return Promise.reject(new Error('no-key'));
    opts = opts || {};
    return callGeminiRun(key, systemText, history, userText, opts).catch(function (err) {
      /* 404는 "이 모델이 지금 없음" — 아직 목록을 안 받았으면 실제 모델을 찾아 한 번 더 */
      var missing = err && (err.status === 404 || err.code === 'NOT_FOUND');
      if (!missing || opts._found) throw err;
      return discoverGeminiModels(key).then(function (list) {
        if (!list || !list.length) throw err;
        var again = {};
        for (var k in opts) { if (Object.prototype.hasOwnProperty.call(opts, k)) again[k] = opts[k]; }
        again._found = true;
        return callGeminiRun(key, systemText, history, userText, again);
      });
    });
  }

  function callGeminiRun(key, systemText, history, userText, opts) {
    opts = opts || {};
    var contents = (history || []).slice(-8).map(function (m) {
      return { role: m.role === 'model' ? 'model' : 'user', parts: [{ text: String(m.text || '') }] };
    });
    contents.push({ role: 'user', parts: [{ text: String(userText || '') }] });
    var payload = {
      systemInstruction: { parts: [{ text: String(systemText || '') }] },
      contents: contents,
      /* 답변은 260자 이내라 300토큰이면 충분해요 — 짧을수록 빨리 끝나요 */
      generationConfig: { temperature: 0.95, topP: 0.95, maxOutputTokens: 300 }
    };
    var body = JSON.stringify(payload);
    var lastErr = null;
    var studioErr = null; /* AI Studio가 준 원래 에러 — Vertex 에러로 덮어쓰지 않아요 */

    /* mode 'header'면 x-goog-api-key 하나만, 'query'면 주소의 ?key= 하나만 */
    function post(url, mode) {
      var headers = { 'Content-Type': 'application/json' };
      if (mode === 'header') headers['x-goog-api-key'] = key;
      if (!opts.quiet) bumpCall();
      return fetch(url, { method: 'POST', headers: headers, body: body }).then(function (res) {
        if (!res.ok) {
          return geminiResponseError(res).then(function (err) { throw err; });
        }
        return res.json();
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
    function postKeyOnly(url, urlQuery) {
      return post(url, 'header').catch(function (err) {
        lastErr = err;
        /* 한도 초과(429)·서버 오류(5xx)는 키 방식 문제가 아니라 쿼리로 다시 해도 같아요 */
        if (err && (err.status === 429 || err.status >= 500)) throw err;
        return post(urlQuery, 'query');
      });
    }

    /* 한 모델을 AI Studio → (키·권한 문제면) Vertex Express 순서로 시도하고, 안 되면 다음 모델 */
    function tryModel(i, stage) {
      var models = geminiActiveModels.length ? geminiActiveModels : GEMINI_MODELS;
      if (i >= models.length) return Promise.reject(studioErr || lastErr || new Error('all-failed'));
      var model = models[i];
      var ep = geminiEndpoints(model, key);
      var okReply = function (json) { geminiModelUsed = model; return readReply(json); };

      if (stage === 'vertex') {
        return postKeyOnly(ep.vertex, ep.vertexQuery).then(okReply).catch(function (err) {
          lastErr = err;
          /* Vertex까지 실패해도 화면에는 AI Studio가 준 원래 에러를 보여 줘요 */
          if (studioErr) throw studioErr;
          return tryModel(i + 1, 'studio');
        });
      }

      return postKeyOnly(ep.studio, ep.studioQuery).then(okReply).catch(function (err) {
        lastErr = err;
        studioErr = err;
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

  function botChats(id) {
    if (!state.botChats[id]) state.botChats[id] = [];
    return state.botChats[id];
  }

  function botChatHtml(bot) {
    var list = botChats(bot.id).slice(-8);
    if (!list.length) return '<p class="chat-empty">' + esc(bot.name) + '에게 말을 걸어 봐요.</p>';
    return list.map(function (m) {
      var mine = m.role === 'user';
      return '<div class="chat-msg' + (mine ? ' user' : ' model') + (m.error ? ' error' : '') + '">'
        + '<span class="chat-who">' + (mine ? '나' : esc(bot.name)) + '</span>'
        + '<p>' + esc(m.text) + '</p></div>';
    }).join('');
  }

  function renderBotChat(id) {
    var el = $('#chat-' + id);
    if (el) {
      el.innerHTML = botChatHtml(botById(id));
      el.scrollTop = el.scrollHeight;
    }
    var c = $('#aicount-' + id);
    if (c) c.textContent = '오늘 ' + Number(usageToday().calls || 0) + '회';
  }

  function askBotAI(bot, text) {
    var chats = botChats(bot.id);
    var history = chats.slice(-8);
    chats.push({ role: 'user', text: text });
    bumpBot(bot.id);
    save();
    renderBotChat(bot.id);
    botSay(bot.id, '잠깐만, 생각 중…', 30000);
    callGemini(botSystemPrompt(bot), history, text).then(function (reply) {
      chats.push({ role: 'model', text: reply });
      save();
      renderBotChat(bot.id);
      botSay(bot.id, reply, 9000);
    }).catch(function (err) {
      var msg = '제미나이에 연결하지 못했어요 · ' + geminiErrorText(err)
        + '\n🔑 키 관리에서 다시 확인하거나, 아래 복사 버튼으로 피클에게 보내 주세요.';
      chats.push({ role: 'model', text: msg, error: true });
      save();
      renderBotChat(bot.id);
      botSay(bot.id, msg, 9000);
    });
  }

  /* ---- 정원 회의: 다섯 방울 + 피자가 실시간으로 답한다 ---- */
  var MEETING_VOTES = { '찬성': 'yes', '보류': 'hold', '반대': 'no', 'yes': 'yes', 'hold': 'hold', 'no': 'no' };

  function meetingMembers() {
    return BOTS.slice();
  }

  function meetingSystemPrompt(member) {
    return '너는 "파스텔 공주 성" 정원 회의에 참석한 ' + member.name + '야.\n'
      + '성격(' + (member.mbti || '') + '): ' + (member.prompt || '') + '\n'
      + '정원 식구: 핑크봇(1번 DAILY·ENTJ), 노랑봇(2번 BEAUTY·ESTJ), 그린봇(3번 WORK·INFJ), 피자(4번 WOW·ENFP), 보라봇(5번 NEW·INTP).'
      + '\n지금 상황: ' + roomContext('garden') + '\n'
      + '안건에 대해 네 성격대로 의견을 내고, 찬성·보류·반대 중 하나를 골라.\n'
      + '한국어 반말로 2~3문장, 300자 안쪽.\n'
      + '결과는 설명 없이 JSON 하나만 출력해: {"vote":"찬성","text":"의견"}';
  }

  function parseMeetingReply(raw) {
    var s = String(raw || '').replace(/```json/gi, '').replace(/```/g, '').trim();
    var a = s.indexOf('{');
    var b = s.lastIndexOf('}');
    if (a >= 0 && b > a) s = s.slice(a, b + 1);
    var vote = '찬성';
    var text = String(raw || '').trim();
    try {
      var o = JSON.parse(s);
      if (o && typeof o.text === 'string' && o.text.trim()) text = o.text.trim();
      if (o && o.vote) {
        var v = String(o.vote).trim();
        vote = v.indexOf('반대') >= 0 ? '반대' : (v.indexOf('보류') >= 0 ? '보류' : '찬성');
      }
    } catch (e) { /* JSON이 아니면 글 전체를 의견으로 */ }
    if (!text) text = '지금은 의견을 만들지 못했어요.';
    return { vote: vote, text: text.slice(0, 400) };
  }

  function runMeeting(agenda) {
    var members = meetingMembers();
    agenda.opinions = agenda.opinions || [];
    agenda.votes = agenda.votes || { yes: 0, hold: 0, no: 0 };
    agenda.meeting = { total: members.length, done: 0 };
    agenda.status = '회의 중';
    save();
    renderGarden();

    var i = 0;
    function next() {
      if (i >= members.length) {
        agenda.meeting = null;
        agenda.status = '회의 완료';
        save();
        renderGarden();
        toast('다섯 멤버의 회의가 끝났어요 🌿');
        return;
      }
      var m = members[i++];
      callGemini(meetingSystemPrompt(m), [], '안건: ' + agenda.title).then(function (reply) {
        var r = parseMeetingReply(reply);
        bumpBot(m.id);
        agenda.opinions.push({ bot: m.id, name: m.name, vote: r.vote, text: r.text });
        var key = MEETING_VOTES[r.vote] || 'yes';
        agenda.votes[key] = Number(agenda.votes[key] || 0) + 1;
      }).catch(function (err) {
        agenda.opinions.push({
          bot: m.id, name: m.name, vote: '보류',
          text: '제미나이에 연결하지 못해 의견을 만들지 못했어요 (' + geminiErrorText(err) + '). 피자에게 다시 물어봐 주세요.'
        });
        agenda.votes.hold = Number(agenda.votes.hold || 0) + 1;
      }).then(function () {
        agenda.meeting.done = agenda.opinions.length;
        save();
        renderGarden();
        window.setTimeout(next, 350);
      });
    }
    next();
  }

  function refreshAI() {
    renderBots();
    if (currentRoom === 'garden') renderGarden();
  }

  /* ---------------------------------------------------------
     12. 성 앞 정원
  --------------------------------------------------------- */
  function gardenData() {
    return (fortuneData && fortuneData.garden) || null;
  }

  function gardenBots() {
    var g = gardenData();
    var src = (g && g.bots) || [];
    if (!src.length) {
      return BOTS.map(function (b) {
        return { id: b.id, name: b.name, room: b.roomName, color: b.base, status: '대기 중', updated: '—', note: b.hello };
      });
    }
    return src;
  }

  function sampleAgendas() {
    var g = gardenData();
    return (g && g.agendas) || [];
  }

  function allAgendas() {
    return sampleAgendas().concat(state.gardenAgendas || []).filter(function (a) {
      return a && agendaAgeHours(a) <= 48;
    });
  }

  /* 작성 시각 기준 48시간이 지난 안건은 화면에서 자동으로 사라져요 */
  function agendaAgeHours(a) {
    var d = parseStamp(a && a.created);
    if (!d) return 0;
    return (Date.now() - d.getTime()) / 3600000;
  }

  /* 질문함(localStorage)에 남은 질문이 data.json 회의 결과와 같으면 빈 항목을 지워요 */
  function reconcileAgendas() {
    var sample = sampleAgendas();
    if (!sample.length || !state.gardenAgendas.length) return false;
    var seen = {};
    sample.forEach(function (a) {
      if (a && a.title) seen[normTitle(a.title)] = true;
    });
    var before = state.gardenAgendas.length;
    state.gardenAgendas = state.gardenAgendas.filter(function (a) {
      if (!a) return false;
      if (a.opinions && a.opinions.length) return true;
      return !seen[normTitle(a.title)];
    });
    return state.gardenAgendas.length !== before;
  }

  function agendaById(id) {
    var list = allAgendas();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function agendaVotes(a) {
    var base = a.votes || { yes: 0, hold: 0, no: 0 };
    var v = { yes: Number(base.yes || 0), hold: Number(base.hold || 0), no: Number(base.no || 0) };
    var mine = state.votes[a.id];
    if (mine === 'yes' || mine === 'hold' || mine === 'no') v[mine] += 1;
    return v;
  }

  function agendaCopyText(a) {
    var v = agendaVotes(a);
    return '[성 앞 정원 · 5마리 봇 회의 안건]\n'
      + '질문: "' + a.title + '"\n'
      + '지금 투표: 찬성 ' + v.yes + ' · 보류 ' + v.hold + ' · 반대 ' + v.no + '\n'
      + '→ 피클, 핑크봇·노랑봇·그린봇·피자·보라봇의 의견과 투표를 정리해서 data.json의 garden.agendas에 추가하고 정원 화면도 업데이트해 줘.';
  }

  function voteBar(v) {
    var total = v.yes + v.hold + v.no || 1;
    var py = Math.round((v.yes / total) * 100);
    var ph = Math.round((v.hold / total) * 100);
    var html = '<div class="vote-bar" aria-hidden="true">';
    if (py) html += '<span class="vb-yes" style="width:' + py + '%"></span>';
    if (ph) html += '<span class="vb-hold" style="width:' + ph + '%"></span>';
    var pn = 100 - py - ph;
    if (pn > 0) html += '<span class="vb-no" style="width:' + pn + '%"></span>';
    html += '</div>';
    html += '<div class="vote-counts">'
      + '<span class="vc yes">찬성 <b>' + v.yes + '</b></span>'
      + '<span class="vc hold">보류 <b>' + v.hold + '</b></span>'
      + '<span class="vc no">반대 <b>' + v.no + '</b></span>'
      + '</div>';
    return html;
  }

  function agendaCard(a) {
    var v = agendaVotes(a);
    var mine = state.votes[a.id] || '';
    var opinions = a.opinions || [];
    var html = '';
    html += '<div class="agenda" data-id="' + esc(a.id) + '">';
    html += '<div class="ag-head"><span class="ag-badge">회의 안건</span><span class="ag-time">' + esc(a.created || '') + '</span></div>';
    html += '<p class="ag-title">' + esc(a.title) + '</p>';
    html += '<div class="ag-sub">올린 사람 · ' + esc(a.author || '정원지기') + ' · ' + esc(a.status || '투표 중') + '</div>';
    if (a.meeting) {
      html += '<p class="ag-note meeting">🫧 다섯이 회의 중이에요… ' + (a.meeting.done || 0) + ' / ' + (a.meeting.total || 5) + '</p>';
    }
    html += voteBar(v);
    html += '<div class="vote-btns" role="group" aria-label="안건 투표">';
    ['yes', 'hold', 'no'].forEach(function (k) {
      var label = k === 'yes' ? '찬성' : (k === 'hold' ? '보류' : '반대');
      html += '<button class="vote-btn ' + k + (mine === k ? ' on' : '') + '" data-act="vote" data-agenda="' + esc(a.id) + '" data-vote="' + k + '" aria-pressed="' + (mine === k) + '">' + label + '</button>';
    });
    html += '</div>';
    if (opinions.length) {
      html += '<div class="opinions">';
      opinions.forEach(function (o) {
        var b = anyBot(o.bot);
        html += '<div class="op-row"><span class="op-dot" style="background:' + b.base + '"></span>'
          + '<div class="op-main"><span class="op-name">' + esc(o.name || b.name) + ' <i class="mbti tiny">' + esc(b.mbti || '') + '</i> <i class="op-vote ' + (o.vote === '찬성' ? 'yes' : (o.vote === '보류' ? 'hold' : 'no')) + '">' + esc(o.vote) + '</i></span>'
          + '<span class="op-text">' + esc(o.text) + '</span></div></div>';
      });
      html += '</div>';
    } else {
      html += '<p class="ag-note">아직 봇 의견이 없어요. 아래 복사 버튼으로 피클에게 보내면 다섯 봇의 의견이 채워져요.</p>';
    }
    html += '<button class="copy-btn wide" data-act="copy-agenda" data-id="' + esc(a.id) + '">피클에게 질문 보내서 봇 답변 업데이트하기</button>';
    html += '</div>';
    return html;
  }

  function renderGarden() {
    var body = $('#garden-body');
    if (!body) return;
    if (reconcileAgendas()) save();
    var g = gardenData();
    var bots = gardenBots();
    var agendas = allAgendas();
    var html = '';

    /* 회의 무대 */
    html += '<div class="garden-hero">';
    html += '<div class="gh-sun" aria-hidden="true"></div>';
    html += '<span class="gh-cloud gc1" aria-hidden="true"></span>';
    html += '<span class="gh-cloud gc2" aria-hidden="true"></span>';
    html += '<div class="gh-text"><span class="gh-kicker">성 앞 정원 · 5마리 회의</span>';
    html += '<h2 class="gh-title">오늘도 다섯이 모였어요</h2>';
    html += '<p class="gh-sub">' + esc((g && g.greeting) || '다섯 물방울이 성 앞 정원에 모였어요. 오늘의 안건을 올리면 봇들이 하나씩 의견을 보탭니다.') + '</p></div>';
    html += '<div class="garden-stage" role="img" aria-label="핑크·노랑·그린 물방울 봇과 연하늘색 ㅎ 모양 피자, 보라 물방울까지 다섯이 정원 탁자에 모여 통통 튀며 회의하는 모습">';
    bots.forEach(function (b, i) {
      var bot = botById(b.id);
      var art = bot.id === 'sky'
        ? pizzaSvg('garden')
        : dropletSvg({ id: bot.id, base: bot.base, light: bot.light }, 'garden' + i);
      html += '<span class="g-bot gb-' + (i + 1) + '">' + art + '</span>';
    });
    html += '<span class="g-table" aria-hidden="true"></span>';
    html += '<span class="g-cup c1" aria-hidden="true"></span>';
    html += '<span class="g-cup c2" aria-hidden="true"></span>';
    html += '<span class="g-talk" aria-hidden="true">안건 있어요?</span>';
    html += '<span class="g-flower f1" aria-hidden="true">✿</span>';
    html += '<span class="g-flower f2" aria-hidden="true">✿</span>';
    html += '<span class="g-flower f3" aria-hidden="true">✿</span>';
    html += '</div>';
    html += '</div>';

    /* 제미나이 연결 */
    html += aiKeyCard();

    /* 상태판 */
    html += '<h2 class="sec-title">비서 봇 상태판<small>마지막 갱신 ' + esc((g && g.updated) || '—') + ' · 오늘 제미나이 ' + Number(usageToday().calls || 0) + '회</small></h2>';
    html += '<ul class="list bot-board">';
    bots.forEach(function (b) {
      var status = b.status || '대기 중';
      var cls = status.indexOf('완료') >= 0 ? 'cool' : (status.indexOf('회의') >= 0 ? 'hot' : 'off');
      var meta = botById(b.id);
      html += '<li class="row bot-row">';
      html += '<span class="bd-dot" style="background:' + esc(b.color || '#ffb0c8') + '"></span>';
      html += '<div class="row-main"><span class="row-text">' + esc(b.name) + ' <i class="mbti">' + esc(meta.mbti || '') + '</i> <i class="bd-room">' + esc(b.room) + '</i></span>';
      if (b.note) html += '<span class="row-note">' + esc(b.note) + '</span>';
      html += '<span class="bd-time">마지막 갱신 ' + esc(b.updated || '—') + ' · <i class="usage-chip">오늘 대화 ' + usageFor(b.id) + '회</i></span></div>';
      html += '<span class="badge ' + cls + '">' + esc(status) + '</span>';
      html += '<button class="icon-btn" data-act="poke-bot-garden" data-bot="' + esc(b.id) + '" aria-label="' + esc(b.name) + ' 부르기">💬</button>';
      html += '</li>';
    });
    html += '</ul>';

    /* 회의 & 투표 */
    html += '<h2 class="sec-title">봇 회의 &amp; 투표<small>안건 ' + agendas.length + '건</small></h2>';
    html += '<div id="agenda-list">';
    if (!agendas.length) {
      html += '<div class="card"><p class="card-sub">아직 안건이 없어요. 아래에 첫 질문을 올려 보세요.</p></div>';
    }
    agendas.forEach(function (a) { html += agendaCard(a); });
    html += '</div>';

    /* 질문함 */
    html += '<form class="ask-card" id="garden-form">';
    html += '<label class="ask-label" for="ask-input">정원에 질문 · 안건 올리기</label>';
    html += '<textarea id="ask-input" maxlength="200" placeholder="예) 다음 주 루틴에 산책 체크도 넣을까?"></textarea>';
    html += '<div class="ask-actions"><span class="ask-hint">올리면 5마리 봇 회의 안건으로 등록돼요</span>';
    html += '<button class="ask-send" type="submit">안건 올리기</button></div>';
    html += '</form>';
    html += '<p class="data-note">안건과 투표는 이 기기에 저장돼요. 봇 의견은 복사 버튼으로 피클에게 보내면 채워집니다.</p>';

    body.innerHTML = html;
  }

  /* ---------------------------------------------------------
     13. 화면 이동
  --------------------------------------------------------- */
  function go(target, push) {
    var viewId = target === 'home' ? 'home' : (target === 'garden' ? 'garden' : 'room-' + target);
    var view = document.getElementById(viewId);
    if (!view) return;
    if (target === '3') renderWork();
    if (target === '4') renderWOW();
    if (target === '5') renderNew();
    if (target === 'garden') renderGarden();
    $all('.view').forEach(function (v) { v.classList.remove('active'); });
    view.classList.add('active');
    document.body.setAttribute('data-view', String(target));
    currentRoom = String(target);
    window.scrollTo(0, 0);
    if (push !== false) {
      var h = target === 'home' ? '#/' : (target === 'garden' ? '#/garden' : '#/room/' + target);
      try {
        if (window.location.hash !== h) window.history.pushState(null, '', h);
      } catch (e) { /* file:// 등 */ }
    }
  }

  function routeFromHash() {
    var h = window.location.hash || '';
    if (/^#\/garden$/.test(h)) { go('garden', false); return; }
    var m = h.match(/^#\/room\/([1-5])$/);
    if (m) go(m[1], false);
    else go('home', false);
  }

  /* ---------------------------------------------------------
     14. 편집 시트
  --------------------------------------------------------- */
  var sheet = $('#sheet');
  var sheetForm = $('#sheet-form');
  var sheetTitle = $('#sheet-title');
  var sheetBodyEl = $('#sheet-body');
  var sheetActions = $('#sheet-actions');
  var activeSheet = null;

  function fieldHtml(f) {
    if (f.type === 'check') {
      return '<div class="field check"><input type="checkbox" id="f-' + f.name + '" name="' + f.name + '"' +
        (f.value ? ' checked' : '') + '><label for="f-' + f.name + '">' + esc(f.label) + '</label></div>';
    }
    var inner = '';
    if (f.type === 'textarea') {
      inner = '<textarea name="' + f.name + '" placeholder="' + esc(f.placeholder || '') + '">' + esc(f.value) + '</textarea>';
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
    } else {
      inner = '<input type="text" name="' + f.name + '" value="' + esc(f.value) + '" placeholder="' + esc(f.placeholder || '') + '">';
    }
    var hint = f.hint ? '<div class="hint">' + esc(f.hint) + '</div>' : '';
    return '<div class="field"><label>' + esc(f.label) + '</label>' + inner + hint + '</div>';
  }

  function openSheet(opts) {
    activeSheet = opts;
    sheetTitle.textContent = opts.title || '수정';
    sheetBodyEl.innerHTML = (opts.fields || []).map(fieldHtml).join('');
    var buttons = '';
    if (opts.onDelete) buttons += '<button type="button" class="btn danger" data-act="sheet-delete">' + esc(opts.deleteLabel || '삭제') + '</button>';
    buttons += '<button type="button" class="btn ghost" data-act="close-sheet">취소</button>';
    buttons += '<button type="submit" class="btn primary">저장</button>';
    sheetActions.innerHTML = buttons;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(function () {
      var first = sheetBodyEl.querySelector('input, textarea, select');
      if (first) first.focus();
    }, 120);
  }

  function closeSheet() {
    sheet.hidden = true;
    activeSheet = null;
    document.body.style.overflow = '';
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
     16. 이벤트
  --------------------------------------------------------- */
  function rerender() {
    renderHome();
    renderRoom1();
    renderBeauty();
    if (currentRoom === '3') renderWork();
    if (currentRoom === '4') renderWOW();
    if (currentRoom === '5') renderNew();
    if (currentRoom === 'garden') renderGarden();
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
        go(el.getAttribute('data-to'));
        break;
      case 'close-sheet':
        closeSheet();
        break;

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
          title: '네모 칸 수정',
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

      /* ---- WORK: 타이머 · SNS · 문구 ---- */
      case 'timer-preset': {
        var mins = Number(el.getAttribute('data-min')) || 60;
        if (timerTick) { window.clearInterval(timerTick); timerTick = null; }
        timer.preset = mins;
        timer.remain = mins * 60;
        timer.running = false;
        timer.done = false;
        renderWork();
        break;
      }
      case 'timer-toggle': {
        if (timer.running) timerPause();
        else timerStart();
        renderWork();
        break;
      }
      case 'timer-reset': {
        if (timerTick) { window.clearInterval(timerTick); timerTick = null; }
        timer.remain = timerTotal();
        timer.running = false;
        timer.done = false;
        renderWork();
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
          fields: [
            { name: 'text', label: '문구', type: 'textarea', value: '', placeholder: '자주 쓰는 문구를 적어 두세요' }
          ],
          onSubmit: function (v) {
            if (!v.text.trim()) return;
            state.phrases.push({ id: uid('ph-'), text: v.text.trim() });
            save(); renderWork();
          }
        });
        break;
      }
      case 'edit-phrase': {
        var phrase = findById(state.phrases, id);
        if (!phrase) break;
        openSheet({
          title: '문구 수정',
          fields: [
            { name: 'text', label: '문구', type: 'textarea', value: phrase.text }
          ],
          onSubmit: function (v) {
            if (!v.text.trim()) return;
            phrase.text = v.text.trim();
            save(); renderWork();
          },
          onDelete: function () {
            state.phrases = state.phrases.filter(function (x) { return x.id !== phrase.id; });
            save(); renderWork();
          }
        });
        break;
      }
      case 'copy-phrase': {
        var ph = findById(state.phrases, id);
        if (ph) copyText(ph.text, '문구를 복사했어요 · 붙여 넣기만 하면 돼요');
        break;
      }

      /* ---- 제미나이 키 / 피자 ---- */
      case 'open-key':
        openKeySheet();
        break;
      case 'clear-key':
        if (window.confirm('제미나이 연결을 해제할까요?')) {
          clearGeminiKey();
          toast('제미나이 연결을 해제했어요');
          refreshAI();
        }
        break;
      case 'check-key':
        checkGeminiKey();
        break;
      case 'poke-pizza':
        break;

      case 'toggle-task': {
        var task = findById(state.tasks, id);
        if (!task) break;
        if (d.tasks[id]) delete d.tasks[id];
        else d.tasks[id] = true;
        save(); rerender();
        break;
      }
      case 'add-task': {
        openSheet({
          title: '할 일 추가',
          fields: [
            { name: 'text', label: '할 일', type: 'text', value: '', placeholder: '예) 저녁 9시 이후 물만 마시기' },
            { name: 'note', label: '메모 (선택)', type: 'text', value: '', placeholder: '작게 적어 둘 내용' }
          ],
          onSubmit: function (v) {
            if (!v.text.trim()) return;
            state.tasks.push({ id: uid('t-'), text: v.text.trim(), note: v.note.trim() });
            save(); rerender();
          }
        });
        break;
      }
      case 'edit-task': {
        var t = findById(state.tasks, id);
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
            state.tasks = state.tasks.filter(function (x) { return x.id !== t.id; });
            save(); rerender();
          }
        });
        break;
      }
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
        sp.done = !sp.done;
        save(); rerender();
        break;
      }
      case 'add-special':
      case 'edit-special': {
        var target = act === 'edit-special' ? findById(state.specials, id) : null;
        if (act === 'edit-special' && !target) break;
        openSheet({
          title: act === 'edit-special' ? '특별한 일정 수정' : '특별한 일정 추가',
          fields: [
            { name: 'title', label: '일정 이름', type: 'text', value: target ? target.title : '', placeholder: '예) 강아지들 구충제 먹이기' },
            { name: 'start', label: '시작일', type: 'date', value: target ? (target.start || '') : currentDay },
            { name: 'end', label: '끝나는 날 (선택)', type: 'date', value: target ? (target.end || '') : '' },
            { name: 'repeatMonths', label: '반복', type: 'select', value: target ? String(target.repeatMonths || 0) : '0', options: [
              { value: '0', label: '반복 없음' }, { value: '1', label: '1개월마다' }, { value: '2', label: '2개월마다' },
              { value: '3', label: '3개월마다' }, { value: '6', label: '6개월마다' }, { value: '12', label: '1년마다' }
            ] },
            { name: 'time', label: '시간 (선택)', type: 'time', value: target ? (target.time || '') : '' },
            { name: 'alarm', label: '알림 시각 (선택)', type: 'time', value: target ? (target.alarm || '') : '', hint: '예) 오후 4시 일정에 3:58 알림' },
            { name: 'note', label: '메모 (선택)', type: 'textarea', value: target ? (target.note || '') : '' }
          ],
          onSubmit: function (v) {
            if (!v.title.trim()) return;
            var data = {
              title: v.title.trim(), start: v.start, end: v.end || v.start,
              repeatMonths: Number(v.repeatMonths) || 0, time: v.time || '', alarm: v.alarm || '',
              note: v.note.trim()
            };
            if (target) {
              target.title = data.title; target.start = data.start; target.end = data.end;
              target.repeatMonths = data.repeatMonths; target.time = data.time; target.alarm = data.alarm;
              target.note = data.note;
            } else {
              state.specials.push({
                id: uid('s-'), title: data.title, start: data.start, end: data.end,
                repeatMonths: data.repeatMonths, time: data.time, alarm: data.alarm,
                note: data.note, done: false
              });
            }
            save(); rerender();
          },
          onDelete: target ? function () {
            state.specials = state.specials.filter(function (x) { return x.id !== target.id; });
            save(); rerender();
          } : null
        });
        break;
      }

      case 'tab':
        beautyTab = el.getAttribute('data-tab');
        renderBeauty();
        break;

      case 'toggle-aha': {
        var list = state.aha || (state.aha = []);
        var idx = list.indexOf(currentDay);
        if (idx >= 0) list.splice(idx, 1);
        else list.push(currentDay);
        save(); renderBeauty();
        break;
      }

      case 'add-step': {
        var sec = el.getAttribute('data-section');
        var label = sec === 'caution' ? '조심할 점' : '제품';
        openSheet({
          title: '단계 추가',
          fields: [
            { name: 'product', label: label, type: 'text', value: '' },
            { name: 'note', label: '메모 (선택)', type: 'text', value: '' }
          ],
          onSubmit: function (v) {
            if (!v.product.trim()) return;
            state.cosmetics[sec].push({ id: uid('c-'), product: v.product.trim(), note: v.note.trim() });
            save(); renderBeauty();
          }
        });
        break;
      }
      case 'edit-step': {
        var sec2 = el.getAttribute('data-section');
        var step = findById(state.cosmetics[sec2] || [], id);
        if (!step) break;
        openSheet({
          title: '단계 수정',
          fields: [
            { name: 'product', label: sec2 === 'caution' ? '조심할 점' : '제품', type: 'text', value: step.product },
            { name: 'note', label: '메모 (선택)', type: 'text', value: step.note || '' }
          ],
          onSubmit: function (v) {
            if (!v.product.trim()) return;
            step.product = v.product.trim();
            step.note = v.note.trim();
            save(); renderBeauty();
          },
          onDelete: function () {
            state.cosmetics[sec2] = state.cosmetics[sec2].filter(function (x) { return x.id !== step.id; });
            save(); renderBeauty();
          }
        });
        break;
      }

      case 'add-product': {
        openSheet({
          title: '화장품 추가',
          fields: [
            { name: 'name', label: '제품 이름', type: 'text', value: '' },
            { name: 'role', label: '종류 (선택)', type: 'text', value: '', placeholder: '예) 크림·수분' }
          ],
          onSubmit: function (v) {
            if (!v.name.trim()) return;
            state.products.push({ id: uid('p-'), name: v.name.trim(), role: v.role.trim() });
            save(); renderBeauty();
          }
        });
        break;
      }
      case 'edit-product': {
        var p = findById(state.products, id);
        if (!p) break;
        openSheet({
          title: '화장품 수정',
          fields: [
            { name: 'name', label: '제품 이름', type: 'text', value: p.name },
            { name: 'role', label: '종류 (선택)', type: 'text', value: p.role || '' }
          ],
          onSubmit: function (v) {
            if (!v.name.trim()) return;
            p.name = v.name.trim();
            p.role = v.role.trim();
            save(); renderBeauty();
          },
          onDelete: function () {
            state.products = state.products.filter(function (x) { return x.id !== p.id; });
            save(); renderBeauty();
          }
        });
        break;
      }

      case 'next-quote': {
        var total = (fortuneData && fortuneData.quotes) ? fortuneData.quotes.length : 0;
        var cur = state.quoteIndex;
        if (cur < 0 || cur >= total) cur = dayOfYear(new Date()) % Math.max(1, total);
        state.quoteIndex = total ? (cur + 1) % total : 0;
        save();
        if (currentRoom === '4') renderWOW();
        break;
      }
      case 'reload-fortune':
        loadFortune(true);
        break;

      case 'poke-bot': {
        var bot = botById(el.getAttribute('data-bot'));
        el.classList.remove('react');
        void el.offsetWidth;
        el.classList.add('react');
        window.setTimeout(function () { el.classList.remove('react'); }, 1000);
        botSay(bot.id, bot.lines[Math.floor(Math.random() * bot.lines.length)], 3600);
        break;
      }
      case 'copy-bot': {
        var bot2 = botById(el.getAttribute('data-bot'));
        var latest = botLogs(bot2.id)[0];
        if (!latest) { toast('먼저 시킬 일을 적어 주세요'); break; }
        copyText(botCopyText(bot2, latest.text));
        break;
      }
      case 'copy-log': {
        var bot3 = botById(el.getAttribute('data-bot'));
        var logId = el.getAttribute('data-log');
        var hit = null;
        botLogs(bot3.id).forEach(function (it) { if (it.id === logId) hit = it; });
        if (hit) copyText(botCopyText(bot3, hit.text));
        break;
      }
      case 'poke-bot-garden': {
        var b4 = botById(el.getAttribute('data-bot'));
        toast(b4.name + ': "' + b4.lines[0] + '"');
        break;
      }
      case 'copy-agenda': {
        var a = agendaById(el.getAttribute('data-id'));
        if (a) copyText(agendaCopyText(a));
        break;
      }
      case 'vote': {
        var agId = el.getAttribute('data-agenda');
        var vote = el.getAttribute('data-vote');
        if (state.votes[agId] === vote) delete state.votes[agId];
        else state.votes[agId] = vote;
        save(); renderGarden();
        break;
      }

      case 'sheet-delete': {
        if (!activeSheet || !activeSheet.onDelete) break;
        if (window.confirm('이 항목을 지울까요?')) {
          activeSheet.onDelete();
          closeSheet();
        }
        break;
      }
      default:
        break;
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form) return;
    var botId = form.getAttribute('data-bot');
    if (botId) {
      e.preventDefault();
      var input = form.querySelector('.bot-input');
      if (!input) return;
      var said = String(input.value || '').trim();
      if (!said) {
        botSay(botId, '할 말을 먼저 적어 주세요.', 3000);
        input.focus();
        return;
      }
      if (aiOn()) {
        input.value = '';
        askBotAI(botById(botId), said);
      } else {
        submitBot(botById(botId), input);
      }
      return;
    }
    if (form.id === 'ai-key-form') {
      e.preventDefault();
      var keyInput = $('#ai-key-input');
      var warnEl = $('#ai-key-warn');
      var problem = geminiKeyProblem(keyInput ? keyInput.value : '');
      if (problem) {
        if (warnEl) { warnEl.textContent = problem; warnEl.className = 'ai-keyhint warn'; }
        toast(problem);
        if (keyInput) keyInput.focus();
        return;
      }
      setGeminiKey(keyInput.value);
      geminiCheck = { state: '', text: '' };
      toast('제미나이 키를 연결했어요 · 이 폰에만 저장됐어요');
      refreshAI();
      checkGeminiKey();
      return;
    }
    if (form.id === 'garden-form') {
      e.preventDefault();
      var ta = $('#ask-input');
      var text = ta ? String(ta.value || '').trim() : '';
      if (!text) { toast('질문이나 안건을 적어 주세요'); if (ta) ta.focus(); return; }
      var sample = sampleAgendas();
      var dup = null;
      sample.concat(state.gardenAgendas || []).forEach(function (a) {
        if (a && normTitle(a.title) === normTitle(text)) dup = a;
      });
      if (dup) {
        var dupInSample = false;
        sample.forEach(function (a) { if (a && normTitle(a.title) === normTitle(text)) dupInSample = true; });
        if (dupInSample) {
          state.gardenAgendas = (state.gardenAgendas || []).filter(function (a) { return normTitle(a.title) !== normTitle(text); });
          save();
          renderGarden();
          toast('같은 안건이 이미 정원에 있어요 · 결과 카드로 모였어요');
        } else {
          if (ta) ta.value = '';
          toast('같은 안건이 이미 정원에 있어요');
        }
        return;
      }
      var agenda = {
        id: uid('ag-'), title: text, author: '정원지기', created: nowStamp(), status: '투표 중',
        votes: { yes: 0, hold: 0, no: 0 }, opinions: []
      };
      state.gardenAgendas.unshift(agenda);
      save();
      renderGarden();
      if (aiOn()) {
        toast('다섯 멤버를 회의에 부를게요 🫧');
        runMeeting(agenda);
      } else {
        toast('정원 회의 안건으로 올렸어요 🌿');
      }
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

  window.addEventListener('popstate', routeFromHash);

  /* ---------------------------------------------------------
     17. 자정 리셋 · 날짜 감시
  --------------------------------------------------------- */
  var midnightTimer = null;

  function checkDayChange() {
    var k = todayKey();
    if (k !== currentDay) {
      currentDay = k;
      day();
      save();
      rerender();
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
     18. PWA (설치 배너 없이, 브라우저 메뉴의 '홈 화면에 추가'로만 설치)
  --------------------------------------------------------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* 오프라인 캐시 없이 동작 */ });
    });
  }

  /* ---------------------------------------------------------
     19. 시작
  --------------------------------------------------------- */
  function init() {
    day();
    renderHome();
    renderRoom1();
    renderBeauty();
    renderWork();
    renderBots();
    renderGarden();
    loadFortune(false);
    scheduleMidnight();
    routeFromHash();
    if (timer.running) runTimerLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
