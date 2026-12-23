/* =========================================================
   케로홀딩스 · 케톡
   - 방 이름에 '홀딩스'가 들어간 방: 3D 아이소메트릭 회사 + 일간 보고서 결재 + 부서 서랍
   - 베로를 누르면 열리는 카톡 모양 창: 친구 / 채팅(개인톡 16 · 그룹톡 4)
   - 이 파일은 app.js 아래에서 불러오고, app.js 가 넘겨준 window.KH 로만 이어져요.
   ========================================================= */
(function () {
  'use strict';

  var K = window.KH;
  if (!K) return;

  /* ---------------------------------------------------------
     0. 부서 · 직원 · 도면 좌표
  --------------------------------------------------------- */
  var DEPT_ORDER = ['finance', 'beauty', 'dog', 'office', 'news', 'work', 'intern'];

  var DEPTS = {
    finance: { name: 'CALCULATE', zone: 'CALCULATE', color: '#f3d6b6', deep: '#c99a6a', floor: '#fdf0e1' },
    beauty: { name: 'BEAUTY', zone: 'BEAUTY', color: '#f5cad9', deep: '#c98ba2', floor: '#fff2f7' },
    daily: { name: 'DAILY', zone: 'DAILY', color: '#cfe4d2', deep: '#8fb595', floor: '#f2faf3' },
    dog: { name: '펫케어센터', zone: '펫케어센터', color: '#ecd9b7', deep: '#bf9c68', floor: '#fff9ee' },
    office: { name: '비서실', zone: '비서실', color: '#d8ddf5', deep: '#8a93c4', floor: '#f4f6ff' },
    /* WORK — 예전 탕비실 자리(도면 아래쪽 방)를 그대로 써요 */
    work: { name: 'WORK', zone: 'WORK', color: '#d6c7ee', deep: '#8273ab', floor: '#f7f4ff' },
    /* NEW — 2026-12-05 비서실 옆에 새로 생긴 뉴스·브리핑 담당 자리 */
    news: { name: 'NEW', zone: 'NEW', color: '#dfe3f7', deep: '#7b84b0', floor: '#f6f7ff' },
    /* 블로그 — 2026-12-06 오피스 위쪽 빈 자리에 새로 만든 글 담당 자리 */
    blog: { name: '블로그', zone: '블로그', color: '#d9ecf7', deep: '#6f9bb5', floor: '#f2fbff' },
    /* 인턴 — 2026-12-05 스터디 담당을 데일리에서 인턴 자리로 옮겼어요 */
    intern: { name: '인턴', zone: '인턴', color: '#f6ddc4', deep: '#c09466', floor: '#fff7ee' }
  };
  /* 옛 기본 이름 → 새 기본 이름 (사용자가 직접 바꾼 이름은 그대로 둬요) */
  var DEPT_OLD_DEFAULT = {
    finance: '재무실', beauty: '뷰티실', daily: '데일리실', dog: '댕댕이수첩', office: '', work: ''
  };
  /* 2026-12-04 부서 이름을 영문으로 바꾸기 전에 쓰던 기본 이름 → 지금 기본 이름
     (사용자가 직접 바꾼 이름은 건드리지 않도록 '딱 그 이름일 때만' 옮겨요) */
  var DEPT_OLD_NAMES = {
    finance: ['재무 부서', '재무부서'],
    beauty: ['뷰티 부서', '뷰티부서'],
    daily: ['데일리부서', '데일리 부서'],
    work: ['워크부서', '워크 부서']
  };

  /* 직급 — 비서실장 > 팀장 > 직원 · 신입 · 인턴. 뉴담당은 NEW 부서를 맡는 직책이에요. */
  var RANK_LEVEL = { '비서실장': 3, '팀장': 2, '뉴담당': 2, '직원': 1, '신입': 0, '인턴': 0 };

  var BOT_META = {
    ISTJ: { dept: 'finance', rank: '팀장', role: '재무 요약·결재' },
    ENTJ: { dept: 'finance', rank: '직원', role: '절약·소비 분석' },
    ISFJ: { dept: 'finance', rank: '직원', role: '고정지출·구독 관리' },
    /* 2026-12-05 — 소모품·만족도는 인턴으로 옮기고, 요약은 재무부팀장(마음이)이 맡아요 */
    ESTJ: { dept: 'intern', rank: '인턴', role: '소모품·쇼핑 우선순위' },
    ESFJ: { dept: 'intern', rank: '인턴', role: '구매 후 만족도' },
    ENFJ: { dept: 'beauty', rank: '팀장', role: '건강체크·인바디' },
    ESTP: { dept: 'beauty', rank: '직원', role: '맨몸 운동 PT' },
    ISFP: { dept: 'beauty', rank: '직원', role: '식단 관리' },
    /* 2026-12-05 — 데일리부서를 없애고 햇살이·별빛이는 인턴으로 옮겼어요 */
    ENFP: { dept: 'intern', rank: '인턴', role: '데일리 총괄' },
    INFP: { dept: 'intern', rank: '인턴', role: '일기' },
    INFJ: { dept: 'dog', rank: '팀장', role: '케로베로 주치의' },
    /* 2026-12-05 — 꿀팁 사원이 NEW 부서 뉴담당으로 옮겨 오늘의 특별 브리핑을 맡아요 */
    INTP: { dept: 'news', rank: '뉴담당', role: '오늘의 특별 브리핑·꿀팁' },
    ISTP: { dept: 'office', rank: '비서실장', role: '전체 점검·결재' },
    /* 2026-12-04 — 시스템 오류를 감시해 개인톡으로 보고하는 전담 인턴 */
    BUG: { dept: 'office', rank: '신입', role: '시스템 오류 감시' },
    ESFP: { dept: 'work', rank: '팀장', role: '워크 리스트' },
    ENTP: { dept: 'work', rank: '직원', role: '금액 집계' },
    /* 2026-12-05 — 뷰티 부서 화장품 담당 신입 (18번째 직원) */
    COCO: { dept: 'beauty', rank: '신입', role: '화장품 담당' },
    /* 2026-12-06 — 블로그 사원(포토)은 사용자가 지운 뒤라 기본 명단에서 빼요.
       쓰고 싶으면 '사원 추가'로 직접 채우면 그때 생겨요. */
    /* 2026-12-06 — 블로그 사원(포토)은 사용자가 지운 뒤라 기본 명단에서 빼요.
       쓰고 싶으면 '사원 추가'로 직접 채우면 그때 생겨요. */
    /* 2026-12-05 — 데일리의 스터디 담당을 인턴으로 옮겼어요 */
    INTJ: { dept: 'intern', rank: '인턴', role: '스터디' }
  };

  /* 부서별 직원 기본값 — 사용자가 '수정' 창에서 부서를 바꾸면 아래 배열을 다시 채워요 */
  var DEPT_MEMBERS_BASE = {
    finance: ['ISTJ', 'ENTJ', 'ISFJ'],
    beauty: ['ENFJ', 'ESTP', 'ISFP', 'COCO'],
    dog: ['INFJ'],
    office: ['ISTP', 'BUG'],
    news: ['INTP'],
    /* 인턴이던 두 마리를 그대로 워크부서로 옮겼어요 */
    work: ['ESFP', 'ENTP'],
    /* 2026-12-05 — 데일리(햇살이·별빛이)와 소모품·만족도(구름이·도담이)가 인턴으로 합류 */
    intern: ['ENFP', 'INFP', 'INTJ', 'ESTJ', 'ESFJ']
  };
  var DEPT_MEMBERS = {};
  Object.keys(DEPTS).forEach(function (k) { DEPT_MEMBERS[k] = []; });
  Object.keys(DEPT_MEMBERS_BASE).forEach(function (k) { DEPT_MEMBERS[k] = DEPT_MEMBERS_BASE[k].slice(); });
  /* 저장된 부서 변경(diy.botDepts)이 있으면 부서 배열을 다시 채워요 (같은 값이면 건너뛰어요) */
  var deptMemberSig = '';
  function ensureDeptMembers() {
    var d = null;
    try { d = K.diyState(); } catch (e) { d = null; }
    var map = (d && d.botDepts && typeof d.botDepts === 'object') ? d.botDepts : {};
    var extra = (d && d.customBots && typeof d.customBots === 'object') ? Object.keys(d.customBots) : [];
    var gone = (d && d.botGone && typeof d.botGone === 'object') ? Object.keys(d.botGone) : [];
    var keys = Object.keys(map).sort();
    var sig = keys.map(function (k) { return k + ':' + map[k]; }).join(',') + '|' + extra.join(',') + '|' + gone.join(',');
    if (sig === deptMemberSig) return;
    deptMemberSig = sig;
    Object.keys(DEPTS).forEach(function (k) { DEPT_MEMBERS[k] = []; });
    allCodes().forEach(function (code) {
      var dept = botDept(code);
      if (!DEPT_MEMBERS[dept]) DEPT_MEMBERS[dept] = [];
      DEPT_MEMBERS[dept].push(code);
    });
  }

  /* 단톡방 — 회사 · 부서별 4개 · 보고서방 · 투표 */
  var GROUP_KEYS = {
    company: 'g:company',
    finance: 'g:dept-finance',
    daily: 'g:dept-daily',
    beauty: 'g:dept-beauty',
    work: 'g:dept-work',
    report: 'g:daily',
    monthly: 'g:monthly',
    vote: 'g:vote'
  };
  var GROUPS = [
    { key: 'g:company', name: '회사 단톡방', icon: '🏢' },
    { key: 'g:dept-finance', name: '재무부서 단톡방', icon: '💰', dept: 'finance' },
    { key: 'g:dept-daily', name: '데일리부서 단톡방', icon: '📅', dept: 'daily' },
    { key: 'g:dept-beauty', name: '뷰티부서 단톡방', icon: '💗', dept: 'beauty' },
    { key: 'g:dept-work', name: '워크부서 단톡방', icon: '💼', dept: 'work' },
    { key: 'g:daily', name: '일간 보고서방', icon: '📋' },
    { key: 'g:monthly', name: '월간 보고서방', icon: '📊' },
    { key: 'g:vote', name: '실시간 투표집계', icon: '🗳' }
  ];
  function groupByKey(key) {
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].key === key) return GROUPS[i];
    return null;
  }

  function esc(s) { return K.esc(s == null ? '' : s); }
  function num(n, d) { var v = Number(n); return isFinite(v) ? v : (d || 0); }
  function f1(n) { return (Math.round(Number(n) * 10) / 10).toFixed(1); }
  function won(n) { return K.wonText(Math.round(Number(n) || 0)); }
  function nowMs() { return Date.now(); }

  function hm(ts) {
    var d = new Date(Number(ts) || Date.now());
    return K.pad2(d.getHours()) + ':' + K.pad2(d.getMinutes());
  }
  function fileTime(ts) {
    var d = parseDay(K.dayKey(new Date(Number(ts) || Date.now())));
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + hm(ts);
  }
  function parseDay(k) {
    var p = String(k || '').split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function weekdayOf(k) { return ['일', '월', '화', '수', '목', '금', '토'][parseDay(k).getDay()]; }

  /* 2026-12-17 — 없앤 냉장고(얼음이·냉장고 부서)가 이 기기에 남긴 흔적만 한 번 지워요.
     · 다른 직원·부서·대화 기록은 건드리지 않아요. */
  function fridgeGonePurge(h) {
    if (h.fridgeGoneV1) return;
    h.fridgeGoneV1 = true;
    var d = null;
    try { d = K.diyState(); } catch (e) { d = null; }
    if (d) {
      ['botNames', 'botLooks', 'botRanks', 'botDepts', 'botRoles', 'botNotes', 'botWings', 'customBots'].forEach(function (f) {
        if (d[f] && typeof d[f] === 'object' && !Array.isArray(d[f])) delete d[f].fridge_bot;
      });
      if (d.botGone && typeof d.botGone === 'object') delete d.botGone.fridge_bot;
      if (d.deletedBots && typeof d.deletedBots === 'object') delete d.deletedBots.fridge_bot;
    }
    if (h.depts && typeof h.depts === 'object') delete h.depts.life;
    if (Array.isArray(h.deptOrder)) h.deptOrder = h.deptOrder.filter(function (k) { return k !== 'life'; });
    if (h.botOrder && typeof h.botOrder === 'object') {
      delete h.botOrder.life;
      Object.keys(h.botOrder).forEach(function (k) {
        if (Array.isArray(h.botOrder[k])) {
          h.botOrder[k] = h.botOrder[k].filter(function (c) { return c !== 'fridge_bot'; });
        }
      });
    }
    if (h.chats) delete h.chats['b:fridge_bot'];
    if (h.unread) delete h.unread['b:fridge_bot'];
    if (h.readAt) delete h.readAt['b:fridge_bot'];
    if (h.talkSeed) delete h.talkSeed['b:fridge_bot'];
    if (h.talkSig) delete h.talkSig['b:fridge_bot'];
  }

  /* ---------------------------------------------------------
     1. 저장 모양
  --------------------------------------------------------- */
  function defHolding() {
    return {
      v: 1,
      depts: {
        finance: { name: 'CALCULATE' }, beauty: { name: 'BEAUTY' }, daily: { name: 'DAILY' },
        dog: { name: '펫케어센터' }, office: { name: '비서실' }, work: { name: 'WORK' },
        news: { name: 'NEW' }, blog: { name: '블로그' }
      },
      botOrder: {},
      deptOrder: [],
      reports: {},
      shop: { want: [], bought: [], consumables: [] },
      shopTab: 'want',
      inbody: [], meals: [], diary: [], study: [], workouts: {},
      dog: { checks: [], weights: [] },
      /* 워크부서 — 3번 방 리스트의 [금액] 기록과 연도별 아카이브 */
      work: { entries: [], years: {}, closedYears: {} },
      workBriefAt: '',
      chats: {}, unread: {}, readAt: {}, readAtMigrated: false, talkSeed: {},
      lastProactive: '', monthlyAt: '', votes: null,
      tipAt: '', tipText: '', trendDay: '', trendSeen: [], trendCount: 0, consPing: {}
    };
  }

  function H() {
    var s = K.state();
    if (!s.holding || typeof s.holding !== 'object') s.holding = defHolding();
    var h = s.holding;
    if (!h.depts || typeof h.depts !== 'object') h.depts = defHolding().depts;
    DEPT_ORDER.forEach(function (k) {
      if (!h.depts[k] || typeof h.depts[k] !== 'object') h.depts[k] = { name: DEPTS[k].name };
      if (typeof h.depts[k].name !== 'string' || !h.depts[k].name.trim()) h.depts[k].name = DEPTS[k].name;
      /* 옛 기본 이름은 새 기본 이름으로 옮겨요 (직접 고친 이름은 그대로) */
      if (DEPT_OLD_DEFAULT[k] && h.depts[k].name === DEPT_OLD_DEFAULT[k]) h.depts[k].name = DEPTS[k].name;
      if (DEPT_OLD_NAMES[k] && DEPT_OLD_NAMES[k].indexOf(h.depts[k].name) >= 0) h.depts[k].name = DEPTS[k].name;
    });
    /* 워크부서 기록 — 사용자가 이미 쌓은 값은 그대로 두고 모양만 맞춰요 */
    if (!h.work || typeof h.work !== 'object') h.work = { entries: [], years: {}, closedYears: {} };
    if (!Array.isArray(h.work.entries)) h.work.entries = [];
    h.work.entries = h.work.entries.filter(function (e) {
      return e && typeof e === 'object' && typeof e.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(String(e.day || ''));
    });
    /* 워크집계에서 ✕로 지운 항목 — 리스트에 남아 있어도 다시 집계하지 않아요 */
    if (!h.work.hiddenIds || typeof h.work.hiddenIds !== 'object' || Array.isArray(h.work.hiddenIds)) h.work.hiddenIds = {};
    if (!h.work.years || typeof h.work.years !== 'object') h.work.years = {};
    if (!h.work.closedYears || typeof h.work.closedYears !== 'object') h.work.closedYears = {};
    if (typeof h.workBriefAt !== 'string') h.workBriefAt = '';
    /* 2026-12-15 — 부서장 케톡 보고 · 버그봇 하루 점검은 날짜만 적어 둬요 */
    if (typeof h.beautyBriefAt !== 'string') h.beautyBriefAt = '';
    if (typeof h.financeBriefAt !== 'string') h.financeBriefAt = '';
    if (typeof h.bugBriefAt !== 'string') h.bugBriefAt = '';
    if (!h.reports || typeof h.reports !== 'object') h.reports = {};
    if (!h.shop || typeof h.shop !== 'object') h.shop = { want: [], bought: [], consumables: [] };
    if (!Array.isArray(h.shop.want)) h.shop.want = [];
    if (!Array.isArray(h.shop.bought)) h.shop.bought = [];
    /* 살 것 — 가격(원)은 없으면 0이에요 (예산 비교에 써요)
       1000개 넘게 쌓여도 빠르게: 이미 맞는 항목은 건드리지 않아요 */
    h.shop.want.forEach(function (w) {
      if (!w || typeof w !== 'object') return;
      if (typeof w.price === 'number' && isFinite(w.price) && w.price >= 0) return;
      var p = Math.round(Number(w.price));
      w.price = (isFinite(p) && p > 0) ? p : 0;
    });
    /* 소모품 — 이름 · 교체 주기(일) · 마지막 교체일 */
    if (!Array.isArray(h.shop.consumables)) h.shop.consumables = [];
    var consBad = false;
    h.shop.consumables.forEach(function (c) {
      if (consBad) return;
      if (!c || typeof c !== 'object' || !String(c.text || '').trim() || !c.id ||
        !isFinite(Number(c.cycle)) || Number(c.cycle) <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(String(c.last || ''))) consBad = true;
    });
    if (consBad) {
      h.shop.consumables = h.shop.consumables.filter(function (c) {
        return c && typeof c === 'object' && String(c.text || '').trim();
      }).map(function (c) {
        var cyc = Math.round(Number(c.cycle));
        var last = /^\d{4}-\d{2}-\d{2}$/.test(String(c.last || '')) ? String(c.last) : K.todayKey();
        return {
          id: c.id || K.uid('sc-'),
          text: String(c.text).replace(/\s+/g, ' ').trim().slice(0, 30),
          cycle: (isFinite(cyc) && cyc > 0 && cyc <= 3650) ? cyc : 30,
          last: last,
          at: num(c.at) || 0
        };
      });
    }
    if (['want', 'bought', 'cons'].indexOf(h.shopTab) < 0) h.shopTab = 'want';
    if (typeof h.tipAt !== 'string') h.tipAt = '';
    if (typeof h.tipText !== 'string') h.tipText = '';
    if (typeof h.trendDay !== 'string') h.trendDay = '';
    if (!Array.isArray(h.trendSeen)) h.trendSeen = [];
    if (typeof h.trendCount !== 'number') h.trendCount = 0;
    if (!h.consPing || typeof h.consPing !== 'object') h.consPing = {};
    /* 반려견 글감 추천 — 하루 1회 3개, 이력은 AI에게 제외 목록으로 넘겨요 */
    if (!h.dogIdeas || typeof h.dogIdeas !== 'object') h.dogIdeas = { day: '', items: [], seen: [] };
    if (!Array.isArray(h.dogIdeas.items)) h.dogIdeas.items = [];
    if (!Array.isArray(h.dogIdeas.seen)) h.dogIdeas.seen = [];
    if (!Array.isArray(h.repOrder)) h.repOrder = [];
    if (!h.periodOrder || typeof h.periodOrder !== 'object') h.periodOrder = {};
    if (!h.botOrder || typeof h.botOrder !== 'object') h.botOrder = {};
    ['inbody', 'meals', 'diary', 'study'].forEach(function (k) {
      if (!Array.isArray(h[k])) h[k] = [];
    });
    if (!h.workouts || typeof h.workouts !== 'object') h.workouts = {};
    if (!h.dog || typeof h.dog !== 'object') h.dog = { checks: [], weights: [] };
    if (!Array.isArray(h.dog.checks)) h.dog.checks = [];
    if (!Array.isArray(h.dog.weights)) h.dog.weights = [];
    /* 2026-12-04 — 케로·베로 체중을 따로 기록해요. 예전 한 마리 기록(kg)은 케로로 옮겨요 */
    if (h.dog.wv !== 2) {
      var dogBad = false;
      h.dog.weights = h.dog.weights.map(function (w) {
        if (!w || typeof w !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(String(w.date || ''))) { dogBad = true; return null; }
        var o = { date: String(w.date) };
        var k = (w.kero !== undefined && w.kero !== null) ? Number(w.kero) : (w.kg !== undefined && w.kg !== null ? Number(w.kg) : null);
        var b = (w.bero !== undefined && w.bero !== null) ? Number(w.bero) : null;
        if (isFinite(k) && k > 0 && k < 100) o.kero = Math.round(k * 100) / 100; else k = null;
        if (isFinite(b) && b > 0 && b < 100) o.bero = Math.round(b * 100) / 100; else b = null;
        if (k === null && b === null) { dogBad = true; return null; }
        return o;
      }).filter(Boolean);
      h.dog.wv = 2;
      if (dogBad) { /* 버린 기록은 그대로 두고 표시만 */ }
    }
    if (!h.chats || typeof h.chats !== 'object') h.chats = {};
    if (!h.unread || typeof h.unread !== 'object') h.unread = {};
    /* 2026-12-15 — 사용자가 직접 지운 사원의 부가 데이터는 한 번만 정리해요 */
    purgeGoneBots(h);
    /* 2026-12-17 — 없앤 냉장고(얼음이·냉장고 부서)가 남긴 흔적은 한 번만 정리해요 */
    fridgeGonePurge(h);
    if (typeof h.lastProactive !== 'string') h.lastProactive = '';
    if (typeof h.monthlyAt !== 'string') h.monthlyAt = '';
    if (!h.talkSeed || typeof h.talkSeed !== 'object') h.talkSeed = {};
    if (!h.talkSig || typeof h.talkSig !== 'object') h.talkSig = {};
    migrateTalkReset(h);
    purgeDiary(h);
    /* 식단은 최근 두 달(60일)치만 — 오래된 기록은 자동으로 지워요 (하루 한 번만 확인) */
    if (mealPurgeDay !== K.todayKey()) {
      mealPurgeDay = K.todayKey();
      purgeMeals(h);
    }
    /* 직원이 부서를 옮겼으면 부서 명단도 같이 맞춰요 */
    ensureDeptMembers();
    return h;
  }

  /* 2026-12-15 — 지운 사원(botGone)의 이름·외형·직급·부서·개인톡까지 정리해요.
     · botGone 목록 자체는 남겨서 그 사원이 기본 명단으로 다시 살아나지 않게 해요. */
  function purgeGoneBots(h) {
    var d = null;
    try { d = K.diyState(); } catch (e) { d = null; }
    if (!d) return;
    var gone = {};
    ['botGone', 'deletedBots'].forEach(function (f) {
      var m = d[f];
      if (!m || typeof m !== 'object') return;
      Object.keys(m).forEach(function (c) { if (c && m[c]) gone[c] = 1; });
    });
    var codes = Object.keys(gone).sort();
    /* 지운 사원 명단이 바뀔 때만 한 번씩 정리해요 */
    var sig = codes.join(',');
    if (h.gonePurgeSig === sig) return;
    h.gonePurgeSig = sig;
    if (!codes.length) return;
    ['botNames', 'botLooks', 'botRanks', 'botDepts', 'botRoles', 'botNotes', 'botWings', 'customBots'].forEach(function (f) {
      if (!d[f] || typeof d[f] !== 'object') return;
      codes.forEach(function (c) { delete d[f][c]; });
    });
    codes.forEach(function (c) {
      if (h.chats) delete h.chats['b:' + c];
      if (h.unread) delete h.unread['b:' + c];
      if (h.readAt) delete h.readAt['b:' + c];
      if (h.talkSeed) delete h.talkSeed['b:' + c];
      if (h.talkSig) delete h.talkSig['b:' + c];
    });
  }

  /* 2026-12-07 — 옛 MBTI 코드로 쌓인 단톡방 대화를 한 번만 비우고 오늘 대화로 새로 채워요
     · 개인톡(b:)·사용자가 고친 이름·부서·맡은 업무·지운 사원은 건드리지 않아요 */
  function migrateTalkReset(h) {
    if (h.talkReset20261207) return;
    h.talkReset20261207 = true;
    [GROUP_KEYS.company, GROUP_KEYS.finance, GROUP_KEYS.beauty, GROUP_KEYS.daily, GROUP_KEYS.work].forEach(function (key) {
      h.chats[key] = [];
      h.unread[key] = 0;
      if (!h.readAt || typeof h.readAt !== 'object') h.readAt = {};
      /* 새로 채울 오늘 대화가 안 읽음으로 잡히지 않게 지금 시각으로 맞춰 둬요 */
      h.readAt[key] = nowMs();
    });
    h.talkSeed = {};
    h.talkSig = {};
  }

  /* 일기는 작성일 기준 60일(두 달치)을 보관해요 */
  var DIARY_KEEP_DAYS = 60;
  function purgeDiary(h) {
    var cut = K.dayKey(K.addDays(new Date(), -DIARY_KEEP_DAYS));
    h.diary = h.diary.filter(function (d) { return d && d.date && d.date >= cut; });
  }

  /* 식단은 최근 두 달(오늘 포함 60일)치만 보관 — 그보다 오래된 끼니는 자동으로 지워요 */
  var MEAL_KEEP_DAYS = 60;
  var mealPurgeDay = '';
  function mealCutKey() { return K.dayKey(K.addDays(new Date(), -(MEAL_KEEP_DAYS - 1))); }
  function purgeMeals(h) {
    var cut = mealCutKey();
    h.meals = h.meals.filter(function (m) {
      return m && typeof m === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(String(m.date || '')) && String(m.date) >= cut;
    });
  }

  function deptName(key) { return H().depts[key].name; }
  function botName(code) { return K.botName(code); }
  /* 사용자가 새로 만든 사원(diy.customBots)도 같은 자리에서 씨요 */
  function customBots() {
    var d = null;
    try { d = K.diyState(); } catch (e) { d = null; }
    if (!d) return {};
    if (!d.customBots || typeof d.customBots !== 'object') d.customBots = {};
    return d.customBots;
  }
  function botGone() {
    var d = null;
    try { d = K.diyState(); } catch (e) { d = null; }
    if (!d) return {};
    if (!d.botGone || typeof d.botGone !== 'object') d.botGone = {};
    /* 예전 저장본이 deletedBots 로 적어 뒀으면 함께 읽어요 */
    if (d.deletedBots && typeof d.deletedBots === 'object') {
      Object.keys(d.deletedBots).forEach(function (k) { if (d.deletedBots[k]) d.botGone[k] = 1; });
    }
    return d.botGone;
  }
  function botMetaOf(code) {
    var c = customBots()[code];
    if (c) return { dept: c.dept || 'work', rank: c.rank || '사원', role: c.role || '' };
    if (BOT_META[code]) return BOT_META[code];
    /* 기본 명단에서 뺀 사원 — 이름·업무를 쓰는 곳은 있어도 친구 목록엔 안 나와요 */
    if (code === 'GLOW') return { dept: 'work', rank: '사원', role: '사진 → 텍스트 변환' };
    return null;
  }
  function botRole(code) { var mine = (K.botRoleMine && K.botRoleMine(code)) || ''; if (mine) return mine; var m = botMetaOf(code); return (m && m.role) || ''; }
  function botRank(code) {
    var custom = (K.botRankOf && K.botRankOf(code)) || '';
    if (custom) return custom;
    var m = botMetaOf(code);
    return (m && m.rank) || '직원';
  }
  function botLevel(code) { return num(RANK_LEVEL[botRank(code)], 1); }
  /* 부서 — 사용자가 '수정' 창에서 정한 부서(diy.botDepts)가 있으면 그것부터 */
  function botDept(code) {
    var d = null;
    try { d = K.diyState(); } catch (e) { d = null; }
    var v = (d && d.botDepts) ? d.botDepts[code] : '';
    if (v && DEPTS[v]) return v;
    var m = botMetaOf(code);
    return (m && m.dept) || 'work';
  }
  function botKeys(dept) { ensureDeptMembers(); return DEPT_MEMBERS[dept] || []; }
  function allCodes() {
    var gone = botGone();
    var list = Object.keys(BOT_META).concat(Object.keys(customBots()));
    var out = [];
    list.forEach(function (c) { if (c && !gone[c] && out.indexOf(c) < 0) out.push(c); });
    return out;
  }
  /* 이름 옆에 붙는 맡은 업무 — 직급은 쓰지 않아요 */
  function botRoleText(code) { return botRole(code); }

  /* 예전에 저장된 '[오늘 업무 브리핑 · 부서]' 머리말은 보여 줄 때 걷어내요 */
  function briefHeadless(text) {
    var t = String(text == null ? '' : text);
    return t.replace(/^\s*\[[^\]\n]*브리핑[^\]\n]*\]\s*/i, '');
  }
  /* 이름 밑 한 줄 — 마지막 채팅 내용 (머리말·줄바꿈 없이) */
  function lastPreviewOf(key) {
    var chat = chatOf(key, false);
    for (var i = chat.length - 1; i >= 0; i--) {
      var t = briefHeadless(chat[i] && chat[i].text).replace(/\s+/g, ' ').trim();
      if (t) return t;
    }
    return '';
  }

  /* ---------------------------------------------------------
     2-1. 말하는 사원 고르기 — 지금 부서와 맡은 업무를 보고 정해요
     · 부서를 옮긴 사원·지운 사원은 그 방에서 부르지 않아요
     · 데일리 자리는 2026-12-05 인턴 자리로 옮겨서, 데일리 부서에 사원이 없으면 인턴 사원이 봐요
  --------------------------------------------------------- */
  var DEPT_STAFF_ALIAS = { daily: 'intern' };
  function deptStaff(dept) {
    if (!dept || !DEPTS[dept]) return [];
    ensureDeptMembers();
    var gone = botGone();
    var pick = function (k) {
      return (DEPT_MEMBERS[k] || []).filter(function (c) { return c && !gone[c] && botDept(c) === k; });
    };
    var out = pick(dept);
    if (!out.length && DEPT_STAFF_ALIAS[dept]) out = pick(DEPT_STAFF_ALIAS[dept]);
    return out;
  }
  function allStaff() {
    var gone = botGone();
    return allCodes().filter(function (c) { return c && !gone[c]; });
  }
  /* 맡은 업무에 이 낱말이 들어 있으면 그 일을 맡은 사원이에요 */
  var LEAD_ROLE_WORDS = ['팀장', '총괄', '실장', '결재', '요약', '담당'];
  /* 몇 번째 낱말이 맞았는지 돌려줘요 — 앞에 쓴 낱말이 더 그 일다운 사원이에요 (없으면 -1)
     · 이름을 맡은 일처럼 쓰는 사원(예: '제목 및 첫 문단 작성')은 이름을 먼저 보고, 없으면 맡은 업무를 봐요 */
  function wordsRankIn(text, words) {
    if (!text || !words || !words.length) return -1;
    var s = String(text);
    for (var i = 0; i < words.length; i++) {
      if (words[i] && s.indexOf(words[i]) >= 0) return i;
    }
    return -1;
  }
  function roleHitRank(code, words) {
    if (!words || !words.length) return -1;
    var byName = wordsRankIn(botName(code), words);
    var byRole = wordsRankIn(botRole(code), words);
    if (byName < 0) return byRole;
    if (byRole < 0) return byName;
    /* 같으면 이름을 먼저 — WORK처럼 이름을 맡은 일로 쓰는 자리도 있어요 */
    return (byName <= byRole) ? byName : byRole;
  }
  function roleHits(code, words) { return roleHitRank(code, words) >= 0; }
  function leadOfStaff(staff) {
    var best = '', score = -1;
    (staff || []).forEach(function (c) {
      var s = botLevel(c) * 10 + (roleHits(c, LEAD_ROLE_WORDS) ? 1 : 0);
      if (s > score) { score = s; best = c; }
    });
    return best;
  }
  /* 말할 순서 — 맡은 업무가 가장 맞는 사원 → 말을 적게 한 사원 → 오래전에 말한 사원 */
  function pickTalker(staff, words, spoke) {
    staff = staff || [];
    if (!staff.length) return '';
    var seq = num(spoke && spoke.__seq);
    var used = function (c) {
      var v = spoke ? spoke[c] : 0;
      return (v && typeof v === 'object') ? v : { n: 0, at: 0 };
    };
    var pick = '', bestRank = 0, bestN = 0, bestAt = 0, i, c, r, u;
    for (i = 0; i < staff.length; i++) {
      c = staff[i];
      r = roleHitRank(c, words);
      if (r < 0) continue;
      u = used(c);
      if (!pick || r < bestRank || (r === bestRank && (u.n < bestN || (u.n === bestN && u.at < bestAt)))) {
        pick = c; bestRank = r; bestN = u.n; bestAt = u.at;
      }
    }
    if (!pick) {
      /* 맡은 일이 맞는 사원이 없으면 말을 적게 한 사원부터 돌아가며 */
      bestN = 0; bestAt = 0;
      for (i = 0; i < staff.length; i++) {
        c = staff[i];
        u = used(c);
        if (!pick || u.n < bestN || (u.n === bestN && u.at < bestAt)) { pick = c; bestN = u.n; bestAt = u.at; }
      }
    }
    if (!pick) pick = staff[0];
    if (spoke) {
      seq += 1;
      spoke.__seq = seq;
      spoke[pick] = { n: used(pick).n + 1, at: seq };
    }
    return pick;
  }
  /* 직급 배지는 없앴어요 (2026-12-07) */
  function rankBadge(code) { return ''; }
  function saveH() { K.save(); }
  /* 픽셀룸 자리처럼 바로 굳혀야 하는 저장 — Gist에도 1.5초 안에 올려요 */
  function saveLayout() { if (K.saveLayout) K.saveLayout(); else K.save(); }

  /* ---- 케로·베로 체중이 직전 기록보다 크게 변하면 주치의(INFJ)가 먼저 말을 걸어요 ---- */
  function dogWeightSnap() {
    var ws = H().dog.weights.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    var out = {};
    ws.forEach(function (w) {
      if (w.kero !== undefined && w.kero !== null && isFinite(Number(w.kero)) && Number(w.kero) > 0) out.kero = { kg: Number(w.kero), date: String(w.date || '') };
      if (w.bero !== undefined && w.bero !== null && isFinite(Number(w.bero)) && Number(w.bero) > 0) out.bero = { kg: Number(w.bero), date: String(w.date || '') };
    });
    return out;
  }
  function dogWeightAlert(before) {
    var after = dogWeightSnap();
    var h = H();
    if (!h.dog.wPing || typeof h.dog.wPing !== 'object') h.dog.wPing = {};
    var lines = [];
    ['kero', 'bero'].forEach(function (pet) {
      var cur = after[pet], prev = before ? before[pet] : null;
      if (!cur || !prev || !(prev.kg > 0)) return;
      if (cur.date === prev.date) return; /* 같은 기록을 고친 건 알리지 않아요 */
      var diff = Math.round((cur.kg - prev.kg) * 100) / 100;
      var pct = Math.abs(diff) / prev.kg * 100;
      if (!(Math.abs(diff) >= 0.3 || pct >= 5)) return;
      var key = pet + ':' + cur.date;
      if (h.dog.wPing[key]) return;
      h.dog.wPing[key] = true;
      var old = Object.keys(h.dog.wPing);
      var keep = K.dayKey(K.addDays(new Date(), -45));
      old.forEach(function (k2) { if (String(k2).split(':')[1] < keep) delete h.dog.wPing[k2]; });
      lines.push((pet === 'kero' ? '케로' : '베로') + ' ' + f1(prev.kg) + 'kg → ' + f1(cur.kg) + 'kg · '
        + (diff > 0 ? '+' : '-') + f1(Math.abs(diff)) + 'kg (' + Math.round(pct) + '%)');
    });
    if (!lines.length) return false;
    saveH();
    var doc = deptRoleCode('dog', ['주치의', '건강', '체중', '구충']);
    if (!doc) return false;
    return sendBotPing(doc, '체중이 확 변했어요\n' + lines.join('\n')
      + '\n\n밥·물·배변·활동량을 오늘 한 번 봐 주세요. 계속 이대로면 병원에 물어보는 게 좋아요.');
  }

  /* ---------------------------------------------------------
     2. 아바타 · 공통 조각
  --------------------------------------------------------- */
  function avatar(code, size) {
    var s = size || 30;
    var look = (K.lookOf ? K.lookOf(code) : 0) || 0;
    if (look) {
      return '<span class="kh-av kh-av-sprite" style="width:' + s + 'px;height:' + s + 'px">'
        + '<i class="kh-sprite" style="' + K.spriteStyle(look, s) + '"></i></span>';
    }
    var bot = K.mbtiBot(code);
    var t = K.tone(bot);
    return '<span class="kh-av" style="width:' + s + 'px;height:' + s + 'px;background:' + t.light + '">'
      + K.avatar(bot, 'kh' + code + s) + '</span>';
  }

  function deptOfName(key) { return H().depts[key].name; }

  /* ---------------------------------------------------------
     3. 일간 보고서
  --------------------------------------------------------- */
  var REPORT_DEPTS = ['finance', 'beauty', 'dog', 'work', 'office', 'news', 'blog', 'intern'];
  /* 오늘 보고서를 만들 부서 — 직원이 한 명도 없는 부서는 건너뛰어요 */
  function reportDeptsLive() {
    ensureDeptMembers();
    return REPORT_DEPTS.filter(function (k) { return (DEPT_MEMBERS[k] || []).length > 0; });
  }

  function ddayText(k) {
    if (!k) return '일정 없음';
    var n = K.diffDays(K.todayKey(), k);
    if (n === 0) return '오늘';
    if (n > 0) return 'D-' + n;
    return 'D+' + (-n);
  }

  /* 1번 방 D-DAY 칸 중 오늘 기준 가장 가까운 것부터 최대 n개 */
  function nearestDdays(n) {
    var t = K.todayKey();
    var out = [], seen = {};
    (K.state().ddays || []).forEach(function (dd) {
      if (!dd || !dd.title || !dd.date) return;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dd.date))) return;
      var gap = K.diffDays(t, dd.date);
      if (gap < 0) return;
      var key = String(dd.title) + '|' + String(dd.date);
      if (seen[key]) return;
      seen[key] = true;
      out.push({ title: String(dd.title), date: String(dd.date), gap: gap });
    });
    out.sort(function (a, b) { return a.gap - b.gap; });
    return out.slice(0, n || 3);
  }
  function ddayLine(x) { return x.title + ' ' + ddayText(x.date) + ' (' + K.md(x.date) + ')'; }

  /* ---- 소모품 · 위시 예산 계산 ---- */
  function consNextDate(c) {
    var cycle = num(c.cycle, 30);
    return K.dayKey(K.addDays(parseDay(c.last || K.todayKey()), cycle));
  }
  function consDday(c) {
    return K.diffDays(K.todayKey(), consNextDate(c));
  }
  function consDdayText(c) {
    var n = consDday(c);
    if (n === 0) return '오늘 교체';
    return n > 0 ? 'D-' + n : 'D+' + (-n) + ' 지남';
  }
  /* 교체가 임박(D-3)했거나 지난 소모품 — 급한 순서대로 */
  function consDueList() {
    return H().shop.consumables.slice()
      .map(function (c) { return { c: c, n: consDday(c) }; })
      .filter(function (x) { return x.n <= 3; })
      .sort(function (a, b) { return a.n - b.n; });
  }
  /* 이번 달 예산 — 가계부의 한 달 예산(없으면 수입)에서 지출을 뺀 남은 돈 */
  function monthBudget() {
    var ym = K.todayKey().slice(0, 7);
    var sum = K.ledgerSum(ym);
    var base = K.ledgerBudgetOf() || sum.income;
    return {
      ym: ym, base: base, expense: sum.expense,
      left: base > 0 ? base - sum.expense : 0,
      has: base > 0
    };
  }
  /* 위시 하나가 이번 달 남은 예산으로 살 수 있는지 */
  function wishVerdict(price) {
    var b = monthBudget();
    var p = Math.round(Number(price) || 0);
    if (!p) return { kind: 'none', text: '가격 미정', sub: '가격을 넣으면 예산과 비교해 드려요' };
    if (!b.has) return { kind: 'unknown', text: '예산 미설정', sub: '가계부에서 이번 달 예산을 정하면 비교돼요' };
    if (p <= b.left) return { kind: 'ok', text: '지금 사도 여유 있어요', sub: '남은 예산 ' + won(b.left) + ' 중 ' + won(p) };
    return { kind: 'over', text: '다음 달 추천', sub: '남은 예산 ' + won(b.left) + '보다 ' + won(p - b.left) + ' 커요' };
  }

  function latestInbody() {
    var list = H().inbody.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    return list.length ? list[list.length - 1] : null;
  }
  function prevInbody(cur) {
    var list = H().inbody.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    for (var i = list.length - 1; i >= 0; i--) {
      if (!cur || list[i].date < cur.date) return list[i];
    }
    return null;
  }

  /* 비서실장 종합 감사 — 결재·연동·미완료를 한 번에 훑어요 */
  function auditLines() {
    var t = K.todayKey();
    var h = H();
    var out = [];
    var reps = h.reports[t] || {};
    var depts = ['finance', 'beauty', 'intern', 'dog', 'work'];
    var ok = 0, wait = 0, redo = 0, miss = [];
    depts.forEach(function (d) {
      var r = reps[d];
      if (!r) { miss.push(deptName(d)); return; }
      if (r.status === 'ok') ok++;
      else { wait++; if (num(r.v) > 1) redo++; }
    });
    out.push('결재 ' + ok + '/' + depts.length + ' 승인 · 대기 ' + wait + (redo ? ' · 재보고 ' + redo : ''));
    if (miss.length) out.push('보고 누락: ' + miss.join(', '));

    var tasks = K.state().tasks || [];
    var dd = (K.state().days || {})[t] || {};
    var done = tasks.filter(function (x) { return dd.tasks && dd.tasks[x.id]; }).length;
    var diary = h.diary.some(function (e) { return e.date === t; });
    var ib = latestInbody();
    out.push('연동 점검 — 할 일 ' + done + '/' + tasks.length
      + ' · 일기 ' + (diary ? 'O' : 'X')
      + ' · 인바디 ' + (ib ? 'O' : 'X')
      + ' · 식단 ' + (h.meals.some(function (m) { return m.date === t; }) ? 'O' : 'X')
      + ' · 건강 체크 ' + (h.dog.checks.some(function (c) { return c.date === t; }) ? 'O' : 'X'));

    /* 챌린지 목표 달성률 — 팀장들이 같은 숫자를 보고 움직이게 */
    var chn = challengeSnapshot();
    if (chn.has) {
      var missCh = chn.items.filter(function (x) { return x.state !== 'ok'; }).length;
      out.push('챌린지 오늘 ' + chn.todayOk + '/' + (chn.todayAll || chn.items.length) + ' 성공 · 이번 주 ' + (chn.weekPct || 0) + '%'
        + (missCh ? ' · 아직 안 한 목표 ' + missCh + '개' : ' · 오늘 목표는 다 채웠어요'));
    } else {
      out.push('챌린지 목표가 아직 없어요 — 챌린지 방에 목표를 적으면 여기서 같이 보겠습니다');
    }
    /* 목표 체중 진행률 */
    var cw = curWeightKg(), gw = goalWeightKg();
    if (gw && cw) {
      var leftKg = Math.round((cw.kg - gw) * 10) / 10;
      out.push(leftKg > 0
        ? ('목표 체중 ' + f1(gw) + 'kg까지 ' + f1(leftKg) + 'kg 남았어요 (현재 ' + f1(cw.kg) + 'kg)')
        : ('목표 체중 ' + f1(gw) + 'kg 달성 (현재 ' + f1(cw.kg) + 'kg) — 이제 유지 단계예요'));
    } else if (gw) {
      out.push('목표 체중 ' + f1(gw) + 'kg · 2번 방에 오늘 체중을 적으면 진행률을 계산해 드려요');
    } else {
      out.push('목표 체중이 비어 있어요 — 2번 방 체중 칸에서 정해 주세요');
    }
    /* 부서별 기록 여부 + 저장·동기화 */
    out.push('부서 기록 — ' + deptDataText());
    var gs = null;
    try { gs = K.gistStatus ? K.gistStatus() : null; } catch (e) { gs = null; }
    var gAt = (gs && gs.at) ? new Date(gs.at).getTime() : 0;
    out.push('저장·동기화 — ' + (gs && gs.on
      ? ('Gist 연결됨' + (gAt ? ' · 마지막 ' + hm(gAt) : '') + (gs.state === 'fail' ? ' · 마지막 시도 실패' : ''))
      : '이 기기에만 저장 중 (Gist 미연결)'));
    /* 오류 감시 인턴 보고 */
    var bt = bugTodayCount();
    out.push('오류 감시 — ' + (bt ? ('오늘 ' + bt + '건 보고됨 · ' + botName('BUG') + ' 개인톡 확인') : '오늘 0건 · 이상 없음'));

    var todo = [];
    if (!K.ledgerBudgetOf()) todo.push('이번 달 예산 미설정');
    var want = h.shop.want.length;
    if (want) todo.push('살 것 ' + want + '개 주문 전');
    var dw = K.dewormNextKey();
    if (dw && K.diffDays(t, dw) >= 0 && K.diffDays(t, dw) <= 3) todo.push('구충 ' + ddayText(dw));
    if (miss.length) todo.push('보고 누락 ' + miss.length + '건');
    out.push(todo.length ? '확인 필요: ' + todo.join(' · ') : '확인할 미완료 항목은 없어요');

    var size = 0;
    try { size = JSON.stringify(K.state()).length; } catch (e) { size = 0; }
    out.push('저장 상태 ' + Math.round(size / 1024) + 'KB · AI ' + (K.aiOn() ? '연결됨' : '미연결'));
    out.push('부서 한 줄 — ' + teamLeadNotes());
    out.push(wait ? '총평: 결재 대기 ' + wait + '건부터 확인하겠습니다' : '총평: 오늘 결재는 모두 끝났습니다');
    return out;
  }

  /* 부서별로 오늘 기록이 있는지 한 줄로 */
  function deptDataText() {
    var t = K.todayKey(), h = H();
    var ym = t.slice(0, 7);
    var fin = K.ledgerItemsOf(ym).some(function (it) { return it.date === t; });
    return [
      '재무 ' + (fin ? 'O' : 'X'),
      '뷰티 ' + (h.meals.some(function (m) { return m.date === t; }) ? 'O' : 'X'),
      '데일리 ' + (h.diary.some(function (e) { return e.date === t; }) ? 'O' : 'X'),
      '펫케어 ' + (h.dog.checks.some(function (c) { return c.date === t; }) || h.dog.weights.some(function (w) { return w.date === t; }) ? 'O' : 'X'),
      '워크 ' + ((K.state().workList || []).some(function (it) { return it && it.due === t; }) ? 'O' : 'X')
    ].join(' · ');
  }

  /* 비서실장이 각 팀장에게 넘기는 한 줄 */
  function teamLeadNotes() {
    var d = dietToday();
    var notes = [];
    notes.push('재무는 남은 예산부터');
    notes.push('뷰티는 ' + (d.n ? ('오늘 ' + kcalText(d.kcal) + 'kcal 기준으로 식단·운동 맞추기') : '식단 기록부터 채우기'));
    notes.push('데일리는 남은 할 일');
    notes.push('펫케어는 케로·베로 체중');
    notes.push('워크는 오늘 기한 리스트');
    return notes.join(' · ');
  }

  /* 부서 보고서 맨 위에 붙는 전체 점검 한 줄 */
  function secretaryNote(dept) {
    var t = K.todayKey(), h = H();
    if (dept === 'finance') {
      var ym2 = t.slice(0, 7);
      var sum3 = K.ledgerSum(ym2);
      var budget2 = K.ledgerBudgetOf() || sum3.income;
      return '전체 점검: ' + (budget2 ? '이번 달 예산의 ' + Math.round(sum3.expense / budget2 * 100) + '% 사용' : '예산 미설정')
        + ' · 살 것 ' + h.shop.want.length + '개'
        + (debtOpenList().length ? ' · 미납·채무 ' + debtOpenList().length + '건' : '');
    }
    if (dept === 'beauty') {
      var d = dietToday();
      return '전체 점검: 오늘 식단 ' + (d.n ? (d.n + '끼 · ' + kcalText(d.kcal) + 'kcal') : '기록 없음')
        + ' · 수면 ' + (sleepLastNightMin() ? sleepDur(sleepLastNightMin()) : '기록 없음') + ' · 인바디 ' + (latestInbody() ? 'O' : 'X');
    }
    if (dept === 'daily') {
      var dd = (K.state().days || {})[t] || {};
      var tasks = K.state().tasks || [];
      var done = tasks.filter(function (x) { return dd.tasks && dd.tasks[x.id]; }).length;
      return '전체 점검: 할 일 ' + done + '/' + tasks.length + ' · 일기 ' + (h.diary.some(function (e) { return e.date === t; }) ? 'O' : 'X');
    }
    if (dept === 'dog') {
      return '전체 점검: ' + dogWeightLine('kero') + ' / ' + dogWeightLine('bero')
        + ' · 건강 체크 ' + (h.dog.checks.some(function (c) { return c.date === t; }) ? 'O' : 'X');
    }
    if (dept === 'work') {
      var wd = workDayList();
      var wt = workTotals();
      return '전체 점검: 오늘 리스트 ' + wd.todayDone.length + '/' + wd.today.length + ' · 오늘 금액 ' + won(wt.day);
    }
    if (dept === 'office') {
      var reps = h.reports[t] || {};
      var wait = 0;
      REPORT_DEPTS.forEach(function (k) { if (k !== 'office' && reps[k] && reps[k].status !== 'ok') wait++; });
      return '전체 점검: 결재 대기 ' + wait + '건 · 오류 ' + bugTodayCount() + '건';
    }
    if (dept === 'news') {
      var nb = newRoomBrief();
      return '전체 점검: 헤드라인 ' + nb.national.length + '건 · 부산 ' + nb.busan.length + '건'
        + (nb.weather ? ' · 날씨 ' + nb.weather : '') + ' · 브리핑 ' + (h.tipAt === t ? 'O' : 'X');
    }
    if (dept === 'blog') {
      var dsns = (K.diyState().sns || {});
      return '전체 점검: 블로그 담당 칸 · 오늘 글 ' + (dsns.blog ? 'O' : 'X');
    }
    if (dept === 'intern') {
      var nd = nearestDdays(3);
      return '전체 점검: ' + (nd.length ? ('가까운 D-DAY ' + nd.length + '건 · ' + nd[0].title + ' ' + ddayText(nd[0].date)) : '가까운 D-DAY 없음');
    }
    return '전체 점검: 확인했어요';
  }

  /* 부서 보고서에서 단톡방에 공유할 앞부분만 */
  function deptReportSummary(dept) {
    try {
      var r = buildReport(dept, 1);
      var lines = (r.lines || []).filter(function (l) { return l.indexOf('부서 정리') < 0; });
      return lines.slice(0, 2).join(' · ');
    } catch (e) { return '오늘 기록을 정리하고 있어요'; }
  }

  /* 팀장이 부서 대화를 종합해 내리는 최종 결론 */
  function teamLeadFinal(dept) {
    var d = dietToday();
    var tgt = d.tgt;
    var chn = challengeSnapshot();
    if (dept === 'finance') {
      var mb = monthBudget();
      var topExp = K.ledgerTopExpenses(K.todayKey().slice(0, 7), 1)[0];
      var baseTxt = mb.has ? ('남은 예산 ' + won(mb.left) + ' 안에서 ') : '예산부터 정하고 ';
      var pickTxt = H().shop.want.length ? ('살 것 ' + H().shop.want.length + '개만 순서대로 ') : '지출 없이 ';
      var tailTxt = topExp ? (workShort(topExp.text, 10) + ' 지출은 이번 주에 줄이겠습니다') : '가겠습니다';
      return '부서 정리: ' + baseTxt + pickTxt + tailTxt;
    }
    if (dept === 'beauty') {
      var tail = d.n
        ? ('오늘 ' + kcalText(d.kcal) + 'kcal라 ' + (d.level > 0 ? '유산소 15분 추가하기로' : (d.level < 0 ? '단백질 보충하고 근력 위주로' : '계획한 운동 20분 그대로 가기로')) + ' 맞췄습니다')
        : '식단 기록부터 채우고 운동 강도를 맞추겠습니다';
      return '부서 정리: 이번 주는 하루 ' + kcalText(tgt.lo) + '~' + kcalText(tgt.hi) + 'kcal · 저녁 8시 전 마무리, ' + tail
        + (chn.has ? (chn.weekCells ? (' · 챌린지 ' + (chn.weekPct || 0) + '% 유지') : ' · 챌린지 기록 시작') : '');
    }
    if (dept === 'daily') {
      var dd = (K.state().days || {})[K.todayKey()] || {};
      var tasks = K.state().tasks || [];
      var left = tasks.filter(function (x) { return !(dd.tasks && dd.tasks[x.id]); }).length;
      var nd = nearestDdays(3);
      return '부서 정리: 오늘 남은 할 일 ' + left + '개를 저녁 전에 끝내고, 일기 한 줄을 남기겠습니다'
        + (nd.length ? ' · 가까운 D-DAY ' + nd[0].title + ' ' + ddayText(nd[0].date) + '부터 챙기겠습니다' : '');
    }
    if (dept === 'dog') {
      var wK = dogWeightOf('kero'), wB = dogWeightOf('bero');
      var gw = K.dewormNextKey();
      var dogTxt = (wK.kg !== null || wB.kg !== null)
        ? ('케로·베로 체중(케로 ' + (wK.kg !== null ? f1(wK.kg) + 'kg' : '기록 없음') + ' · 베로 ' + (wB.kg !== null ? f1(wB.kg) + 'kg' : '기록 없음') + ')을 계속 재고, ')
        : '케로·베로 체중을 계속 재고, ';
      return '부서 정리: ' + dogTxt + (gw ? '구충 ' + ddayText(gw) + '에 맞춰 챙기겠습니다' : '구충 일정을 적어 두겠습니다');
    }
    if (dept === 'work') {
      var wd2 = workDayList();
      return '부서 정리: 오늘 남은 리스트 ' + (wd2.todayOpen.length + wd2.late.length) + '개를 먼저 끝내고, 금액은 대괄호로 적은 대로 계속 집계하겠습니다';
    }
    if (dept === 'intern') {
      var nd2 = nearestDdays(3);
      return '인턴 결론: ' + (nd2.length
        ? ('가까운 D-DAY ' + nd2.length + '건(' + nd2.map(function (x) { return x.title + ' ' + ddayText(x.date); }).join(' · ') + ')을 놓치지 않고 챙기겠습니다')
        : '맡은 스터디 일정이 생기면 바로 정리해 두겠습니다');
    }
    if (dept === 'news') {
      var nb2 = newRoomBrief();
      return '뉴담당 결론: ' + (nb2.headline ? '헤드라인은 「' + shortTitle(nb2.headline, 22) + '」부터 보고, ' : '')
        + 'NEW 방은 하루 한 번 새로 받고 오늘의 특별 브리핑은 개인톡으로 올리겠습니다';
    }
    if (dept === 'blog') {
      return '블로그 결론: 오늘 쓸 글 하나를 골라 올리고, 다음 글감은 소재 칸에 먼저 적어 두겠습니다';
    }
    var miss = 0;
    var reps = H().reports[K.todayKey()] || {};
    REPORT_DEPTS.forEach(function (k) { if (k !== 'office' && reps[k] && reps[k].status !== 'ok') miss++; });
    return '부서 정리: 결재 대기 ' + miss + '건을 정리하고, 부서 보고 누락 없게 마무리하겠습니다';
  }

  function auditText() {
    return '전체 점검 결과예요.\n' + auditLines().map(function (l) { return '· ' + l; }).join('\n');
  }

  /* ---------------------------------------------------------
     3-1. 오류 감시 인턴 — 앱에서 난 오류를 모아 개인톡으로 보고
     · 같은 오류는 10분 안에 한 번만(횟수만 올려요)
     · 보고는 케톡 'b:BUG' 개인톡 + 안 읽음 배지
  --------------------------------------------------------- */
  var BUG_KEY = 'b:BUG';
  function bugStore() {
    var h = H();
    if (!h.bugs || typeof h.bugs !== 'object') h.bugs = { items: [], lastAt: 0 };
    if (!Array.isArray(h.bugs.items)) h.bugs.items = [];
    if (typeof h.bugs.lastAt !== 'number') h.bugs.lastAt = 0;
    return h.bugs;
  }
  function bugTodayCount() {
    var t = K.todayKey();
    return bugStore().items.filter(function (x) {
      return x && num(x.at) && K.dayKey(new Date(num(x.at))) === t;
    }).length;
  }
  /* 2026-12-15 — 버그봇 하루 점검 — 저장동기화 · 오류감시 · 저장상태만 짧게 */
  function ensureBugBrief() {
    var h = H();
    var t = K.todayKey();
    if (h.bugBriefAt === t) return false;
    if (botGone()['BUG']) return false;
    h.bugBriefAt = t;
    var out = [];
    var gs = null;
    try { gs = K.gistStatus ? K.gistStatus() : null; } catch (e) { gs = null; }
    var gAt = (gs && gs.at) ? new Date(gs.at).getTime() : 0;
    out.push('저장동기화 — ' + (gs && gs.on
      ? ('Gist 연결됨' + (gAt ? ' · 마지막 ' + hm(gAt) : '') + (gs.state === 'fail' ? ' · 마지막 시도 실패' : ''))
      : 'Gist 미연결 · 이 기기에만 저장 중'));
    var b = bugStore();
    var today = bugTodayCount();
    out.push('오류감시 — ' + (today ? ('오늘 ' + today + '건 보고') : '오늘 0건 · 이상 없음'));
    var last = b.items.length ? b.items[b.items.length - 1] : null;
    if (last) {
      out.push('최근 오류 ' + hm(last.at) + ' · ' + (last.source || '오류') + ' — ' + workShort(last.message, 30)
        + (num(last.n) > 1 ? ' (' + last.n + '회)' : ''));
    }
    var si = null;
    try { si = K.storageInfo ? K.storageInfo() : null; } catch (e) { si = null; }
    if (si) {
      out.push('저장상태 — 앱 데이터 ' + Math.round(num(si.data) / 1024) + 'KB · 기기 저장 ' + Math.round(num(si.pct)) + '% 사용'
        + (si.backups ? ' · 자동 백업 ' + si.backups + '개' : ''));
    }
    var text = out.map(function (l) { return '· ' + l; }).join('\n');
    var key = 'b:BUG';
    var chat = chatOf(key, true);
    var lastMsg = chat[chat.length - 1];
    if (!(lastMsg && lastMsg.who === 'bot' && lastMsg.text === text)) {
      pushMsg(key, { who: 'bot', code: 'BUG', text: text });
      bumpUnread(key);
    }
    saveH();
    return true;
  }

  function bugStatusLines() {
    var b = bugStore();
    var today = bugTodayCount();
    var out = [];
    out.push(today ? ('오늘 오류 ' + today + '건을 개인톡으로 보고했어요') : '오늘 오류 0건 · 이상 없음');
    var last = b.items.length ? b.items[b.items.length - 1] : null;
    if (last) out.push('최근: ' + hm(last.at) + ' ' + (last.source || '오류') + ' — ' + workShort(last.message, 24) + (num(last.n) > 1 ? ' (' + last.n + '회)' : ''));
    else out.push('화면·저장·동기화를 계속 지켜보고 있어요');
    out.push('오류가 나면 바로 이 톡으로 알려 드려요');
    return out;
  }
  function bugMsgText(it) {
    return '[오류 보고] ' + hm(it.at) + ' · ' + (it.source || '오류') + '\n'
      + (it.where ? '· 위치: ' + it.where + '\n' : '')
      + '· 내용: ' + it.message + '\n'
      + (num(it.n) > 1 ? '· 같은 오류 ' + it.n + '번째 · 계속 모으고 있어요\n' : '')
      + '고치시면 제가 다시 확인할게요!';
  }
  var bugRunSeen = {};
  var bugRunAt = 0;
  function khBugReport(info) {
    try {
      if (!info) return;
      var now = nowMs();
      var msg = String(info.message || '알 수 없는 오류').replace(/\s+/g, ' ').replace(/^(Uncaught\s+)?(Error:\s*)?/i, '').slice(0, 160);
      if (!msg) return;
      var source = String(info.source || '오류').slice(0, 16);
      var where = String(info.where || '').slice(0, 70);
      var sig = source + '|' + msg.replace(/\d+/g, '#').slice(0, 90);
      /* 같은 오류가 짧은 사이에 몰리면 한 번만 */
      if (bugRunSeen[sig] && now - bugRunSeen[sig] < 15000) return;
      bugRunSeen[sig] = now;
      if (now - bugRunAt < 1200) return;
      bugRunAt = now;
      var b = bugStore();
      var same = null;
      for (var i = b.items.length - 1; i >= 0; i--) {
        if (b.items[i].sig === sig && now - num(b.items[i].at) < 10 * 60000) { same = b.items[i]; break; }
      }
      if (same) {
        same.n = num(same.n) + 1;
        same.at = now;
        var chat0 = chatOf(BUG_KEY, true);
        for (var j = 0; j < chat0.length; j++) {
          if (chat0[j].bugId === same.id) { chat0[j].text = bugMsgText(same); chat0[j].at = now; }
        }
      } else {
        var item = { id: K.uid('bg-'), at: now, source: source, message: msg, where: where, n: 1, sig: sig };
        b.items.push(item);
        if (b.items.length > 40) b.items = b.items.slice(-40);
        pushMsg(BUG_KEY, { who: 'bot', code: 'BUG', text: bugMsgText(item), bugId: item.id }, true);
      }
      b.lastAt = now;
      saveH();
      bumpUnread(BUG_KEY);
      if (openKey === BUG_KEY) renderTalk();
      else paintVeroBadge();
      bugSayAlarm();
    } catch (e) { /* 오류 감시 중의 오류는 조용히 */ }
  }
  /* 픽셀룸 버그봇 머리 위 말풍선 — 케톡 개인톡과 함께 떠요 */
  function bugSayAlarm() {
    try {
      if (!poSays) poSays = {};
      poSayText('BUG', '오류 발생! 톡 확인해 주세요', 30000);
    } catch (e) { /* 무시 */ }
  }
  K.bugSayAlarm = bugSayAlarm;
  K.reportBug = khBugReport;


  /* 블로그 부서 — 오늘 글 올렸는지 · 새 글감 · 다른 SNS 체크 */
  function blogDeptLines() {
    var out = [];
    var t = K.todayKey();
    var d = K.diyState();
    var sns = (d && d.sns && typeof d.sns === 'object') ? d.sns : {};
    out.push(sns.blog ? '오늘 블로그 글 올림 ✓' : '오늘 블로그 글은 아직 안 올렸어요');
    var extra = [];
    if (sns.clip) extra.push('클립');
    if (sns.insta) extra.push('인스타');
    if (extra.length) out.push('오늘 함께 올린 곳 · ' + extra.join(' · '));
    return out;
  }

  function buildReport(dept, version) {
    var t = K.todayKey();
    var lines = [];
    /* WORK·블로그 부서는 업무지시를 기다리는 상태로 비워 둡니다 (워크집계는 그대로) */
    if (dept === 'work' || dept === 'blog') {
      return { v: version || 1, at: nowMs(), lines: ['업무지시를 기다리고 있어요'], status: 'pending' };
    }
    try {
      if (dept === 'finance') {
        var ym = t.slice(0, 7);
        var sum = K.ledgerSum(ym);
        var budget = K.ledgerBudgetOf() || sum.income;
        var items = K.ledgerItemsOf(ym);
        var todayExp = items.filter(function (it) { return it.type === 'expense' && it.date === t; });
        var todaySum = todayExp.reduce(function (a, it) { return a + num(it.amount); }, 0);
        if (sum.expense || sum.income) {
          lines.push('이번 달 지출 ' + won(sum.expense) + (budget ? ' · 예산의 ' + Math.round(sum.expense / budget * 100) + '%' : ''));
          lines.push(todayExp.length ? '오늘 지출 ' + todayExp.length + '건 ' + won(todaySum) : '오늘은 지출 기록이 없어요');
          var top = K.ledgerTopExpenses(ym, 1)[0];
          if (top) lines.push('이번 달 가장 큰 지출은 ' + top.text + ' ' + won(top.amount));
        } else {
          lines.push('이번 달 가계부 기록이 아직 없어요');
        }
        /* 예산을 새로 정했으면 기록이 없어도 바로 보여요 */
        if (budget) lines.push('예산 ' + won(budget) + ' 중 ' + won(sum.expense) + ' 썼어요 · 남은 ' + won(Math.max(0, budget - sum.expense)));
        /* 미납·채무 */
        lines.push(debtSummaryLine());
        var want = H().shop.want;
        var high = want.filter(function (w) { return w.prio === 'high'; }).length;
        lines.push('살 것 ' + want.length + '개' + (high ? ' · 먼저 살 것 ' + high + '개' : ''));
        var bought = H().shop.bought;
        if (bought.length) {
          var likeN = bought.filter(function (b) { return boughtLike(b); }).length;
          lines.push('산 것 ' + bought.length + '개 · 좋아 ' + likeN + ' · 싫어 ' + (bought.length - likeN));
        }
        /* 소모품 교체 시기 — 임박·지난 것부터 */
        var cons = H().shop.consumables;
        var due = consDueList();
        if (due.length) {
          lines.push('소모품 교체: ' + due.slice(0, 4).map(function (x) {
            return x.c.text + ' ' + consDdayText(x.c);
          }).join(' · '));
        } else if (cons.length) {
          var soon = cons.slice().sort(function (a, b) { return consDday(a) - consDday(b); })[0];
          lines.push('소모품 ' + cons.length + '개 관리 중 · 다음 교체는 ' + soon.text + ' ' + consDdayText(soon));
        }
        /* 위시 가격과 이번 달 남은 예산 */
        var wishes = H().shop.want.filter(function (w) { return num(w.price) > 0; });
        if (wishes.length) {
          var wsum = wishes.reduce(function (a, w) { return a + num(w.price); }, 0);
          var mb = monthBudget();
          lines.push('위시 ' + wishes.length + '개 합계 ' + won(wsum) + (mb.has ? ' · 남은 예산 ' + won(mb.left) + (wsum <= mb.left ? ' (지금 사도 여유)' : ' (예산 초과)') : ''));
        }
      } else if (dept === 'beauty') {
        var ib = latestInbody();
        var pb = prevInbody(ib);
        if (ib) {
          lines.push('최근 체중 ' + f1(ib.weight) + 'kg (' + K.shortDate(ib.date) + ')'
            + (pb ? ' · 지난 기록보다 ' + (ib.weight - pb.weight > 0 ? '+' : '') + f1(ib.weight - pb.weight) + 'kg' : ''));
          lines.push('체지방률 ' + f1(ib.bodyFat) + '% (' + (ib.verdicts.bodyFat || '—') + ') · 골격근량 ' + f1(ib.muscle) + 'kg');
          lines.push('BMI ' + f1(ib.bmi) + ' (' + (ib.verdicts.bmi || '—') + ') · 체지방량 ' + f1(ib.fatMass) + 'kg');
        } else {
          var wl = (K.state().diet && K.state().diet.weigh) || [];
          if (wl.length) {
            var last = wl.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).pop();
            lines.push('최근 체중 ' + f1(last.kg) + 'kg (' + K.shortDate(last.date) + ')');
          } else {
            lines.push('인바디 기록이 아직 없어요');
          }
        }
        /* 오늘 하루 식단 평가 — PT쌤이 칼로리·끼니·잔소리까지 */
        dietTodayLines(2).forEach(function (l) { lines.push(l); });
        /* 이번 달 식단 총평 */
        dietMonthLines(2).forEach(function (l) { lines.push(l); });
        /* 운동 PT쌤 — 목표 체중·챌린지·오늘 식단에 맞춘 강도 */
        fitnessLines(2).forEach(function (l) { lines.push(l); });
        /* 2번 방 수면 타이머 기록을 같이 봐요 */
        sleepBriefLines().forEach(function (l) { lines.push(l); });
      } else if (dept === 'daily') {
        var d = (K.state().days || {})[t] || {};
        var tasks = K.state().tasks || [];
        var done = tasks.filter(function (x) { return d.tasks && d.tasks[x.id]; }).length;
        lines.push('오늘 할 일 ' + done + ' / ' + tasks.length);
        var dow = new Date().getDay();
        var routines = (K.state().routines || []).filter(function (r) { return Number(r.weekday) === dow; });
        if (routines.length) {
          var rdone = routines.filter(function (r) { return d.routines && d.routines[r.id]; }).length;
          lines.push('오늘 루틴 ' + rdone + ' / ' + routines.length + ' (' + routines.map(function (r) { return r.title; }).join(', ') + ')');
        }
        var diary = H().diary.filter(function (e) { return e.date === t; })[0];
        lines.push(diary ? '오늘 일기 ' + diary.text.replace(/\s+/g, ' ').slice(0, 26) + (diary.text.length > 26 ? '…' : '') : '오늘 일기는 아직 안 적었어요');
        /* 오늘 기준 가장 가까운 D-DAY 세 개 */
        nearestDdays(3).forEach(function (x) { lines.push('D-DAY ' + ddayLine(x)); });
      } else if (dept === 'intern') {
        /* 2026-12-05 — 데일리(햇살이·별빛이)·스터디(탐구이)가 인턴 자리에서 함께 봐요 */
        var di = (K.state().days || {})[t] || {};
        var tk = K.state().tasks || [];
        var dn2 = tk.filter(function (x) { return di.tasks && di.tasks[x.id]; }).length;
        if (tk.length) lines.push('오늘 할 일 ' + dn2 + ' / ' + tk.length);
        var dsave = H().diary.filter(function (e) { return e.date === t; })[0];
        lines.push(dsave ? '오늘 일기 ' + dsave.text.replace(/\s+/g, ' ').slice(0, 26) + (dsave.text.length > 26 ? '…' : '') : '오늘 일기는 아직 안 적었어요');
        nearestDdays(3).forEach(function (x) { lines.push('D-DAY ' + ddayLine(x)); });
        var st = H().study.filter(function (x) { return x.date; }).sort(function (a, b) { return a.date.localeCompare(b.date); })[0];
        if (st) lines.push('스터디 ' + st.name + ' ' + ddayText(st.date) + ' (' + K.md(st.date) + ')');
      } else if (dept === 'dog') {
        var dw = K.dewormNextKey();
        var hw = K.heartNextKey();
        lines.push('구충제 ' + ddayText(dw) + (dw ? ' · ' + K.shortDate(dw) : ' · 일정을 적어 두면 챙길게요'));
        lines.push('심장사상충 ' + ddayText(hw) + (hw ? ' · ' + K.shortDate(hw) : ''));
        var ws = H().dog.weights.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
        if (ws.length) {
          lines.push(dogWeightLine('kero'));
          lines.push(dogWeightLine('bero'));
        } else {
          lines.push('케로·베로 체중 기록이 아직 없어요');
        }
        var chk = H().dog.checks.filter(function (c) { return c.date === t; })[0];
        lines.push(chk ? '오늘 건강 체크: ' + chk.state : '오늘 건강 체크는 아직 안 했어요');
      } else if (dept === 'work') {
        lines = workBriefLines();
      } else if (dept === 'office') {
        lines = auditLines();
      } else if (dept === 'news') {
        lines = newBriefLines();
      } else if (dept === 'blog') {
        lines = blogDeptLines();
      }
    } catch (e) {
      lines = ['보고서를 정리하지 못했어요'];
    }
    if (version > 1) lines.unshift('지난 보고에서 지적된 부분을 다시 확인해 보완했습니다');
    /* 전체 점검 → 부서 논의 → 부서 정리 */
    try {
      lines.unshift(secretaryNote(dept));
      lines.push(teamLeadFinal(dept));
    } catch (e) { /* 무시 */ }
    return { v: version || 1, at: nowMs(), lines: lines, status: 'pending' };
  }

  function teamLead(dept) {
    /* 그 부서 사원 중에서만 골라요 — 다른 부서 사원을 끌어오지 않아요 */
    return leadOfStaff(deptStaff(dept));
  }

  /* 결재 전 보고서는 자료가 바뀌면 같은 날 안에서 조용히 다시 정리해요 */
  function refreshPendingReports(depts) {
    var h = H();
    var t = K.todayKey();
    var day = h.reports[t];
    if (!day) return;
    var changed = false;
    depts.forEach(function (dept) {
      var r = day[dept];
      if (!r || r.status === 'ok') return;
      var next = buildReport(dept, num(r.v, 1));
      /* 수치가 그대로면 저장하지 않아요 */
      if (JSON.stringify(r.lines) === JSON.stringify(next.lines)) return;
      r.lines = next.lines;
      r.at = next.at;
      changed = true;
    });
    if (changed) {
      saveH();
      paintReports();
    }
  }

  function ensureReports() {
    var h = H();
    var t = K.todayKey();
    /* 워크부서 보고서는 리스트·금액을 먼저 맞춰 두고 써요 */
    try { workSync(); } catch (e) { /* 무시 */ }
    if (!h.reports[t] || typeof h.reports[t] !== 'object') h.reports[t] = {};
    var made = false;
    reportDeptsLive().forEach(function (dept) {
      if (!h.reports[t][dept] || !Array.isArray(h.reports[t][dept].lines)) {
        h.reports[t][dept] = buildReport(dept, 1);
        made = true;
        pushDailyGroup(dept, h.reports[t][dept]);
      }
    });
    /* 지난 날 보고서는 일주일만 남겨요 */
    Object.keys(h.reports).forEach(function (k) {
      if (k < K.dayKey(K.addDays(new Date(), -7))) delete h.reports[k];
    });
    if (made) saveH();
    /* 결재 전·재보고 보고서는 화면을 열 때마다 최신 수치로 다시 써요 */
    refreshPendingReports(REPORT_DEPTS);
    /* 워크부서 아침 브리핑 — 하루 한 번 팀장·리스트머니 개인톡으로 */
    try { ensureWorkBrief(); } catch (e) { /* 무시 */ }
    /* 2026-12-15 — 뷰티부장·재무부장 개인톡 보고 */
    try { ensureChiefBriefs(); } catch (e) { /* 무시 */ }
    /* 2026-12-15 — 버그봇 하루 점검 */
    try { ensureBugBrief(); } catch (e) { /* 무시 */ }
  }

  function pushDailyGroup(dept, rep) {
    /* WORK·블로그는 단톡방 선톡도 쉬어요 */
    if (dept === 'work' || dept === 'blog') return;
    var lead = teamLead(dept);
    if (!lead) return;
    var key = GROUP_KEYS.report;
    var mark = 'r:' + K.todayKey() + ':' + dept;
    var chat = chatOf(key, true);
    var has = chat.some(function (m) { return m.mark === mark; });
    if (has) return;
    pushMsg(key, {
      who: 'bot', code: lead, mark: mark,
      text: '[' + deptName(dept) + ' 일간 보고]\n' + rep.lines.map(function (l) { return '· ' + l; }).join('\n')
    }, true);
    bumpUnread(key);
  }

  /* ---------------------------------------------------------
     3-2. 워크부서 — 오늘 리스트 · 알림 교차 매칭 · 금액 집계
     · 3번 방 리스트의 [0원]·[35,000원] 같은 대괄호 금액을 읽어
       일간 · 월간 · 연간(1/1~12/31) 합계를 기억해요.
     · 해가 바뀌면 지난해 일간 기록은 지우고, 1~12월 월별 총액과
       연간 총액만 영구히 남겨요 (holding.work.years → Gist 동기화).
  --------------------------------------------------------- */
  function workStore() { return H().work; }

  /* 글 안의 [금액]을 모두 읽어요 — [0원] [35,000원] [120000원] [1.5만원] */
  function workAmounts(text) {
    var out = [];
    var re = /\[\s*([0-9][0-9,]*(?:\.[0-9]+)?)\s*(만)?\s*원\s*\]/g;
    var m;
    var s = String(text || '');
    while ((m = re.exec(s))) {
      var n = parseFloat(String(m[1]).replace(/,/g, ''));
      if (!isFinite(n) || n < 0) continue;
      out.push(Math.round(m[2] ? n * 10000 : n));
    }
    return out;
  }

  /* 한 항목의 금액 — 저장된 amount 칸을 먼저 쓰고, 예전 한 줄 글의 [50,000원]도 읽어요.
     금액이 아예 없으면 null */
  function workItemWon(it) {
    if (it && typeof it.amount === 'number' && isFinite(it.amount) && it.amount >= 0) return Math.round(it.amount);
    var amts = workAmounts(it && it.text);
    if (!amts.length) return null;
    return amts.reduce(function (a, n) { return a + n; }, 0);
  }

  /* 화면·브리핑에 쓰는 이름 — 플랫폼 + 브랜드명/물품명 (예전 글은 글 그대로) */
  function workItemName(it) {
    if (!it) return '';
    var title = String(it.title || '').replace(/\s+/g, ' ').trim();
    var plat = String(it.platform || '').replace(/\s+/g, ' ').trim();
    if (title || plat) return (plat ? plat + ' ' : '') + title;
    /* 예전 한 줄 글 — 앞의 [플랫폼]과 뒤의 [금액]을 떼어 이름만 */
    var raw = String(it.text || '').replace(/\s+/g, ' ').trim();
    var rest = raw;
    var lead = raw.match(/^\[([^\]\n]{1,14})\]\s*/);
    if (lead && !/원\s*$/.test(lead[1])) {
      plat = lead[1].trim();
      rest = raw.slice(lead[0].length);
    }
    var bare = rest.replace(/\[\s*[0-9][0-9,]*(?:\.[0-9]+)?\s*(?:만)?\s*원\s*\]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!bare) return raw;
    return plat ? plat + ' ' + bare : bare;
  }

  /* 금액이 붙은 날 — 기한이 있으면 기한 날, 없으면 리스트에 적은 날 */
  function workItemDay(it) {
    if (it && /^\d{4}-\d{2}-\d{2}$/.test(String(it.due || ''))) return String(it.due);
    var at = num(it && it.created);
    if (at > 0) return K.dayKey(new Date(at));
    return K.todayKey();
  }

  function workShort(text, n) {
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    var lim = n || 24;
    return s.length > lim ? s.slice(0, lim - 1) + '…' : s;
  }

  /* 리스트를 훑어 금액 기록을 맞춰요 — 같은 id는 고치고, 이미 사라진 항목의 기록은 남겨요
     · 완료(done)하거나 다음 날 리스트에서 지워져도 entries는 그대로 남습니다.
     · 리스트에서 금액·기한·이름을 고치면 entries도 그대로 따라가요 (양쪽이 같은 값을 씁니다).
     · 워크집계에서 ✕로 지운 id(hiddenIds)는 다시 올리지 않아요. */
  function workHiddenIds() {
    var w = workStore();
    if (!w.hiddenIds || typeof w.hiddenIds !== 'object' || Array.isArray(w.hiddenIds)) w.hiddenIds = {};
    return w.hiddenIds;
  }

  function workEntryFind(id) {
    var es = workStore().entries;
    for (var i = 0; i < es.length; i++) if (es[i].id === id) return es[i];
    return null;
  }

  function workSync() {
    var w = workStore();
    var list = K.state().workList || [];
    var hidden = workHiddenIds();
    var changed = false;
    var live = {};
    var byId = {};
    list.forEach(function (it) { if (it && it.id) byId[it.id] = it; });
    list.forEach(function (it) {
      if (!it || !it.id) return;
      if (typeof it.text !== 'string' && typeof it.title !== 'string') return;
      var hit = null;
      for (var i = 0; i < w.entries.length; i++) {
        if (w.entries[i].id === it.id) { hit = w.entries[i]; break; }
      }
      var amount = workItemWon(it);
      /* ✕로 지운 항목 — 리스트 금액을 새로 고치기 전까지는 다시 올리지 않아요 */
      if (Object.prototype.hasOwnProperty.call(hidden, it.id)) {
        if (amount === null || Math.round(num(hidden[it.id])) === amount) return;
        delete hidden[it.id];
        changed = true;
      }
      var day = workItemDay(it);
      var txt = workShort(workItemName(it), 60);
      if (amount === null) return;
      live[it.id] = true;
      if (!hit) {
        w.entries.push({ id: it.id, day: day, amount: amount, text: txt, at: num(it.created) || nowMs() });
        changed = true;
      } else if (hit.day !== day || num(hit.amount) !== amount || hit.text !== txt) {
        hit.day = day;
        hit.amount = amount;
        hit.text = txt;
        changed = true;
      }
    });
    /* 아직 리스트에 있는데 대괄호 금액을 지운 항목은 기록에서도 빼요 */
    var kept = w.entries.filter(function (e) { return !byId[e.id] || !!live[e.id]; });
    if (kept.length !== w.entries.length) {
      w.entries = kept;
      changed = true;
    }
    /* 리스트에서 아예 사라진 id의 숨김 기록은 정리해요 */
    Object.keys(hidden).forEach(function (id) {
      if (!byId[id]) { delete hidden[id]; changed = true; }
    });
    if (workRollover(w)) changed = true;
    if (changed) saveH();
    return w;
  }

  /* 해가 바뀌면 — 지난해 일간 기록을 1~12월 월별 총액으로 확정하고 비워요 */
  function workRollover(w) {
    var thisYear = K.todayKey().slice(0, 4);
    var old = w.entries.filter(function (e) { return String(e.day).slice(0, 4) < thisYear; });
    if (!old.length) return false;
    /* 한 해 기록을 한 번에 모아서 넣어요 (같은 해 기록이 여러 개여도 빠지지 않게) */
    var bucket = {};
    old.forEach(function (e) {
      var yy = String(e.day).slice(0, 4);
      var mm = Number(String(e.day).slice(5, 7)) - 1;
      if (!(mm >= 0 && mm < 12)) return;
      /* 이미 마감한 연도면 다시 더하지 않아요 (중복 집계 방지) */
      if (w.closedYears[yy]) return;
      if (!bucket[yy]) bucket[yy] = [];
      bucket[yy][mm] = num(bucket[yy][mm]) + num(e.amount);
    });
    Object.keys(bucket).forEach(function (yy) {
      var rec = w.years[yy];
      if (!rec || typeof rec !== 'object') rec = w.years[yy] = { months: [], total: 0 };
      if (!Array.isArray(rec.months)) rec.months = [];
      for (var i = 0; i < 12; i++) rec.months[i] = num(rec.months[i]);
      for (var j = 0; j < 12; j++) rec.months[j] = num(rec.months[j]) + num(bucket[yy][j]);
      rec.total = rec.months.reduce(function (a, n) { return a + num(n); }, 0);
      w.closedYears[yy] = true;
    });
    w.entries = w.entries.filter(function (e) { return String(e.day).slice(0, 4) >= thisYear; });
    return true;
  }

  /* 그 해 1~12월 총액 — 마감된 해는 아카이브에서, 올해는 일간 기록에서 */
  function workYearMonths(y) {
    var w = workStore();
    var out = [];
    for (var i = 0; i < 12; i++) out.push(0);
    var rec = w.years[String(y)];
    if (rec && Array.isArray(rec.months)) {
      for (var j = 0; j < 12; j++) out[j] = num(rec.months[j]);
    }
    w.entries.forEach(function (e) {
      if (String(e.day).slice(0, 4) !== String(y)) return;
      var m = Number(String(e.day).slice(5, 7)) - 1;
      if (m >= 0 && m < 12) out[m] += num(e.amount);
    });
    return out;
  }

  function workTotals() {
    var w = workStore();
    var t = K.todayKey();
    var ym = t.slice(0, 7);
    var y = t.slice(0, 4);
    var day = 0, month = 0;
    w.entries.forEach(function (e) {
      if (e.day === t) day += num(e.amount);
      if (String(e.day).slice(0, 7) === ym) month += num(e.amount);
    });
    var months = workYearMonths(y);
    return {
      day: day, month: month, y: y, months: months,
      year: months.reduce(function (a, n) { return a + num(n); }, 0)
    };
  }

  /* 오늘 · 지난 · 기한 없는 리스트 */
  /* 알림 교차 매칭은 잠시 쉬는 중 — 함수가 없어도 단톡방이 멈추지 않게 감싸요 */
  function workAlarmHits(wd) {
    try {
      if (typeof workAlarmMatches !== 'function' || typeof workMatchItems !== 'function') return [];
      return workAlarmMatches(workMatchItems(wd)) || [];
    } catch (e) { return []; }
  }

  function workDayList() {
    var t = K.todayKey();
    var list = (K.state().workList || []).filter(function (it) {
      if (!it) return false;
      var t = String(it.title || '').trim();
      var x = String(it.text || '').trim();
      return !!(t || x);
    });
    var open = list.filter(function (it) { return !it.done; });
    var today = list.filter(function (it) { return it.due === t; });
    return {
      t: t,
      today: today,
      todayOpen: today.filter(function (it) { return !it.done; }),
      todayDone: today.filter(function (it) { return it.done; }),
      late: open.filter(function (it) { return it.due && it.due < t; }),
      openNoDue: open.filter(function (it) { return !it.due; }),
      allOpen: open
    };
  }

  /* ---- 2번 방 수면 기록 — 보고서·서랍이 같은 값을 읽어요 ---- */
  function sleepStore() {
    var s = K.state().sleep;
    if (!s || typeof s !== 'object') s = K.state().sleep = { startAt: 0, days: {} };
    if (typeof s.startAt !== 'number' || !isFinite(s.startAt) || s.startAt < 0) s.startAt = 0;
    if (!s.days || typeof s.days !== 'object') s.days = {};
    return s;
  }
  function sleepMin(k) {
    var n = num(sleepStore().days[k]);
    return n > 0 ? Math.round(n) : 0;
  }
  function sleepDur(min) {
    var n = Math.max(0, Math.round(num(min)));
    var h = Math.floor(n / 60), m = n % 60;
    if (!h) return m + '분';
    return h + '시간' + (m ? ' ' + m + '분' : '');
  }
  function sleepWeekRows() {
    var out = [];
    var wd = ['일', '월', '화', '수', '목', '금', '토'];
    for (var i = 6; i >= 0; i--) {
      var d = K.addDays(new Date(), -i);
      var k = K.dayKey(d);
      out.push({ key: k, min: sleepMin(k), day: wd[d.getDay()] });
    }
    return out;
  }
  function sleepAvgMin() {
    var rows = sleepWeekRows().filter(function (r) { return r.min > 0; });
    if (!rows.length) return 0;
    return Math.round(rows.reduce(function (a, r) { return a + r.min; }, 0) / rows.length);
  }
  function sleepMood(avg) {
    if (!avg) return '';
    if (avg >= 420) return '푹 자고 있어요';
    if (avg >= 360) return '잘 자고 있어요';
    if (avg >= 300) return '조금 부족해요';
    return '많이 부족해요';
  }
  function sleepLastNightMin() { return sleepMin(K.dayKey(K.addDays(new Date(), -1))); }

  /* 일간 보고서 카드에 쓰는 수면 줄 — 어젯밤·지금 자는 중·7일 평균 */
  function sleepBriefLines() {
    var s = sleepStore();
    var t = K.todayKey();
    var lines = [];
    var last = sleepLastNightMin();
    var today = sleepMin(t);
    if (last) lines.push('어젯밤 수면 ' + sleepDur(last));
    else if (today) lines.push('오늘 수면 ' + sleepDur(today) + ' · 어젯밤 기록은 없어요');
    else lines.push('수면 기록이 아직 없어요 · 2번 방 수면 타이머로 남겨 주세요');
    if (s.startAt > 0) {
      var inMin = Math.max(1, Math.round((Date.now() - s.startAt) / 60000));
      lines.push('지금 자는 중 · ' + sleepDur(inMin) + '째');
    }
    var avg = sleepAvgMin();
    if (avg) lines.push('최근 7일 평균 ' + sleepDur(avg) + ' · ' + sleepMood(avg));
    return lines;
  }

  /* 워크부팀장 아침 브리핑 — 일간 보고서 카드와 같은 줄을 써요
     · 지금은 오늘 리스트와 금액만 보고해요 (알림 매칭은 잠시 빼 두었어요) */
  function workBriefLines() {
    workSync();
    var d = workDayList();
    var lines = [];
    var total = d.today.length;
    var done = d.todayDone.length;
    var open = d.todayOpen.length;
    if (total) {
      lines.push('오늘 리스트 ' + done + '/' + total + (open ? ' · 남은 ' + open + '개' : ' · 다 끝냈어요'));
      if (open) {
        var names = d.todayOpen.slice(0, 3).map(function (it) { return workShort(workItemName(it), 20); });
        lines.push('남은 항목: ' + names.join(' · ') + (open > 3 ? ' 외 ' + (open - 3) + '개' : ''));
      }
    } else if (d.late.length) {
      lines.push('오늘 기한 리스트는 없어요 · 지난 미완료 ' + d.late.length + '개');
    } else if (d.openNoDue.length) {
      lines.push('오늘 기한 리스트는 없어요 · 기한 없는 리스트 ' + d.openNoDue.length + '개: '
        + d.openNoDue.slice(0, 3).map(function (it) { return workShort(workItemName(it), 18); }).join(' · '));
    } else {
      lines.push('오늘 기한으로 잡힌 리스트가 없어요');
    }
    if (d.late.length) {
      lines.push('지난 리스트 ' + d.late.length + '개 남음: '
        + d.late.slice(0, 2).map(function (it) { return workShort(workItemName(it), 18); }).join(' · ')
        + (d.late.length > 2 ? ' 외 ' + (d.late.length - 2) + '개' : ''));
    }
    var m = workTotals();
    lines.push('금액 — 오늘 ' + won(m.day) + ' · 이번 달 ' + won(m.month) + ' · 올해 ' + won(m.year));
    return lines;
  }

  /* 리스트머니(금액) 몫의 짧은 정리 */
  function workMoneyBrief() {
    var m = workTotals();
    var w = workStore();
    var rows = [
      '오늘 ' + won(m.day),
      '이번 달(1일~오늘) ' + won(m.month),
      '올해(' + m.y + '년 1/1~12/31) ' + won(m.year)
    ];
    var items = workDayList().today.filter(function (it) { return workItemWon(it) !== null; });
    if (items.length) {
      rows.push('오늘 금액 붙은 항목 ' + items.length + '개: '
        + items.slice(0, 3).map(function (it) { return workShort(workItemName(it), 16) + ' ' + won(num(workItemWon(it))); }).join(' · '));
    }
    var closed = Object.keys(w.years).sort();
    if (closed.length) {
      var last = closed[closed.length - 1];
      rows.push(last + '년 확정 총액 ' + won(num(w.years[last].total)) + ' (영구 보관)');
    }
    return rows;
  }

  /* ---------------------------------------------------------
     3-2-0. 부서장 케톡 보고 — 뷰티부장 · 재무부장이 날마다 한 통
     · 2026-12-15 — 보고서 탭 대신 개인톡으로 받아요
  --------------------------------------------------------- */
  /* 최근 2주 체중 추세로 목표까지 얼마나 걸릴지 */
  function weightTrendLine() {
    var rows = weighRows();
    var t = K.todayKey();
    var since = K.dayKey(K.addDays(new Date(), -13));
    var win = rows.filter(function (r) { return r.date >= since && r.date <= t; });
    var uniq = {};
    win.forEach(function (r) { uniq[r.date] = r; });
    var days = Object.keys(uniq).sort();
    if (days.length < 2) return '최근 2주 기록이 모자라 예상은 보류할게요';
    var first = uniq[days[0]], last = uniq[days[days.length - 1]];
    var gap = Math.max(1, K.diffDays(first.date, last.date));
    var diff = Math.round((last.kg - first.kg) * 10) / 10;
    var perWeek = Math.round((diff / gap) * 7 * 10) / 10;
    var head = '최근 2주 ' + f1(first.kg) + '→' + f1(last.kg) + 'kg (' + (diff > 0 ? '+' : '') + f1(diff) + ' · 주 ' + (perWeek > 0 ? '+' : '') + f1(perWeek) + 'kg)';
    var goal = goalWeightKg();
    if (!goal) return head + ' · 목표가 비어 있어 예상 보류';
    var remain = Math.round((last.kg - goal) * 10) / 10;
    if (remain <= 0) return head + ' · 목표 ' + f1(goal) + 'kg은 이미 지났어요(유지 단계)';
    if (diff >= 0 || Math.abs(perWeek) < 0.1) return head + ' · 이 속도로는 기간을 잡기 어려워요';
    return head + ' · 이 속도면 ' + f1(remain) + 'kg 남은 목표까지 약 ' + Math.ceil(remain / Math.abs(perWeek)) + '주';
  }
  /* 뷰티부장 — 인바디 · 체중 비교 · 수면 · 남은 kg · 2주 추세 예상 */
  function beautyChiefLines() {
    var out = [];
    var ib = latestInbody();
    if (ib) {
      out.push('인바디 ' + K.shortDate(ib.date) + ' · 체중 ' + f1(ib.weight) + 'kg · 체지방률 ' + f1(ib.bodyFat) + '%'
        + (num(ib.muscle) ? ' · 골격근 ' + f1(ib.muscle) + 'kg' : '')
        + (num(ib.bmi) ? ' · BMI ' + f1(ib.bmi) : ''));
    } else {
      out.push('인바디 기록이 아직 없어요');
    }
    var rows = weighRows();
    var cur = rows.length ? rows[rows.length - 1] : null;
    var prev = rows.length > 1 ? rows[rows.length - 2] : null;
    if (cur && prev) {
      var d = Math.round((cur.kg - prev.kg) * 10) / 10;
      out.push('체중 ' + f1(cur.kg) + 'kg (' + K.shortDate(cur.date) + ') · 지난 기록 ' + f1(prev.kg) + 'kg보다 '
        + (d === 0 ? '그대로' : (d > 0 ? '+' : '') + f1(d) + 'kg'));
    } else if (cur) {
      out.push('체중 ' + f1(cur.kg) + 'kg (' + K.shortDate(cur.date) + ') · 비교할 지난 기록은 없어요');
    } else {
      out.push('체중 기록이 아직 없어요 · 뷰티에서 오늘 체중을 적어 주세요');
    }
    sleepBriefLines().forEach(function (l) { out.push(l); });
    var goal = goalWeightKg();
    if (cur && goal) {
      var remain = Math.round((cur.kg - goal) * 10) / 10;
      out.push(remain > 0 ? ('목표 ' + f1(goal) + 'kg까지 ' + f1(remain) + 'kg 남았어요')
        : ('목표 ' + f1(goal) + 'kg에 닿았어요 — 유지 단계'));
    } else if (goal) {
      out.push('목표 ' + f1(goal) + 'kg · 체중을 적으면 남은 kg을 계산해 드릴게요');
    } else {
      out.push('목표 체중이 비어 있어요 — 뷰티 체중 칸에서 정해 주세요');
    }
    out.push(weightTrendLine());
    return out;
  }
  /* 재무부장 — 전체 점검 · 이번 달 수입/지출 · 큰 지출 · 어제/오늘 · 예산 · 소모품 */
  function financeChiefLines() {
    var out = [];
    var t = K.todayKey();
    var ym = t.slice(0, 7);
    var sum = K.ledgerSum(ym);
    var items = K.ledgerItemsOf(ym);
    var budget = K.ledgerBudgetOf() || sum.income;
    var gs = null;
    try { gs = K.gistStatus ? K.gistStatus() : null; } catch (e) { gs = null; }
    out.push('전체 점검 — 이번 달 기록 ' + items.length + '건 · '
      + (gs && gs.on ? 'Gist 연결됨' : '이 기기에만 저장 중') + ' · 오늘 오류 ' + bugTodayCount() + '건');
    out.push('이번 달 수입 ' + won(sum.income) + ' · 지출 ' + won(sum.expense)
      + (sum.saving ? ' · 저금 ' + won(sum.saving) : ''));
    var top = K.ledgerTopExpenses(ym, 1)[0];
    out.push(top ? ('가장 큰 지출 ' + top.text + ' ' + won(top.amount)) : '이번 달 지출 기록이 아직 없어요');
    var y = K.dayKey(K.addDays(new Date(), -1));
    function dayExp(k) {
      var list = items.filter(function (it) { return it.type === 'expense' && it.date === k; });
      return { n: list.length, sum: list.reduce(function (a, it) { return a + num(it.amount); }, 0) };
    }
    var today = dayExp(t), yday = dayExp(y);
    out.push('오늘 지출 ' + (today.n ? today.n + '건 ' + won(today.sum) : '없음')
      + ' · 어제 ' + (yday.n ? yday.n + '건 ' + won(yday.sum) : '없음'));
    if (budget > 0) {
      var pct = Math.round(sum.expense / budget * 100);
      out.push('예산 ' + won(budget) + '의 ' + pct + '% 사용 · 남은 ' + won(Math.max(0, budget - sum.expense))
        + (sum.expense > budget ? (' (초과 ' + won(sum.expense - budget) + ')') : ''));
    } else {
      out.push('예산이 아직 없어요 · 가계부에서 정하면 사용률까지 볼게요');
    }
    var cons = H().shop.consumables;
    var due = consDueList();
    if (due.length) {
      out.push('소모품 사야 해요 · ' + due.slice(0, 4).map(function (x) { return x.c.text + ' ' + consDdayText(x.c); }).join(' · '));
    } else if (cons.length) {
      var soon = cons.slice().sort(function (a, b) { return consDday(a) - consDday(b); })[0];
      out.push('소모품 ' + cons.length + '개 관리 중 · 다음 교체는 ' + soon.text + ' ' + consDdayText(soon));
    } else {
      out.push('소모품 기록이 없어요 · 가계부 > 소모품에서 추가해 주세요');
    }
    return out;
  }
  function sendChiefBrief(dept, words, flag, lines) {
    var h = H();
    var t = K.todayKey();
    if (h[flag] === t) return 0;
    var code = leadOfStaff(deptStaff(dept)) || deptRoleCode(dept, words);
    if (!code) return 0;
    h[flag] = t;
    var text = (lines || []).filter(Boolean).map(function (l) { return '· ' + l; }).join('\n');
    if (!text) { saveH(); return 0; }
    var key = 'b:' + code;
    var chat = chatOf(key, true);
    var last = chat[chat.length - 1];
    if (!(last && last.who === 'bot' && last.text === text)) {
      pushMsg(key, { who: 'bot', code: code, text: text });
      bumpUnread(key);
    }
    saveH();
    return 1;
  }
  function ensureChiefBriefs() {
    try { sendChiefBrief('beauty', ['부장', '팀장', '인바디', '건강'], 'beautyBriefAt', beautyChiefLines()); } catch (e) { /* 무시 */ }
    try { sendChiefBrief('finance', ['부장', '팀장', '재무', '가계부'], 'financeBriefAt', financeChiefLines()); } catch (e) { /* 무시 */ }
  }

  /* 하루 한 번 — 사원마다 자기 개인톡으로 오늘 맡은 업무 브리핑 + 한마디 */
  var WK_SAY = {
    advice: ['{r} 일은 한 번에 다 하려면 놓치는 게 생겨요. 오늘은 하나만 제대로 끝내 볼까요?',
      '{r} 쪽은 순서를 정해 두면 훨씬 빨라요. 제가 먼저 손대 볼게요.',
      '{r}에서 막히면 혼자 붙들고 있지 말고 저한테 넘겨 주세요.'],
    idea: ['{r} 이야기, 지난번 것과 견줘서 한 줄만 붙여도 훨씬 좋아질 것 같아요.',
      '{r}은 반대로 해보는 것도 재밌겠어요. 다음에 한번 보여 드릴게요.',
      '{r}에 요즘 뜨는 말 하나만 얹어 보면 어때요? 제가 찾아 두었어요.'],
    plan: ['다음 주 {r} 일은 미리 반나절 잡아 두면 덜 급해요.',
      '{r}은 오전에 끝내 두면 오후가 편해요. 제가 순서대로 챙길게요.',
      '{r} 마감 전에 한 번 같이 훑어보면 좋겠어요.'],
    warn: ['{r}에서 숫자 하나만 틀려도 결과가 달라져요. 저장 전에 한 번만 다시 볼게요.',
      '{r}에 없는 내용은 지어내지 않겠습니다. 확인된 것만 적어 둘게요.',
      '{r}은 기한을 넘기면 다시 처음부터예요. 오늘 안에 손대 둘게요.'],
    nag: ['{r} 미루면 밤에 몰아서 하게 돼요. 지금 10분만 손대면 끝나요.',
      '{r} 오늘 안 하면 내일 두 배예요. 제가 옆에서 재촉할게요.',
      '{r}… 이거 또 미루실 거죠? 저는 오늘 안에 끝내는 쪽에 걸게요.']
  };
  var WK_SAY_ORDER = ['advice', 'idea', 'plan', 'warn', 'nag'];
  function wkOneLine(code) {
    var role = String(botRole(code) || deptName(botDept(code)) || '맡은 일').replace(/\s+/g, ' ').trim();
    var seed = 0;
    var key = String(code) + K.todayKey();
    for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) % 100000;
    var tone = WK_SAY_ORDER[seed % WK_SAY_ORDER.length];
    var list = WK_SAY[tone] || WK_SAY.advice;
    var line = list[Math.floor(seed / 7) % list.length];
    return line.replace(/\{r\}/g, role);
  }
  function ensureWorkBrief() {
    var h = H();
    var t = K.todayKey();
    if (h.workBriefAt === t) return false;
    h.workBriefAt = t;
    var reps = (h.reports || {})[t] || {};
    var sent = 0;
    reportDeptsLive().forEach(function (dept) {
      /* 2026-12-15 — WORK 사원과 페케어 주치의(dog)의 자동 브리핑은 그만 둬요 */
      if (dept === 'work' || dept === 'dog') return;
      var rep = reps[dept];
      var lines = (rep && Array.isArray(rep.lines)) ? rep.lines.filter(Boolean) : [];
      /* '전체 점검'·'부서 정리' 같은 총평 줄은 빼고 그 부서 일만 보내요 */
      var own = lines.filter(function (l) { return !/^전체 점검|^부서 정리|^지난 보고/.test(String(l)); });
      if (own.length) lines = own;
      var staff = deptStaff(dept);
      /* 2026-12-15 — 뷰티부장·재무부장은 따로 오늘 보고를 받아요 (같은 날 두 통 안 오게) */
      if (dept === 'beauty' || dept === 'finance') {
        var chief = leadOfStaff(staff);
        staff = staff.filter(function (c) { return c !== chief; });
      }
      if (!lines.length || !staff.length) return;
      staff.forEach(function (code, i) {
        var mine = staff.length === 1 ? lines : [lines[i % lines.length]];
        /* 머리말('[오늘 업무 브리핑 · 부서]') 없이 맡은 일만 깔끔하게 보내요 */
        var text = mine.map(function (l) { return '· ' + l; }).join('\n')
          + '\n\n' + wkOneLine(code);
        var key = 'b:' + code;
        var chat = chatOf(key, false);
        var last = chat[chat.length - 1];
        if (last && last.who === 'bot' && last.text === text) return;
        pushMsg(key, { who: 'bot', code: code, text: text });
        bumpUnread(key);
        sent += 1;
      });
    });
    saveH();
    return sent > 0;
  }

  /* ---------------------------------------------------------
     4. 오늘의 맨몸운동
  --------------------------------------------------------- */
  var WORKOUTS = [
    { title: '초보 전신 홈트 20분', q: '초보 전신 홈트 20분', note: '스쿼트 · 런지 · 플랭크' },
    { title: '무릎 편한 하체 15분', q: '무릎 안아픈 하체 운동 15분', note: '의자 잡고 하는 하체' },
    { title: '서서 하는 10분 유산소', q: '서서하는 유산소 10분 홈트', note: '층간소음 적은 동작' },
    { title: '팔뚝 · 등 15분', q: '맨몸 팔뚝 등 운동 15분', note: '벽 푸시업 중심' },
    { title: '아침 스트레칭 12분', q: '아침 전신 스트레칭 12분', note: '자세 펴기 위주' },
    { title: '복부 10분', q: '매일 복부 운동 10분', note: '허리 부담 적게' },
    { title: '저강도 30분 걷기 홈트', q: '저강도 걷기 홈트 30분', note: '관절 부담 낮게' }
  ];
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function todayWorkout() {
    var idx = hashStr('workout-' + K.todayKey()) % WORKOUTS.length;
    var w = WORKOUTS[idx];
    return {
      title: w.title, note: w.note,
      url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(w.q)
    };
  }

  /* ---------------------------------------------------------
     5. 인바디 파서 — '88.99k kg' 같은 오타도 받아요
  --------------------------------------------------------- */
  function parseInbody(raw) {
    var text = String(raw || '').replace(/\r/g, '\n');
    if (!/체지방률|골격근량|BMI|체지방량/i.test(text)) return null;
    function nums(s) {
      var m = String(s).match(/-?\d+(?:\.\d+)?/);
      return m ? parseFloat(m[0]) : null;
    }
    function segment(label) {
      var i = text.indexOf(label);
      if (i < 0) return '';
      var rest = text.slice(i + label.length);
      var next = Infinity;
      ['체지방률', '골격근량', 'BMI', '체지방량'].forEach(function (l) {
        if (l === label) return;
        var j = rest.indexOf(l);
        if (j >= 0 && j < next) next = j;
      });
      return rest.slice(0, next === Infinity ? rest.length : next);
    }
    function verdict(label, val) {
      var seg = segment(label);
      var lines = seg.replace(/[ \t]+/g, ' ').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      /* 숫자가 있는 줄 다음 줄이 판정이에요 */
      var valIdx = -1;
      for (var i = 0; i < lines.length; i++) {
        if (/\d/.test(lines[i])) { valIdx = i; break; }
      }
      if (valIdx >= 0 && lines[valIdx + 1] && !/\d/.test(lines[valIdx + 1]) && lines[valIdx + 1].length <= 10) {
        return lines[valIdx + 1];
      }
      /* 한 줄로 붙여 넣은 경우 — 숫자 뒤 글자를 잘라요 */
      if (valIdx >= 0) {
        var tail = lines[valIdx].replace(/^[^\d-]*[-]?\d+(?:\.\d+)?\s*(?:%|kg|k\s*g)?/i, '').trim();
        if (tail) return tail.slice(0, 10);
      }
      return defaultVerdict(label, val);
    }
    function defaultVerdict(label, v) {
      if (v == null) return '';
      if (label === 'BMI') {
        if (v < 18.5) return '저체중';
        if (v < 23) return '정상';
        if (v < 25) return '과체중';
        if (v < 30) return '1단계 비만';
        if (v < 35) return '2단계 비만';
        return '3단계 비만';
      }
      if (label === '체지방률') {
        if (v < 20) return '낮음';
        if (v < 28) return '정상';
        if (v < 35) return '높음';
        return '너무 높음';
      }
      return '';
    }
    var head = text.split('체지방률')[0];
    var wm = head.match(/(\d{1,3}(?:\.\d+)?)\s*k?\s*kg/i) || head.match(/(\d{1,3}(?:\.\d+)?)/);
    var out = {
      weight: wm ? parseFloat(wm[1]) : null,
      bodyFat: nums(segment('체지방률')),
      muscle: nums(segment('골격근량')),
      bmi: nums(segment('BMI')),
      fatMass: nums(segment('체지방량'))
    };
    /* 체지방률·체중이 없으면 인바디 표가 아니에요 */
    if (!out.bodyFat || !out.weight) return null;
    if (!out.fatMass) out.fatMass = Math.round(out.weight * out.bodyFat) / 100;
    out.verdicts = {
      bodyFat: verdict('체지방률', out.bodyFat),
      muscle: verdict('골격근량', out.muscle),
      bmi: verdict('BMI', out.bmi),
      fatMass: verdict('체지방량', out.fatMass)
    };
    return out;
  }

  function saveInbody(parsed) {
    var h = H();
    var t = K.todayKey();
    var rec = {
      id: K.uid('ib-'), date: t, at: nowMs(),
      weight: num(parsed.weight), bodyFat: num(parsed.bodyFat), muscle: num(parsed.muscle),
      bmi: num(parsed.bmi), fatMass: num(parsed.fatMass),
      verdicts: parsed.verdicts || {}
    };
    h.inbody = h.inbody.filter(function (x) { return x.date !== t; });
    h.inbody.push(rec);
    /* 2번 방 체중 기록·그래프에도 같이 남겨요 */
    var s = K.state();
    if (s.diet && Array.isArray(s.diet.weigh) && rec.weight) {
      s.diet.weigh = s.diet.weigh.filter(function (r) { return r && r.date !== t; });
      s.diet.weigh.push({ date: t, kg: Math.round(rec.weight * 10) / 10 });
      s.diet.weigh.sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
    }
    saveH();
    refreshPendingReports(['beauty']);
    try { K.renderBeauty(); } catch (e) { /* 무시 */ }
    return rec;
  }

  function inbodyReply(rec) {
    var pb = prevInbody(rec);
    var d = pb ? Math.round((rec.weight - pb.weight) * 10) / 10 : null;
    var lines = [];
    lines.push('[인바디 기록] ' + f1(rec.weight) + 'kg' + (d != null ? ' (' + (d > 0 ? '+' : '') + f1(d) + 'kg)' : ''));
    lines.push('체지방률 ' + f1(rec.bodyFat) + '% · ' + (rec.verdicts.bodyFat || '—'));
    lines.push('골격근량 ' + f1(rec.muscle) + 'kg · ' + (rec.verdicts.muscle || '—'));
    lines.push('BMI ' + f1(rec.bmi) + ' · ' + (rec.verdicts.bmi || '—'));
    lines.push('체지방량 ' + f1(rec.fatMass) + 'kg · ' + (rec.verdicts.fatMass || '—'));
    var tail = [];
    if (rec.bodyFat >= 35) tail.push('체지방률이 높은 편이라 주 0.5kg 정도의 완만한 감량이 안전해요.');
    if (rec.muscle && rec.muscle < 30) tail.push('단백질을 한 끼에 20g 이상 챙기면 근육을 지키는 데 도움이 돼요.');
    if (rec.bmi >= 30) tail.push('무리한 단식보다 걷기와 하체 운동을 매일 20분씩 이어 가요.');
    if (!tail.length) tail.push('지금 흐름이면 한 달에 2kg 정도가 적당해요.');
    lines.push(tail.join(' '));
    return lines.join('\n');
  }

  /* ---------------------------------------------------------
     6. 식단 추정 — 제미나이 키가 없으면 내장 표로 계산해요
  --------------------------------------------------------- */
  var FOODS = [
    { k: ['김치찌개'], kcal: 280, c: 20, p: 18, f: 14 },
    { k: ['된장찌개'], kcal: 210, c: 16, p: 15, f: 10 },
    { k: ['라면'], kcal: 500, c: 70, p: 12, f: 18 },
    { k: ['김밥'], kcal: 460, c: 65, p: 14, f: 14 },
    { k: ['비빔밥'], kcal: 560, c: 80, p: 20, f: 16 },
    { k: ['볶음밥'], kcal: 560, c: 78, p: 16, f: 18 },
    { k: ['짜장면'], kcal: 650, c: 95, p: 18, f: 20 },
    { k: ['짬뽕'], kcal: 600, c: 75, p: 24, f: 20 },
    { k: ['탕수육'], kcal: 720, c: 70, p: 25, f: 38 },
    { k: ['치킨'], kcal: 600, c: 20, p: 40, f: 40 },
    { k: ['피자'], kcal: 550, c: 60, p: 22, f: 24 },
    { k: ['햄버거'], kcal: 520, c: 45, p: 24, f: 26 },
    { k: ['토스트'], kcal: 320, c: 36, p: 12, f: 14 },
    { k: ['샌드위치'], kcal: 380, c: 40, p: 18, f: 16 },
    { k: ['떡볶이'], kcal: 480, c: 80, p: 9, f: 12 },
    { k: ['순대'], kcal: 380, c: 45, p: 14, f: 14 },
    { k: ['튀김'], kcal: 420, c: 40, p: 8, f: 24 },
    { k: ['삼겹살'], kcal: 700, c: 5, p: 35, f: 60 },
    { k: ['불고기'], kcal: 520, c: 25, p: 35, f: 30 },
    { k: ['닭가슴살'], kcal: 180, c: 1, p: 35, f: 4 },
    { k: ['계란', '달걀'], kcal: 90, c: 1, p: 7, f: 6 },
    { k: ['고구마'], kcal: 160, c: 35, p: 2, f: 0 },
    { k: ['바나나'], kcal: 110, c: 27, p: 1, f: 0 },
    { k: ['사과'], kcal: 95, c: 25, p: 1, f: 0 },
    { k: ['아메리카노', '커피'], kcal: 10, c: 2, p: 0, f: 0 },
    { k: ['라떼'], kcal: 180, c: 20, p: 8, f: 7 },
    { k: ['우유'], kcal: 150, c: 12, p: 8, f: 8 },
    { k: ['요거트', '요구르트'], kcal: 130, c: 18, p: 6, f: 4 },
    { k: ['샐러드'], kcal: 180, c: 15, p: 8, f: 10 },
    { k: ['국밥'], kcal: 700, c: 80, p: 30, f: 28 },
    { k: ['김치'], kcal: 30, c: 5, p: 2, f: 0 },
    { k: ['밥'], kcal: 300, c: 65, p: 6, f: 1 },
    { k: ['빵'], kcal: 300, c: 50, p: 8, f: 8 }
  ];

  function estimateMeal(raw) {
    var text = String(raw || '').replace(/\s+/g, ' ').trim();
    var low = text.toLowerCase();
    var total = { kcal: 0, c: 0, p: 0, f: 0 };
    var found = [];
    var used = [];
    FOODS.forEach(function (food) {
      for (var i = 0; i < food.k.length; i++) {
        var word = food.k[i];
        if (low.indexOf(word) < 0) continue;
        if (used.some(function (u) { return u.indexOf(word) >= 0 || word.indexOf(u) >= 0; })) return;
        var qty = 1;
        var m = low.match(new RegExp(word + '(?:[^0-9]{0,6})(\\d+(?:\\.\\d+)?)\\s*(인분|개|그릇|공기|잔|병|조각|팩|봉지|장)'));
        if (m) qty = Math.min(6, Math.max(0.5, parseFloat(m[1])));
        total.kcal += food.kcal * qty;
        total.c += food.c * qty; total.p += food.p * qty; total.f += food.f * qty;
        found.push(word + (qty !== 1 ? ' ' + qty : ''));
        used.push(word);
        return;
      }
    });
    if (!found.length) {
      total = { kcal: 380, c: 48, p: 15, f: 14 };
      return { kcal: total.kcal, carb: total.c, protein: total.p, fat: total.f, items: [], note: '비슷한 한 끼로 어림했어요' };
    }
    return {
      kcal: Math.round(total.kcal), carb: Math.round(total.c),
      protein: Math.round(total.p), fat: Math.round(total.f), items: found, note: ''
    };
  }

  function mealReply(est, text, meal) {
    return '[' + (meal || '끼니') + '] 식단에 기록했어요 · 약 ' + est.kcal + 'kcal'
      + '\n탄수화물 ' + est.carb + 'g · 단백질 ' + est.protein + 'g · 지방 ' + est.fat + 'g'
      + (est.note ? '\n' + est.note : '');
  }

  var MEAL_SYSTEM = '너는 케로홀딩스 뷰티실의 식단 관리 사원이다. 사용자가 먹은 음식을 한국어로 적으면 칼로리와 영양소를 추정한다.\n'
    + '아래 JSON 하나만 출력한다. 설명·인사·코드블록은 쓰지 않는다.\n'
    + '{"kcal":520,"carb":60,"protein":25,"fat":15,"items":["김치찌개 1인분","밥 1공기"]}\n'
    + '실제 양이 적혀 있으면 반영하고, 모르면 1인분 기준으로 현실적으로 어림한다.';

  function askGeminiMeal(text, fallback, msgId, key, meal) {
    var kind = mealKindValid(meal) || mealKindNow();
    K.callGemini(MEAL_SYSTEM, [], '먹은 것: ' + text, { maxTokens: 400, temperature: 0.2 })
      .then(function (raw) {
        var m = String(raw || '').match(/\{[\s\S]*\}/);
        var o = m ? JSON.parse(m[0]) : null;
        if (!o || !isFinite(Number(o.kcal))) throw new Error('parse');
        var est = {
          kcal: Math.round(Number(o.kcal)), carb: Math.round(num(o.carb)), protein: Math.round(num(o.protein)),
          fat: Math.round(num(o.fat)), items: Array.isArray(o.items) ? o.items.slice(0, 6) : fallback.items, note: ''
        };
        saveMeal(text, est, kind);
        var chat = chatOf(key, true);
        for (var i = 0; i < chat.length; i++) {
          if (chat[i].id === msgId) { chat[i].text = mealReply(est, text, kind); break; }
        }
        saveH(); renderTalk();
      })
      .catch(function () {
        saveMeal(text, fallback, kind);
        var chat = chatOf(key, true);
        for (var i = 0; i < chat.length; i++) {
          if (chat[i].id === msgId) { chat[i].text = mealReply(fallback, text, kind); break; }
        }
        saveH(); renderTalk();
      });
  }

  function saveMeal(text, est, meal) {
    var h = H();
    var at = nowMs();
    var kind = mealKindValid(meal) || mealKindNow(at);
    h.meals.push({
      id: K.uid('ml-'), date: K.todayKey(), at: at, text: String(text).slice(0, 80),
      kcal: est.kcal, carb: est.carb, protein: est.protein, fat: est.fat, meal: kind
    });
    purgeMeals(h);
    if (h.meals.length > 500) h.meals = h.meals.slice(-500);
    saveH();
    refreshPendingReports(['beauty']);
  }

  /* ---------------------------------------------------------
     7. 일기 · 스터디 · 댕댕이
  --------------------------------------------------------- */
  function saveDiary(text) {
    var h = H();
    var t = K.todayKey();
    var body = String(text || '').trim();
    if (!body) return null;
    var cur = h.diary.filter(function (d) { return d.date === t; })[0];
    if (cur) { cur.text = body; cur.at = nowMs(); }
    else h.diary.push({ id: K.uid('dy-'), date: t, at: nowMs(), text: body });
    purgeDiary(h);
    saveH();
    refreshPendingReports(['daily']);
    return body;
  }

  function nightBrief() {
    var t = K.todayKey();
    var d = (K.state().days || {})[t] || {};
    var tasks = K.state().tasks || [];
    var done = tasks.filter(function (x) { return d.tasks && d.tasks[x.id]; }).length;
    var rest = tasks.length - done;
    var meals = H().meals.filter(function (m) { return m.date === t; });
    var kcal = meals.reduce(function (a, m) { return a + num(m.kcal); }, 0);
    var parts = [];
    parts.push('할 일 ' + done + '/' + tasks.length + (rest ? ' (' + rest + '개 남음)' : ' 모두 완료'));
    if (kcal) parts.push('식단 ' + Math.round(kcal) + 'kcal');
    var w = H().dog.checks.filter(function (c) { return c.date === t; })[0];
    if (w) parts.push('케로베로 ' + w.state);
    return parts.join(' · ');
  }

  function parseStudyDateTime(a, b, c) {
    var y = Number(a), m = Number(b), d = Number(c);
    var dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return K.dayKey(dt);
  }

  function dogNextWeight() {
    var ws = H().dog.weights.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    return ws.length ? ws[ws.length - 1] : null;
  }

  /* --- 댕댕이 체중 — 케로 · 베로 두 마리를 따로 봐요 --- */
  var DOG_KEYS = [{ key: 'kero', name: '케로', emoji: '🐕' }, { key: 'bero', name: '베로', emoji: '🐶' }];
  function dogWeightOf(key) {
    var rows = H().dog.weights.filter(function (w) {
      return w && w[key] !== undefined && w[key] !== null && isFinite(Number(w[key])) && Number(w[key]) > 0;
    }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    var cur = rows.length ? rows[rows.length - 1] : null;
    var prev = rows.length > 1 ? rows[rows.length - 2] : null;
    var diff = (cur && prev) ? Math.round((Number(cur[key]) - Number(prev[key])) * 100) / 100 : null;
    return {
      key: key, cur: cur, prev: prev, diff: diff,
      kg: cur ? Number(cur[key]) : null,
      date: cur ? String(cur.date) : '',
      prevKg: prev ? Number(prev[key]) : null,
      prevDate: prev ? String(prev.date) : ''
    };
  }
  /* 상태 — 이전 기록 대비 증감과 경과일로 판단해요 */
  function dogStateText(w) {
    if (!w || w.kg === null) return '기록 없음';
    if (w.diff === null) return '첫 기록';
    var d = Math.abs(w.diff);
    if (d < 0.05) return '그대로';
    if (d >= 0.3) return w.diff > 0 ? '증가' : '감소';
    return w.diff > 0 ? '조금 증가' : '조금 감소';
  }
  function dogWeightLine(key) {
    var w = dogWeightOf(key);
    var name = key === 'kero' ? '케로' : '베로';
    if (w.kg === null) return name + ' 체중 기록이 아직 없어요';
    var out = name + ' ' + f1(w.kg) + 'kg';
    if (w.diff !== null) out += ' (' + (w.diff > 0 ? '+' : '') + f1(w.diff) + 'kg · ' + dogStateText(w) + ')';
    out += ' · ' + K.shortDate(w.date) + ' 기록';
    var days = K.diffDays(w.date, K.todayKey());
    if (days >= 7) out += ' (' + days + '일 전)';
    return out;
  }
  function dogWeekRows(key) {
    var h = H();
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var k = K.dayKey(K.addDays(new Date(), -i));
      var rec = h.dog.weights.filter(function (w) { return w.date === k; })[0];
      out.push({ date: k, kg: (rec && rec[key] !== undefined && rec[key] !== null && isFinite(Number(rec[key]))) ? Number(rec[key]) : null });
    }
    return out;
  }

  /* ---------------------------------------------------------
     8. 톡 저장 · 읽음
  --------------------------------------------------------- */
  function chatOf(key, create) {
    /* 그룹톡(단톡방)은 없앴어요 — g: 키는 만들지도, 읽지도 않아요 */
    if (String(key || '').indexOf('g:') === 0) return [];
    var h = H();
    if (!Array.isArray(h.chats[key])) {
      if (!create) return [];
      h.chats[key] = [];
    }
    return h.chats[key];
  }

  function pushMsg(key, msg, quiet) {
    /* 2026-12-07 — 그룹톡(단톡방)은 없앴어요. g: 로 가는 말은 저장하지 않아요 */
    if (String(key || '').indexOf('g:') === 0) return msg;
    var chat = chatOf(key, true);
    if (!msg.id) msg.id = K.uid('km-');
    if (!msg.at) msg.at = nowMs();
    chat.push(msg);
    if (chat.length > 100) chat.splice(0, chat.length - 100);
    /* 지금 열어 보고 있는 방에 온 메시지는 바로 읽은 것으로 */
    try {
      if (openKey === key && msg.who !== 'me' && talkBodyEl()) {
        markReadUpTo(key, num(msg.at) + 1);
      }
    } catch (e) { /* 무시 */ }
    if (!quiet) saveH();
    return msg;
  }

  /* 읽음 표시 — '언제까지 읽었는지'(readAt)만 남기고 안 읽은 수는 그때그때 세어요.
     · 같은 메시지를 다시 그리거나 늦게 도착한 옛 표시로는 안 읽음이 되살아나지 않아요.
     · 다른 기기와 맞출 때도 readAt 은 뒤로 가지 않아요(loadState 에서 max 로 합침). */
  var readAtBusy = false;
  function readAtMap() {
    var h = H();
    if (!h.readAt || typeof h.readAt !== 'object') h.readAt = {};
    if (!h.readAtMigrated && !readAtBusy) {
      readAtBusy = true;
      try { migrateReadAt(); } finally { readAtBusy = false; }
    }
    return h.readAt;
  }
  function readAtOf(key) { return num(readAtMap()[key]); }
  function markReadUpTo(key, ms) {
    var map = readAtMap();
    var v = num(ms) || nowMs();
    if (v > num(map[key])) { map[key] = v; return true; }
    return false;
  }
  /* 새 메시지는 보낼 때 이미 readAt 보다 뒤라서, 세는 값은 다시 안 올려도 돼요 */
  function bumpUnread() { paintVeroBadge(); }
  function clearUnread(key) {
    if (!key) return;
    var chat = chatOf(key, false);
    var last = chat.length ? msgAtMs(chat[chat.length - 1]) : 0;
    if (markReadUpTo(key, Math.max(nowMs(), last + 1))) saveH();
    paintVeroBadge();
  }
  function chatUnreadCount(key) {
    var ra = readAtOf(key);
    var chat = chatOf(key, false);
    var n = 0;
    for (var i = 0; i < chat.length; i++) {
      var m = chat[i];
      if (!m || m.who === 'me' || m.who === 'sys') continue;
      if (msgAtMs(m) > ra) n++;
    }
    return n;
  }
  function paintVeroBadge() {
    var el = document.getElementById('vero-stage');
    if (!el) return;
    var n = unreadTotal();
    var b = el.querySelector('.kh-vero-badge');
    if (!n) {
      if (b) b.parentNode.removeChild(b);
      return;
    }
    if (!b) {
      b = document.createElement('span');
      b.className = 'kh-vero-badge';
      el.appendChild(b);
    }
    b.textContent = n > 9 ? '9+' : String(n);
  }

  function unreadOf(key) { return chatUnreadCount(key); }
  function unreadTotal() {
    var n = 0;
    Object.keys(H().chats || {}).forEach(function (k) { n += chatUnreadCount(k); });
    return n;
  }
  /* 옛 카운터(h.unread)만 있던 기록을 지금 상태 그대로 readAt 으로 한 번 옮겨요 */
  function migrateReadAt() {
    var h = H();
    if (h.readAtMigrated) return;
    if (!h.readAt || typeof h.readAt !== 'object') h.readAt = {};
    var old = (h.unread && typeof h.unread === 'object') ? h.unread : {};
    var t = nowMs();
    Object.keys(h.chats || {}).forEach(function (k) {
      var cnt = num(old[k]);
      var chat = chatOf(k, false);
      if (!cnt) { if (num(h.readAt[k]) < t) h.readAt[k] = t; return; }
      var seen = 0;
      var cut = 0;
      for (var i = chat.length - 1; i >= 0; i--) {
        var m = chat[i];
        if (!m || m.who === 'me' || m.who === 'sys') continue;
        seen++;
        if (seen >= cnt) { cut = msgAtMs(chat[i]) - 1; break; }
      }
      h.readAt[k] = cut > 0 ? cut : 0;
    });
    h.unread = {};
    h.readAtMigrated = true;
    saveH();
  }
  function lastMsgOf(key) {
    var chat = chatOf(key, false);
    return chat.length ? chat[chat.length - 1] : null;
  }
  function preview(text) {
    return briefHeadless(text).replace(/\s+/g, ' ').trim().slice(0, 34);
  }

  function chatName(key) {
    if (key.indexOf('b:') === 0) return botName(key.slice(2));
    var g = groupByKey(key);
    if (g) return g.dept ? (deptName(g.dept) + ' 단톡방') : g.name;
    return '톡';
  }
  function chatRole(key) {
    if (key.indexOf('b:') === 0) {
      var code = key.slice(2);
      return deptName(botDept(code)) + ' · ' + botRoleText(code);
    }
    if (key === GROUP_KEYS.vote) return '16마리 투표';
    var g = groupByKey(key);
    if (g && g.dept) return deptName(g.dept) + ' · ' + deptStaff(g.dept).length + '명';
    if (key === GROUP_KEYS.company) return '부서 간 업무 전달';
    return '그룹톡';
  }

  /* ---------------------------------------------------------
     9. 봇 답장
  --------------------------------------------------------- */
  function linkify(text) {
    return esc(text).replace(/(https?:\/\/[^\s<]+)/g, function (m) {
      return '<a href="' + m + '" target="_blank" rel="noopener noreferrer">' + m + '</a>';
    }).replace(/\n/g, '<br>');
  }

  function budgetLine() {
    var ym = K.todayKey().slice(0, 7);
    var sum = K.ledgerSum(ym);
    var budget = K.ledgerBudgetOf() || sum.income;
    if (!sum.expense && !budget) return '이번 달 가계부 기록이 아직 없어요.';
    return '이번 달 지출 ' + won(sum.expense) + (budget ? ' · 예산의 ' + Math.round(sum.expense / budget * 100) + '%' : '');
  }

  var TIPS = [
    '충전기를 한 곳에 모아 두면 아침에 찾는 시간이 줄어요.',
    '냉장고 문에 이번 주에 먹을 것 다섯 개만 붙여 두세요.',
    '자기 전 5분, 내일 입을 옷을 꺼내 두면 아침이 조용해져요.',
    '하루 한 번은 밖을 10분만 걸어 보세요.',
    '알림은 하루 한 번 정한 시간에만 확인해 보세요.',
    '세탁 전 주머니를 한 번 뒤지는 습관만으로도 옷이 오래 가요.',
    '배변패드·사료처럼 자주 사는 건 소모품 칸에 주기를 적어 두면 잊지 않아요.',
    '강아지 산책 뒤 발만 물티슈로 닦아도 바닥 청소가 훨씬 편해져요.',
    '블로그 글감은 떠오를 때 한 줄만 메모해 두면 쓸 때가 훨씬 가벼워요.',
    '배달 앱은 장바구니에 담아 두고 10분 뒤에 다시 보면 절반은 안 시키게 돼요.',
    '휴대폰 충전은 잘 때 침대에서 떨어뜨려 두면 아침 수면 질이 좋아져요.',
    '하루 물 2L는 큰 컵 8번으로 나누면 생각보다 금방 채워져요.',
    '화장품은 뚜껑을 닫기 전에 펌프 끝을 한 번 닦으면 굳지 않아요.',
    '영수증은 사진으로 찍어 두면 가계부 적을 때 숫자 보기 편해요.',
    '소모품 교체일은 [교체 완료]만 눌러 주면 D-day가 알아서 다시 세어요.',
    '주 1회 30분만 ‘정리 시간’으로 정해 두면 집이 무너지지 않아요.',
    '냉동실에 나눠 얼려 둔 밥 한 공기는 야식 충동을 크게 줄여 줘요.',
    '강아지 약은 달력 특별한 일정에 넣어 두면 여권 카드가 같이 챙겨요.',
    '하루 한 번 창문을 5분만 열어도 머리가 훨씬 맑아져요.',
    '사고 싶은 건 위시에 가격까지 적어 두면 예산과 비교해 드려요.',
    '블로그 사진은 같은 자리에서 같은 각도로 찍으면 편집 시간이 줄어요.',
    '목이 뻐근할 때는 팔을 벽에 대고 30초만 밀어 보세요.',
    '통장·카드 앱 알림을 켜 두면 새는 돈을 그날 바로 알아차려요.',
    '케로·베로 발톱은 산책 뒤에 보면 훨씬 차분해요.'
  ];
  var IDEAS = [
    '오늘 사진 한 장만 남겨도 일주일 뒤 블로그 글이 돼요.',
    '안 쓰는 화장품 하나를 오늘 다 써 보고 버릴지 정해 보세요.',
    '집 앞 10분 코스를 정해 두면 산책 고민이 사라져요.',
    '이번 주 배달은 하루만 쉬어 보고 남은 돈을 위시에 넣어 보세요.',
    '방 하나만 10분 타이머로 정리해 보세요.',
    '블로그 제목을 질문형으로 바꾸면 검색이 더 잘 붙어요.'
  ];
  function dayPick(list, salt) {
    var seed = hashStr(String(salt || '') + K.todayKey());
    return list[seed % list.length];
  }

  function replyFor(code, text) {
    var t = K.todayKey();
    var low = String(text || '').toLowerCase();

    /* 오류 감시 인턴 — 지금 상태를 물으면 바로 알려 줘요 */
    if (code === 'BUG') {
      return bugStatusLines().join('\n');
    }

    /* 화장품 담당 신입 — 피부 체크 기반 모닝·나이트 추천 */
    if (code === 'COCO') {
      return cosmoChatReply(text).text;
    }

    /* 뷰티실 건강체크 팀장 — 인바디 표를 붙이면 바로 기록 */
    if (code === 'ENFJ') {
      var ib = parseInbody(text);
      if (ib) {
        var rec = saveInbody(ib);
        return inbodyReply(rec);
      }
      var wm = String(text).match(/(\d{2,3}(?:\.\d+)?)\s*(?:kg|키로)/i);
      if (wm) {
        var fake = { weight: parseFloat(wm[1]), bodyFat: null };
        var last = latestInbody();
        if (!last) return '체중 ' + f1(fake.weight) + 'kg 적어 두었어요. 인바디 표를 붙여 주시면 체지방률까지 같이 기록할게요.';
        return '체중 ' + f1(fake.weight) + 'kg은 인바디 표로 받아 기록할게요. 체지방률·골격근량이 있는 표를 그대로 붙여 주세요.';
      }
      var lastIb = latestInbody();
      if (lastIb) return '최근 인바디는 ' + f1(lastIb.weight) + 'kg · 체지방률 ' + f1(lastIb.bodyFat) + '% (' + (lastIb.verdicts.bodyFat || '—') + ')예요.\n' + inbodyReply(lastIb).split('\n').slice(-1)[0];
      return '인바디 표를 그대로 붙여 주시면 체중·체지방률·골격근량·BMI·체지방량을 한 번에 기록해 둘게요.';
    }

    /* 비서실장 — 전체 점검·평가 */
    if (code === 'ISTP') {
      return auditText();
    }

    /* 식단 관리 사원 */
    if (code === 'ISFP') {
      var est = estimateMeal(text);
      var kind0 = mealKindNow();
      saveMeal(text, est, kind0);
      return mealReply(est, text, kind0);
    }

    /* 맨몸 운동 PT 사원 */
    if (code === 'ESTP') {
      var w = todayWorkout();
      return '오늘의 맨몸운동은 「' + w.title + '」예요. ' + w.note + '\n' + w.url;
    }

    /* 일기 적는 사원 */
    if (code === 'INFP') {
      if (/브리핑|요약|오늘 어때/.test(text)) return '오늘 밤 브리핑: ' + nightBrief();
      var saved = saveDiary(text);
      if (!saved) return '오늘 있었던 일을 한 줄만 적어 주세요.';
      return '오늘 일기 저장했어요. 한 달 뒤에 조용히 정리해 둘게요.\n밤 브리핑: ' + nightBrief();
    }

    /* 소모품·쇼핑 우선순위 사원 — 위시는 이름+가격을 같이 받아 이번 달 예산과 비교해요 */
    if (code === 'ESTJ') {
      /* 예산만 물어보면 바로 남은 돈을 알려 줘요 */
      if (/예산|남은 ?돈|얼마나 ?남/.test(text) && !/사고|위시|살 ?것/.test(text)) {
        var bb = monthBudget();
        if (!bb.has) return '이번 달 예산이 아직 없어요. 가계부에서 [이번 달 예산]을 정해 주시면 위시 가격과 바로 비교해 드릴게요.';
        return '이번 달 예산 ' + won(bb.base) + ' 중 ' + won(bb.expense) + '을 썼어요. 남은 예산은 ' + won(bb.left) + '이에요.';
      }
      /* 소모품 교체 문의 */
      if (/소모품|교체/.test(text) && !/사고|위시|살 ?것/.test(text)) {
        var dd = consDueList();
        var cc = H().shop.consumables;
        if (!cc.length) return '등록된 소모품이 없어요. CALCULATE 서랍의 [소모품] 칸에서 이름·교체 주기·마지막 교체일을 적어 주세요.';
        if (dd.length) return '교체할 때가 된 소모품이 있어요: ' + dd.slice(0, 5).map(function (x) { return x.c.text + ' ' + consDdayText(x.c); }).join(' · ');
        return '소모품 ' + cc.length + '개 모두 아직 여유가 있어요. 가장 급한 건 ' + consSorted()[0].text + ' ' + consDdayText(consSorted()[0]) + '예요.';
      }
      var parsed = parseWantInput(text);
      var item = String(parsed.text || '').replace(/살 것|사야|필요해?|부족|주문|추가|해줘|해 줘|올려|등록|올리기/g, ' ')
        .replace(/[:·,]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 30);
      if (!item) return '살 것이 있으면 이름을 적어 주세요. (예: 에어프라이어 89,000원 위시)';
      var prio = /급|먼저|빨리/.test(text) ? 'high' : 'mid';
      addWant(item, prio, parsed.price);
      var line = "살 것 목록에 '" + item + "'" + (parsed.price ? ' ' + won(parsed.price) + '으로' : '') + ' 올렸어요. '
        + (prio === 'high' ? '먼저 살 것' : '보통') + '으로 두었습니다.';
      if (parsed.price) {
        var mb2 = monthBudget();
        if (!mb2.has) line += '\n가계부에 이번 달 예산을 정해 두면 지금 사도 되는지 비교해 드릴게요.';
        else if (parsed.price <= mb2.left) line += '\n이번 달 남은 예산 ' + won(mb2.left) + '이라 지금 사도 여유 있어요.';
        else line += '\n이번 달 남은 예산 ' + won(mb2.left) + '보다 ' + won(parsed.price - mb2.left) + ' 커서 다음 달에 사는 걸 추천해요.';
      }
      return line;
    }

    /* 산 것 좋아/싫어 사원 */
    if (code === 'ESFJ') {
      var bLow = String(text);
      var bLike = !/싫|싫었|별로|실망|후회|아쉬|재구매\s*(?:안|금지|no)/.test(bLow);
      var nm = bLow.replace(/좋아|좋았|좋았어|좋았어요|만족|싫어|싫었|싫었어|싫었어요|별로|실망|후회|아쉬|샀|구매|샀어|샀어요|별점|:|\(|\)|\s+/g, ' ').trim().slice(0, 30);
      if (!nm) return '산 물건 이름과 좋아/싫어를 같이 적어 주세요. (예: 배변패드 좋아)';
      addBought(nm, bLike);
      return "'" + nm + "' 산 것에 넣고 '" + (bLike ? '좋아' : '싫어') + "'로 기록했어요.";
    }

    /* 스터디 사원 */
    if (code === 'INTJ') {
      var dm = String(text).match(/(20\d{2})[-.년\/]\s*(\d{1,2})[-.월\/]\s*(\d{1,2})/);
      if (dm) {
        var dateKey = parseStudyDateTime(dm[1], dm[2], dm[3]);
        if (dateKey) {
          var type = /입학/.test(text) ? '입학' : (/졸업/.test(text) ? '졸업' : (/응시/.test(text) ? '응시일' : '시험일'));
          var nm2 = String(text).replace(dm[0], '').replace(/입학|졸업|응시일|시험일|시험|응시|일정|D-?\d+/g, '').replace(/[:·,\s]+/g, ' ').trim().slice(0, 24) || '스터디';
          addStudy(nm2, type, dateKey);
          return '스터디에 ' + nm2 + ' · ' + type + ' ' + K.shortDate(dateKey) + ' (' + ddayText(dateKey) + ') 등록했어요.';
        }
      }
      var st = H().study.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); })[0];
      if (st) return '가장 가까운 스터디는 ' + st.name + ' · ' + st.type + ' ' + K.shortDate(st.date) + ' (' + ddayText(st.date) + ')예요.';
      return '스터디 이름과 날짜를 적어 주세요. (예: 정보처리기사 시험 2027-05-01)';
    }

    /* 케로베로 관리인 */
    if (code === 'INFJ') {
      var lowDog = String(text);
      var nums = [];
      var reDog = /(\d{1,2}(?:\.\d+)?)\s*(?:kg|키로)/gi;
      var mDog;
      while ((mDog = reDog.exec(lowDog))) nums.push(parseFloat(mDog[1]));
      if (nums.length) {
        var hDog = H();
        var tDog = K.todayKey();
        var wBeforeChat = dogWeightSnap();
        var recDog = null;
        hDog.dog.weights.forEach(function (w) { if (w.date === tDog) recDog = w; });
        if (!recDog) { recDog = { date: tDog }; hDog.dog.weights.push(recDog); }
        var wantK = /케로/.test(lowDog), wantB = /베로/.test(lowDog);
        var said = [];
        if (wantK && !wantB) { recDog.kero = nums[0]; said.push('케로 ' + f1(nums[0]) + 'kg'); }
        else if (wantB && !wantK) { recDog.bero = nums[0]; said.push('베로 ' + f1(nums[0]) + 'kg'); }
        else if (nums.length >= 2) {
          recDog.kero = nums[0]; recDog.bero = nums[1];
          said.push('케로 ' + f1(nums[0]) + 'kg', '베로 ' + f1(nums[1]) + 'kg');
        } else {
          recDog.kero = nums[0]; said.push('케로 ' + f1(nums[0]) + 'kg');
        }
        hDog.dog.weights.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
        saveH();
        refreshPendingReports(['dog']);
        refreshPassportDoctor();
        try { dogWeightAlert(wBeforeChat); } catch (e) { /* 무시 */ }
        return said.join(' · ') + ' 기록했어요.\n' + dogWeightLine('kero') + '\n' + dogWeightLine('bero');
      }
      var stt = /좋음|좋아|괜찮/.test(text) ? '좋음' : (/나쁨|안좋|별로/.test(text) ? '나쁨' : (/보통/.test(text) ? '보통' : ''));
      if (stt) {
        setDogCheck(stt, '');
        return '오늘 케로베로 건강 체크는 ' + stt + '으로 기록했어요.';
      }
      if (/구충|심장/.test(text)) {
        var dw = K.dewormNextKey(), hw = K.heartNextKey();
        return '구충제 ' + ddayText(dw) + (dw ? ' (' + K.shortDate(dw) + ')' : '') + '\n심장사상충 ' + ddayText(hw) + (hw ? ' (' + K.shortDate(hw) + ')' : '');
      }
      return '케로·베로 체중을 따로 적어 주세요. (예: 케로 6.2kg 베로 3.1kg)\n' + dogWeightLine('kero') + '\n' + dogWeightLine('bero');
    }

    if (code === 'ISTJ') return budgetLine() + '\n' + (H().shop.want.length ? '살 것 목록은 ' + H().shop.want.length + '개예요.' : '살 것 목록은 비어 있어요.');
    if (code === 'ENTJ') {
      var items = K.ledgerTopExpenses(K.todayKey().slice(0, 7), 1);
      return items.length ? '이번 달 가장 큰 지출은 ' + items[0].text + ' ' + won(items[0].amount) + '이에요. 이 항목부터 줄여 보죠.' : '지출 기록이 쌓이면 줄일 곳을 짚어 드릴게요.';
    }
    if (code === 'ISFJ') {
      var fixed = K.ledgerFixedActiveList ? K.ledgerFixedActiveList() : K.ledgerFixedList();
      var next = fixed.filter(function (f) { return Number(f.day) >= new Date().getDate(); })[0] || fixed[0];
      return next ? '다음 고정지출은 ' + next.name + ' ' + won(next.amount) + ' · ' + next.day + '일이에요.' : '등록된 고정지출이 없어요.';
    }
    if (code === 'ESFJ') {
      var b = H().shop.bought;
      if (!b.length) return '산 것 기록이 아직 없어요.';
      var bLike = b.filter(function (x) { return boughtLike(x); }).length;
      return '산 것 ' + b.length + '개 · 좋아 ' + bLike + ' · 싫어 ' + (b.length - bLike) + '이에요.';
    }
    if (code === 'ENFP') {
      var dd = (K.state().days || {})[t] || {};
      var done = (K.state().tasks || []).filter(function (x) { return dd.tasks && dd.tasks[x.id]; }).length;
      return '오늘 할 일 ' + done + '/' + (K.state().tasks || []).length + ' 했어요. ' + (done >= (K.state().tasks || []).length ? '전부 끝냈어요!' : '남은 것부터 하나씩 가요.');
    }
    if (code === 'INTP') {
      return TIPS[hashStr('tip-' + t + text) % TIPS.length];
    }

    /* 워크부팀장 — 오늘 리스트와 알림 겹침 */
    if (code === 'ESFP') {
      var wd = workDayList();
      var out = [];
      if (wd.today.length) {
        out.push('오늘 리스트 ' + wd.todayDone.length + '/' + wd.today.length + (wd.todayOpen.length ? ' · 남은 ' + wd.todayOpen.length + '개' : ' · 다 끝냈어요'));
        wd.todayOpen.slice(0, 4).forEach(function (it) { out.push('· ' + workShort(workItemName(it), 30)); });
      } else if (wd.openNoDue.length) {
        out.push('오늘 기한 리스트는 없어요 · 기한 없는 리스트 ' + wd.openNoDue.length + '개');
        wd.openNoDue.slice(0, 3).forEach(function (it) { out.push('· ' + workShort(workItemName(it), 30)); });
      } else {
        out.push('오늘 기한으로 잡힌 리스트가 없어요. 3번 방 리스트에 날짜를 넣어 두면 제가 매일 브리핑할게요.');
      }
      if (wd.late.length) out.push('지난 리스트 ' + wd.late.length + '개가 남아 있어요.');
      var wm = workAlarmHits(wd);
      if (wm.length) {
        wm.slice(0, 2).forEach(function (m) {
          out.push('알림 「' + workShort(m.alarm, 26) + '」가 「' + workShort(m.item, 20) + '」와 겹쳐요 (' + m.tokens.join('·') + ')');
        });
      } else if ((K.state().alarms || []).length) {
        out.push('알림 칸 ' + (K.state().alarms || []).length + '개 중 겹치는 건 없어요.');
      }
      return out.join('\n');
    }

    /* 리스트머니 — 대괄호 금액 집계 */
    if (code === 'ENTP') {
      var wt = workTotals();
      var rows = ['오늘 ' + won(wt.day) + ' · 이번 달 ' + won(wt.month) + ' · 올해 ' + won(wt.year)];
      var typed = workAmounts(text);
      if (typed.length) {
        rows.push('적어 주신 ' + won(typed.reduce(function (a, n) { return a + n; }, 0)) + '은 리스트에 넣기 전이라 아직 합계에 없어요.');
        rows.push('3번 방 리스트에 [금액] 형태로 적으면 다음 브리핑부터 자동으로 더해 둘게요.');
      }
      var mline = workYearMonths(wt.y).map(function (n, i) { return n ? (i + 1) + '월 ' + won(n) : ''; }).filter(Boolean);
      if (mline.length) rows.push('월별: ' + mline.join(' · '));
      return rows.join('\n');
    }

    return '맡은 일은 ' + botRole(code) + '이에요. 필요한 걸 적어 주시면 그대로 처리할게요.';
  }

  /* 스크립트에 없는 말에 답할 때 — 제미나이로 답해요 */
  function genericBotReply(code) {
    return '맡은 일은 ' + botRole(code) + '이에요. 필요한 걸 적어 주시면 그대로 처리할게요.';
  }
  function botPersona(code) {
    var bot = K.mbtiBot ? K.mbtiBot(code) : null;
    var trait = (bot && bot.trait) ? String(bot.trait) : '';
    var own = K.botNoteBlock ? K.botNoteBlock(code) : '';
    return (own ? own + '\n\n' : '') + '너는 케로왕국 ' + deptName(botDept(code)) + ' 부서의 ' + botName(code) + '다. '
      + (trait ? trait + ' ' : '') + '맡은 일: ' + botRole(code) + '. '
      + '사장님에게 한국어 반말로 짧고 다정하게 답한다. 인사말 없이 바로 답하고 3줄을 넘기지 않는다.';
  }
  function aiBotReply(code, key, text) {
    var botMsg = pushMsg(key, { who: 'bot', code: code, text: '…' });
    saveH();
    renderTalk();
    var hist = [];
    var chat = chatOf(key, false) || [];
    for (var i = chat.length - 1; i >= 0 && hist.length < 6; i--) {
      var m = chat[i];
      if (!m || m.id === botMsg.id || !m.text) continue;
      hist.unshift({ role: m.who === 'me' ? 'user' : 'model', text: String(m.text) });
    }
    K.callGemini(botPersona(code), hist, text, { maxTokens: 300, temperature: 0.9 })
      .then(function (t) {
        var body = String(t || '').trim();
        botMsg.text = body || '답을 못 했어요 · 잠시 뒤 다시 말해 주세요';
        saveH();
        renderTalk();
      })
      .catch(function (err) {
        botMsg.text = '답을 못 했어요 · ' + ((K.geminiErrorText && K.geminiErrorText(err)) || '잠시 뒤 다시');
        saveH();
        renderTalk();
      });
  }

  /* ---------------------------------------------------------
     9-1. 화장품 담당 신입(코코)
     · 매일 피부 상태 1~5단계 → 보유 화장품 '종류·핵심 성분'으로 모닝·나이트 추천
     · 새 화장품은 직접 등록 폼으로 (자동으로 넣지 않아요)
  --------------------------------------------------------- */
  var SKIN_KEYS = ['trouble', 'dry', 'oil', 'dull', 'sens'];

  function skinCheckedCount() {
    var s = K.state().skinCheck;
    if (!s || s.date !== K.todayKey() || !s.v) return 0;
    var n = 0;
    SKIN_KEYS.forEach(function (k) { if (Number(s.v[k]) >= 1) n++; });
    return n;
  }
  function skinPlanShort() {
    var sm = K.skinSummary ? K.skinSummary() : null;
    if (!sm) return null;
    return {
      label: sm.label,
      morning: sm.plan.morning,
      night: sm.plan.night,
      note: sm.plan.note
    };
  }
  function skinPlanLines(detail) {
    var sm = skinPlanShort();
    if (!sm) return [];
    var out = ['[오늘 피부] ' + sm.label];
    if (detail) {
      out.push('모닝');
      sm.morning.forEach(function (x, i) { out.push(' ' + (i + 1) + '. ' + x.t + ' — ' + x.n); });
      out.push('나이트');
      sm.night.forEach(function (x, i) { out.push(' ' + (i + 1) + '. ' + x.t + ' — ' + x.n); });
      if (sm.note) out.push('', sm.note);
      return out;
    }
    out.push('모닝: ' + sm.morning.map(function (x) { return workShort(x.t, 16); }).join(' → '));
    out.push('나이트: ' + sm.night.map(function (x) { return workShort(x.t, 16); }).join(' → '));
    if (sm.note) out.push(sm.note);
    return out;
  }
  function skinPlanDetailText() {
    var lines = skinPlanLines(true);
    return lines.length ? lines.join('\n') : '';
  }

  /* 이름에서 종류·성분 키워드만 읽어 '이름으로 보면 …' 수준으로 알려 줘요 */
  var COSMO_ACTS = [
    { re: /네시픽|라이스|쌀/, label: '쌀발효' },
    { re: /알부민/, label: '알부민' },
    { re: /카니카|아르니카/, label: '아르니카·진정' },
    { re: /펩타/, label: '펩타이드' },
    { re: /콜라겐/, label: '콜라겐' },
    { re: /밀키|글로우/, label: '결광' },
    { re: /어성초/, label: '어성초' },
    { re: /글루타치온/, label: '글루타치온' },
    { re: /나이아신/, label: '나이아신아마이드' },
    { re: /PDRN|피디알엔/, label: 'PDRN' },
    { re: /아바파하|필링|각질|AHA|BHA|PHA/, label: 'AHA·BHA·PHA' },
    { re: /레티놀/, label: '레티놀' },
    { re: /세라마이드/, label: '세라마이드' },
    { re: /스쿠알란/, label: '스쿠알란' },
    { re: /스네일|달팽이/, label: '스네일뮤신' },
    { re: /히알루론/, label: '히알루론산' },
    { re: /병풀|시카|센텔라/, label: '병풀' },
    { re: /진정/, label: '진정' },
    { re: /수분|보습|하이드라|아쿠아/, label: '수분' },
    { re: /미백|톤업|브라이트닝|멜라/, label: '미백' },
    { re: /탄력|리프팅/, label: '탄력' },
    { re: /장벽|배리어/, label: '장벽' }
  ];
  function cosmoKindLine(t) {
    var s = String(t || '');
    var kind = /선\s?크림|선스크린/.test(s) ? '선크림'
      : (/아바파하|필링|각질|패드/.test(s) ? '각질·스페셜'
        : (/앰플/.test(s) ? '앰플'
          : (/세럼/.test(s) ? '세럼'
            : (/에센스/.test(s) ? '에센스'
              : (/토너/.test(s) ? '토너'
                : (/미스트/.test(s) ? '미스트'
                  : (/크림/.test(s) ? '크림' : '')))))));
    var acts = [];
    COSMO_ACTS.forEach(function (a) { if (a.re.test(s) && acts.indexOf(a.label) < 0) acts.push(a.label); });
    if (!kind && !acts.length) return '';
    return '이름으로 보면 ' + (kind ? '종류는 ' + kind : '종류는 아직 모르겠어요')
      + (acts.length ? ' · 성분은 ' + acts.join('·') : '') + ' 같아요.';
  }

  function cosmoChatReply(text) {
    var t = String(text || '');
    var sm = K.skinSummary ? K.skinSummary() : null;
    var lines = [];
    var actions = [];
    if (/등록|추가|새로|샀/.test(t)) {
      var hit0 = cosmoKindLine(t.replace(/등록|추가|새로|샀어|샀|해줘|해 줘|넣어/g, ' '));
      lines.push(hit0 || '이름·종류·핵심 성분을 적어 두면 보유 화장품에 넣어 둘게요.');
      lines.push('아래 [화장품 등록]에서 종류와 성분을 골라 저장해 주세요.');
      actions.push({ id: 'add', label: '화장품 등록' });
      return { text: lines.join('\n'), actions: actions };
    }
    if (/피부|루틴|체크|추천|오늘|상태|어때/.test(t) || !t.trim()) {
      if (sm) {
        lines.push(skinPlanDetailText());
        actions.push({ id: 'add', label: '화장품 등록' });
      } else {
        lines.push('오늘 피부 상태를 먼저 알려 주세요. 트러블·건조함·유분기·칙칙함·민감도를 1~5로 누르면, 보유 화장품의 종류·성분을 보고 오늘 모닝·나이트를 골라 드릴게요.');
        actions.push({ id: 'skin', label: '피부 체크하기' });
      }
      return { text: lines.join('\n'), actions: actions };
    }
    var hit = cosmoKindLine(t);
    if (hit) {
      lines.push('「' + workShort(t, 40) + '」');
      lines.push(hit);
      lines.push('보유 화장품에 넣으려면 [화장품 등록]에서 종류·핵심 성분을 같이 저장해 주세요.');
      actions.push({ id: 'add', label: '화장품 등록' });
      if (sm) actions.push({ id: 'plan', label: '오늘 루틴 보기' });
      else actions.push({ id: 'skin', label: '피부 체크하기' });
    } else {
      lines.push('새 화장품은 [화장품 등록]으로 이름·종류·핵심 성분을 적어 두면 보유 화장품에 들어가요.');
      actions.push({ id: 'add', label: '화장품 등록' });
      if (sm) actions.push({ id: 'plan', label: '오늘 루틴 보기' });
      else actions.push({ id: 'skin', label: '피부 체크하기' });
    }
    return { text: lines.join('\n'), actions: actions };
  }

  /* 오늘 피부 체크가 끝나면 뷰티 단톡방에 코코가 리포트를 올려요 */
  function skinPlanShare(vals, plan) {
    var key = GROUP_KEYS.beauty;
    var label = K.skinLabelOf ? K.skinLabelOf(vals) : '';
    var lines = ['[오늘 피부 체크] ' + label, '보유 화장품 종류·성분으로 골라 봤어요.'];
    lines.push('모닝: ' + (plan.morning || []).map(function (x) { return x.t; }).join(' → '));
    lines.push('나이트: ' + (plan.night || []).map(function (x) { return x.t; }).join(' → '));
    if (plan.note) lines.push(plan.note);
    var who = deptRoleCode('beauty', ['화장품', '피부', '루틴']);
    if (!who) return;
    pushMsg(key, { who: 'bot', code: who, text: lines.join('\n') }, true);
    bumpUnread(key);
    saveH();
    if (openKey === key && talkBodyEl()) renderTalk();
    refreshPendingReports(['beauty']);
  }
  K.skinPlanShare = skinPlanShare;

  /* '에어프라이어 89,000원 위시'에서 이름과 가격을 나눠 읽어요 */
  function parseWantInput(raw) {
    var text = String(raw || '').replace(/\s+/g, ' ').trim();
    var price = 0;
    if (!text) return { text: '', price: 0 };
    /* 8.9만원 → 89000원 */
    var man = text.match(/(\d+(?:\.\d+)?)\s*만\s*원?/);
    if (man) {
      price = Math.round(parseFloat(man[1]) * 10000);
      text = (text.slice(0, man.index) + ' ' + text.slice(man.index + man[0].length));
    } else {
      var m = text.match(/(\d[\d,\.]{2,})\s*(?:원|₩)/) || text.match(/^(?:가격\s*)?(\d[\d,]{2,})\s*$/);
      if (m) {
        price = Math.round(Number(String(m[1]).replace(/[^0-9]/g, '')));
        text = (text.slice(0, m.index) + ' ' + text.slice(m.index + m[0].length));
      }
    }
    text = text.replace(/위시리스트|위시|사고\s*싶어요?|사고\s*싶음|살\s*것|가격|구매\s*예정/g, ' ')
      .replace(/[()\[\]{}<>]/g, ' ').replace(/\s+/g, ' ').trim();
    return { text: text.slice(0, 40), price: (isFinite(price) && price > 0) ? price : 0 };
  }

  /* 쇼핑 목록 */
  function addWant(text, prio, price) {
    var h = H();
    var body = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!body) return null;
    var p = Math.round(Number(price) || 0);
    p = (isFinite(p) && p > 0) ? p : 0;
    var cur = h.shop.want.filter(function (w) { return w.text === body; })[0];
    if (cur) {
      cur.prio = prio || cur.prio;
      if (p) cur.price = p;
      saveH(); refreshPendingReports(['finance']); return cur;
    }
    var it = { id: K.uid('sw-'), text: body, prio: prio || 'mid', price: p, at: nowMs() };
    h.shop.want.push(it);
    saveH();
    refreshPendingReports(['finance']);
    return it;
  }
  function addBought(text, like, price, brand, seller) {
    var h = H();
    var body = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    var br = String(brand || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    if (!body) body = br;
    if (!body) return null;
    var pr = Math.round(Number(price) || 0);
    var sl = cleanSeller(seller);
    var it = { id: K.uid('sb-'), brand: br, text: body, like: like !== false, price: (isFinite(pr) && pr > 0) ? pr : 0, at: nowMs() };
    if (sl) it.seller = sl;
    h.shop.bought.unshift(it);
    saveH();
    refreshPendingReports(['finance']);
    return it;
  }
  /* 소모품 — 이름 · 교체 주기(일) · 마지막 교체일 */
  function saveCons(id, text, cycle, last) {
    var h = H();
    var name = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    var cyc = Math.round(Number(cycle));
    if (!name) { K.toast('소모품 이름을 적어 주세요'); return null; }
    if (!isFinite(cyc) || cyc <= 0) cyc = 30;
    cyc = Math.min(3650, cyc);
    var day = /^\d{4}-\d{2}-\d{2}$/.test(String(last || '')) ? String(last) : K.todayKey();
    var cur = null;
    if (id) h.shop.consumables.forEach(function (c) { if (c.id === id) cur = c; });
    if (cur) {
      cur.text = name; cur.cycle = cyc; cur.last = day;
    } else {
      cur = { id: K.uid('sc-'), text: name, cycle: cyc, last: day, at: nowMs() };
      h.shop.consumables.push(cur);
    }
    saveH();
    refreshPendingReports(['finance']);
    return cur;
  }
  function consDone(id) {
    var h = H();
    var t = K.todayKey();
    var hit = null;
    h.shop.consumables.forEach(function (c) { if (c.id === id) c.last = t, hit = c; });
    if (!hit) return;
    /* 오늘 교체했다고 알렸으니 오늘 다시 알리지 않아요 */
    if (h.consPing) delete h.consPing[id];
    saveH();
    refreshPendingReports(['finance']);
    K.toast(hit.text + ' 교체 완료 · ' + consDdayText(hit));
  }
  function setDogCheck(state, note) {
    var h = H();
    var t = K.todayKey();
    h.dog.checks = h.dog.checks.filter(function (c) { return c.date !== t; });
    h.dog.checks.push({ date: t, state: state, note: note || '' });
    saveH();
    refreshPendingReports(['dog']);
  }
  function addStudy(name, type, date) {
    var h = H();
    h.study.push({ id: K.uid('st-'), name: String(name).slice(0, 30), type: type, date: date });
    saveH();
    refreshPendingReports(['daily']);
  }

  /* ---------------------------------------------------------
     10. 그룹톡 — 회사 단톡방 · 월간 보고서 · 투표
  --------------------------------------------------------- */
  /* ---------------------------------------------------------
     10-1. 단톡방 — 회사 · 부서별 대화 만들기
  --------------------------------------------------------- */
  function todayData() {
    var d = (K.state().days || {})[K.todayKey()] || {};
    var tasks = K.state().tasks || [];
    var left = tasks.filter(function (x) { return !(d.tasks && d.tasks[x.id]); });
    var ym = K.todayKey().slice(0, 7);
    var sum = K.ledgerSum(ym);
    var budget = K.ledgerBudgetOf() || sum.income;
    return {
      ym: ym, sum: sum, budget: budget,
      left: budget > 0 ? budget - sum.expense : 0,
      tasksLeft: left.length, tasksAll: tasks.length,
      want: (H().shop.want || []),
      bought: (H().shop.bought || []),
      fixed: (K.ledgerFixedActiveList ? K.ledgerFixedActiveList() : K.ledgerFixedList()),
      top: K.ledgerTopExpenses(ym, 2),
      ib: latestInbody(),
      dw: K.dewormNextKey(), hw: K.heartNextKey(),
      meals: H().meals.filter(function (m) { return String(m.date).slice(0, 10) === K.todayKey(); }),
      study: H().study.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }),
      diaryToday: H().diary.filter(function (e) { return e.date === K.todayKey(); }).length
    };
  }

  function moneyLine(n) {
    n = n || todayData();
    if (!n.budget) return '이번 달 예산을 아직 안 정했어요. 수입을 적어 두면 남은 돈까지 바로 계산해 드려요.';
    return '이번 달 예산 ' + won(n.budget) + ' 중 ' + won(n.sum.expense) + ' 썼어요. 남은 ' + won(Math.max(0, n.left)) + '이에요.';
  }

  function wantLine(n) {
    n = n || todayData();
    if (!n.want.length) return '살 것 목록은 비어 있어요. 소모품은 아직 넉넉해요.';
    var w = n.want[0];
    return "살 것에 '" + w.text + "'이 올라와 있어요" + (w.prio === 'high' ? ' — 우선순위 높음이에요.' : '.');
  }

  function fixedLine(n) {
    n = n || todayData();
    if (!n.fixed.length) return '고정지출은 아직 안 적혀 있어요. 통신·구독부터 넣어 두면 한 달 총액이 바로 보여요.';
    var f = n.fixed[0];
    return '고정지출 ' + n.fixed.length + '개, 한 달 ' + won(n.fixed.reduce(function (a, x) { return a + num(x.amount); }, 0)) + '이에요. 다음 결제는 ' + f.name + ' ' + f.day + '일이에요.';
  }

  function dogLine(n) {
    n = n || todayData();
    var out = [];
    if (n.dw) out.push('구충 ' + ddayText(n.dw) + '이에요');
    if (n.hw) out.push('심장사상충 ' + ddayText(n.hw));
    if (!out.length) return '케로·베로 일정은 아직 비어 있어요.';
    return out.join(' · ') + '.';
  }

  function beautyLine(n) {
    n = n || todayData();
    if (!n.ib) return '인바디 기록이 있으면 체지방률까지 같이 봐 드릴게요.';
    return '체중 ' + f1(n.ib.weight) + 'kg · 체지방률 ' + f1(n.ib.bodyFat) + '%로 기록돼 있어요.';
  }

  /* 맡은 업무가 맞는 사원을 찾아요 (없으면 빈 값) */
  function staffMatch(staff, words) {
    for (var i = 0; i < (staff || []).length; i++) if (roleHits(staff[i], words)) return staff[i];
    return '';
  }
  /* 그 부서에서 이 일을 맡은 사원 — 없으면 팀장(부서장), 부서가 비었으면 빈 값 */
  function deptRoleCode(dept, words) {
    var staff = deptStaff(dept);
    if (!staff.length) return '';
    return staffMatch(staff, words) || leadOfStaff(staff) || staff[0];
  }

  /* 회사 단톡방 — 하루 한 번, 실제 데이터로 짧은 아침 회의
     · 말하는 사원은 그때그때 지금 부서·맡은 업무를 보고 골라요 */
  function companyThread() {
    var n = todayData();
    var out = [];
    var spoke = {};
    var all = allStaff();
    var sayIn = function (dept, words, text) {
      if (!text) return;
      var staff = deptStaff(dept);
      var c = staffMatch(staff, words) ? pickTalker(staff, words, spoke) : '';
      /* 그 부서에 그 일을 맡은 사원이 없으면 회사 전체에서 찾아요 */
      if (!c && staffMatch(all, words)) c = pickTalker(all, words, spoke);
      /* 그래도 없으면 그 부서 사원이 돌아가며 말해요 (부서가 비었으면 회사 전체) */
      if (!c) c = pickTalker(staff.length ? staff : all, [], spoke);
      if (c) out.push([c, text]);
    };
    /* 회의를 여는 사원 — 비서실이 있으면 비서실장, 없으면 가장 높은 직급 */
    var chair = leadOfStaff(deptStaff('office')) || leadOfStaff(all);
    if (chair) out.push([chair, '다들 오늘 챙길 것만 짧게 공유해 주세요.']);
    sayIn('finance', ['재무', '가계부', '예산', '지출', '결재', '요약'], moneyLine(n));
    sayIn('intern', ['쇼핑', '소모품', '구매', '살 것'], wantLine(n));
    if (n.dw || n.hw) sayIn('dog', ['주치의', '건강', '체중', '구충'], dogLine(n));
    /* 식단 PT쌤 ↔ 운동 PT쌤 — 오늘 칼로리와 목표 체중으로 강도를 맞춰요 */
    sayIn('beauty', ['식단', '칼로리', '끼니'], '오늘 식단 — ' + dietTodayLines(2)[0]);
    sayIn('beauty', ['운동', 'PT', '근력'], dietPairLine());
    if (n.tasksLeft) sayIn('intern', ['데일리', '할 일', '총괄'], '오늘 할 일 ' + n.tasksLeft + '개 남았어요. 저녁 전에 하나만 더 하면 좋겠어요.');
    if (n.top.length) sayIn('finance', ['절약', '소비', '분석'], '가장 큰 지출은 ' + n.top[0].text + ' ' + won(n.top[0].amount) + '이에요. 이번 주는 여기부터 줄여 봐요.');
    /* 전체 점검 → 각 팀장이 대화를 종합한 결론 */
    sayIn('office', ['점검', '결재', '오류', '전체'], '전체 점검 공유합니다. ' + auditLines().slice(0, 3).join(' · '));
    ['finance', 'beauty', 'work'].forEach(function (dept) {
      var lead = teamLead(dept);
      if (lead) out.push([lead, teamLeadFinal(dept)]);
    });
    if (chair) out.push([chair, '정리되면 보고서에 그대로 올릴게요.']);
    return out.slice(0, 12);
  }

  /* 부서 단톡방 — 그 부서 사원끼리만 업무 분담 (다른 부서 사원은 부르지 않아요) */
  function deptThread(dept) {
    var n = todayData();
    var out = [];
    var staff = deptStaff(dept);
    if (!staff.length) return out;
    var spoke = {};
    var say = function (words, text) {
      if (!text) return;
      var c = pickTalker(staff, words, spoke);
      if (c) out.push([c, text]);
    };
    var lead = teamLead(dept);
    var leadSay = function (text) { if (lead && text) out.push([lead, text]); };
    if (dept === 'finance') {
      leadSay('[부서 보고] ' + deptReportSummary('finance'));
      say(['재무', '가계부', '예산', '지출', '결재', '요약'], moneyLine(n));
      say(['절약', '소비', '분석'], n.top.length ? ('가장 큰 지출은 ' + n.top[0].text + ' ' + won(n.top[0].amount) + '이에요. 다음 주엔 이 항목부터 줄여 볼게요.') : '이번 달 지출이 아직 적어요. 고정지출부터 채워 두면 분석이 쉬워져요.');
      say(['고정지출', '구독', '정기', '결제'], fixedLine(n));
      say(['살 것', '쇼핑', '구매', '소모품', '위시', '우선순위'], wantLine(n));
      if (n.bought.length) {
        var b = n.bought[n.bought.length - 1];
        say(['만족', '후기', '산 것'], "'" + b.text + "'은 '" + (boughtLike(b) ? '좋아' : '싫어') + "'로 남겨 뒀어요." + (boughtLike(b) ? '' : ' 다시 사지는 않을게요.'));
      } else {
        say(['만족', '후기', '산 것'], '산 것 목록이 비어 있어요. 사고 나면 좋아·싫어만 남겨 주세요.');
      }
      if (n.want.length) say(['결제', '구독', '고정지출'], '그럼 ' + n.want[0].text + '은 이번 주 안에 주문하는 걸로 정리할게요.');
      leadSay(teamLeadFinal('finance'));
    } else if (dept === 'daily') {
      leadSay('[부서 보고] ' + deptReportSummary('daily'));
      say(['데일리', '할 일', '총괄'], n.tasksAll ? ('오늘 할 일 ' + n.tasksAll + '개 중 ' + (n.tasksAll - n.tasksLeft) + '개 했어요.') : '오늘 할 일이 아직 없어요.');
      say(['일기', '기록'], n.diaryToday ? '오늘 일기는 이미 남겨 뒀어요. 밤에 정리해서 올릴게요.' : '오늘 있었던 일 한 줄만 남겨 주시면 밤에 정리해 둘게요.');
      var ndd = nearestDdays(3);
      say(['D-DAY', '디데이', '일정'], ndd.length ? ('가까운 D-DAY — ' + ndd.map(ddayLine).join(' · ')) : 'D-DAY 칸에 일정을 적어 두면 가까운 순서로 매일 브리핑할게요.');
      say(['꿀팁', '브리핑', '소식', '뉴스'], TIPS[hashStr('d-' + K.todayKey()) % TIPS.length]);
      leadSay(teamLeadFinal('daily'));
    } else if (dept === 'beauty') {
      /* 부서 보고서 → 식단·운동 PT쌤 맞춤 논의 → 부서 정리 */
      leadSay('[부서 보고] ' + deptReportSummary('beauty'));
      var dT = dietToday();
      say(['식단', '칼로리', '끼니'], dietTodayLines(2)[0]);
      say(['식단', '칼로리', '끼니'], dietTodayLines(3)[2] || '오늘 식단 흐름은 제가 계속 볼게요.');
      say(['식단', '칼로리', '끼니'], dietMonthLines(2)[0]);
      say(['운동', 'PT', '근력'], dietPairLine());
      var fit = fitnessLines(3);
      say(['운동', 'PT', '근력'], fit[1] || '오늘 운동은 가볍게 20분부터 가요.');
      if (!dT.n) say(['건강', '인바디', '체크'], '식단이 비어 있으면 제가 강도를 못 맞춰요. 저녁이라도 한 끼만 적어 주세요.');
      leadSay(teamLeadFinal('beauty'));
    } else if (dept === 'work') {
      leadSay('[부서 보고] ' + deptReportSummary('work'));
      var wd = workDayList();
      var wWords = ['리스트', '기한', '할 일', '일정'];
      if (wd.today.length) {
        say(wWords, '오늘 리스트 ' + wd.todayDone.length + '/' + wd.today.length + ' 끝났어요.' + (wd.todayOpen.length ? ' 남은 ' + wd.todayOpen.length + '개부터 보면 좋겠어요.' : ' 오늘 몫은 다 했어요!'));
      } else {
        say(wWords, '오늘 기한으로 잡힌 리스트가 없어요. 3번 방에 기한을 넣어 두면 제가 챙길게요.');
      }
      if (wd.late.length) say(wWords, '지난 리스트 ' + wd.late.length + '개가 남아 있어요. 하나만 오늘 안에 정리해 봐요.');
      var wm = workAlarmHits(wd);
      if (wm.length) say(['알림', '리스트'], '알림에 「' + workShort(wm[0].alarm, 22) + '」가 올라와 있어요. 오늘 리스트 「' + workShort(wm[0].item, 18) + '」와 ' + wm[0].tokens.join('·') + '가 겹쳐요.');
      var wt = workTotals();
      say(['금액', '집계', '매출', '수익'], '금액은 오늘 ' + won(wt.day) + ' · 이번 달 ' + won(wt.month) + ' · 올해 ' + won(wt.year) + '이에요.');
      say(['금액', '집계', '매출', '수익'], '리스트에 [50,000원]처럼 대괄호로 적으면 제가 바로 더해 둘게요.');
      leadSay(teamLeadFinal('work'));
    } else {
      say([], '확인했어요. 부서에서 챙길게요.');
      say([], '기록에 같이 반영해 둘게요.');
    }
    return out;
  }

  function deptOfGroupKey(key) {
    var g = groupByKey(key);
    return g && g.dept ? g.dept : '';
  }

  /* 새 날이면 오늘 대화를 이어 붙이고, 같은 날 안에서는 수치가 바뀌면 오늘 대화만 다시 써요
     · 오늘 올린 봇 대화에 mark(tt:날짜:방:)를 붙여 두고, 내용이 달라지면 그 묶음만 지우고 다시 놓아요
       (중간에 말이 늘거나 줄어도 같은 말이 두 번 남지 않게) */
  function ensureTeamTalk() {
    var h = H();
    var t = K.todayKey();
    if (!h.talkSeed || typeof h.talkSeed !== 'object') h.talkSeed = {};
    if (!h.talkSig || typeof h.talkSig !== 'object') h.talkSig = {};
    var changed = false;
    var seedKeys = ['company', 'finance', 'beauty', 'daily', 'work'];
    var seedGroup = {
      company: GROUP_KEYS.company, finance: GROUP_KEYS.finance,
      beauty: GROUP_KEYS.beauty, daily: GROUP_KEYS.daily, work: GROUP_KEYS.work
    };
    seedKeys.forEach(function (k) {
      var key = seedGroup[k];
      var msgs = k === 'company' ? companyThread() : deptThread(k);
      if (!msgs.length) return;
      var sig = t + '|' + msgs.map(function (m) { return m[0] + ':' + m[1]; }).join('||');
      if (h.talkSig[k] === sig) { h.talkSeed[k] = t; return; }
      var chat = chatOf(key, true);
      var prefix = 'tt:' + t + ':' + k + ':';
      for (var j = chat.length - 1; j >= 0; j--) {
        if (String(chat[j] && chat[j].mark || '').indexOf(prefix) === 0) chat.splice(j, 1);
      }
      var base = nowMs() - (msgs.length + 1) * 45000;
      msgs.forEach(function (m, i) {
        pushMsg(key, { who: 'bot', code: m[0], text: m[1], at: base + i * 45000, mark: prefix + i }, true);
      });
      h.talkSig[k] = sig;
      h.talkSeed[k] = t;
      bumpUnread(key);
      changed = true;
    });
    if (changed) saveH();
  }

  /* 사용자 말에 여러 사원이 이어서 답하는 회사 단톡방 */
  function companyReply(text) {
    var low = String(text || '');
    var n = todayData();
    var out = [];
    var spoke = {};
    var all = allStaff();
    var sayIn = function (dept, words, text2) {
      if (!text2) return;
      var staff = deptStaff(dept);
      var c = staffMatch(staff, words) ? pickTalker(staff, words, spoke) : '';
      if (!c && staffMatch(all, words)) c = pickTalker(all, words, spoke);
      if (!c) c = pickTalker(staff.length ? staff : all, [], spoke);
      if (c) out.push([c, text2]);
    };

    if (/샴푸|사료|패드|물티슈|소모품|부족|떨어|약|영양제|사다|주문|장보/.test(low)) {
      var known = ['약용샴푸', '샴푸', '사료', '배변패드', '물티슈', '영양제', '구충제', '심장사상충약'];
      var item = known.filter(function (k) { return low.indexOf(k) >= 0; })[0] || low.replace(/샀|사야|사야지|주문|부족|떨어|필요|해줘|해 줘|좀|것|거|[^\w가-힣 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 18);
      if (item) addWant(item, 'high');
      sayIn('intern', ['소모품', '쇼핑', '구매', '살 것'], "'" + item + "' 살 것에 올렸어요. 우선순위 높음으로요.");
      sayIn('finance', ['고정지출', '구독', '결제'], '고정지출은 ' + (n.fixed.length ? n.fixed.length + '개예요. 이번 주 결제일만 피해서 주문하면 돼요.' : '아직 없어요. 이번 주에는 부담 없어요.'));
      sayIn('finance', ['재무', '가계부', '예산', '지출'], '이번 달 소모품 지출에 같이 넣어 둘게요.');
    } else if (/지출|예산|돈|절약|저금|가계부/.test(low)) {
      sayIn('finance', ['재무', '가계부', '예산', '지출'], moneyLine(n));
      sayIn('finance', ['절약', '소비', '분석'], n.top.length ? ('가장 큰 지출은 ' + n.top[0].text + ' ' + won(n.top[0].amount) + '이에요. 이번 주는 이 항목만 줄여도 차이가 커요.') : '지출이 아직 적어서 지금이 기준 잡기 좋아요.');
      sayIn('finance', ['고정지출', '구독', '결제'], fixedLine(n));
    } else if (/강아지|케로|베로|댕댕|구충|심장|샴푸|산책|사료/.test(low)) {
      sayIn('dog', ['주치의', '건강', '체중', '구충'], dogLine(n));
      sayIn('intern', ['쇼핑', '소모품', '살 것'], '필요한 게 있으면 살 것에 바로 올릴게요.');
      sayIn('intern', ['데일리', '할 일', '총괄'], '산책은 오늘 할 일에도 들어 있어요.');
    } else if (/체중|운동|식단|다이어트|인바디|체지방/.test(low)) {
      sayIn('beauty', ['건강', '인바디', '체크'], beautyLine(n));
      sayIn('beauty', ['운동', 'PT', '근력'], '오늘은 「' + todayWorkout().title + '」 20분 어때요?');
      sayIn('beauty', ['식단', '칼로리', '끼니'], n.meals.length ? ('오늘 ' + n.meals.length + '끼 기록됐어요.') : '먹은 것은 한 줄만 적어도 계산해 둘게요.');
    } else if (/일기|할일|할 일|스터디|공부|공부|시험/.test(low)) {
      sayIn('intern', ['데일리', '할 일', '총괄'], '오늘 할 일 ' + (n.tasksAll - n.tasksLeft) + '/' + n.tasksAll + ' 했어요.');
      sayIn('intern', ['일기', '기록'], '오늘 있었던 일도 한 줄 남겨 주시면 밤에 정리해 둘게요.');
      var st0 = n.study[0];
      if (st0) sayIn('intern', ['스터디', '공부', '시험'], '스터디는 ' + st0.name + ' ' + ddayText(st0.date) + '이에요.');
    } else if (/점검|감사|평가|보고|결재|오류|확인해|체크/.test(low)) {
      sayIn('office', ['점검', '결재', '전체'], auditText());
      sayIn('office', ['오류', '시스템'], bugStatusLines()[0] + ' · ' + bugStatusLines()[1]);
      sayIn('intern', ['데일리', '총괄', '보고'], '저희 쪽도 오늘 보고는 다 올려 뒀어요.');
      sayIn('finance', ['결재', '재무', '요약'], '대기 중인 결재는 제가 다시 확인할게요.');
    } else if (/회의|안건|정하|어때|할까|괜찮|될까|의견/.test(low)) {
      /* 회의 주제 — 부서별로 각자 관점으로 의견 */
      var topic = low.replace(/\s+/g, ' ').trim().slice(0, 40);
      sayIn('finance', ['재무', '예산', '지출'], '「' + topic + '」 말씀이시죠. 예산부터 보면 이번 달 남은 돈은 ' + won(Math.max(0, n.left)) + '이에요.');
      sayIn('beauty', ['건강', '인바디', '체크'], '몸 쪽 일정과 겹치지 않게만 잡으면 좋겠어요.');
      sayIn('intern', ['데일리', '할 일', '총괄'], '오늘 할 일 ' + n.tasksLeft + '개는 오전에 끝내 두고 오후에 붙는 걸 추천해요.');
      sayIn('news', ['브리핑', '꿀팁', '소식'], '한 번에 다 하기보다 두 번에 나눠서 해 보는 쪽이 나아 보여요.');
    } else {
      sayIn('intern', ['데일리', '할 일', '총괄'], '확인했어요. 오늘 할 일에 넣어 둘까요?');
      sayIn('news', ['브리핑', '꿀팁', '소식'], TIPS[hashStr('g-' + low) % TIPS.length]);
      sayIn('work', ['리스트', '기한', '할 일'], '저는 자리 비우지 않고 있을게요.');
    }
    return out;
  }

  /* 부서 단톡방 답장 — 그 부서 사원이 맡은 일을 나눠 이어 말해요 */
  function deptReply(dept, text) {
    var low = String(text || '');
    var n = todayData();
    var out = [];
    var staff = deptStaff(dept);
    if (!staff.length) return out;
    var spoke = {};
    var say = function (words, text2) {
      if (!text2) return;
      var c = pickTalker(staff, words, spoke);
      if (c) out.push([c, text2]);
    };
    var lead = teamLead(dept);
    var leadSay = function (text2) { if (lead && text2) out.push([lead, text2]); };
    var moneyWords = ['재무', '가계부', '예산', '지출', '결재', '요약'];
    if (dept === 'finance') {
      if (/샴푸|사료|패드|사다|주문|부족|떨어|소모품/.test(low)) {
        var known2 = ['약용샴푸', '샴푸', '사료', '배변패드', '물티슈', '영양제', '구충제', '심장사상충약'];
        var item = known2.filter(function (k) { return low.indexOf(k) >= 0; })[0]
          || low.replace(/샀|사야|사야지|주문|부족|떨어|필요|해줘|해 줘|좀|것|거|[^\w가-힣 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 18)
          || '소모품';
        addWant(item, 'high');
        say(['소모품', '쇼핑', '구매', '살 것'], "'" + item + "' 살 것에 올렸어요.");
        say(['고정지출', '구독', '결제'], '이번 주 결제일은 피해서 넣을게요.');
        say(moneyWords, moneyLine(n));
      } else if (/예산|절약|지출|저금/.test(low)) {
        say(moneyWords, moneyLine(n));
        say(['절약', '소비', '분석'], n.top.length ? ('가장 큰 지출은 ' + n.top[0].text + ' ' + won(n.top[0].amount) + '이에요.') : '지출이 적어서 지금 기준을 잡아 두면 좋아요.');
        say(['만족', '후기', '산 것'], '쓴 것 좋아·싫어도 같이 남겨 두면 다음 선택이 쉬워져요.');
      } else {
        say(moneyWords, '네, 가계부에 반영해 둘게요. ' + moneyLine(n));
        say(['절약', '소비', '분석'], '필요하면 이번 주 줄일 항목도 같이 골라 드릴게요.');
        say(['살 것', '쇼핑', '구매', '소모품', '우선순위'], wantLine(n));
      }
    } else if (dept === 'daily') {
      if (/일기|기록/.test(low)) {
        say(['일기', '기록'], '오늘 일기로 남겨 둘게요.');
        say(['데일리', '할 일', '총괄'], '밤에 한 번에 정리해 올릴게요.');
      } else if (/공부|스터디|시험/.test(low)) {
        say(['스터디', '공부', '시험'], '일정에 넣어 두고 D-day로 챙길게요.');
        say(['데일리', '할 일', '총괄'], '할 일에도 같이 올려 둘게요.');
      } else {
        say(['데일리', '할 일', '총괄'], '오늘 할 일에 넣어 둘게요. 지금 ' + n.tasksLeft + '개 남아 있어요.');
        say(['꿀팁', '브리핑', '소식', '뉴스'], TIPS[hashStr('d2-' + low) % TIPS.length]);
        say(['일기', '기록'], '밤에 정리해서 올릴게요.');
      }
    } else if (dept === 'beauty') {
      if (/피부|루틴|체크|화장품|크림|세럼|토너|앰플|미스트|에센스|선크림|트러블|건조|유분|칙칙|민감|각질/.test(low)) {
        var smB = K.skinSummary ? K.skinSummary() : null;
        if (smB) {
          skinPlanLines(false).forEach(function (l) { say(['화장품', '피부', '루틴'], l); });
          if (/화장품|크림|세럼|토너|앰플|미스트|에센스|선크림/.test(low)) {
            say(['화장품', '피부', '루틴'], '새로 산 화장품은 보유 화장품에 종류·성분을 적어 두면 다음 추천부터 같이 봐요.');
          }
        } else {
          say(['화장품', '피부', '루틴'], '2번 방 [오늘 피부 체크]를 5개 다 채우면 보유 화장품 종류·성분으로 모닝·나이트를 골라 드려요.');
        }
        leadSay(teamLeadFinal('beauty'));
      } else if (/운동|홈트|스트레칭/.test(low)) {
        say(['운동', 'PT', '근력'], '「' + todayWorkout().title + '」 20분으로 잡아 둘게요.');
        say(['식단', '칼로리', '끼니'], dietPairLine());
        leadSay(teamLeadFinal('beauty'));
      } else if (/식단|먹|칼로리|한 달|한달/.test(low)) {
        say(['식단', '칼로리', '끼니'], dietTodayLines(2)[0]);
        say(['식단', '칼로리', '끼니'], dietTodayLines(3)[2] || '오늘 식단 흐름은 제가 볼게요.');
        say(['식단', '칼로리', '끼니'], dietMonthLines(1)[0]);
        say(['운동', 'PT', '근력'], dietPairLine());
        leadSay(teamLeadFinal('beauty'));
      } else {
        leadSay('[부서 보고] ' + deptReportSummary('beauty'));
        say(['식단', '칼로리', '끼니'], dietTodayLines(2)[0]);
        say(['운동', 'PT', '근력'], dietPairLine());
        var cntB = skinCheckedCount();
        say(['화장품', '피부', '루틴'], cntB >= 5 ? '오늘 피부 추천 루틴 준비됐어요 · 2번 방에서 볼 수 있어요.' : ('오늘 피부 체크 ' + cntB + '/5 · 2번 방에서 채울 수 있어요.'));
        leadSay(teamLeadFinal('beauty'));
      }
    } else if (dept === 'work') {
      var wdr = workDayList();
      if (/금액|원|돈|매출|수익|원고료|합계|얼마|통계|보고/.test(low)) {
        say(['금액', '집계', '매출', '수익'], workMoneyBrief().join('\n'));
        say(['리스트', '기한', '할 일'], '금액은 제가 리스트와 같이 맞춰 볼게요.');
      } else if (/알림|겹|매칭|브랜드|제품/.test(low)) {
        var alarms = (K.state().alarms || []).filter(function (a) { return a && String(a.text || '').trim(); });
        say(['알림', '리스트'], alarms.length
          ? ('알림은 ' + alarms.length + '개 적혀 있어요. 리스트와 겹치는지 맞춰 보는 건 잠시 쉬고 있어요.')
          : '3번 방 알림 칸이 비어 있어요. 알림을 적어 두면 목록으로 정리해 둘게요.');
        say(['금액', '집계', '매출', '수익'], '금액은 리스트와 같이 맞춰 볼게요.');
      } else {
        say(['리스트', '기한', '할 일'], wdr.today.length ? ('오늘 리스트 ' + wdr.todayDone.length + '/' + wdr.today.length + ' 끝났어요.' + (wdr.todayOpen.length ? ' 남은 ' + wdr.todayOpen.length + '개부터 볼게요.' : '')) : '오늘 기한 리스트는 없어요.');
        var wtr = workTotals();
        say(['금액', '집계', '매출', '수익'], '금액은 오늘 ' + won(wtr.day) + ' · 이번 달 ' + won(wtr.month) + ' · 올해 ' + won(wtr.year) + '이에요.');
      }
    } else {
      say([], '확인했어요. 부서에서 챙길게요.');
      say([], '기록에 같이 반영해 둘게요.');
    }
    return out;
  }

  function monthlyLines() {
    var ym = K.todayKey().slice(0, 7);
    var sum = K.ledgerSum(ym);
    var lines = [];
    lines.push('이번 달 지출 ' + won(sum.expense) + ' · 수입 ' + won(sum.income) + ' · 저금 ' + won(sum.saving));
    var d = K.state().diet && K.state().diet.weigh ? K.state().diet.weigh.filter(function (r) { return String(r.date).slice(0, 7) === ym; }).sort(function (a, b) { return a.date.localeCompare(b.date); }) : [];
    if (d.length) lines.push('체중 ' + f1(d[0].kg) + 'kg → ' + f1(d[d.length - 1].kg) + 'kg (' + (d[d.length - 1].kg - d[0].kg > 0 ? '+' : '') + f1(d[d.length - 1].kg - d[0].kg) + 'kg)');
    var ib = H().inbody.filter(function (x) { return String(x.date).slice(0, 7) === ym; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    if (ib.length >= 2) lines.push('체지방률 ' + f1(ib[0].bodyFat) + '% → ' + f1(ib[ib.length - 1].bodyFat) + '%');
    try {
      var ch = K.challenge();
      if (ch && Array.isArray(ch.items) && ch.items.length) {
        var ok = 0, half = 0, fail = 0;
        ch.items.forEach(function (it) {
          Object.keys(it.days || {}).forEach(function (day) {
            var k = ym + '-' + K.pad2(Number(day));
            if (day < 1 || day > 31) return;
            var dt = parseDay(k);
            if (K.dayKey(dt) !== k || dt.getMonth() + 1 !== Number(ym.slice(5, 7))) return;
            var v = it.days[day];
            if (v === 'ok') ok++; else if (v === 'half') half++; else if (v === 'fail') fail++;
          });
        });
        var total = ok + half + fail;
        if (total) lines.push('챌린지 성공 ' + ok + ' · 반 성공 ' + half + ' · 실패 ' + fail + ' (' + Math.round((ok + half * 0.5) / total * 100) + '%)');
      }
    } catch (e) { /* 무시 */ }
    var meals = H().meals.filter(function (m) { return String(m.date).slice(0, 7) === ym; });
    if (meals.length) {
      dietMonthLines(2).forEach(function (l) { lines.push(l); });
    }
    try {
      var wt = workTotals();
      if (wt.month || wt.year) lines.push('워크 금액 이번 달 ' + won(wt.month) + ' · 올해 ' + won(wt.year));
    } catch (e) { /* 무시 */ }
    return lines;
  }

  function ensureMonthly(force) {
    var h = H();
    var ym = K.todayKey().slice(0, 7);
    if (!force && h.monthlyAt === ym) return;
    var lines = monthlyLines();
    var mWho = teamLead('finance') || allStaff()[0] || '';
    if (!mWho) return;
    pushMsg(GROUP_KEYS.monthly, {
      who: 'bot', code: mWho, mark: 'm:' + ym,
      text: '[' + Number(ym.slice(5, 7)) + '월 월간 보고]\n' + lines.map(function (l) { return '· ' + l; }).join('\n')
    });
    h.monthlyAt = ym;
    saveH();
  }

  var VOTE_YES = ['좋습니다. 바로 하죠.', '찬성입니다. 일정에 넣어 둘게요.', '이득이 커요. 진행하죠.', '저도 같은 생각이에요.', '해 보고 나쁠 게 없어요.'];
  var VOTE_HOLD = ['조금 더 지켜보는 게 좋겠어요.', '숫자를 하나 더 보고 정하죠.', '다음 주에 다시 보면 어때요.', '지금은 손해가 클 것 같아요.', '확인할 게 남아 있어요.'];
  var VOTE_NO = ['지금은 무리예요.', '반대합니다. 다른 방법을 보죠.', '이번엔 쉬어 가는 게 맞아요.', '예산이 먼저예요.', '효과가 작을 것 같아요.'];

  function voteOf(code, topic) {
    var score = 0;
    if (code.charAt(3) === 'J') score += 1;
    if (code.charAt(2) === 'T') score += 1;
    if (code.charAt(3) === 'P') score -= 1;
    if (code.charAt(2) === 'F') score -= 0.5;
    score += (hashStr(code + topic) % 7) / 5 - 0.6;
    if (score > 0.7) return '찬성';
    if (score < -0.3) return '반대';
    return '보류';
  }

  function buildVotes(topic) {
    return K.bots().map(function (b) {
      var v = voteOf(b.mbti, topic);
      var pool = v === '찬성' ? VOTE_YES : (v === '반대' ? VOTE_NO : VOTE_HOLD);
      var text = pool[hashStr(b.mbti + topic + v) % pool.length];
      if (BOT_META[b.mbti] && /재무/.test(BOT_META[b.mbti].role)) text += ' 예산부터 보면요.';
      return { code: b.mbti, vote: v, text: text };
    });
  }

  var voteTimer = null;
  function startVote(topic) {
    var h = H();
    var body = String(topic || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!body) return;
    h.votes = { topic: body, at: nowMs(), items: buildVotes(body), shown: 0 };
    pushMsg(GROUP_KEYS.vote, { who: 'me', text: body });
    saveH();
    renderTalk();
    if (voteTimer) { clearInterval(voteTimer); voteTimer = null; }
    voteTimer = setInterval(function () {
      var hh = H();
      if (!hh.votes) { clearInterval(voteTimer); voteTimer = null; return; }
      if (hh.votes.shown >= hh.votes.items.length) { clearInterval(voteTimer); voteTimer = null; return; }
      hh.votes.shown += 1;
      saveH();
      paintVote();
      if (hh.votes.shown >= hh.votes.items.length) { clearInterval(voteTimer); voteTimer = null; }
    }, 95);
  }

  /* ---------------------------------------------------------
     11. 비서가 먼저 보내는 톡
  --------------------------------------------------------- */
  function ensureProactive() {
    var h = H();
    var t = K.todayKey();
    if (h.lastProactive === t) return;
    h.lastProactive = t;
    var list = [];
    /* 말을 거는 사원도 지금 부서·맡은 업무에서 골라요 */
    var who = function (dept, words) { return deptRoleCode(dept, words); };
    try {
      var dw = K.dewormNextKey();
      if (dw) {
        var nd = K.diffDays(t, dw);
        if (nd >= 0 && nd <= 5) list.push({ code: who('dog', ['주치의', '건강', '체중', '구충']), text: '구충제 ' + ddayText(dw) + '이에요. ' + K.shortDate(dw) + '에 챙길게요.' });
      }
      var hw = K.heartNextKey();
      if (hw) {
        var nh = K.diffDays(t, hw);
        if (nh >= 0 && nh <= 5) list.push({ code: who('dog', ['주치의', '건강', '체중', '구충']), text: '심장사상충 ' + ddayText(hw) + ' · ' + K.shortDate(hw) + ' 잊지 않게 챙겨요.' });
      }
      var ym = t.slice(0, 7);
      var sum = K.ledgerSum(ym);
      var budget = K.ledgerBudgetOf() || sum.income;
      if (budget && sum.expense / budget >= 0.8) {
        list.push({ code: who('finance', ['재무', '가계부', '예산', '지출']), text: '이번 달 예산의 ' + Math.round(sum.expense / budget * 100) + '%를 썼어요. 남은 ' + won(Math.max(0, budget - sum.expense)) + '으로 마무리해요.' });
      }
      var d = (K.state().days || {})[t] || {};
      var tasks = K.state().tasks || [];
      var done = tasks.filter(function (x) { return d.tasks && d.tasks[x.id]; }).length;
      if (tasks.length && done < tasks.length && new Date().getHours() >= 17) {
        list.push({ code: who('intern', ['데일리', '할 일', '총괄']), text: '오늘 할 일이 ' + (tasks.length - done) + '개 남았어요. 하나만 더 해 볼까요?' });
      }
      var lastIb = latestInbody();
      if (lastIb && lastIb.verdicts && lastIb.verdicts.bodyFat) {
        list.push({ code: who('beauty', ['건강', '인바디', '체크']), text: '최근 체지방률 ' + f1(lastIb.bodyFat) + '%예요. 오늘 물은 충분히 마셨나요?' });
      }
      if (!H().diary.filter(function (e) { return e.date === t; }).length && new Date().getHours() >= 20) {
        list.push({ code: who('intern', ['일기', '기록']), text: '오늘 있었던 일, 한 줄만 적어 두실래요? 밤 브리핑으로 정리해 둘게요.' });
      }
    } catch (e) { /* 무시 */ }
    list = list.filter(function (m) { return m && m.code && m.text; });
    /* 2026-12-15 — WORK 사원·페케어 주치의는 먼저 말을 걸지 않아요 (물어보면 답해요) */
    list = list.filter(function (m) { var dp = botDept(m.code); return dp !== 'work' && dp !== 'dog'; });
    /* 하루에 세 통까지만 */
    if (!list.length) {
      var hi = teamLead('office') || teamLead('intern');
      if (hi) list.push({ code: hi, text: '오늘도 회사 열었어요. 챙길 일이 있으면 불러 주세요.' });
    }
    list.slice(0, 3).forEach(function (m) {
      var key = 'b:' + m.code;
      var chat = chatOf(key, true);
      var last = chat[chat.length - 1];
      if (last && last.who === 'bot' && last.text === m.text) return;
      pushMsg(key, { who: 'bot', code: m.code, text: m.text });
      bumpUnread(key);
    });
    saveH();
  }

  /* ---------------------------------------------------------
     11-2. 탐구이(INTP) 하루 1번 선톡 · 빅뉴스/트렌드 선톡
           · 원칙이(ESTJ) 소모품 교체 알림
  --------------------------------------------------------- */
  function sendBotPing(code, text) {
    var key = 'b:' + code;
    var chat = chatOf(key, true);
    var last = chat[chat.length - 1];
    if (last && last.who === 'bot' && last.text === text) return false;
    pushMsg(key, { who: 'bot', code: code, text: text });
    bumpUnread(key);
    saveH();
    return true;
  }

  /* ---------------------------------------------------------
     11-2-1. 뉴담당(탐구이) — NEW 방 소식 · 오늘의 특별 브리핑
  --------------------------------------------------------- */
  function newRoomData() {
    try { return (K.newRoomData && K.newRoomData()) || {}; } catch (e) { return {}; }
  }
  function shortTitle(text, n) {
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    var lim = n || 34;
    return s.length > lim ? s.slice(0, lim - 1) + '…' : s;
  }
  /* 오늘 열려 있거나 가장 가까운 행사 */
  function newRoomNextEvent() {
    var d = newRoomData();
    var ev = (d.events && d.events.items) || [];
    var t = K.todayKey();
    var live = null, next = null;
    ev.forEach(function (it) {
      if (!it || !it.title) return;
      var st = String(it.start || '');
      var en = String(it.end || st);
      if (en && t > en) return;
      if (st && st > t) { if (!next || st < String(next.start || '')) next = it; return; }
      if (!live) live = it;
    });
    return live || next || null;
  }
  function eventDayText(it) {
    var t = K.todayKey();
    var st = String((it && it.start) || '');
    if (!st) return '';
    if (t < st) return 'D-' + K.diffDays(t, st);
    if (it.end && t > String(it.end)) return '끝났어요';
    return '오늘';
  }
  function newRoomBrief() {
    var d = newRoomData();
    var news = d.news || {};
    var nat = (news.national || []).map(function (x) { return x && x.title; }).filter(Boolean);
    var bus = (news.busan || []).map(function (x) { return x && x.title; }).filter(Boolean);
    var w = d.weather || null;
    return {
      updated: String(d.updated || ''),
      date: String(news.date || ''),
      national: nat,
      busan: bus,
      headline: nat.length ? shortTitle(nat[0], 26) : '',
      weather: w ? (Math.round(num(w.now)) + '도 ' + String(w.cond || '') + ' · 최고 ' + w.high + '° 최저 ' + w.low + '°') : '',
      event: newRoomNextEvent(),
      raw: d
    };
  }
  /* NEW 부서 일간 보고 — 뉴담당이 실장에게 올리는 줄 */
  function newBriefLines() {
    var b = newRoomBrief();
    var out = [];
    if (!b.national.length && !b.busan.length && !b.weather) {
      out.push('아직 NEW 방 소식을 한 번도 못 받았어요 · 새로고침을 기다리는 중');
      return out;
    }
    out.push('오늘 새 소식 · 헤드라인 ' + b.national.length + '건 · 부산 ' + b.busan.length + '건'
      + (b.date ? ' (' + K.shortDate(b.date) + ' 받음)' : ''));
    b.national.slice(0, 2).forEach(function (t2, i) { out.push('헤드라인 ' + (i + 1) + '. ' + shortTitle(t2, 40)); });
    if (b.busan.length) out.push('부산 — ' + shortTitle(b.busan[0], 40));
    if (b.weather) out.push('날씨 — ' + b.weather);
    if (b.event) {
      var dd = eventDayText(b.event);
      out.push((dd === '오늘' ? '오늘 행사 — ' : dd + ' 행사 — ') + shortTitle(b.event.title, 26)
        + (b.event.place ? ' · ' + shortTitle(b.event.place, 14) : ''));
    }
    out.push(H().tipAt === K.todayKey() ? '오늘의 특별 브리핑은 개인톡으로 올렸어요' : '오늘의 특별 브리핑은 아직 안 올렸어요');
    return out;
  }
  /* 오늘의 특별 브리핑 한 통 — NEW 방 머리 기사·부산·날씨·행사 + 꿀팁 */
  function specialBriefingText(tip) {
    var b = newRoomBrief();
    var t = K.todayKey();
    var out = ['[오늘의 특별 브리핑] ' + K.md(t) + ' ' + weekdayOf(t)];
    if (b.national.length) {
      b.national.slice(0, 3).forEach(function (t2) { out.push('· ' + shortTitle(t2, 46)); });
    }
    if (b.busan.length) out.push('· 부산: ' + shortTitle(b.busan[0], 40));
    if (b.weather) out.push('· 날씨: ' + b.weather + (b.raw.weather && b.raw.weather.rain ? ' · ' + shortTitle(b.raw.weather.rain, 24) : ''));
    if (b.event) {
      var dd = eventDayText(b.event);
      out.push('· ' + (dd === '오늘' ? '오늘 행사: ' : dd + ' 행사: ') + shortTitle(b.event.title, 26));
    }
    if (out.length === 1) out.push('· 아직 새 소식을 받지 못했어요 · 잠시 뒤 다시 볼게요');
    out.push(tip);
    return out.join('\n');
  }

  /* 계미나이 없이도 바로 보내는 오늘의 꿀팁 */
  function localTipText() {
    return '오늘의 꿀팁 · ' + dayPick(TIPS, 'tip') + '\n한 줄 아이디어 · ' + dayPick(IDEAS, 'idea');
  }

  function tipContextLine() {
    var t = K.todayKey();
    var bits = [];
    try {
      var d = (K.state().days || {})[t] || {};
      var tasks = K.state().tasks || [];
      var left = tasks.filter(function (x) { return !(d.tasks && d.tasks[x.id]); }).length;
      if (left) bits.push('오늘 남은 할 일 ' + left + '개');
      var dw = K.dewormNextKey();
      if (dw) bits.push('구충제 ' + ddayText(dw));
      var due = consDueList();
      if (due.length) bits.push('교체할 소모품 ' + due.length + '개');
      var mb = monthBudget();
      if (mb.has) bits.push('이번 달 남은 예산 ' + won(mb.left));
      var ib = latestInbody();
      if (ib) bits.push('최근 체중 ' + f1(ib.weight) + 'kg');
    } catch (e) { /* 무시 */ }
    return bits.join(' · ');
  }

  var tipBusy = false;
  var tipWaitDay = '';
  function ensureDailyTip() {
    var h = H();
    var t = K.todayKey();
    /* 오늘 이미 보냈어도, 예전 형식(꿀팁 두 줄)이면 특별 브리핑으로 한 번 다시 보내요 */
    if (tipBusy) return;
    /* 오늘 새 소식을 아직 못 받았으면 한 번만 기다렸다가 브리핑을 써요 */
    var b0 = newRoomBrief();
    if ((!b0.date || b0.date !== t) && tipWaitDay !== t && K.refreshNewLive) {
      tipWaitDay = t;
      try { K.refreshNewLive(false, function () { ensureDailyTip(); }); return; } catch (e) { /* 무시 */ }
    }
    if (h.tipAt === t && /\[오늘의 특별 브리핑\]/.test(String(h.tipText || ''))) return;
    var finish = function (text) {
      tipBusy = false;
      var full = specialBriefingText(text);
      h.tipAt = t;
      h.tipText = full;
      var newsWho = deptRoleCode('news', ['브리핑', '꿀팁', '소식']);
      if (newsWho) sendBotPing(newsWho, full);
    };
    var fallback = function () {
      tipBusy = false;
      finish(localTipText());
    };
    tipBusy = true;
    if (K.aiOn()) {
      var ctx = tipContextLine();
      var tipWho = deptRoleCode('news', ['브리핑', '꿀팁', '소식']) || 'INTP';
      var tipNote = K.botNoteBlock ? K.botNoteBlock(tipWho) : '';
      var sys = (tipNote ? tipNote + '\n\n' : '') + '너는 케로왕국 NEW 부서의 INTP 뉴담당 탐구이야. ' +
        '사장님(한국어 반말을 좋아하고 짧은 걸 좋아함)에게 매일 아침 먼저 보내는 톡이야. ' +
        '오늘 바로 해볼 수 있는 구체적인 생활 꿀팁 1개와 블로그·집안일·강아지·돈 관리 중 하나에 쓸 수 있는 짧은 아이디어 1개를 써. ' +
        '정확히 두 줄로, 첫 줄은 "오늘의 꿀팁 · ...", 둘째 줄은 "한 줄 아이디어 · ...". 이모지는 1개까지만. 다른 말은 쓰지 마.';
      var user = '오늘 날짜: ' + t + (ctx ? '\n참고 상황: ' + ctx : '') + '\n두 줄로 보내 줘.';
      try {
        K.callGemini(sys, [], user, { maxTokens: 220, temperature: 0.9 })
          .then(function (text) {
            var body = String(text || '').trim();
            if (!body) { fallback(); return; }
            tipBusy = false;
            finish(body);
          })
          .catch(fallback);
      } catch (e) {
        fallback();
      }
      return;
    }
    fallback();
  }

  /* 트렌드 캐시에서 새로 뜬 이슈가 잡히면 하루 최대 3번까지 따로 알려요 */
  function ensureTrendPing() {
    var h = H();
    var t = K.todayKey();
    if (!K.trendIsLive || !K.trendIsLive()) return false;
    var titles = (K.trendTitles ? K.trendTitles() : []) || [];
    var top = titles.slice(0, 6).map(function (x) { return String(x || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    if (!top.length) return false;
    if (h.trendDay !== t) { h.trendDay = t; h.trendCount = 0; }
    if (num(h.trendCount) >= 3) return false;
    var seen = h.trendSeen || [];
    var fresh = top.filter(function (x) { return seen.indexOf(x) < 0; });
    if (!fresh.length) return false;
    h.trendSeen = top.concat(seen).slice(0, 80);
    h.trendCount = num(h.trendCount) + 1;
    saveH();
    var trendWho = deptRoleCode('news', ['브리핑', '꿀팁', '소식']);
    if (!trendWho) return false;
    return sendBotPing(trendWho, '지금 뜨는 이슈예요 🔥\n· ' + fresh.slice(0, 4).join('\n· ') +
      '\n\n궁금한 거 있으면 말해 주세요, 더 파볼게요.');
  }

  /* 소모품 교체 임박·지남 — 같은 소모품은 하루에 한 번만 */
  function ensureConsPing() {
    var h = H();
    var t = K.todayKey();
    var due = consDueList();
    if (!due.length) return false;
    if (!h.consPing || typeof h.consPing !== 'object') h.consPing = {};
    var fresh = due.filter(function (x) { return h.consPing[x.c.id] !== t; });
    if (!fresh.length) return false;
    fresh.forEach(function (x) { h.consPing[x.c.id] = t; });
    saveH();
    var lines = fresh.map(function (x) { return '· ' + x.c.text + ' ' + consDdayText(x.c) + ' (' + x.c.cycle + '일 주기)'; });
    var consWho = deptRoleCode('intern', ['소모품', '쇼핑', '구매']) || deptRoleCode('finance', ['고정지출', '지출']);
    if (!consWho) return false;
    return sendBotPing(consWho, '교체할 때가 된 소모품이 있어요 🧴\n' + lines.join('\n') +
      '\n\n교체하셨으면 CALCULATE 서랍 [소모품]에서 [교체 완료]만 눌러 주세요. 다음 날짜는 제가 다시 세어 둘게요.');
  }

  function kickTrendPing(tries) {
    try { if (K.trendKick) K.trendKick(); } catch (e) { /* 무시 */ }
    try { ensureTrendPing(); } catch (e) { /* 무시 */ }
    if (tries > 0 && !(K.trendIsLive && K.trendIsLive())) {
      window.setTimeout(function () { kickTrendPing(tries - 1); }, 2600);
    }
  }

  /* ---------------------------------------------------------
     12. 3D 미니어처 오피스 도면 (파스텔 클레이 · office.svg 배경)
  --------------------------------------------------------- */
  /* office.svg(1000x760) 위의 구역 좌상단·우상단·우하단·좌하단(%) */
  var ZONE = {
    finance: [[44.50, 24.24], [68.56, 42.37], [49.46, 56.76], [25.40, 38.63]],
    beauty:  [[69.30, 42.93], [95.84, 62.92], [76.74, 77.31], [50.20, 57.32]],
    daily:   [[24.66, 39.19], [45.00, 54.51], [24.66, 69.83], [4.32, 54.51]],
    dog:     [[45.74, 55.07], [61.12, 66.66], [40.78, 81.98], [25.40, 70.39]],
    /* 비서실 자리를 반으로 나눠 오른쪽은 비서실, 왼쪽은 NEW(뉴담당) 자리로 씀 */
    news:    [[61.86, 67.22], [67.52, 71.48], [58.34, 78.39], [52.68, 74.13]],
    office:  [[67.52, 71.48], [76.00, 77.87], [66.82, 84.78], [58.34, 78.39]],
    /* 워크부서 — 예전 탕비실 자리를 둘로 나눠 왼쪽은 인턴, 오른쪽은 워크부서 */
    work:    [[59.01, 80.02], [66.08, 85.34], [55.66, 93.19], [48.59, 87.87]],
    intern:  [[51.94, 74.69], [59.01, 80.02], [48.59, 87.87], [41.52, 82.54]]
  };
  /* 말풍선이 위로 뜨므로 구역 안쪽으로 조금 좁혀 걷게 해요 */
  function zoneQuad(key) {
    var q = ZONE[key] || ZONE.finance;
    var cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4;
    var cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    return q.map(function (p) {
      return [cx + (p[0] - cx) * 0.72, cy + (p[1] - cy) * 0.66];
    });
  }

  function uvPoint(key, u, v) {
    var q = zoneQuad(key);
    var top = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u];
    var bot = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u];
    return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v];
  }

  function zoneCenter(key) {
    var q = ZONE[key] || ZONE.finance;
    return [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4];
  }

  function floorHitHtml() {
    return DEPT_ORDER.map(function (key) {
      var q = ZONE[key];
      var pts = q.map(function (p) { return p[0].toFixed(2) + '% ' + p[1].toFixed(2) + '%'; }).join(',');
      return '<div class="kh-zone" data-dept-hit="' + key + '" style="clip-path:polygon(' + pts + ')"'
        + ' role="button" tabindex="0" aria-label="' + esc(deptName(key)) + ' 직원 보기"></div>';
    }).join('');
  }

  function deptLabelsHtml() {
    return DEPT_ORDER.map(function (key) {
      var c = zoneCenter(key);
      return '<span class="kh-dept-label" style="left:' + c[0].toFixed(2) + '%;top:' + c[1].toFixed(2) + '%">'
        + esc(deptName(key)) + '</span>';
    }).join('');
  }

  /* ---- 직원 자리 · 이동 ---- */
  var pos = {};
  var nextMove = {};
  var floorTimer = null;

  function seedPos(key) {
    return {
      u: 0.15 + ((hashStr(key + 'u') % 1000) / 1000) * 0.7,
      v: 0.15 + ((hashStr(key + 'v') % 1000) / 1000) * 0.7
    };
  }

  function initPositions() {
    allCodes().forEach(function (code) {
      if (!pos[code]) pos[code] = seedPos(botDept(code));
    });
  }

  function botHtml(code) {
    var d0 = pos[code].dept || botDept(code);
    var p = uvPoint(d0, pos[code].u, pos[code].v);
    var bot = K.mbtiBot(code);
    var t = K.tone(bot);
    return '<button type="button" class="kh-bot" data-bot="' + code + '"'
      + ' style="left:' + p[0].toFixed(2) + '%;top:' + p[1].toFixed(2) + '%;--b:' + bot.base + ';--bd:' + t.deep + '"'
      + ' title="' + esc(botName(code) + ' · ' + botRoleText(code)) + '" aria-label="' + esc(botName(code) + ' · ' + botRoleText(code)) + '">'
      + '<span class="kh-bub" aria-hidden="true"></span>'
      + '<span class="kh-bot-shadow"></span>'
      + '<span class="kh-bot-body"><i class="kh-eye e1"></i><i class="kh-eye e2"></i><i class="kh-mouth"></i></span>'
      + '</button>';
  }

  var BUBBLES = {
    finance: ['예산 82% 썼어요', '고정지출 정리 끝', '살 것 5개', '커피값 줄여요', '저금 10만원'],
    beauty: ['체지방률 기록했어요', '오늘 홈트 20분', '단백질 챙겨요', '물 한 잔!', '체중 -0.3kg'],
    daily: ['보고서 썼어요', '일기 한 줄', '할 일 3개 남음', 'D-DAY 챙길게요', '오늘도 화이팅'],
    intern: ['스터디 일정 정리했어요', '조용히 챙길게요', 'D-DAY 알려 드릴게요', '할 일 도와드릴게요', '인턴 자리 지켜요'],
    dog: ['구충 D-5', '체중 6.2kg', '산책 갈까요', '심장사상충 챙겨요', '발바닥 확인!'],
    work: ['리스트 남은 거 볼게요', '금액 더해 뒀어요', '알림이랑 겹치는 거 있어요', '오늘 리스트 3개 남았어요', '기한 지난 거 하나 있어요'],
    office: ['오늘 오류 0건이에요', '이상 없음!', '저장 상태 확인했어요', '동기화 잘 돼요', '오류 나면 바로 말씀드릴게요'],
    news: ['오늘 헤드라인 정리했어요', '새 소식 올라왔어요', '날씨 업데이트 했어요', '오늘 특별 브리핑 보냈어요', '행사 하나 찾았어요']
  };

  function bubbleLine(code) {
    var dept = botDept(code);
    var pool = BUBBLES[dept] || BUBBLES.work;
    if (dept === 'finance') {
      var ym = K.todayKey().slice(0, 7);
      var sum = K.ledgerSum(ym);
      var budget = K.ledgerBudgetOf() || sum.income;
      if (budget && sum.expense / budget >= 0.8) return '예산 ' + Math.round(sum.expense / budget * 100) + '% 썼어요';
    }
    if (dept === 'beauty') {
      var ib = latestInbody();
      if (ib) return '체지방률 ' + f1(ib.bodyFat) + '%';
    }
    if (dept === 'daily') {
      var d = (K.state().days || {})[K.todayKey()] || {};
      var tasks = K.state().tasks || [];
      var done = tasks.filter(function (x) { return d.tasks && d.tasks[x.id]; }).length;
      if (tasks.length && done < tasks.length) return '할 일 ' + (tasks.length - done) + '개 남음';
    }
    if (dept === 'dog') {
      var dw = K.dewormNextKey();
      if (dw) return '구충 ' + ddayText(dw);
    }
    if (dept === 'work') {
      try {
        var wd = workDayList();
        if (code === 'ENTP') {
          var wt = workTotals();
          return '오늘 ' + won(wt.day) + ' 모였어요';
        }
        if (wd.today.length) return '리스트 ' + wd.todayDone.length + '/' + wd.today.length + ' 했어요';
        if (wd.late.length) return '지난 리스트 ' + wd.late.length + '개 있어요';
      } catch (e) { /* 무시 */ }
    }
    return pool[hashStr(code + String(Math.floor(nowMs() / 9000))) % pool.length];
  }

  function showBubble(code) {
    var el = document.querySelector('.kh-bot[data-bot="' + code + '"]');
    if (!el) return;
    var b = el.querySelector('.kh-bub');
    if (!b) return;
    b.textContent = bubbleLine(code);
    el.classList.add('talking');
    window.setTimeout(function () {
      el.classList.remove('talking');
    }, 3600);
  }

  function moveBot(code) {
    if (!pos[code]) pos[code] = seedPos(botDept(code));
    var dept = botDept(code);
    var hash = hashStr(code + String(Math.floor(nowMs() / 1700)) + 'p');
    var target = {
      u: 0.08 + ((hash % 1000) / 1000) * 0.84,
      v: 0.08 + ((Math.floor(hash / 1000) % 1000) / 1000) * 0.84
    };
    pos[code] = { u: target.u, v: target.v, dept: dept };
    var el = document.querySelector('.kh-bot[data-bot="' + code + '"]');
    if (!el) return;
    var p = uvPoint(dept, target.u, target.v);
    el.style.left = p[0].toFixed(2) + '%';
    el.style.top = p[1].toFixed(2) + '%';
    /* 창(모달)이 뜨면 캐릭터가 위로 올라오지 않게 6~36 안에서만 */
    el.style.zIndex = String(6 + Math.round(p[1] * 0.3));
  }

  function floorTick() {
    var root = document.getElementById('holding-root');
    if (!root) { if (floorTimer) { clearInterval(floorTimer); floorTimer = null; } return; }
    var codes = allCodes();
    codes.forEach(function (code) {
      nextMove[code] = nextMove[code] || 0;
      if (nowMs() >= nextMove[code]) {
        moveBot(code);
        nextMove[code] = nowMs() + 4200 + (hashStr(code + nowMs()) % 5600);
      }
    });
    if (hashStr('bub' + Math.floor(nowMs() / 2600)) % 100 < 46) {
      var a = codes[hashStr('a' + Math.floor(nowMs() / 2600)) % codes.length];
      showBubble(a);
      if (hashStr('ab' + Math.floor(nowMs() / 2600)) % 100 < 55) {
        var mates = botKeys(botDept(a)).filter(function (c) { return c !== a; });
        if (mates.length) window.setTimeout(function () { showBubble(mates[hashStr('m' + nowMs()) % mates.length]); }, 950);
      }
    }
  }

  function ensureFloorTimer() {
    if (floorTimer) return;
    floorTimer = window.setInterval(floorTick, 1800);
  }

  /* ---------------------------------------------------------
     13. 도면 아래 — 일간 보고서 & 결재
  --------------------------------------------------------- */
  function reportsHtml() {
    var h = H();
    var t = K.todayKey();
    var day = h.reports[t] || {};
    var html = '<div class="kh-sec-head"><b>일간 보고서</b><span class="kh-sec-side"><em>' + K.md(t) + ' ' + weekdayOf(t) + '</em>' + secGripHtml('일간 보고서') + '</span></div>';
    repOrder().forEach(function (dept) {
      var rep = day[dept];
      if (!rep) return;
      var status = rep.status || 'pending';
      var badge = status === 'ok' ? '승인 완료' : (rep.v > 1 ? '재보고 v' + rep.v : '결재 대기');
      html += '<article class="kh-rep ' + status + '" data-rep="' + dept + '">';
      html += '<header><b style="color:' + DEPTS[dept].deep + '">' + esc(deptName(dept)) + '</b>'
        + (teamLead(dept)
          ? '<span class="kh-rep-who">' + esc(botName(teamLead(dept))) + '</span>'
          : '<span class="kh-rep-who">' + esc(deptName(dept)) + '</span>')
        + '<em class="kh-rep-badge">' + esc(badge) + '</em></header>';
      html += '<ul>' + rep.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>';
      if (status !== 'ok') {
        html += '<div class="kh-rep-btns">'
          + '<button type="button" data-kh="rep-ok" data-dept="' + dept + '">확인</button>'
          + '<button type="button" class="no" data-kh="rep-no" data-dept="' + dept + '">거절</button>'
          + '</div>';
      }
      html += '</article>';
    });
    return html;
  }

  /* 보고서 카드 차례 — 바꾼 차례는 저장본에 남아 기기 사이에도 같이 따라가요 */
  function repOrder() {
    var h = H();
    var cur = Array.isArray(h.repOrder) ? h.repOrder : [];
    var out = [];
    cur.forEach(function (k) { if (REPORT_DEPTS.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k); });
    REPORT_DEPTS.forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    h.repOrder = out;
    return out;
  }

  /* 보고서 큰 칸(일간 · 월간 · 년간) 차례 — 사용자가 정한 순서를 저장해요 */
  var KH_SECS = ['day', 'm', 'y'];
  var KH_SEC_NAMES = { day: '일간 보고서', m: '월간 보고서', y: '년간 보고서' };
  function secOrder() {
    var h = H();
    var cur = Array.isArray(h.secOrder) ? h.secOrder : [];
    var out = [];
    cur.forEach(function (k) { if (KH_SECS.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k); });
    KH_SECS.forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    h.secOrder = out;
    return out;
  }
  function saveSecOrder(list) {
    if (!list) return;
    var out = [];
    Array.prototype.forEach.call(list.children, function (el) {
      var k = el && el.getAttribute ? el.getAttribute('data-khsec') : '';
      if (k && KH_SECS.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k);
    });
    KH_SECS.forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    var h = H();
    h.secOrder = out;
    saveH();
  }
  /* 순서 손잡이 — 꾹 누르면 끌어서, 짧게 누르면 순서 창으로 */
  function secGripHtml(name) {
    return '<button type="button" class="kh-sec-grip" aria-label="' + esc(name) + ' 순서 바꾸기" title="꾹 눌러 끌거나 눌러서 순서 바꾸기">⠿</button>';
  }
  /* 순서 창 — 긴 칸도 한 번씩 쉽게 옮길 수 있게 ▲▼ */
  function secOrderSheetHtml() {
    var html = '<div class="kh-secorder">';
    html += '<ul class="kh-rows">';
    var list = secOrder();
    list.forEach(function (k, i) {
      html += '<li class="kh-row kh-secorder-row"><span class="kh-row-t">' + esc(KH_SEC_NAMES[k]) + '</span>'
        + '<span class="kh-secorder-mv">'
        + '<button type="button" data-kh="sec-up" data-sec="' + k + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="' + esc(KH_SEC_NAMES[k]) + ' 위로">▲</button>'
        + '<button type="button" data-kh="sec-down" data-sec="' + k + '"' + (i === list.length - 1 ? ' disabled' : '') + ' aria-label="' + esc(KH_SEC_NAMES[k]) + ' 아래로">▼</button>'
        + '</span></li>';
    });
    html += '</ul></div>';
    return html;
  }
  function openSecOrder() {
    K.openSheet({ title: '보고서 순서', body: secOrderSheetHtml(), hideActions: true });
  }
  /* 화면의 칸을 저장된 차례로 바로 다시 놓기 — 스크롤 위치는 그대로 둬요 */
  function applySecOrder() {
    var box = document.getElementById('kh-sections');
    if (!box) return;
    var map = {};
    Array.prototype.forEach.call(box.children, function (el) {
      var k = el && el.getAttribute ? el.getAttribute('data-khsec') : '';
      if (k) map[k] = el;
    });
    secOrder().forEach(function (k) { if (map[k]) box.appendChild(map[k]); });
  }
  function paintSecOrderSheet() {
    var body = document.getElementById('sheet-body');
    if (body && body.querySelector('.kh-secorder')) body.innerHTML = secOrderSheetHtml();
  }
  function moveSec(key, dir) {
    var list = secOrder();
    var i = list.indexOf(key);
    var j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    var tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
    var h = H();
    h.secOrder = list;
    saveH();
    applySecOrder();
    paintSecOrderSheet();
  }
  /* 순서 손잡이의 짧은 누름은 접기/펴기를 건드리지 않게 삼켜요 */
  document.addEventListener('click', function (e) {
    var kg = e.target && e.target.closest ? e.target.closest('.kp-grip') : null;
    if (!kg) return;
    e.preventDefault();
    e.stopPropagation();
    if (Date.now() < repQuiet) return;
    var card = kg.closest('.kp-card');
    openPeriodOrder(card ? card.getAttribute('data-kpscope') : 'm');
  }, true);
  document.addEventListener('click', function (e) {
    var g = e.target && e.target.closest ? e.target.closest('.kh-sec-grip') : null;
    if (!g) return;
    e.preventDefault();
    e.stopPropagation();
    if (Date.now() < repQuiet) return;
    openSecOrder();
  }, true);
  
  function paintReports() {
    var el = document.getElementById('kh-reports');
    if (el) el.innerHTML = reportsHtml();
    ['m', 'y'].forEach(function (s) {
      var box = document.getElementById('kh-period-' + s);
      if (box) box.innerHTML = periodAccHtml(s);
    });
    var per = document.getElementById('kh-period');
    if (per) per.outerHTML = periodReportsHtml();
  }

  /* ---------------------------------------------------------
     13-1. 월간 · 년간 보고서 — 부서별 누적 핵심 수치만 짧게
  --------------------------------------------------------- */
  function inPeriod(key, prefix) {
    return String(key || '').indexOf(String(prefix)) === 0;
  }
  function periodOpen(scope) {
    var h = H();
    if (!h.periodOpen || typeof h.periodOpen !== 'object') h.periodOpen = { m: true, y: false };
    if (typeof h.periodOpen[scope] !== 'boolean') h.periodOpen[scope] = scope === 'm';
    return h.periodOpen[scope];
  }
  function setPeriodOpen(scope, on) {
    var h = H();
    if (!h.periodOpen || typeof h.periodOpen !== 'object') h.periodOpen = { m: true, y: false };
    h.periodOpen[scope] = !!on;
    saveH();
  }
  function periodTitle(scope) {
    var t = K.todayKey();
    return scope === 'm' ? (Number(t.slice(5, 7)) + '월 누적') : (t.slice(0, 4) + '년 누적');
  }
  function ledgerPeriodSum(prefix) {
    var out = { n: 0, income: 0, expense: 0, saving: 0 };
    var items = (K.state().ledger && K.state().ledger.items) || [];
    items.forEach(function (it) {
      if (!it || !inPeriod(it.date, prefix)) return;
      out.n++;
      if (it.type === 'income') out.income += num(it.amount);
      else if (it.type === 'saving') out.saving += num(it.amount);
      else if (it.type === 'saving_out') out.saving -= num(it.amount);
      else out.expense += num(it.amount);
    });
    return out;
  }
  function sleepAvgPeriod(prefix) {
    var days = sleepStore().days;
    var keys = Object.keys(days).filter(function (k) { return inPeriod(k, prefix) && num(days[k]) > 0; });
    if (!keys.length) return 0;
    return Math.round(keys.reduce(function (a, k) { return a + num(days[k]); }, 0) / keys.length);
  }
  function periodDeptLines(dept, prefix) {
    var st = K.state(), h = H(), out = [];
    try {
      if (dept === 'finance') {
        var s = ledgerPeriodSum(prefix);
        var dbt = debtOpenList();
        if (!s.n) {
          if (dbt.length) out.push('미납·채무 ' + dbt.length + '건 · ' + won(debtTotal(dbt)));
          return out;
        }
        var t1 = '지출 ' + won(s.expense);
        if (s.income) t1 += ' · 수입 ' + won(s.income);
        if (s.saving) t1 += ' · 저금 ' + won(s.saving);
        out.push(t1);
        out.push('기록 ' + s.n + '건');
        /* 미납·채무는 지금 남은 전체 (기간 보고서에도 같이 보여 줘요) */
        if (dbt.length) out.push('미납·채무 ' + dbt.length + '건 · ' + won(debtTotal(dbt)));
      } else if (dept === 'beauty') {
        var meals = h.meals.filter(function (m) { return inPeriod(m.date, prefix); });
        if (meals.length) {
          var kcal = meals.reduce(function (a, m) { return a + num(m.kcal); }, 0);
          var mDays = {};
          meals.forEach(function (m) { mDays[m.date] = 1; });
          var mDayCount = Object.keys(mDays).length;
          /* 식단은 두 달치만 보관하므로 년간 칸에서는 '최근 두 달'로 알려 줘요 */
          out.push((String(prefix).length === 4 ? '최근 두 달 식단 ' : '식단 ') + mDayCount + '일 · ' + meals.length + '끼 · 하루 평균 ' + kcalText(kcal / Math.max(1, mDayCount)) + 'kcal');
        }
        var sl = sleepAvgPeriod(prefix);
        if (sl) out.push('수면 평균 ' + sleepDur(sl));
        var wl = ((st.diet && st.diet.weigh) || []).filter(function (r) { return inPeriod(r.date, prefix); });
        if (wl.length) out.push('체중 ' + f1(wl[wl.length - 1].kg) + 'kg (' + wl.length + '회 기록)');
        var ib = h.inbody.filter(function (r) { return inPeriod(r.date, prefix); });
        if (ib.length) out.push('인바디 ' + ib.length + '회');
      } else if (dept === 'daily') {
        var days = Object.keys(st.days || {}).filter(function (k) { return inPeriod(k, prefix); });
        var tasks = st.tasks || [];
        var done = 0, total = 0;
        days.forEach(function (k) {
          var d = st.days[k] || {};
          tasks.forEach(function (x) { total++; if (d.tasks && d.tasks[x.id]) done++; });
        });
        if (days.length && total) out.push('할 일 ' + done + '/' + total + ' · 기록한 날 ' + days.length + '일');
        var diary = h.diary.filter(function (e) { return inPeriod(e.date, prefix); }).length;
        if (diary) out.push('일기 ' + diary + '일');
      } else if (dept === 'dog') {
        var chk = h.dog.checks.filter(function (c) { return inPeriod(c.date, prefix); });
        if (chk.length) {
          var good = chk.filter(function (c) { return c.state === '좋음'; }).length;
          out.push('건강 체크 ' + chk.length + '일 · 좋음 ' + good + '일');
        }
        var dw = h.dog.weights.filter(function (w) { return inPeriod(w.date, prefix); });
        if (dw.length) {
          var kRows = dw.filter(function (w) { return w.kero !== undefined && w.kero !== null; });
          var bRows = dw.filter(function (w) { return w.bero !== undefined && w.bero !== null; });
          var kLast = kRows.length ? kRows[kRows.length - 1] : null;
          var bLast = bRows.length ? bRows[bRows.length - 1] : null;
          if (kLast) out.push('케로 ' + f1(kLast.kero) + 'kg');
          if (bLast) out.push('베로 ' + f1(bLast.bero) + 'kg');
          out.push('체중 기록 ' + dw.length + '회');
        }
      } else if (dept === 'work') {
        var entries = ((h.work && h.work.entries) || []).filter(function (e) { return inPeriod(e.day, prefix); });
        if (entries.length) {
          var sum2 = entries.reduce(function (a, e) { return a + num(e.amount); }, 0);
          out.push('금액 ' + won(sum2) + ' · 기록 ' + entries.length + '건');
        }
      } else if (dept === 'office') {
        var repDays = Object.keys(h.reports || {}).filter(function (k) { return inPeriod(k, prefix); });
        if (repDays.length) {
          var ok = 0, all = 0;
          repDays.forEach(function (k) {
            var day = h.reports[k] || {};
            Object.keys(day).forEach(function (dkey) {
              all++;
              if (day[dkey] && day[dkey].status === 'ok') ok++;
            });
          });
          out.push('보고 ' + all + '건 · 승인 ' + ok + '건');
        }
      }
    } catch (e) { /* 무시 */ }
    return out;
  }

  /* 월간·년간 보고서 안 부서 항목 순서 — 사용자가 정한 차례를 저장해요 */
  function periodOrder(scope) {
    var h = H();
    if (!h.periodOrder || typeof h.periodOrder !== 'object') h.periodOrder = {};
    var cur = Array.isArray(h.periodOrder[scope]) ? h.periodOrder[scope] : [];
    var out = [];
    cur.forEach(function (k) { if (DEPT_ORDER.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k); });
    DEPT_ORDER.forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    h.periodOrder[scope] = out;
    return out;
  }
  function savePeriodOrder(list) {
    if (!list) return;
    var scope = String(list.getAttribute('data-kpscope') || 'm');
    var out = [];
    Array.prototype.forEach.call(list.children, function (el) {
      var k = el && el.getAttribute ? el.getAttribute('data-kpdept') : '';
      if (k && DEPT_ORDER.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k);
    });
    DEPT_ORDER.forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    var h = H();
    if (!h.periodOrder || typeof h.periodOrder !== 'object') h.periodOrder = {};
    h.periodOrder[scope] = out;
    saveH();
  }
  /* 항목 순서 창 — ▲▼로도 옮길 수 있게 */
  function periodOrderSheetHtml(scope) {
    var list = periodOrder(scope);
    var name = scope === 'm' ? '월간 보고서' : '년간 보고서';
    var html = '<div class="kh-secorder"><p class="kh-sheet-hint">' + esc(name) + ' 안의 부서 항목 차례예요. 손잡이(⠿)를 꾹 눌러 끌거나 ▲▼로 옮겨요.</p><ul class="kh-rows">';
    list.forEach(function (k, i) {
      html += '<li class="kh-row kh-secorder-row"><span class="kh-row-t">' + esc(deptName(k)) + '</span><span class="kh-secorder-mv">'
        + '<button type="button" data-kh="kp-up" data-scope="' + scope + '" data-dept="' + k + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="' + esc(deptName(k)) + ' 위로">▲</button>'
        + '<button type="button" data-kh="kp-down" data-scope="' + scope + '" data-dept="' + k + '"' + (i === list.length - 1 ? ' disabled' : '') + ' aria-label="' + esc(deptName(k)) + ' 아래로">▼</button>'
        + '</span></li>';
    });
    html += '</ul></div>';
    return html;
  }
  function openPeriodOrder(scope) {
    var s = scope === 'y' ? 'y' : 'm';
    K.openSheet({ title: (s === 'm' ? '월간' : '년간') + ' 보고서 항목 순서', body: periodOrderSheetHtml(s), hideActions: true });
  }
  function movePeriodRow(scope, dept, dir) {
    var list = periodOrder(scope);
    var i = list.indexOf(dept);
    var j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    var h = H();
    if (!h.periodOrder || typeof h.periodOrder !== 'object') h.periodOrder = {};
    h.periodOrder[scope] = list;
    saveH();
    paintPeriodAccs();
    var body = document.getElementById('sheet-body');
    if (body && body.querySelector('.kh-secorder')) body.innerHTML = periodOrderSheetHtml(scope);
  }
  function paintPeriodAccs() {
    paintReports();
  }

  function periodAccHtml(scope) {
    var prefix = scope === 'm' ? K.todayKey().slice(0, 7) : K.todayKey().slice(0, 4);
    var rows = '';
    periodOrder(scope).forEach(function (dept) {
      var lines = periodDeptLines(dept, prefix);
      rows += '<div class="kp-row" data-kpdept="' + dept + '"><button type="button" class="kp-grip" aria-label="' + esc(deptName(dept)) + ' 순서 바꾸기" title="꾹 눌러 끌거나 눌러서 순서 바꾸기">⠿</button>'
        + '<b class="kp-dept" style="color:' + DEPTS[dept].deep + '">' + esc(deptName(dept)) + '</b>'
        + '<span class="kp-vals">' + (lines.length ? lines.join(' · ') : '<span class="kp-empty">기록 없음</span>') + '</span></div>';
    });
    var name = scope === 'm' ? '월간 보고서' : '년간 보고서';
    return '<details class="period-acc" data-period="' + scope + '"' + (periodOpen(scope) ? ' open' : '') + '>'
      + '<summary><span class="kh-sec-head"><b>' + name + '</b><span class="kh-sec-side"><em>' + periodTitle(scope) + '</em>'
      + secGripHtml(name) + '</span></span></summary>'
      + '<div class="kp-card" data-kpscope="' + scope + '">' + rows + '</div></details>';
  }
  function periodReportsHtml() {
    return '<div class="kh-period" id="kh-period">' + periodAccHtml('m') + periodAccHtml('y') + '</div>';
  }
  document.addEventListener('toggle', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var scope = el.getAttribute('data-period');
    if (!scope) return;
    setPeriodOpen(scope, !!el.open);
  }, true);

  /* ---------------------------------------------------------
     13-3. 방 ≡ → 담당 비서봇 업무 브리핑
  --------------------------------------------------------- */
  var ROOM_DEPT = { '1': 'intern', '2': 'beauty', '3': 'work', '5': 'news', '8': 'finance' };

  function roomBriefDepts(rid) {
    if (ROOM_DEPT[rid]) return [ROOM_DEPT[rid]];
    if (rid && rid.indexOf('rc-') === 0) {
      var room = null;
      (K.diyState().customRooms || []).forEach(function (r) { if (r && r.id === rid) room = r; });
      if (room && K.isHoldingName(room.name)) return ['finance', 'work', 'beauty', 'dog', 'office', 'news', 'intern'];
    }
    return [];
  }

  function finNumbers() {
    var t = K.todayKey(), ym = t.slice(0, 7);
    var sum = K.ledgerSum(ym);
    var items = K.ledgerItemsOf(ym);
    var todayExp = items.filter(function (it) { return it.type === 'expense' && it.date === t; });
    var budget = K.ledgerBudgetOf() || sum.income || 0;
    return {
      ym: ym, sum: sum, items: items, todayExp: todayExp, budget: budget,
      todaySum: todayExp.reduce(function (a, it) { return a + num(it.amount); }, 0),
      pct: budget ? Math.round(sum.expense / budget * 100) : 0,
      left: budget ? budget - sum.expense : null,
      top: K.ledgerTopExpenses(ym, 1)[0]
    };
  }

  /* 조각별로 짧게 — 각자 맡은 업무에 대해서만 말해요 */
  function botBriefLines(dept, code) {
    var t = K.todayKey(), h = H(), out = [];
    try {
      if (dept === 'finance') {
        var n = finNumbers();
        if (code === 'ISTJ') {
          out.push(n.items.length ? ('이번 달 지출 ' + won(n.sum.expense) + (n.budget ? ' · 예산의 ' + n.pct + '%' : '')) : '이번 달 가계부 기록이 아직 없어요');
          out.push(n.todayExp.length ? ('오늘 지출 ' + n.todayExp.length + '건 ' + won(n.todaySum)) : '오늘은 지출 기록이 없어요');
          out.push(n.left !== null ? ('예산에서 ' + won(Math.max(0, n.left)) + ' 남았어요') : '예산을 정해 두면 남은 돈을 바로 알려 드려요');
        } else if (code === 'ENTJ') {
          if (n.top) out.push('이번 달 가장 큰 지출은 ' + workShort(n.top.text, 14) + ' ' + won(n.top.amount));
          var byText = {};
          n.items.forEach(function (it) {
            if (it.type !== 'expense') return;
            var k = String(it.text || '').trim() || '지출';
            if (!byText[k]) byText[k] = { text: k, count: 0, amount: 0 };
            byText[k].count++; byText[k].amount += num(it.amount);
          });
          var reps = Object.keys(byText).map(function (k) { return byText[k]; })
            .filter(function (v) { return v.count >= 3; }).sort(function (a, b) { return b.count - a.count; });
          out.push(reps.length ? ('자주 나가는 지출: ' + workShort(reps[0].text, 12) + ' ' + reps[0].count + '번 · ' + won(reps[0].amount)) : '이번 달 반복 지출은 아직 없어요');
          var treat = n.items.filter(function (it) { return it.type === 'expense' && /배달|치킨|피자|카페|커피|편의점|간식|야식/.test(String(it.text || '')); });
          out.push(treat.length ? ('배달·카페 ' + treat.length + '건 ' + won(treat.reduce(function (a, it) { return a + num(it.amount); }, 0)) + ' — 제일 먼저 줄일 곳이에요')
            : '배달·카페 지출은 이번 달 없어요');
        } else if (code === 'ISFJ') {
          var fixed = K.ledgerFixedActiveList ? K.ledgerFixedActiveList() : K.ledgerFixedList();
          if (!fixed.length) {
            out.push('아직 적어 둔 고정지출이 없어요');
            out.push('통신·구독·보험을 적어 두면 한 달 총액과 결제일을 정리해 드려요');
          } else {
            out.push('고정지출·구독 ' + fixed.length + '개 · 한 달 ' + won(K.ledgerFixedTotal()) + ' (매년 결제는 12로 나눠서 · 기간 끝난 건 빼고)');
            var yearly = fixed.filter(function (f) { return f.cycle === 'year'; }).length;
            if (yearly) out.push('매년 결제 ' + yearly + '개는 1년에 한 번 나가요');
            var brief = String(K.ledgerFixedBrief() || '');
            var parts = brief.split('. ').filter(function (x) { return x.trim(); });
            out.push(workShort(parts[parts.length - 1] || brief, 64));
          }
          /* 미납·채무 */
          out.push(debtSummaryLine());
        } else if (code === 'ESTJ') {
          var want = h.shop.want;
          var high = want.filter(function (w) { return w.prio === 'high'; }).length;
          out.push('살 것 ' + want.length + '개' + (high ? ' · 먼저 살 것 ' + high + '개' : ''));
          var due = consDueList();
          out.push(due.length ? ('소모품 교체 임박: ' + due.slice(0, 2).map(function (x) { return x.c.text + ' ' + consDdayText(x.c); }).join(' · '))
            : '당장 바꿀 소모품은 없어요');
          var mb = monthBudget();
          out.push(mb.has ? ('남은 예산 ' + won(mb.left) + ' 안에서 고를 수 있어요') : '예산을 정하면 살 것을 예산과 같이 봐요');
        } else if (code === 'ESFJ') {
          var bought = h.shop.bought;
          if (!bought.length) out.push('산 것 기록이 아직 없어요');
          else {
            var likeN = bought.filter(function (b) { return boughtLike(b); }).length;
            out.push('산 것 ' + bought.length + '개 · 좋아 ' + likeN + ' · 싫어 ' + (bought.length - likeN));
            out.push(likeN < bought.length ? ('싫어 ' + (bought.length - likeN) + '개는 다시 사지 않을게요') : '싫어로 남긴 것은 없어요');
          }
        }
      } else if (dept === 'beauty') {
        var ib2 = latestInbody();
        if (code === 'ENFJ') {
          if (ib2) {
            out.push('최근 체중 ' + f1(ib2.weight) + 'kg · 체지방률 ' + f1(ib2.bodyFat) + '%');
            out.push('BMI ' + f1(ib2.bmi) + (ib2.verdicts && ib2.verdicts.bmi ? ' (' + ib2.verdicts.bmi + ')' : ''));
          } else {
            var wl2 = (K.state().diet && K.state().diet.weigh) || [];
            out.push(wl2.length ? ('최근 체중 ' + f1(wl2[wl2.length - 1].kg) + 'kg') : '인바디·체중 기록이 아직 없어요');
          }
          sleepBriefLines().forEach(function (l) { out.push(l); });
        } else if (code === 'ESTP') {
          var wk = todayWorkout();
          out.push('오늘은 「' + wk.title + '」 (' + wk.note + ')');
          /* 식단 PT쌤 오늘 칼로리를 보고 강도를 맞춰요 */
          fitnessLines(3).slice(1).forEach(function (l) { out.push(l); });
        } else if (code === 'ISFP') {
          /* 오늘 하루 식단 평가 — 칼로리·끼니·잔소리 */
          dietTodayLines(3).forEach(function (l) { out.push(l); });
          /* 이번 달 총평 */
          dietMonthLines(2).forEach(function (l) { out.push(l); });
        } else if (code === 'COCO') {
          /* 화장품 담당 신입 — 오늘 피부 체크 → 보유 화장품 종류·성분 추천 */
          var cnt = skinCheckedCount();
          if (cnt >= 5) {
            var pl = skinPlanLines(false);
            pl.forEach(function (l) { out.push(l); });
          } else {
            out.push(cnt ? ('피부 체크 ' + cnt + '/5 · 다 고르면 오늘 루틴을 골라 드려요') : '오늘 피부 체크를 아직 안 했어요');
          }
          out.push('보유 화장품 ' + (K.state().products || []).length + '종 · 오늘 밤 크림 후보 ' + K.nightCreamList().length + '종');
        }
      } else if (dept === 'daily') {
        var d0 = (K.state().days || {})[t] || {};
        var tasks0 = K.state().tasks || [];
        var done0 = tasks0.filter(function (x) { return d0.tasks && d0.tasks[x.id]; }).length;
        if (code === 'ENFP') {
          out.push('오늘 할 일 ' + done0 + ' / ' + tasks0.length);
          var rout = (K.state().routines || []).filter(function (r) { return Number(r.weekday) === new Date().getDay(); });
          if (rout.length) {
            var rdone = rout.filter(function (r) { return d0.routines && d0.routines[r.id]; }).length;
            out.push('오늘 루틴 ' + rdone + '/' + rout.length + ' (' + rout.map(function (r) { return r.title; }).join(', ') + ')');
          }
          /* 오늘 기준 가장 가까운 D-DAY 세 개를 매일 브리핑해요 */
          var ndd = nearestDdays(3);
          ndd.forEach(function (x) { out.push('D-DAY ' + ddayLine(x)); });
          if (!ndd.length) out.push('D-DAY 칸에 일정을 적어 두면 가까운 순서로 매일 알려 드릴게요');
        } else if (code === 'INFP') {
          var dy = h.diary.filter(function (e) { return e.date === t; })[0];
          out.push(dy ? ('오늘 일기 ' + workShort(dy.text.replace(/\s+/g, ' '), 34)) : '오늘 일기는 아직 안 적었어요');
          var recent = h.diary.filter(function (e) { return e.date !== t; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); })[0];
          if (recent) out.push('최근 일기는 ' + K.shortDate(recent.date) + '에 적었어요');
        } else if (code === 'INTP') {
          var notes = (K.state().workNotes || []).filter(function (n2) { return !n2.hr; });
          var items0 = 0;
          notes.forEach(function (n2) { items0 += (n2.items || []).length; });
          out.push('글감 칸 ' + notes.length + '개 · 적어 둔 글감 ' + items0 + '개');
          out.push('3번 방 글감 소재에 한 줄씩 쌓아 두면 글로 쓰기 쉬워요');
        }
      } else if (dept === 'intern') {
        var st0 = h.study.slice().filter(function (x) { return x.date; }).sort(function (a, b) { return a.date.localeCompare(b.date); })[0];
        out.push(st0 ? ('스터디 ' + st0.name + ' ' + ddayText(st0.date) + ' (' + K.md(st0.date) + ')') : '등록된 스터디·시험 일정이 없어요');
      } else if (dept === 'dog') {
        var dw2 = K.dewormNextKey(), hw2 = K.heartNextKey();
        out.push('구충제 ' + ddayText(dw2) + (dw2 ? ' · ' + K.shortDate(dw2) : ' · 일정을 적어 두면 챙길게요'));
        out.push('심장사상충 ' + ddayText(hw2) + (hw2 ? ' · ' + K.shortDate(hw2) : ''));
        var ws2 = h.dog.weights.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
        if (ws2.length) {
          out.push(dogWeightLine('kero'));
          out.push(dogWeightLine('bero'));
        } else out.push('케로·베로 체중 기록이 아직 없어요');
        var ck = h.dog.checks.filter(function (c) { return c.date === t; })[0];
        out.push(ck ? ('오늘 건강 체크: ' + ck.state) : '오늘 건강 체크는 아직 안 했어요');
      } else if (dept === 'work') {
        var dl = workDayList();
        /* 2026-12-06 — 브리핑 WORK 카드에 사원별 완료·실수 횟수 */
        out.push(wkStatText(code));
        if (code === 'ESFP') {
          out.push(dl.today.length ? ('오늘 리스트 ' + dl.todayDone.length + '/' + dl.today.length + (dl.todayOpen.length ? ' · 남은 ' + dl.todayOpen.length + '개' : ' · 다 끝냈어요')) : '오늘 기한 리스트는 없어요');
          if (dl.todayOpen.length) out.push('남은 항목: ' + dl.todayOpen.slice(0, 3).map(function (it) { return workShort(workItemName(it), 16); }).join(' · '));
          if (dl.late.length) out.push('지난 리스트 ' + dl.late.length + '개가 남아 있어요');
        } else if (code === 'ENTP') {
          var tm = workTotals();
          out.push('금액 — 오늘 ' + won(tm.day) + ' · 이번 달 ' + won(tm.month) + ' · 올해 ' + won(tm.year));
          var withAmt = dl.today.filter(function (it) { return workItemWon(it) !== null; });
          out.push(withAmt.length ? ('오늘 금액 붙은 항목 ' + withAmt.length + '개') : '오늘 금액이 붙은 항목은 아직 없어요');
        }
      } else if (dept === 'office') {
        if (code === 'BUG') bugStatusLines().forEach(function (l) { out.push(l); });
        else auditLines().forEach(function (l) { out.push(l); });
      } else if (dept === 'news') {
        var nb = newRoomBrief();
        out.push('오늘 헤드라인 ' + nb.national.length + '건 · 부산 ' + nb.busan.length + '건'
          + (nb.date ? ' (' + K.shortDate(nb.date) + ' 받음)' : ''));
        if (nb.headline) out.push('1위 — ' + nb.headline);
        if (nb.weather) out.push('날씨 — ' + nb.weather);
        if (nb.event) out.push(eventDayText(nb.event) + ' 행사 — ' + shortTitle(nb.event.title, 22));
        out.push(H().tipAt === t ? '오늘의 특별 브리핑은 개인톡으로 보냈어요' : '오늘의 특별 브리핑을 아직 안 보냈어요');
      }
    } catch (e) { /* 무시 */ }
    if (!out.length) out.push('아직 정리할 기록이 없어요');
    return out;
  }

  /* 비서봇 카드 순서 — 사용자가 끌어서 바꿔 둔 순서(botOrder)를 먼저 써요 */
  function botOrderOf(dept) {
    var h = H();
    var saved = (h.botOrder && h.botOrder[dept]) || [];
    var members = (DEPT_MEMBERS[dept] || []).slice();
    var out = [];
    saved.forEach(function (code) { if (members.indexOf(code) >= 0 && out.indexOf(code) < 0) out.push(code); });
    members.forEach(function (code) { if (out.indexOf(code) < 0) out.push(code); });
    return out;
  }
  function saveBotOrder(list) {
    var dept = list && list.getAttribute ? String(list.getAttribute('data-botdept') || '') : '';
    if (!dept || !DEPT_MEMBERS[dept]) return;
    var out = [];
    Array.prototype.forEach.call(list.children, function (el) {
      var k = el && el.getAttribute ? el.getAttribute('data-bot') : '';
      if (k && out.indexOf(k) < 0) out.push(k);
    });
    DEPT_MEMBERS[dept].forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    var h = H();
    if (!h.botOrder || typeof h.botOrder !== 'object') h.botOrder = {};
    h.botOrder[dept] = out;
    saveH();
  }

  /* 부서 차례 — 케톡 친구 목록에서 끌어 바꿔 둔 순서(deptOrder)를 먼저 써요 */
  function deptOrderOf() {
    var h = H();
    var cur = Array.isArray(h.deptOrder) ? h.deptOrder : [];
    var out = [];
    cur.forEach(function (k) { if (DEPT_ORDER.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k); });
    DEPT_ORDER.forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    h.deptOrder = out;
    return out;
  }
  /* 부서를 한 칸 위·아래로 — ▲▼ 버튼이 부려요 (사원이 있는 부서끼리 자리를 바꿔요) */
  function moveDept(dept, dir) {
    var list = deptOrderOf();
    var i = list.indexOf(dept);
    if (i < 0) return;
    function shown(k) { return !!(DEPT_MEMBERS[k] && DEPT_MEMBERS[k].length); }
    var out = list.slice();
    out.splice(i, 1);
    var at = -1;
    if (dir === 'up') {
      for (var a = i - 1; a >= 0; a--) { if (shown(list[a])) { at = a; break; } }
    } else {
      /* 하나 빠진 목록이라 그 부서 자리(at)에 넣으면 바로 다음이 돼요 */
      for (var b = i + 1; b < list.length; b++) { if (shown(list[b])) { at = b; break; } }
    }
    if (at < 0) return;
    out.splice(at, 0, dept);
    H().deptOrder = out;
    saveH();
    if (K.saveLayout) K.saveLayout();
    renderTalk();
  }

  function roomBriefHtml(rid, depts) {
    var html = '';
    depts.forEach(function (dept) {
      html += '<div class="rb-dept" data-botdept="' + dept + '"><div class="rb-dept-h" style="color:' + DEPTS[dept].deep + '">' + esc(deptName(dept)) + '</div>';
      /* WORK 카드에서는 제출·워크집계는 빼요 (결재·집계 담당이라 완료/실수 횟수를 세지 않아요) */
      var members = botOrderOf(dept).filter(function (code) {
        if (dept !== 'work') return true;
        var nm = String(botName(code)).replace(/\s+/g, '');
        return nm !== '제출' && nm !== '워크집계';
      });
      members.forEach(function (code) {
        var lines = botBriefLines(dept, code);
        html += '<div class="rb-bot" data-bot="' + code + '">' + avatar(code, 38)
          + '<div class="rb-body"><div class="rb-who"><b>' + esc(botName(code)) + '</b>' + rankBadge(code) + '<em>' + esc(botRole(code)) + '</em></div>'
          + '<ul class="rb-lines">' + lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>'
          + (dept === 'finance' && code === 'ISFJ' ? '<button type="button" class="rb-more" data-act="ledger-fixed-open">고정지출 · 구독 관리</button>' : '')
          + (dept === 'beauty' && code === 'ISFP' ? '<button type="button" class="rb-more" data-kh="meal-month">한 달 식단 보기</button>' : '')
          + (dept === 'beauty' && code === 'COCO' ? '<button type="button" class="rb-more" data-kh="skin-open">피부 체크하기</button>' : '')
          + '</div></div>';
      });
      html += '</div>';
    });
    return html;
  }

  /* 브리핑 팝업 오른쪽 위 연필 — 방 편집(기능 추가 · 이름 · 숨기기)으로 */
  var PENCIL_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">'
    + '<path d="M4 20.2h4.1L19.4 8.9a2.2 2.2 0 0 0 0-3.1l-1.2-1.2a2.2 2.2 0 0 0-3.1 0L4 15.9v4.3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'
    + '<path d="M14.2 6.4l3.4 3.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  function openRoomBrief(rid) {
    var depts = roomBriefDepts(rid);
    if (!depts.length) return;
    var title = depts.length > 1 ? '업무 브리핑' : (deptName(depts[0]) + ' 업무 브리핑');
    K.openSheet({
      title: title,
      body: roomBriefHtml(rid, depts),
      hideActions: true,
      topAction: '<button type="button" class="sheet-top-btn" data-act="room-brief-edit" data-room="' + esc(rid) + '" aria-label="방 편집" title="방 편집">' + PENCIL_SVG + '</button>'
    });
  }
  K.openRoomBrief = openRoomBrief;
  K.roomBriefDepts = roomBriefDepts;

  /* 댕댕이수첩 맨 위 주치의 칸 */
  K.passportDoctorHtml = function () {
    var code = DEPT_MEMBERS.dog[0];
    var lines = botBriefLines('dog', code);
    return '<div class="pp-doctor">' + avatar(code, 42)
      + '<div class="pp-doc-body"><div class="pp-doc-who"><b>' + esc(botName(code)) + '</b><em>주치의 · ' + esc(botRole(code)) + '</em></div>'
      + lines.map(function (l) { return '<div class="pp-doc-line">' + esc(l) + '</div>'; }).join('')
      + '</div></div>';
  };
  /* 체중·건강 체크를 저장하면 주치의 칸도 바로 새 값으로 */
  function refreshPassportDoctor() {
    try {
      var el = document.querySelector('.pp-doctor');
      if (!el || !K.passportDoctorHtml) return;
      var tmp = document.createElement('div');
      tmp.innerHTML = K.passportDoctorHtml();
      var next = tmp.firstElementChild;
      if (next) el.parentNode.replaceChild(next, el);
    } catch (e) { /* 무시 */ }
  }

  /* 350ms 꾹 누르면 보고서 카드를 위아래로 옮겨요 */
  var repHold = null, repDrag = null, repQuiet = 0;

  function repCardsOf(list) {
    if (!list) return [];
    return Array.prototype.filter.call(list.children, function (c) {
      return c && c.classList && (c.classList.contains('kh-rep') || c.classList.contains('rb-bot') || c.classList.contains('kh-secblock') || c.classList.contains('kp-row'));
    });
  }
  function repTarget(t) {
    if (!t || !t.closest) return null;
    if (t.closest('button, a, input, textarea, select') && !t.closest('.kh-sec-grip') && !t.closest('.kp-grip')) return null;
    /* 보고서 큰 칸은 작은 손잡이(⠿)를 잡았을 때만 끌어요 */
    var grip = t.closest('.kh-sec-grip');
    if (grip) return grip.closest('.kh-secblock[data-khsec]');
    /* 월간·년간 보고서 안 부서 항목도 자기 손잡이로만 끌어요 */
    var kg = t.closest('.kp-grip');
    if (kg) return kg.closest('.kp-row[data-kpdept]');
    return t.closest('.kh-rep[data-rep]') || t.closest('.rb-bot[data-bot]');
  }
  function repHoldCancel() {
    if (!repHold) return;
    window.clearTimeout(repHold.timer);
    if (repHold.el) repHold.el.classList.remove('pressing');
    repHold = null;
  }
  function repHoldStart(el, x, y) {
    repHoldCancel();
    el.classList.add('pressing');
    repHold = {
      el: el, x: x, y: y,
      timer: window.setTimeout(function () {
        if (!repHold) return;
        var hd = repHold;
        repHold = null;
        hd.el.classList.remove('pressing');
        repBegin(hd.el, hd.x, hd.y);
      }, 350)
    };
  }
  function repBegin(el, x, y) {
    if (!el || !el.parentNode) return;
    var r = el.getBoundingClientRect();
    var ph = document.createElement('div');
    ph.className = 'kh-drag-ph';
    ph.style.width = r.width + 'px';
    ph.style.height = r.height + 'px';
    ph.style.marginBottom = '8px';
    el.parentNode.insertBefore(ph, el);
    repDrag = {
      el: el, list: el.parentNode, ph: ph, startX: x, startY: y,
      baseStyle: el.getAttribute('style') || '',
      scroll: { x: window.pageXOffset || 0, y: window.pageYOffset || 0 }
    };
    document.body.classList.add('kk-dragging');
    el.classList.add('dragging');
    /* 방(조상)에 transform이 남아 있으면 position:fixed가 화면이 아니라 방을 기준으로 놓여
       카드가 화면 밖으로 날아가요. 그래서 끄는 동안만 body로 옮겨 화면 기준으로 띄워요. */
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
    /* 화면에 놓인 자리가 처음 잰 자리와 다르면 그만큼 더해서 손가락 위치에 맞춰요 */
    var nr = el.getBoundingClientRect();
    var fixX = r.left - nr.left, fixY = r.top - nr.top;
    if (Math.abs(fixX) > 0.5 || Math.abs(fixY) > 0.5) {
      el.style.left = (r.left + fixX) + 'px';
      el.style.top = (r.top + fixY) + 'px';
    }
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) { /* 무시 */ }
  }
  function repMove(x, y) {
    var d = repDrag;
    if (!d) return;
    d.el.style.transform = 'translate3d(' + (x - d.startX) + 'px,' + (y - d.startY) + 'px,0)';
    d.lastX = x; d.lastY = y;
    /* 방금 자리를 바꾼 곳에서 충분히 더 움직이기 전에는 또 바꾸지 않아요 */
    if (d.lockY !== undefined && Math.abs(x - d.lockX) < 26 && Math.abs(y - d.lockY) < 26) return;
    var items = repCardsOf(d.list).filter(function (c) { return c !== d.el; });
    var up = y < (d.lockY === undefined ? d.startY : d.lockY);
    var dead = up ? 16 : -16;
    var before = null;
    for (var i = 0; i < items.length; i++) {
      var r = items[i].getBoundingClientRect();
      if (y < r.top + r.height * 0.55 + dead) { before = items[i]; break; }
    }
    if (before === d.ph) return;
    if (!before && d.ph === d.list.lastElementChild) return;
    if (before && d.ph.nextElementSibling === before) return;
    d.list.insertBefore(d.ph, before || null);
    d.lockX = x; d.lockY = y;
  }
  function repFinish() {
    if (repDrag) {
      var d = repDrag;
      repDrag = null;
      document.body.classList.remove('kk-dragging');
      /* 빈 자욱 자리로 돌려놓아요. 그 사이 화면이 다시 그려져 자욱이 사라졌으면 목록 끝에 붙여요 */
      if (d.ph && d.ph.parentNode) d.ph.parentNode.replaceChild(d.el, d.ph);
      else if (d.list) d.list.appendChild(d.el);
      d.el.classList.remove('dragging');
      if (d.baseStyle) d.el.setAttribute('style', d.baseStyle);
      else d.el.removeAttribute('style');
      repQuiet = Date.now() + 400;
      saveDropOrder(d.list);
      /* 보던 자리에 그대로 있게 */
      if (d.scroll) {
        var s = d.scroll;
        var back = function () {
          if (Math.abs((window.pageYOffset || 0) - s.y) > 2 || Math.abs((window.pageXOffset || 0) - s.x) > 2) {
            try { window.scrollTo(s.x, s.y); } catch (err) { /* 무시 */ }
          }
        };
        back();
        if (window.requestAnimationFrame) window.requestAnimationFrame(back);
        window.setTimeout(back, 60);
      }
      return;
    }
    repHoldCancel();
  }
  /* 어느 목록을 끌어 놓았는지에 따라 보고서 순서·비서봇 순서를 각각 저장해요 */
  function saveDropOrder(list) {
    if (list && list.id === 'kh-sections') saveSecOrder(list);
    else if (list && list.getAttribute && list.getAttribute('data-kpscope')) savePeriodOrder(list);
    else if (list && list.classList && list.classList.contains('rb-dept')) saveBotOrder(list);
    else saveRepOrder(list);
  }
  function saveRepOrder(list) {
    var h = H();
    var out = [];
    Array.prototype.forEach.call(list.children, function (el) {
      var k = el && el.getAttribute ? el.getAttribute('data-rep') : '';
      if (k && REPORT_DEPTS.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k);
    });
    REPORT_DEPTS.forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    h.repOrder = out;
    saveH();
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch') return;
    if (e.button !== undefined && e.button > 0) return;
    var el = repTarget(e.target);
    if (!el) return;
    repHoldStart(el, e.clientX, e.clientY);
  });
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    if (repDrag) {
      if (e.cancelable) e.preventDefault();
      repMove(e.clientX, e.clientY);
      return;
    }
    if (repHold && (Math.abs(e.clientX - repHold.x) > 8 || Math.abs(e.clientY - repHold.y) > 8)) repHoldCancel();
  }, { passive: false });
  document.addEventListener('pointerup', function (e) {
    if (e.pointerType === 'touch') return;
    repFinish();
  });
  document.addEventListener('pointercancel', function (e) {
    if (e.pointerType === 'touch') return;
    repFinish();
  });
  document.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { repHoldCancel(); return; }
    var t = e.touches[0];
    var el = repTarget(e.target);
    if (!el) return;
    repHoldStart(el, t.clientX, t.clientY);
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    var t = e.touches && e.touches[0];
    if (repDrag) {
      if (e.cancelable) e.preventDefault();
      if (t) repMove(t.clientX, t.clientY);
      return;
    }
    if (repHold && t && (Math.abs(t.clientX - repHold.x) > 10 || Math.abs(t.clientY - repHold.y) > 10)) repHoldCancel();
  }, { passive: false });
  document.addEventListener('touchend', repFinish);
  document.addEventListener('touchcancel', repFinish);
  /* 카드를 끌고 난 바로 뒤의 누름은 삼켜요 */
  document.addEventListener('click', function (e) {
    if (Date.now() < repQuiet) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  document.addEventListener('contextmenu', function (e) {
    if (repDrag || repHold || repTarget(e.target)) e.preventDefault();
  });

  function repAction(dept, ok) {
    var h = H();
    var t = K.todayKey();
    var day = h.reports[t];
    if (!day || !day[dept]) return;
    if (ok) {
      day[dept].status = 'ok';
      K.toast(deptName(dept) + ' 보고서를 승인했어요');
    } else {
      var next = buildReport(dept, num(day[dept].v, 1) + 1);
      next.status = 'pending';
      day[dept] = next;
      K.toast(deptName(dept) + ' 반려 · 다시 정리했어요');
    }
    saveH();
    paintReports();
  }

  /* ---------------------------------------------------------
     14. 부서별 자료 서랍
  --------------------------------------------------------- */

  var PRIO = { high: '상', mid: '중', low: '하' };

  /* ---- 재무 서랍 — 살 것 / 산 것 / 소모품 : 검색 · 필터 · 15개씩 ---- */
  var SHOP_PAGE = 15;
  var shopQuery = '';
  var shopFilter = 'all';
  var shopLimit = SHOP_PAGE;
  /* 살 것 가격 정렬 — 기본(우선순위·최신) → 최저가 → 최고가 → 기본 … */
  var shopSort = 'default';
  var SHOP_SORT_TEXT = { 'default': '⇅ 가격순', low: '⇅ 최저가', high: '⇅ 최고가' };
  var shopFiltersByTab = {
    want: [['all', '전체'], ['high', '상'], ['mid', '중'], ['low', '하']],
    bought: [['all', '전체'], ['like', '좋아'], ['dislike', '싫어']],
    cons: [['all', '전체'], ['soon', 'D-3 이내'], ['over', '교체 지남'], ['ok', '여유']]
  };

  function shopTabNow() {
    var t = H().shopTab || 'want';
    return t === 'bought' ? 'bought' : (t === 'cons' ? 'cons' : 'want');
  }
  function shopQueryNorm() { return String(shopQuery || '').trim().toLowerCase(); }
  function shopMatchWords(hay, q) {
    if (!q) return true;
    var h = String(hay || '').toLowerCase();
    var words = q.split(/\s+/);
    for (var i = 0; i < words.length; i++) {
      if (words[i] && h.indexOf(words[i]) < 0) return false;
    }
    return true;
  }
  function shopResetPage() { shopLimit = SHOP_PAGE; }

  /* 가격 정렬 — 가격을 안 적은 항목은 어느 쪽이든 맨 뒤로 보내요 */
  function shopSortLabel() { return SHOP_SORT_TEXT[shopSort] || SHOP_SORT_TEXT['default']; }
  function shopSortNext() {
    shopSort = shopSort === 'default' ? 'low' : (shopSort === 'low' ? 'high' : 'default');
  }
  function shopSortAria() {
    return '가격 정렬 · 지금 ' + (shopSort === 'default' ? '기본순' : (shopSort === 'low' ? '최저가순' : '최고가순'))
      + ' · 누르면 ' + (shopSort === 'default' ? '최저가순' : (shopSort === 'low' ? '최고가순' : '기본순')) + '으로 바뀌어요';
  }
  /* 상 = 0 · 중 = 1 · 하 = 2 (0을 || 로 처리하면 '상'이 '중'으로 밀리니 함수로) */
  function prioRank(p) { return p === 'high' ? 0 : (p === 'low' ? 2 : 1); }
  function wantSorted() {
    var list = H().shop.want.slice();
    if (shopSort === 'low' || shopSort === 'high') {
      var dir = shopSort === 'low' ? 1 : -1;
      return list.sort(function (a, b) {
        var pa = num(a.price), pb = num(b.price);
        if (!pa && !pb) {
          var d0 = prioRank(a.prio) - prioRank(b.prio);
          return d0 || (num(b.at) - num(a.at));
        }
        if (!pa) return 1;
        if (!pb) return -1;
        if (pa !== pb) return (pa - pb) * dir;
        var d = prioRank(a.prio) - prioRank(b.prio);
        if (d) return d;
        return num(b.at) - num(a.at);
      });
    }
    return list.sort(function (a, b) {
      var d = prioRank(a.prio) - prioRank(b.prio);
      if (d) return d;
      return num(b.at) - num(a.at);
    });
  }
  function boughtSorted() {
    return H().shop.bought.slice().sort(function (a, b) { return num(b.at) - num(a.at); });
  }
  function consSorted() {
    return H().shop.consumables.slice().sort(function (a, b) {
      var d = consDday(a) - consDday(b);
      if (d) return d;
      return String(a.text).localeCompare(String(b.text));
    });
  }

  function shopWantHit(w) {
    var q = shopQueryNorm();
    var priceText = num(w.price) ? String(num(w.price)) + ' ' + K.compactWon(num(w.price)) : '';
    return shopMatchWords(w.text + ' ' + priceText + ' ' + (w.prio || ''), q);
  }
  /* 산 것 판매주소 — 앞뒤 공백·제어문자를 정리하고 500자까지 남겨요 */
  function cleanSeller(raw) {
    return String(raw === null || raw === undefined ? '' : raw)
      .replace(/[\u0000-\u001f\u007f]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 500);
  }
  var SELLER_HOST_RE = /^(?:www\.)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:[a-z]{2,24}|xn--[a-z0-9-]{2,})(?::\d{1,5})?(?:[\/?#].*)?$/i;
  /* 판매주소가 URL이면 안전한 https:// 주소로 — javascript: 같은 위험 스킴·일반 글자는 빈 값 */
  function sellerHref(raw) {
    var s = cleanSeller(raw);
    if (!s || /\s/.test(s)) return '';
    var candidate = '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(s)) {
      if (!/^https?:\/\//i.test(s)) return '';
      candidate = s.replace(/^http:\/\//i, 'https://');
    } else if (s.indexOf('//') === 0) {
      candidate = 'https:' + s;
    } else if (SELLER_HOST_RE.test(s)) {
      candidate = 'https://' + s;
    } else {
      return '';
    }
    try {
      var u = new URL(candidate);
      if (u.protocol !== 'https:' || !u.hostname) return '';
      return u.href;
    } catch (e) { return ''; }
  }
  /* 좋아/싫어 — 옛 별점(4~5점 좋아 · 1~3점/재구매 금지 싫어)을 그대로 이어 받아요 */
  function boughtLike(b) {
    if (b && typeof b.like === 'boolean') return b.like;
    return num(b && b.stars, 3) >= 4 && !(b && b.noRebuy);
  }
  function shopBoughtHit(b) {
    var q = shopQueryNorm();
    var priceText = num(b.price) ? String(num(b.price)) + ' ' + K.compactWon(num(b.price)) : '';
    return shopMatchWords(b.text + ' ' + (b.brand || '') + ' ' + priceText + ' ' + (boughtLike(b) ? '좋아' : '싫어') + ' ' + (b.seller || ''), q);
  }
  function shopConsHit(c) {
    var q = shopQueryNorm();
    return shopMatchWords(c.text + ' ' + c.cycle + ' ' + c.last + ' ' + K.md(c.last) + ' ' + consDdayText(c), q);
  }

  function shopFiltered(tab) {
    if (tab === 'bought') {
      return boughtSorted().filter(function (b) {
        if (!shopBoughtHit(b)) return false;
        if (shopFilter === 'like') return boughtLike(b);
        if (shopFilter === 'dislike') return !boughtLike(b);
        return true;
      });
    }
    if (tab === 'cons') {
      return consSorted().filter(function (c) {
        if (!shopConsHit(c)) return false;
        var n = consDday(c);
        if (shopFilter === 'soon') return n <= 3;
        if (shopFilter === 'over') return n < 0;
        if (shopFilter === 'ok') return n > 3;
        return true;
      });
    }
    return wantSorted().filter(function (w) {
      if (!shopWantHit(w)) return false;
      if (shopFilter === 'high') return w.prio === 'high';
      if (shopFilter === 'mid') return !w.prio || w.prio === 'mid';
      if (shopFilter === 'low') return w.prio === 'low';
      return true;
    });
  }

  function shopToolsHtml(tab) {
    var html = '<div class="kh-shop-tools">';
    html += '<div class="kh-shop-top">';
    html += '<div class="kh-shop-search">'
      + '<input type="text" id="kh-shop-search" value="' + esc(shopQuery) + '" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"'
      + ' placeholder="🔍 ' + (tab === 'want' ? '살 것' : (tab === 'bought' ? '산 것' : '소모품')) + ' 검색" aria-label="목록 검색">'
      + '<button type="button" class="kh-shop-clear' + (shopQueryNorm() ? ' on' : '') + '" id="kh-shop-clear" data-kh="shop-search-clear" aria-label="검색어 지우기">✕</button>'
      + '</div>';
    if (tab === 'want') {
      html += '<button type="button" class="kh-shop-sort' + (shopSort !== 'default' ? ' on' : '') + '" id="kh-shop-sort" data-kh="shop-sort"'
        + ' aria-label="' + esc(shopSortAria()) + '">' + shopSortLabel() + '</button>';
    }
    html += '</div>';
    html += '<div class="kh-shop-chips" role="group" aria-label="목록 필터">';
    (shopFiltersByTab[tab] || []).forEach(function (f) {
      html += '<button type="button" data-kh="shop-filter" data-v="' + f[0] + '" class="' + (shopFilter === f[0] ? 'on' : '') + '">' + esc(f[1]) + '</button>';
    });
    html += '</div></div>';
    return html;
  }

  function wantRowHtml(w) {
    var v = wishVerdict(w.price);
    var priceLabel = num(w.price) ? won(num(w.price)) : '＋ 가격';
    var html = '<li class="kh-row kh-wish-row" data-want="' + esc(w.id) + '">'
      + '<button type="button" class="kh-prio p-' + esc(w.prio || 'mid') + '" data-kh="want-prio" data-id="' + esc(w.id) + '">' + (PRIO[w.prio] || '중') + '</button>'
      + '<span class="kh-row-main"><span class="kh-row-t">' + esc(w.text) + '</span>'
      + '<span class="kh-wish-meta">'
      + '<button type="button" class="kh-wish-p' + (num(w.price) ? ' on' : '') + '" data-kh="want-price" data-id="' + esc(w.id) + '" title="가격 고치기">' + esc(priceLabel) + '</button>'
      + '<em class="kh-verdict ' + v.kind + '" title="' + esc(v.sub) + '">' + esc(v.kind === 'none' ? '' : v.text) + '</em>'
      + '</span></span>'
      + '<button type="button" class="kh-mini" data-kh="want-bought" data-id="' + esc(w.id) + '">샀어요</button>'
      + '<button type="button" class="kh-x" data-kh="want-del" data-id="' + esc(w.id) + '" aria-label="지우기">✕</button>'
      + '</li>';
    return html;
  }

  function rateButtonsHtml(id, like) {
    return '<span class="kh-rate" role="group" aria-label="좋아/싫어">'
      + '<button type="button" class="like' + (like ? ' on' : '') + '" data-kh="buy-rate" data-id="' + esc(id) + '" data-v="like" aria-pressed="' + (like ? 'true' : 'false') + '">좋아</button>'
      + '<button type="button" class="dislike' + (like ? '' : ' on') + '" data-kh="buy-rate" data-id="' + esc(id) + '" data-v="dislike" aria-pressed="' + (like ? 'false' : 'true') + '">싫어</button>'
      + '</span>';
  }
  /* 판매주소 배지 — URL은 새 탭 링크, 일반 글자는 짧은 라벨 */
  function boughtSellerBadgeHtml(raw) {
    var seller = cleanSeller(raw);
    if (!seller) return '';
    var href = sellerHref(seller);
    if (href) {
      return '<a class="kh-seller kh-seller-link" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer" title="' + esc(href) + '" aria-label="판매처 새 탭으로 열기">🔗 판매처</a>';
    }
    return '<span class="kh-seller kh-seller-text" title="' + esc(seller) + '">📍 ' + esc(seller) + '</span>';
  }
  function boughtRowHtml(b) {
    var brand = String(b.brand || '').replace(/\s+/g, ' ').trim();
    var meta = [];
    if (brand) meta.push(brand);
    if (num(b.price)) meta.push(won(num(b.price)));
    var sellerHtml = boughtSellerBadgeHtml(b && b.seller);
    var html = '<li class="kh-row bought" data-buy="' + esc(b.id) + '">'
      + '<span class="kh-row-main"><span class="kh-row-t">' + esc(b.text) + '</span>'
      + (meta.length ? '<span class="kh-row-sub">' + esc(meta.join(' · ')) + '</span>' : '')
      + (sellerHtml ? '<span class="kh-bought-seller">' + sellerHtml + '</span>' : '')
      + '</span>'
      + rateButtonsHtml(b.id, boughtLike(b))
      + '<button type="button" class="kh-x" data-kh="buy-del" data-id="' + esc(b.id) + '" aria-label="지우기">✕</button>'
      + '</li>';
    return html;
  }

  function consRowHtml(c) {
    var n = consDday(c);
    var cls = n < 0 ? ' over' : (n <= 3 ? ' soon' : '');
    return '<li class="kh-cons" data-cons="' + esc(c.id) + '">'
      + '<div class="kh-cons-top">'
      + '<button type="button" class="kh-cons-name" data-kh="cons-edit" data-id="' + esc(c.id) + '" title="교체 주기·마지막 교체일 고치기">' + esc(c.text) + '</button>'
      + '<i class="kh-dday' + cls + '">' + esc(consDdayText(c)) + '</i>'
      + '</div>'
      + '<div class="kh-cons-bot">'
      + '<span class="kh-cons-meta">' + c.cycle + '일마다 · 마지막 ' + K.md(c.last) + '</span>'
      + '<button type="button" class="kh-mini" data-kh="cons-done" data-id="' + esc(c.id) + '">교체 완료</button>'
      + '<button type="button" class="kh-x" data-kh="cons-del" data-id="' + esc(c.id) + '" aria-label="지우기">✕</button>'
      + '</div></li>';
  }

  function shopListHtml(tab) {
    var list = shopFiltered(tab);
    var html = '';
    if (tab === 'cons') {
      html += dueBannerIfAny();
    }
    if (!list.length) {
      html += '<p class="kh-empty-row">' + (shopQueryNorm() ? '검색 결과가 없어요' : (tab === 'want' ? '살 것이 없어요' : (tab === 'bought' ? '산 것이 없어요' : '소모품이 없어요'))) + '</p>';
      return html;
    }
    var show = list.slice(0, shopLimit);
    html += '<ul class="kh-rows">';
    show.forEach(function (it) {
      if (tab === 'want') html += wantRowHtml(it);
      else if (tab === 'bought') html += boughtRowHtml(it);
      else html += consRowHtml(it);
    });
    html += '</ul>';
    if (list.length > show.length) {
      html += '<button type="button" class="kh-more" data-kh="shop-more">더 보기 (+' + (list.length - show.length) + '개)</button>';
    }
    html += '<div class="kh-count">' + (shopQueryNorm() || shopFilter !== 'all' ? '찾은 ' : '전체 ') + list.length + '개'
      + (list.length > show.length ? ' · ' + show.length + '개 보는 중' : '') + '</div>';
    return html;
  }

  /* 목록만 다시 그려요 — 필터 칩 · 더 보기 · 검색어 지우기 · 항목 수정이 늘 이걸 불러요
     (검색 입력칸은 그대로 두어 글자를 치는 중에 키패드와 조합이 끊기지 않게) */
  function paintShopList() {
    var tab = shopTabNow();
    var listEl = document.getElementById('kh-shop-pop-list') || document.getElementById('kh-shop-list');
    if (!listEl) { paintDrawer(); return; }
    listEl.innerHTML = shopListHtml(tab);
    var body = listEl.parentNode;
    var chips = body ? body.querySelector('.kh-shop-chips') : null;
    if (chips) {
      chips.innerHTML = (shopFiltersByTab[tab] || []).map(function (f) {
        return '<button type="button" data-kh="shop-filter" data-v="' + f[0] + '" class="' + (shopFilter === f[0] ? 'on' : '') + '">' + esc(f[1]) + '</button>';
      }).join('');
    }
    var clear = body ? body.querySelector('.kh-shop-clear') : null;
    if (clear) {
      if (shopQueryNorm()) clear.classList.add('on');
      else clear.classList.remove('on');
    }
    var sortBtn = body ? body.querySelector('#kh-shop-sort') : null;
    if (sortBtn) {
      sortBtn.innerHTML = shopSortLabel();
      sortBtn.setAttribute('aria-label', shopSortAria());
      if (shopSort !== 'default') sortBtn.classList.add('on');
      else sortBtn.classList.remove('on');
    }
  }

  /* 교체 임박 소모품 안내 — 소모품 칸 맨 위 */
  function dueBannerIfAny() {
    var due = consDueList();
    if (!due.length) return '';
    return '<div class="kh-due-banner"><b>교체할 때가 됐어요</b><span>'
      + esc(due.slice(0, 3).map(function (x) { return x.c.text + ' ' + consDdayText(x.c); }).join(' · '))
      + (due.length > 3 ? ' 외 ' + (due.length - 3) + '개' : '')
      + '</span></div>';
  }

  function shopAddFormHtml(tab) {
    if (tab === 'cons') {
      return '<form class="kh-add kh-add-cons" data-kh-form="cons" autocomplete="off">'
        + '<input type="text" name="text" maxlength="30" placeholder="소모품 이름" aria-label="소모품 이름">'
        + '<input type="text" name="cycle" inputmode="numeric" maxlength="4" value="30" placeholder="주기(일)" aria-label="교체 주기(일)">'
        + '<input type="date" name="last" value="' + K.todayKey() + '" aria-label="마지막 교체일">'
        + '<button type="submit">＋</button></form>';
    }
    if (tab === 'bought') {
      return '<form class="kh-add kh-add-bought" data-kh-form="bought" autocomplete="off">'
        + '<div class="kh-ab-line">'
        + '<input type="text" name="brand" maxlength="30" placeholder="브랜드명" aria-label="브랜드명 (비워도 돼요)">'
        + '<input type="text" name="price" inputmode="numeric" maxlength="9" placeholder="가격" aria-label="가격(원, 비워도 돼요)">'
        + '</div>'
        + '<div class="kh-ab-line">'
        + '<input type="text" name="seller" maxlength="500" placeholder="판매주소 (선택)" aria-label="판매주소 (선택)">'
        + '</div>'
        + '<div class="kh-ab-line">'
        + '<input type="text" name="text" maxlength="40" placeholder="제품명" aria-label="제품명">'
        + '<label class="kh-rate-pick"><input type="radio" name="like" value="like" checked><span>좋아</span></label>'
        + '<label class="kh-rate-pick"><input type="radio" name="like" value="dislike"><span>싫어</span></label>'
        + '<button type="submit">등록</button>'
        + '</div></form>';
    }
    return '<form class="kh-add kh-add-want" data-kh-form="want" autocomplete="off">'
      + '<input type="text" name="text" maxlength="40" placeholder="살 것 (예: 에어프라이어 89,000원)" aria-label="살 것">'
      + '<input type="text" name="price" inputmode="numeric" maxlength="9" placeholder="가격(선택)" aria-label="가격(원)">'
      + '<select name="prio" aria-label="우선순위"><option value="high">상</option><option value="mid" selected>중</option><option value="low">하</option></select>'
      + '<button type="submit">＋</button></form>';
  }

  /* ---- 미납 · 채무 ----
     · 갚아야 할 돈을 적어 두고, 완납을 누르면 오늘 지출에 넣을지 물어봐요.
     · 재무 브리핑·일간/월간 보고서에는 남은 건수와 합계가 같이 올라갑니다. */
  function debtStore() {
    var h = H();
    if (!Array.isArray(h.debts)) h.debts = [];
    h.debts = h.debts.filter(function (d) { return d && typeof d === 'object'; });
    h.debts.forEach(function (d, i) {
      if (!d.id) d.id = 'db-' + i + '-' + String(num(d.at) || i);
      if (typeof d.name !== 'string') d.name = String(d.name || '');
      d.amount = Math.round(num(d.amount));
      if (typeof d.memo !== 'string') d.memo = '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.due || ''))) d.due = '';
      d.done = !!d.done;
    });
    return h.debts;
  }
  /* 미납·채무 관리 팝업(가계부 맨 위 카드)에서 시작한 추가·고치기·완납이 끝나면 그 팝업으로 돌아와요 */
  var debtFromPop = false;
  function debtInPop(el) {
    return !!(el && el.closest && el.closest('#sheet-body .kh-debt-pop'));
  }
  function debtBackToPop() {
    try { if (K.refreshPop) K.refreshPop(); } catch (eRp) { /* 무시 */ }
    if (!debtFromPop) return;
    debtFromPop = false;
    /* 앱 시트는 '지우기'일 때 onDelete 뒤에 닫히므로 한 박자 뒤에 다시 열어요 */
    window.setTimeout(function () {
      try { if (K.ledgerDebtOpen) K.ledgerDebtOpen(); } catch (eLd) { /* 무시 */ }
    }, 80);
  }
  function debtOpenList() {
    return debtStore().filter(function (d) { return !d.done; }).slice().sort(function (a, b) {
      var da = String(a.due || '9999-99-99'), db = String(b.due || '9999-99-99');
      if (da !== db) return da < db ? -1 : 1;
      return num(a.at) - num(b.at);
    });
  }
  function debtDoneList() {
    return debtStore().filter(function (d) { return d.done; })
      .sort(function (a, b) { return num(b.doneAt) - num(a.doneAt); });
  }
  function debtTotal(list) {
    return (list || debtOpenList()).reduce(function (a, d) { return a + num(d.amount); }, 0);
  }
  function debtDdayText(d) {
    if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d.due || ''))) return '';
    var gap = K.diffDays(K.todayKey(), String(d.due));
    if (!isFinite(gap)) return '';
    if (gap < 0) return Math.abs(gap) + '일 지났어요';
    if (gap === 0) return '오늘까지';
    return 'D-' + gap;
  }
  function debtRowHtml(d, tap) {
    var dd = debtDdayText(d);
    var tapOn = !!(tap && !d.done);
    var sub = [];
    if (d.due) sub.push(K.md(d.due) + (dd ? ' · ' + dd : ''));
    if (d.memo) sub.push(String(d.memo).replace(/\s+/g, ' ').slice(0, 24));
    return '<li class="kh-row kh-debt-row' + (d.done ? ' done' : '') + (tapOn ? ' kh-row-tap' : '') + '" data-debt="' + esc(d.id) + '"'
      + (tapOn ? ' data-kh="debt-edit" data-id="' + esc(d.id) + '"' : '') + '>'
      + '<span class="kh-row-main"><span class="kh-row-t">' + esc(d.name || '이름 없음') + '</span>'
      + (sub.length ? '<span class="kh-row-sub">' + esc(sub.join(' · ')) + '</span>' : '') + '</span>'
      + '<b class="kh-num' + (d.done ? ' off' : '') + '">' + won(d.amount) + '</b>'
      + (d.done
        ? '<span class="kh-debt-tag">완납' + (d.paid ? ' · 지출' : '') + '</span>'
          + '<button type="button" class="kh-x" data-kh="debt-del" data-id="' + esc(d.id) + '" aria-label="' + esc(d.name) + ' 완납 기록 지우기">✕</button>'
        : '<button type="button" class="kh-debt-pay" data-kh="debt-done" data-id="' + esc(d.id) + '" aria-label="' + esc(d.name) + ' 완납">완납</button>')
      + '</li>';
  }
  function debtCardHtml() {
    var open = debtOpenList(), done = debtDoneList().slice(0, 3);
    var total = debtTotal(open);
    var html = '<details class="kh-card kh-fold kh-debt" id="kh-debt">';
    html += '<summary class="kh-card-h"><b>미납 · 채무</b><span class="kh-card-side"><em>' + (open.length ? (open.length + '건 · ' + won(total)) : '남은 게 없어요') + '</em>'
      + '<button type="button" class="kh-mini" data-kh="debt-add">＋ 추가</button></span></summary>';
    html += '<div class="kh-fold-body">';
    if (open.length) {
      html += '<ul class="kh-rows">';
      open.forEach(function (d) { html += debtRowHtml(d); });
      html += '</ul>';
    } else {
      html += '<p class="kh-empty-row">미납·채무가 없어요 · 외상·카드값·빌린 돈을 적어 두면 여기서 같이 봐요</p>';
    }
    if (done.length) {
      html += '<div class="kh-debt-donehead">완납한 것</div><ul class="kh-rows">';
      done.forEach(function (d) { html += debtRowHtml(d); });
      html += '</ul>';
    }
    html += '</div></details>';
    return html;
  }
  /* 미납·채무 관리 팝업 — 가계부 맨 위 카드에서 열려요 (추가·고치기·완납·지우기 그대로) */
  function debtManageHtml() {
    var open = debtOpenList(), done = debtDoneList().slice(0, 6);
    var html = '<div class="kh-debt-pop">';
    html += '<div class="kh-debt-pop-sum"><b>'
      + (open.length ? (open.length + '건 · ' + won(debtTotal(open))) : '남은 게 없어요')
      + '</b></div>';
    if (open.length) {
      html += '<ul class="kh-rows">';
      open.forEach(function (d) { html += debtRowHtml(d, true); });
      html += '</ul>';
    }
    if (done.length) {
      html += '<div class="kh-debt-donehead">완납한 것</div><ul class="kh-rows">';
      done.forEach(function (d) { html += debtRowHtml(d); });
      html += '</ul>';
    }
    html += '<div class="kh-pop-btns"><button type="button" class="kh-pop-edit" data-kh="debt-add">＋ 미납 · 채무 추가</button></div>';
    html += '</div>';
    return html;
  }
  function debtSummaryLine() {
    var open = debtOpenList();
    if (!open.length) return '미납·채무는 없어요';
    var soon = open.slice().filter(function (d) { return d.due; })[0];
    return '미납·채무 ' + open.length + '건 · ' + won(debtTotal(open))
      + (soon ? ' · 가장 급한 건 ' + soon.name + ' ' + debtDdayText(soon) : '');
  }
  function openDebtSheet(id) {
    var item = null;
    debtStore().forEach(function (d) { if (d.id === id) item = d; });
    var isNew = !item;
    K.openSheet({
      title: isNew ? '미납 · 채무 추가' : '미납 · 채무 고치기',
      fields: [
        { name: 'name', label: '항목 · 대상', type: 'text', value: item ? item.name : '', placeholder: '예) 엄마 카드값 · 친구에게 빌린 돈 · 병원비' },
        { name: 'amount', label: '금액 (원)', type: 'text', value: item ? String(item.amount) : '', placeholder: '예) 120000' },
        { name: 'due', label: '기한 (비워도 돼요)', type: 'date', value: item ? item.due : '' },
        { name: 'memo', label: '메모 (비워도 돼요)', type: 'text', value: item ? item.memo : '', placeholder: '예) 12월 카드값 · 다음 달 10일까지' }
      ],
      onSubmit: function (v) {
        var name = String(v.name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
        var amount = Math.round(Number(String(v.amount || '').replace(/[^0-9]/g, '')));
        if (!name) { K.toast('항목명을 적어 주세요'); return; }
        if (!isFinite(amount) || amount <= 0) { K.toast('금액을 숫자로 적어 주세요'); return; }
        var due = String(v.due || '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) due = '';
        var rec = isNew ? { id: 'db-' + nowMs().toString(36), at: nowMs(), done: false } : item;
        rec.name = name;
        rec.amount = amount;
        rec.due = due;
        rec.memo = String(v.memo || '').replace(/\s+/g, ' ').trim().slice(0, 60);
        if (isNew) debtStore().push(rec);
        saveH();
        paintDrawer();
        refreshPendingReports(['finance']);
        K.toast(name + ' ' + won(amount) + (isNew ? ' 미납에 올렸어요' : ' 고쳤어요'));
        debtBackToPop();
      },
      onDelete: isNew ? null : function () {
        var h = H();
        h.debts = debtStore().filter(function (d) { return d.id !== item.id; });
        saveH();
        paintDrawer();
        refreshPendingReports(['finance']);
        K.toast('미납 항목을 지웠어요');
        debtBackToPop();
      },
      deleteLabel: '지우기'
    });
  }
  /* 완납 — 오늘 지출에도 기록할지 먼저 물어봐요 */
  function openDebtPaySheet(id) {
    var item = null;
    debtStore().forEach(function (d) { if (d.id === id) item = d; });
    if (!item) return;
    var html = '<div class="kh-pop-head"><b>완납 처리</b><em>' + esc(item.name) + ' · ' + won(item.amount) + '</em></div>'
      + '<p class="kh-sheet-hint">오늘 지출로도 기록할까요? 기록하면 이번 달 지출·예산에 바로 반영돼요.</p>'
      + '<div class="kh-pop-btns kh-debt-btns">'
      + '<button type="button" class="kh-pop-edit" data-kh="debt-pay" data-id="' + esc(id) + '" data-expense="1">오늘 지출로 기록하고 완납</button>'
      + '<button type="button" class="kh-pop-close" data-kh="debt-pay" data-id="' + esc(id) + '" data-expense="0">완납만 (지출 기록 없이)</button>'
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">취소</button></div>';
    sheetOpen(html);
  }
  function debtPay(id, asExpense) {
    var item = null;
    debtStore().forEach(function (d) { if (d.id === id) item = d; });
    if (!item) return;
    var t = K.todayKey();
    item.done = true;
    item.doneAt = nowMs();
    item.paid = !!asExpense;
    if (asExpense) {
      item.paidAt = t;
      if (K.ledgerAddExpense) {
        try { K.ledgerAddExpense(String(item.name || '미납') + ' 완납', item.amount, t); } catch (e) { /* 무시 */ }
      }
    }
    saveH();
    sheetClose();
    paintDrawer();
    refreshPendingReports(['finance']);
    K.toast(item.name + ' ' + won(item.amount) + ' 완납했어요' + (asExpense ? ' · 오늘 지출에 기록했어요' : ''));
    debtBackToPop();
  }

  /* 고정지출·구독 카드 (미납·채무와 같은 모양) */
  function fixedCardHtml() {
    var list = [];
    try { list = K.ledgerFixedActiveList ? K.ledgerFixedActiveList() : []; } catch (e) { list = []; }
    var total = 0;
    list.forEach(function (f) { total += num(f && f.amount); });
    var html = '<details class="kh-card kh-fold kh-fixed" id="kh-fixed">';
    html += '<summary class="kh-card-h"><b>고정지출·구독</b><span class="kh-card-side"><em>'
      + (list.length ? (list.length + '개 · 한 달 ' + won(total)) : '아직 없어요') + '</em>'
      + '<button type="button" class="kh-mini" data-act="ledger-fixed-open">＋ 추가</button></span></summary>';
    html += '<div class="kh-fold-body">';
    if (list.length) {
      html += '<ul class="kh-rows">';
      list.slice(0, 6).forEach(function (f) {
        var sub = '';
        try { sub = K.ledgerFixedDayText ? K.ledgerFixedDayText(f) : ''; } catch (e) { sub = ''; }
        html += '<li class="kh-row"><span class="kh-row-main"><span class="kh-row-t">' + esc(f.name || '') + '</span>'
          + (sub ? '<span class="kh-row-sub">' + esc(sub) + '</span>' : '') + '</span>'
          + '<b class="kh-num">' + won(f.amount) + '</b></li>';
      });
      if (list.length > 6) html += '<li class="kh-row"><span class="kh-row-main"><span class="kh-row-sub">외 ' + (list.length - 6) + '개</span></span></li>';
      html += '</ul>';
    } else {
      html += '<p class="kh-empty-row">월세·구독·보험처럼 매달 나가는 돈을 적어 두면 여기서 같이 봐요</p>';
    }
    html += '</div></details>';
    return html;
  }

  /* 이번 달 예산 카드 — 미납·채무 카드와 같은 모양 */
  function budgetCardHtml() {
    var ym = K.todayKey().slice(0, 7);
    var st = K.state();
    var items = (st.ledger && Array.isArray(st.ledger.items)) ? st.ledger.items : [];
    var exp = 0;
    items.forEach(function (it) {
      if (!it || String(it.date || '').slice(0, 7) !== ym) return;
      if (it.type === 'income' || it.type === 'saving' || it.type === 'saving_out') return;
      exp += num(it.amount);
    });
    var budget = 0;
    try { budget = K.ledgerBudgetOf ? num(K.ledgerBudgetOf()) : 0; } catch (e) { budget = 0; }
    var base = budget || 0;
    var left = base - exp;
    var html = '<div class="kh-card kh-budget" id="kh-budget">';
    html += '<div class="kh-card-h"><b>이번 달 예산</b><span class="kh-card-side"><em>'
      + (base ? ('지출 ' + won(exp) + ' · 남은 ' + won(left)) : '정해 주세요')
      + '</em><button type="button" class="kh-mini" data-act="ledger-budget">✎ 예산</button></span></div>';
    html += '<div class="kh-budget-big"><b class="' + (base && left < 0 ? 'over' : '') + '">'
      + (base ? won(base) : '예산 없음') + '</b>'
      + '<span>' + (base ? ('남은 돈 ' + won(left)) : '눌러서 이번 달 예산을 정해요') + '</span></div>';
    html += '</div>';
    return html;
  }

  /* 가계부 팝업 위쪽 — 고정지출구독 → 미납·채무 → 이번 달 예산 */
  function financeTopHtml() {
    var html = '';
    try { html += fixedCardHtml(); } catch (e) { /* 무시 */ }
    try { html += debtCardHtml(); } catch (e) { /* 무시 */ }
    try { html += budgetCardHtml(); } catch (e) { /* 무시 */ }
    return html;
  }

  /* 살 것 · 산 것 · 소모품 — 각각 팝업으로 열려요 */
  function shopPopHtml(tab) {
    tab = (tab === 'bought' || tab === 'cons') ? tab : 'want';
    H().shopTab = tab;
    var html = '<div class="kh-shop-pop" data-tab="' + tab + '">';
    /* 입력칸을 맨 위에 — 적고 바로 쌓이게 */
    html += shopAddFormHtml(tab);
    try { html += dueBannerIfAny(); } catch (e) { /* 무시 */ }
    html += shopToolsHtml(tab);
    html += '<div id="kh-shop-pop-list">' + shopListHtml(tab) + '</div>';
    html += '</div>';
    return html;
  }

  function financeDrawer() {
    var h = H();
    var tab = shopTabNow();
    var html = '';
    /* 고정지출·구독 — 재무 서랍에서 바로 열어요 (≡ 브리핑 알뜰이 카드에도 있어요) */
    try {
      var fxList = (K.ledgerFixedActiveList ? K.ledgerFixedActiveList() : (K.ledgerFixedList ? K.ledgerFixedList() : []));
      html += '<button type="button" class="fx-mini" data-act="ledger-fixed-open" aria-label="고정지출·구독 관리 열기">'
        + '<b>고정지출·구독</b>'
        + '<span>' + (fxList.length ? (fxList.length + '개 · 한 달 ' + won(K.ledgerFixedTotal())) : '아직 없어요') + '</span>'
        + '<em>관리</em></button>';
    } catch (e) { /* 무시 */ }
    /* 미납 · 채무 — 갚아야 할 돈을 적어 두고 완납하면 정리해요 */
    try { html += debtCardHtml(); } catch (e) { /* 무시 */ }
    html += '<div class="kh-seg kh-seg3">'
      + '<button type="button" data-kh="shop-tab" data-tab="want" class="' + (tab === 'want' ? 'on' : '') + '">살 것 <b>' + h.shop.want.length + '</b></button>'
      + '<button type="button" data-kh="shop-tab" data-tab="bought" class="' + (tab === 'bought' ? 'on' : '') + '">산 것 <b>' + h.shop.bought.length + '</b></button>'
      + '<button type="button" data-kh="shop-tab" data-tab="cons" class="' + (tab === 'cons' ? 'on' : '') + '">소모품 <b>' + h.shop.consumables.length + '</b></button>'
      + '</div>';
    html += shopToolsHtml(tab);
    html += '<div id="kh-shop-list">' + shopListHtml(tab) + '</div>';
    html += shopAddFormHtml(tab);
    return html;
  }

  /* ---------------------------------------------------------
     14-2. 한 달 식단 달력 — 최근 한 달 기록을 달력으로 보고, 날짜를 누르면 그날 목록
     (식단 PT쌤 브리핑·월간 보고서도 같은 값을 읽어요)
  --------------------------------------------------------- */
  var mealMonthYm = '';
  var mealMonthDay = '';
  var mealMonthTouch = null;
  var mealMonthQuiet = 0;

  function kcalText(n) {
    var v = Math.round(num(n));
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function mealYmNow() { return K.todayKey().slice(0, 7); }
  function mealYmShift(ym, n) {
    var y = Number(String(ym).slice(0, 4)) || new Date().getFullYear();
    var m = (Number(String(ym).slice(5, 7)) || 1) - 1 + n;
    y += Math.floor(m / 12);
    m = ((m % 12) + 12) % 12;
    return y + '-' + K.pad2(m + 1);
  }
  /* 끼니 구분 — 아침·점심·저녁·간식·야식 */
  var MEAL_KINDS = ['아침', '점심', '저녁', '간식', '야식'];
  function mealKindValid(v) { return MEAL_KINDS.indexOf(String(v == null ? '' : v)) >= 0 ? String(v) : ''; }
  /* 지금 시각에 자연스러운 끼니 — 칩으로 사용자가 바로 바꿀 수 있어요 */
  function mealKindNow(ts) {
    var h = new Date(Number(ts) || nowMs()).getHours();
    if (h >= 5 && h < 11) return '아침';
    if (h >= 11 && h < 16) return '점심';
    if (h >= 16 && h < 21) return '저녁';
    return '야식';
  }
  function mealKindOf(m) { return mealKindValid(m && m.meal); }
  function mealRank(m) { var k = mealKindOf(m); return k ? MEAL_KINDS.indexOf(k) : MEAL_KINDS.length; }
  /* 목록 차례 — 끼니 순서대로, 같은 끼니 안에서는 보낸 시각 순 */
  function mealSortList(list) {
    return list.slice().sort(function (a, b) {
      var ra = mealRank(a), rb = mealRank(b);
      if (ra !== rb) return ra - rb;
      return num(a.at) - num(b.at);
    });
  }
  /* 실제 끼니 수 — 같은 끼니 태그는 하나로 묶고, 태그 없는 옛 기록은 하나씩 셈 */
  function mealKindsOf(list) {
    var seen = {}, tags = [], n = 0;
    list.forEach(function (m) {
      var k = mealKindOf(m);
      if (!k) { n++; return; }
      if (seen[k]) return;
      seen[k] = 1; tags.push(k); n++;
    });
    return { count: n, tags: tags };
  }
  function mealCount(list) { return mealKindsOf(list).count; }
  /* 끼니 칩 고르기 — 입력 폼·고치기 시트에서 같이 써요 */
  function mealPickHtml(sel, idp) {
    var html = '<div class="kh-meal-pick" role="group" aria-label="끼니 고르기">';
    MEAL_KINDS.forEach(function (k) {
      var on = k === sel;
      html += '<button type="button" class="kh-meal-chip' + (on ? ' on' : '') + '" data-kh="meal-pick" data-meal="' + k + '"'
        + (idp ? ' data-meal-for="' + esc(idp) + '"' : '') + ' aria-pressed="' + (on ? 'true' : 'false') + '">' + k + '</button>';
    });
    html += '</div>';
    return html;
  }

  /* 날짜별 총 칼로리·끼니 수 */
  function mealDayMap() {
    var out = {};
    H().meals.forEach(function (m) {
      var k = String((m && m.date) || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      if (!out[k]) out[k] = { kcal: 0, n: 0, items: [] };
      out[k].kcal += num(m.kcal);
      out[k].items.push(m);
    });
    Object.keys(out).forEach(function (k) { out[k].n = mealCount(out[k].items); });
    return out;
  }
  /* 한 달 누적 — 기록한 날 수·총칼로리·기록한 날 하루 평균 */
  function mealMonthStats(ym) {
    var map = mealDayMap();
    var keys = Object.keys(map).filter(function (k) { return k.slice(0, 7) === ym; });
    var total = 0;
    keys.forEach(function (k) { total += map[k].kcal; });
    return { ym: ym, dayCount: keys.length, total: total, avg: keys.length ? total / keys.length : 0, map: map };
  }
  /* 최근 흐름 — 최근 n일 중 기록한 날 수와 하루 평균 */
  function mealRecentFlow(n) {
    var map = mealDayMap(), total = 0, days = 0, last = null;
    for (var i = n - 1; i >= 0; i--) {
      var k = K.dayKey(K.addDays(new Date(), -i));
      if (!map[k]) continue;
      days++;
      total += map[k].kcal;
      last = { key: k, kcal: map[k].kcal };
    }
    return days ? { n: n, days: days, avg: total / days, total: total, last: last } : null;
  }

  /* ---------------------------------------------------------
     12-1. 식단 PT쌤 · 운동 PT쌤 — 오늘 하루 · 이번 달 코칭
     · 2번 방 목표 체중(state.diet.goal)과 체중 기록(state.diet.weigh)
     · 챌린지 방 100일 기록(K.challenge)을 같이 읽어서 서로 맞춰요.
  --------------------------------------------------------- */
  /* 체중 기록 — 2번 방 체중과 인바디 체중을 날짜순으로 합칩니다 */
  function weighRows() {
    var out = [];
    try {
      var st = K.state();
      if (st.diet && Array.isArray(st.diet.weigh)) {
        st.diet.weigh.forEach(function (r) {
          if (r && /^\d{4}-\d{2}-\d{2}$/.test(String(r.date)) && isFinite(Number(r.kg)) && Number(r.kg) > 0) {
            out.push({ date: String(r.date), kg: Number(r.kg) });
          }
        });
      }
      H().inbody.forEach(function (r) {
        if (r && /^\d{4}-\d{2}-\d{2}$/.test(String(r.date)) && isFinite(Number(r.weight)) && Number(r.weight) > 0) {
          out.push({ date: String(r.date), kg: Number(r.weight) });
        }
      });
    } catch (e) { /* 무시 */ }
    out.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    var last = null, res = [];
    out.forEach(function (r) {
      if (last && last.date === r.date) { res[res.length - 1] = r; return; }
      res.push(r); last = r;
    });
    return res;
  }
  function curWeightKg() {
    var list = weighRows();
    return list.length ? list[list.length - 1] : null;
  }
  function goalWeightKg() {
    try {
      var st = K.state();
      var g = st.diet ? Number(st.diet.goal) : 0;
      return (isFinite(g) && g > 0 && g < 300) ? Math.round(g * 10) / 10 : 0;
    } catch (e) { return 0; }
  }
  /* 하루 칼로리 기준 — 목표 체중보다 무거우면 감량 기준(1,500), 이미 목표면 유지(1,800) */
  function dietTarget() {
    var cur = curWeightKg();
    var goal = goalWeightKg();
    var losing = !!(cur && goal && cur.kg > goal + 0.3);
    var base = losing ? 1500 : (cur && goal ? 1800 : 1700);
    return {
      base: base, lo: Math.round(base * 0.82), hi: Math.round(base * 1.15),
      cur: cur, goal: goal, losing: losing
    };
  }
  function dietTargetText(t) {
    return '하루 ' + kcalText(t.lo) + '~' + kcalText(t.hi) + 'kcal';
  }

  /* 오늘 먹은 기록을 한 번에 정리 — 끼니 수는 선택한 끼니 태그로 묶어서 셈해요 */
  function dietToday() {
    var t = K.todayKey();
    var list = mealSortList(H().meals.filter(function (m) { return String(m.date) === t; }));
    var kcal = 0, carb = 0, protein = 0, fat = 0, late = 0;
    list.forEach(function (m) {
      kcal += num(m.kcal); carb += num(m.carb); protein += num(m.protein); fat += num(m.fat);
      var hh = new Date(num(m.at) || nowMs()).getHours();
      if (hh >= 21 || mealKindOf(m) === '야식') late++;
    });
    var n = mealCount(list);
    var tgt = dietTarget();
    var verdict = '기록 없음', level = 0;
    if (n) {
      if (kcal < tgt.lo * 0.7) { verdict = '많이 부족'; level = -2; }
      else if (kcal < tgt.lo) { verdict = '조금 부족'; level = -1; }
      else if (kcal <= tgt.hi) { verdict = '균형'; level = 0; }
      else if (kcal <= tgt.hi * 1.18) { verdict = '조금 과다'; level = 1; }
      else { verdict = '과다'; level = 2; }
      if (n >= 4) { verdict += ' · 잦은 끼니'; }
    }
    return { list: list, n: n, records: list.length, kcal: kcal, carb: carb, protein: protein, fat: fat, late: late, tgt: tgt, verdict: verdict, level: level };
  }

  /* 현실적인 잔소리 — 날짜·판정에 따라 같은 말이 반복되지 않게 골라요 */
  var DIET_TALK = {
    none: [
      '오늘 식단이 아직 비었어요. 한 끼라도 적어 주셔야 제가 뭐가 문제인지 짚어 드리죠. 지금이라도 늦은 저녁 적어 주세요.',
      '기록이 없으면 칼로리도, 습관도 안 보여요. 내일 아침에라도 오늘 먹은 것 한 줄만 적어 주세요.'
    ],
    low: [
      '굶는 건 다이어트가 아니에요. 다음 끼니에 몰아 먹으면 그대로 돌아옵니다. 단백질 한 번만 더 챙겨요.',
      '너무 적게 먹으면 다음 날 더 당겨요. 밥 반 공기라도 꼭 챙기고, 저녁을 거르지는 마세요.',
      '적게 먹은 날은 괜찮아 보여도 근손실이 먼저 와요. 계란·두부라도 하나 넣어요.'
    ],
    ok: [
      '이 정도면 잘하고 계세요. 다만 저녁이 늦으면 다음 날 붓기로 돌아오니 8시 전에 마무리해요.',
      '오늘은 균형 잡혔어요. 내일은 단백질을 조금 더 올려 볼까요? 살은 근육이 태워요.',
      '좋아요, 이 흐름 유지해요. 물 한 잔 더 마시고 오늘은 여기서 끊는 겁니다.'
    ],
    high: [
      '오늘은 확실히 넘었어요. 내일 아침은 가볍게, 점심에 단백질 채우면 금방 돌아옵니다. 야식만은 참아요!',
      '맛있게 드신 건 알겠는데 숫자가 너무 솔직해요. 저녁 후 산책 20분으로 조금 상쇄해요.',
      '이 정도면 내일 하루가 중요해요. 배달·야식은 쉬고, 물 2L 채우고 자요.'
    ],
    late: [
      '늦은 시간에 먹은 기록이 있어요. 밤에 먹은 건 다음 날 붓기로 오니 내일은 8시 전에 끝내요.'
    ]
  };
  function dietComment(d) {
    var pool = d.n ? (d.level < 0 ? DIET_TALK.low : (d.level > 0 ? DIET_TALK.high : DIET_TALK.ok)) : DIET_TALK.none;
    var pick = pool[hashStr('diet-' + K.todayKey() + '-' + d.verdict) % pool.length];
    if (d.late && d.level >= 0) pick += ' ' + DIET_TALK.late[0];
    return pick;
  }

  /* 오늘 하루 식단 평가 — 브리핑·보고서·단톡방에서 같이 써요 */
  function dietTodayLines(max) {
    var d = dietToday();
    var lim = max || 3;
    var out = [];
    if (!d.n) {
      out.push('오늘 식단 기록이 아직 없어요 · 기준 ' + dietTargetText(d.tgt));
      out.push(dietComment(d));
      return out.slice(0, lim);
    }
    var diff = Math.round(d.kcal - d.tgt.hi);
    var diffTxt = d.level > 0 ? ('기준보다 ' + kcalText(diff) + 'kcal 많아요')
      : (d.level < 0 ? ('기준보다 ' + kcalText(Math.round(d.tgt.lo - d.kcal)) + 'kcal 적어요') : '기준 안에 들어와요');
    out.push('오늘 ' + d.n + '끼 · 약 ' + kcalText(d.kcal) + 'kcal — ' + d.verdict + ' (기준 ' + kcalText(d.tgt.lo) + '~' + kcalText(d.tgt.hi) + 'kcal · ' + diffTxt + ')');
    out.push(d.list.slice(0, 3).map(function (m) {
      var k = mealKindOf(m);
      return (k ? '[' + k + '] ' : '') + workShort(String(m.text || '').replace(/\s+/g, ' '), 14) + ' ' + (num(m.kcal) ? kcalText(m.kcal) : '—');
    }).join(' / ') + (d.list.length > 3 ? ' 외 ' + (d.list.length - 3) + '개' : ''));
    out.push(dietComment(d));
    return out.slice(0, lim);
  }

  /* 이번 달 식단 총평 */
  function dietMonthLines(max) {
    var ym = K.todayKey().slice(0, 7);
    var st = mealMonthStats(ym);
    var tgt = dietTarget();
    var out = [];
    if (!st.dayCount) {
      out.push('이번 달은 아직 식단 기록이 없어요 · 기준 ' + dietTargetText(tgt));
      return out.slice(0, max || 3);
    }
    var elapsed = Math.max(1, Number(K.todayKey().slice(8, 10)));
    var avgGap = Math.round(st.avg - tgt.hi);
    out.push('이번 달 ' + st.dayCount + '일 기록(오늘까지 ' + elapsed + '일) · 하루 평균 ' + kcalText(st.avg) + 'kcal'
      + (avgGap > 0 ? ' — 기준보다 ' + kcalText(avgGap) + 'kcal 높아요' : (st.avg < tgt.lo ? ' — 조금 적어요' : ' — 기준 안이에요')));
    var over = 0, top = null;
    Object.keys(st.map).forEach(function (k) {
      if (k.slice(0, 7) !== ym) return;
      if (st.map[k].kcal > tgt.hi) over++;
      if (!top || st.map[k].kcal > top.kcal) top = { key: k, kcal: st.map[k].kcal, n: st.map[k].n };
    });
    out.push('기준 넘긴 날 ' + over + '일' + (top ? ' · 가장 많았던 날 ' + K.shortDate(top.key) + ' ' + kcalText(top.kcal) + 'kcal(' + top.n + '끼)' : ''));
    var miss = Math.max(0, elapsed - st.dayCount);
    out.push(miss ? ('기록 빠진 날 ' + miss + '일 — 한 끼만 적어도 하루로 세요') : '이번 달은 하루도 빠짐없이 적고 있어요');
    var flow = mealRecentFlow(7);
    if (flow) out.push('최근 7일 중 ' + flow.days + '일 기록 · 하루 평균 ' + kcalText(flow.avg) + 'kcal');
    return out.slice(0, max || 3);
  }

  /* 챌린지 방 — 오늘 성공 수와 이번 주 성공률 */
  function challengeSnapshot() {
    var res = { items: [], todayOk: 0, todayAll: 0, weekPct: 0, weekCells: 0, has: false };
    try {
      var c = K.challenge();
      if (!c || !Array.isArray(c.items) || !c.items.length) return res;
      res.has = true;
      var t = K.todayKey();
      var ok = 0, half = 0, cells = 0;
      c.items.forEach(function (it) {
        if (!it) return;
        var start = /^\d{4}-\d{2}-\d{2}$/.test(String(it.start || '')) ? String(it.start) : String(c.start || '');
        var idx = K.diffDays(start, t) + 1;
        var v = (it.days && it.days[String(idx)]) || '';
        res.items.push({ name: String(it.name || '챌린지'), day: idx, state: v });
        if (idx >= 1 && idx <= 100) { res.todayAll++; if (v === 'ok') { res.todayOk++; } }
        for (var i = idx - 6; i <= idx; i++) {
          if (i < 1 || i > 100) continue;
          var sv = it.days && it.days[String(i)];
          if (sv !== 'ok' && sv !== 'half' && sv !== 'fail') continue;
          cells++;
          if (sv === 'ok') ok++;
          else if (sv === 'half') half++;
        }
      });
      res.weekCells = cells;
      res.weekPct = cells ? Math.round((ok + half * 0.5) / cells * 100) : 0;
    } catch (e) { /* 무시 */ }
    return res;
  }

  /* 운동 PT쌤 — 오늘 운동 강도와 목표 체중 페이스, 식단과 맞춤 */
  function fitnessLines(max) {
    var out = [];
    var wk = todayWorkout();
    var cur = curWeightKg(), goal = goalWeightKg();
    var d = dietToday();
    var tgt = d.tgt;
    out.push('오늘 운동은 「' + wk.title + '」 (' + wk.note + ')');
    if (cur && goal) {
      var remain = Math.round(Math.abs(cur.kg - goal) * 10) / 10;
      var rows = weighRows().filter(function (r) { return K.diffDays(r.date, K.todayKey()) <= 30; });
      var pace = '';
      if (rows.length >= 2) {
        var days = Math.max(1, K.diffDays(rows[0].date, rows[rows.length - 1].date));
        var perWeek = (rows[rows.length - 1].kg - rows[0].kg) / days * 7;
        if (perWeek < -0.05) {
          var weeks = remain / Math.abs(perWeek);
          pace = ' · 최근 ' + days + '일 -' + f1(Math.abs(rows[rows.length - 1].kg - rows[0].kg)) + 'kg, 이 페이스면 약 ' + Math.max(1, Math.round(weeks)) + '주';
        } else if (perWeek > 0.05) {
          pace = ' · 최근 ' + days + '일에 +' + f1(perWeek) + 'kg 늘었어요, 지금은 유지가 먼저예요';
        } else {
          pace = ' · 최근 체중은 거의 그대로예요';
        }
      }
      if (cur.kg > goal + 0.3) out.push('체중 ' + f1(cur.kg) + 'kg → 목표 ' + f1(goal) + 'kg · ' + f1(remain) + 'kg 남았어요' + pace);
      else if (Math.abs(cur.kg - goal) <= 0.3) out.push('체중 ' + f1(cur.kg) + 'kg · 목표 ' + f1(goal) + 'kg에 닿았어요. 이제 유지가 목표예요' + pace);
      else out.push('체중 ' + f1(cur.kg) + 'kg · 목표 ' + f1(goal) + 'kg보다 ' + f1(remain) + 'kg 가벼워요' + pace);
    } else if (goal) {
      out.push('목표 ' + f1(goal) + 'kg — 2번 방 체중 칸에 오늘 체중을 적으면 남은 kg과 페이스를 계산해 드려요');
    } else {
      out.push('2번 방에서 목표 체중을 정하면 남은 kg과 페이스까지 맞춰 드려요');
    }
    /* 식단과 맞춤 — 오늘 칼로리에 따라 운동 강도를 조절 */
    if (d.n) {
      if (d.level > 0) {
        out.push('오늘 ' + kcalText(d.kcal) + 'kcal라 기준보다 ' + kcalText(Math.round(d.kcal - tgt.hi)) + 'kcal 많아요 — 유산소 15분이나 저녁 산책 20분을 더해요');
      } else if (d.level < 0) {
        out.push('오늘 ' + kcalText(d.kcal) + 'kcal로 적어요 — 근손실 안 오게 단백질 챙기고 스쿼트·플랭크 위주로 짧게 해요');
      } else {
        out.push('오늘 ' + kcalText(d.kcal) + 'kcal로 균형이에요 — 계획한 「' + wk.title + '」 그대로 20분만 해요');
      }
    } else {
      out.push('오늘 식단이 비어 있어서 강도를 못 맞췄어요 — 먹은 것만 적어 주시면 운동량을 맞춰 드려요');
    }
    var ch = challengeSnapshot();
    if (ch.has) {
      var named = ch.items.filter(function (x) { return /만보|걷|걸음|운동|홈트|스쿼트|금주|술|물|단식/.test(x.name); })[0] || ch.items[0];
      out.push('챌린지 「' + named.name + '」 오늘 ' + (named.state === 'ok' ? '성공' : named.state === 'half' ? '반 성공' : named.state === 'fail' ? '실패' : '아직') + ' · 이번 주 ' + ch.weekPct + '%');
    }
    return out.slice(0, max || 4);
  }

  /* 팀장·단톡방에서 쓰는 짧은 한 줄 */
  function dietPairLine() {
    var d = dietToday();
    var tgt = d.tgt;
    if (!d.n) return '오늘 식단 기록이 없어서 운동 강도를 못 맞췄어요. 먹은 것만 적어 주시면 바로 조정할게요.';
    if (d.level > 0) return '오늘 ' + kcalText(d.kcal) + 'kcal(기준 ' + kcalText(tgt.hi) + ')라 유산소 15분을 더 붙이고 내일 아침은 가볍게 갈게요.';
    if (d.level < 0) return '오늘 ' + kcalText(d.kcal) + 'kcal로 적으니 근손실이 걱정돼요. 단백질 채우고 근력 위주로 짧게 갈게요.';
    return '오늘 ' + kcalText(d.kcal) + 'kcal로 기준 안이라 계획한 운동 20분 그대로 가면 됩니다.';
  }
  K.dietToday = dietToday;
  K.dietTodayLines = dietTodayLines;
  K.dietMonthLines = dietMonthLines;
  K.fitnessLines = fitnessLines;

  function mealMonthSumHtml() {
    var st = mealMonthStats(mealMonthYm);
    if (!st.dayCount) return '이 달은 식단 기록이 없어요';
    return '이 달 <b>' + st.dayCount + '일</b> 기록 · 총 <b>' + kcalText(st.total) + 'kcal</b> · 기록한 날 하루 평균 <b>' + kcalText(st.avg) + 'kcal</b>';
  }
  function mealDayPanelHtml() {
    if (!mealMonthDay) return '<p class="kh-mcal-empty">날짜를 누르면 그날 먹은 목록이 여기 보여요</p>';
    var k = mealMonthDay;
    var all = mealSortList(H().meals.filter(function (m) { return String(m.date) === k; }));
    var total = all.reduce(function (a, m) { return a + num(m.kcal); }, 0);
    var kinds = mealKindsOf(all);
    var html = '<div class="kh-mday-h"><b>' + Number(k.slice(5, 7)) + '월 ' + Number(k.slice(8, 10)) + '일 ' + weekdayOf(k) + '</b>'
      + '<span>' + (all.length ? kcalText(total) + 'kcal · ' + kinds.count + '끼' + (all.length > kinds.count ? ' (' + all.length + '개 기록)' : '') : '기록 없음') + '</span></div>';
    if (!all.length) return html + '<p class="kh-mcal-empty">이 날은 기록이 없어요</p>';
    html += '<ul class="kh-rows kh-mday-list">';
    all.forEach(function (m) {
      var kind = mealKindOf(m);
      html += '<li class="kh-row"><span class="kh-sub">' + hm(m.at) + '</span>'
        + '<span class="kh-row-t">' + (kind ? '<em class="kh-meal-tag mk-' + esc(kind) + '">' + esc(kind) + '</em>' : '') + esc(m.text) + '</span>'
        + '<b class="kh-num">' + (num(m.kcal) ? kcalText(m.kcal) + 'kcal' : '—') + '</b></li>';
    });
    html += '</ul>';
    return html;
  }
  function mealMonthHtml() {
    if (!/^\d{4}-\d{2}$/.test(mealMonthYm)) mealMonthYm = mealYmNow();
    var ym = mealMonthYm, cur = mealYmNow();
    var y = Number(ym.slice(0, 4)), mo = Number(ym.slice(5, 7));
    var map = mealDayMap();
    var startW = new Date(y, mo - 1, 1).getDay();
    var lastDay = new Date(y, mo, 0).getDate();
    var html = '<div class="kh-mcal">';
    html += '<div class="kh-mcal-head">'
      + '<button type="button" class="kh-mcal-nav" data-kh="meal-month-prev" aria-label="이전 달 보기">‹</button>'
      + '<div class="kh-mcal-title"><b>' + y + '년 ' + mo + '월</b>'
      + (ym !== cur ? '<button type="button" class="kh-mcal-now" data-kh="meal-month-now">이번 달</button>' : '')
      + '</div>'
      + '<button type="button" class="kh-mcal-nav" data-kh="meal-month-next"' + (ym >= cur ? ' disabled' : '') + ' aria-label="다음 달 보기">›</button>'
      + '</div>';
    html += '<div class="kh-mcal-week">';
    ['일', '월', '화', '수', '목', '금', '토'].forEach(function (d, i) {
      html += '<span class="' + (i === 0 ? 'sun' : (i === 6 ? 'sat' : '')) + '">' + d + '</span>';
    });
    html += '</div>';
    html += '<div class="kh-mcal-grid" id="kh-mcal-grid">';
    for (var b = 0; b < startW; b++) html += '<span class="kh-mcal-cell blank"></span>';
    for (var d2 = 1; d2 <= lastDay; d2++) {
      var key = ym + '-' + K.pad2(d2);
      var rec = map[key];
      var cls = 'kh-mcal-cell';
      if (key === K.todayKey()) cls += ' today';
      if (key === mealMonthDay) cls += ' on';
      if (rec) cls += ' has';
      html += '<button type="button" class="' + cls + '" data-kh="meal-month-day" data-date="' + key + '"'
        + ' aria-label="' + mo + '월 ' + d2 + '일' + (rec ? ' · ' + kcalText(rec.kcal) + '킬로칼로리' : ' · 기록 없음') + '">'
        + '<i>' + d2 + '</i><b>' + (rec ? kcalText(rec.kcal) : '') + '</b></button>';
    }
    html += '</div>';
    html += '<p class="kh-mcal-hint">날짜를 누르면 그날 먹은 목록이 보여요 · 최근 두 달 기록만 보관해요</p>';
    html += '</div>';
    html += '<div class="kh-mcal-day" id="kh-mcal-day">' + mealDayPanelHtml() + '</div>';
    html += '<div class="kh-mcal-sum" id="kh-mcal-sum">' + mealMonthSumHtml() + '</div>';
    return html;
  }
  function paintMealMonth() {
    var body = document.getElementById('sheet-body');
    if (!body || !body.querySelector('.kh-mcal')) return;
    var sheetEl = document.querySelector('.sheet');
    var top = sheetEl ? sheetEl.scrollTop : 0;
    body.innerHTML = mealMonthHtml();
    if (sheetEl) sheetEl.scrollTop = top;
  }
  function openMealMonth() {
    mealMonthYm = mealYmNow();
    mealMonthDay = K.todayKey();
    K.openSheet({ title: '한 달 식단', body: mealMonthHtml(), hideActions: true });
  }
  function mealMonthShift(n) {
    var next = mealYmShift(mealMonthYm, n);
    if (next > mealYmNow()) return;
    mealMonthYm = next;
    if (mealMonthDay && mealMonthDay.slice(0, 7) !== next) mealMonthDay = '';
    paintMealMonth();
  }
  K.openMealMonth = openMealMonth;

  /* 달력은 좌우로 밀어도 달이 넘어가요 (폰) — 민 뒤의 누름은 한 번 삼켜요 */
  document.addEventListener('touchstart', function (e) {
    var g = e.target && e.target.closest ? e.target.closest('#kh-mcal-grid') : null;
    if (!g || !e.touches || e.touches.length !== 1) { mealMonthTouch = null; return; }
    mealMonthTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    var st = mealMonthTouch;
    mealMonthTouch = null;
    if (!st) return;
    var t = e.changedTouches && e.changedTouches[0];
    if (!t) return;
    var dx = t.clientX - st.x, dy = t.clientY - st.y;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    mealMonthQuiet = Date.now() + 600;
    mealMonthShift(dx < 0 ? 1 : -1);
  }, { passive: true });

  function beautyDrawer() {
    var h = H();
    var t = K.todayKey();
    var ib = latestInbody();
    var vd = (ib && ib.verdicts) || {};
    var html = '';

    /* ⓪ 오늘 피부 체크는 2번 방 [주의사항] 칸에 있어요 — 서랍에는 넣지 않아 중복되지 않게 */

    /* ① 수면 — 2번 방 수면 타이머·기록과 같은 곳을 읽고 같이 고쳐요 */
    var sSleep = sleepStore();
    var sLast = sleepLastNightMin();
    var sToday = sleepMin(t);
    var sAvg = sleepAvgMin();
    var sRows = sleepWeekRows();
    var sMax = 600;
    sRows.forEach(function (r) { if (r.min > sMax) sMax = r.min; });
    html += '<div class="kh-card kh-sleep"><div class="kh-card-h"><b>수면</b><span>' + (sAvg ? '최근 7일 평균 ' + sleepDur(sAvg) : '기록 없음') + '</span></div>';
    html += '<div class="kh-sleep-top"><div>';
    if (sSleep.startAt > 0) {
      html += '<b class="kh-sleep-big">' + sleepDur(Math.floor((Date.now() - sSleep.startAt) / 60000)) + '</b>'
        + '<div class="kh-sleep-mood">자는 중 · 기상하면 오늘 기록으로 쌓여요</div>';
    } else if (sLast) {
      html += '<b class="kh-sleep-big">' + sleepDur(sLast) + '</b>'
        + '<div class="kh-sleep-mood">어젯밤 수면' + (sToday ? ' · 오늘 ' + sleepDur(sToday) : '') + ' · ' + (sAvg ? sleepMood(sAvg) : '7일 기록이 더 쌓이면 평균을 보여 드려요') + '</div>';
    } else if (sToday) {
      html += '<b class="kh-sleep-big">' + sleepDur(sToday) + '</b>'
        + '<div class="kh-sleep-mood">오늘 수면 · 어젯밤 기록은 없어요</div>';
    } else {
      html += '<b class="kh-sleep-big">—</b>'
        + '<div class="kh-sleep-mood">아직 수면 기록이 없어요</div>';
    }
    html += '</div></div>';
    html += '<div class="kh-sleep-bars" aria-label="최근 7일 수면 시간">';
    sRows.forEach(function (r) {
      var barH = r.min ? Math.max(6, Math.round((r.min / sMax) * 44)) : 4;
      html += '<div class="kh-sleep-bar"><span class="' + (r.min ? 'on' : '') + '" style="height:' + barH + 'px"></span>'
        + '<em>' + esc(r.day) + '</em></div>';
    });
    html += '</div>';
    html += '<form class="kh-sleep-form" data-kh-form="sleep">'
      + '<input type="text" name="h" inputmode="numeric" maxlength="2" placeholder="시간" aria-label="오늘 수면 시간" value="' + (sToday ? String(Math.floor(sToday / 60)) : '') + '">'
      + '<input type="text" name="m" inputmode="numeric" maxlength="2" placeholder="분" aria-label="오늘 수면 분" value="' + (sToday ? String(sToday % 60) : '') + '">'
      + '<button type="submit">오늘 저장</button></form>';
    html += '</div>';

    html += '<div class="kh-card kh-ibo">';
    html += '<div class="kh-card-h"><b>인바디</b>' + (ib ? '<span>' + K.shortDate(ib.date) + '</span>' : '') + '</div>';
    if (ib) {
      function cell(label, val, verdict) {
        return '<div class="kh-ib-cell"><span>' + label + '</span><b>' + val + '</b><em>' + esc(verdict || '') + '</em></div>';
      }
      html += '<div class="kh-ib-grid">'
        + cell('체중', f1(ib.weight) + 'kg', '')
        + cell('체지방률', f1(ib.bodyFat) + '%', vd.bodyFat)
        + cell('골격근량', f1(ib.muscle) + 'kg', vd.muscle)
        + cell('BMI', f1(ib.bmi), vd.bmi)
        + cell('체지방량', f1(ib.fatMass) + 'kg', vd.fatMass)
+ '</div>';
    } else {
      html += '<p class="kh-empty-row">인바디 기록이 없어요</p>';
    }
    html += '<button type="button" class="kh-mini wide" data-kh="inbody-add">직접 기록</button>';
    html += '</div>';

    var past = h.inbody.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 5);
    if (past.length > 1) {
      html += '<div class="kh-card"><div class="kh-card-h"><b>지난 기록</b></div><ul class="kh-rows">';
      past.forEach(function (r) {
        html += '<li class="kh-row"><span class="kh-row-t">' + K.shortDate(r.date) + '</span><b class="kh-num">' + f1(r.weight) + 'kg</b><span class="kh-sub">체지방 ' + f1(r.bodyFat) + '%</span></li>';
      });
      html += '</ul></div>';
    }

    var meals = mealSortList(h.meals.filter(function (m) { return m.date === t; }));
    var kcal = meals.reduce(function (a, m) { return a + num(m.kcal); }, 0);
    var mKinds = mealKindsOf(meals);
    html += '<div class="kh-card"><div class="kh-card-h"><b>오늘 식단</b><span class="kh-card-side"><em>' + (meals.length ? (mKinds.count + '끼 · ' + Math.round(kcal) + 'kcal') : '기록 없음') + '</em>'
      + '<button type="button" class="kh-mcal-btn" data-kh="meal-month" aria-label="한 달 식단 달력 보기">한 달 식단</button></span></div><ul class="kh-rows">';
    meals.forEach(function (m) {
      var kind = mealKindOf(m);
      html += '<li class="kh-row kh-meal-row" data-meal="' + esc(m.id) + '">'
        + '<span class="kh-meal-w">'
        + (kind ? '<em class="kh-meal-tag mk-' + esc(kind) + '">' + esc(kind) + '</em>' : '')
        + '<em class="kh-meal-hm">' + hm(m.at) + '</em></span>'
        + '<span class="kh-row-t">' + esc(m.text) + '</span>'
        + '<b class="kh-num">' + Math.round(m.kcal) + '</b><button type="button" class="kh-x" data-kh="meal-del" data-id="' + esc(m.id) + '" aria-label="지우기">✕</button></li>';
    });
    if (!meals.length) html += '<li class="kh-empty-row">아직 기록이 없어요</li>';
    html += '</ul>';
    html += '<form class="kh-add kh-meal-form" data-kh-form="meal">'
      + mealPickHtml(mealKindNow(), 'new')
      + '<div class="kh-meal-input"><input type="text" name="text" maxlength="60" placeholder="먹은 것 (예: 김치찌개 1인분)" aria-label="먹은 것">'
      + '<button type="submit">＋</button></div>'
      + '<input type="hidden" name="meal" value="' + esc(mealKindNow()) + '"></form>';
    html += '</div>';

    var w = todayWorkout();
    html += '<div class="kh-card kh-work"><div class="kh-card-h"><b>오늘의 맨몸운동</b><span>' + esc(w.note) + '</span></div>'
      + '<a href="' + esc(w.url) + '" target="_blank" rel="noopener noreferrer" class="kh-work-link">'
      + '<span class="kh-work-play">▶</span><span>' + esc(w.title) + '</span></a></div>';
    return html;
  }

  /* 2026-12-20 — 하우스 데일리 탭의 일기장 카드·지난 일기 목록·보기 창을 모두 없앴어요
     · 저장된 일기 값(h.diary)은 지우지 않고 그대로 두어요 */
  function dailyDrawer() {
    return '';
  }

  function weekWeights() {
    var h = H();
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var k = K.dayKey(K.addDays(new Date(), -i));
      var rec = h.dog.weights.filter(function (w) { return w.date === k; })[0];
      out.push({ date: k, kg: rec ? num(rec.kg) : null });
    }
    return out;
  }

  function dogDrawer() {
    var h = H();
    var t = K.todayKey();
    var dw = K.dewormNextKey(), hw = K.heartNextKey();
    var html = '';
    html += '<div class="kh-two">'
      + '<div class="kh-card mini"><span class="kh-card-k">구충제</span><b class="kh-big-d">' + ddayText(dw) + '</b><span class="kh-sub">' + (dw ? K.md(dw) : '—') + '</span></div>'
      + '<div class="kh-card mini"><span class="kh-card-k">심장사상충</span><b class="kh-big-d">' + ddayText(hw) + '</b><span class="kh-sub">' + (hw ? K.md(hw) : '—') + '</span></div>'
+ '</div>';

    /* 케로 · 베로 체중 — 두 마리를 따로 기록하고 변화를 봐요 */
    var wK = dogWeightOf('kero'), wB = dogWeightOf('bero');
    html += '<div class="kh-card"><div class="kh-card-h"><b>케로 · 베로 체중</b><span>' + (wK.kg !== null || wB.kg !== null ? '최근 기록' : '기록 없음') + '</span></div>';
    html += '<div class="kh-dogw">';
    DOG_KEYS.forEach(function (dog) {
      var w = dogWeightOf(dog.key);
      var rows = dogWeekRows(dog.key);
      var vals = rows.filter(function (r) { return r.kg; }).map(function (r) { return r.kg; });
      var max = vals.length ? Math.max.apply(null, vals) : 0;
      var min = vals.length ? Math.min.apply(null, vals) : 0;
      var cls = w.diff === null ? '' : (w.diff > 0 ? ' up' : (w.diff < 0 ? ' down' : ' flat'));
      html += '<div class="kh-dogw-col"><div class="kh-dogw-head"><b>' + dog.emoji + ' ' + dog.name + '</b>'
        + '<span class="kh-dogw-kg">' + (w.kg !== null ? f1(w.kg) + 'kg' : '—') + '</span></div>';
      html += '<div class="kh-dogw-state' + cls + '">'
        + (w.kg === null ? '오늘 체중을 적어 주세요'
          : (w.diff === null ? K.shortDate(w.date) + ' 첫 기록'
            : (w.diff > 0 ? '+' : '') + f1(w.diff) + 'kg · ' + dogStateText(w) + ' <i>' + K.shortDate(w.prevDate) + ' 대비</i>'))
        + '</div>';
      html += '<div class="kh-bars kh-bars-sm" aria-label="' + dog.name + ' 주간 체중">';
      rows.forEach(function (r) {
        var hgt = r.kg && max > min ? 16 + (r.kg - min) / (max - min) * 26 : 20;
        html += '<div class="kh-bar"><span style="height:' + hgt + 'px" class="' + (r.kg ? 'on' : '') + '"></span>'
          + '<em>' + ['일', '월', '화', '수', '목', '금', '토'][parseDay(r.date).getDay()] + '</em></div>';
      });
      html += '</div></div>';
    });
    html += '</div>';
    html += '<form class="kh-add" data-kh-form="dogw"><input type="text" name="kero" inputmode="decimal" maxlength="5" placeholder="케로 6.2 kg" aria-label="케로 체중">'
      + '<input type="text" name="bero" inputmode="decimal" maxlength="5" placeholder="베로 3.1 kg" aria-label="베로 체중"><button type="submit">＋</button></form></div>';

    var chk = h.dog.checks.filter(function (c) { return c.date === t; })[0];
    html += '<div class="kh-card"><div class="kh-card-h"><b>오늘 건강 체크</b></div>'
      + '<div class="kh-chips">'
      + ['좋음', '보통', '나쁨'].map(function (s) {
        return '<button type="button" class="' + (chk && chk.state === s ? 'on ' + (s === '좋음' ? 'good' : s === '나쁨' ? 'bad' : '') : '') + '" data-kh="dog-check" data-v="' + s + '">' + s + '</button>';
      }).join('')
+ '</div></div>';
    return html;
  }

  /* ---- 워크부서 서랍 — 금액 집계(오늘·이번 달·올해 · 월별 · 연도 아카이브) ---- */
  function workMonthCells(months, curMonth) {
    var html = '<div class="kh-months">';
    for (var i = 0; i < 12; i++) {
      var n = num(months[i]);
      html += '<div class="kh-month' + (curMonth === i + 1 ? ' on' : '') + (n ? ' has' : '') + '">'
        + '<span>' + (i + 1) + '월</span>'
        + '<b>' + (n ? won(n) : '—') + '</b></div>';
    }
    html += '</div>';
    return html;
  }

  /* 워크집계 편집 모드 — 수정을 누르면 각 항목에 금액 입력칸이 열려요 */
  var workEdit = false;

  function workEntryRowHtml(e, withDay) {
    var html = '<li class="kh-row kh-wentry">';
    if (withDay) html += '<em class="kh-wday">' + esc(K.md(e.day)) + '</em>';
    html += '<span class="kh-row-t">' + esc(workShort(e.text, 34)) + '</span>';
    if (workEdit) {
      html += '<input type="text" class="kh-amt-in" inputmode="numeric" maxlength="12" value="' + esc(String(num(e.amount)))
        + '" data-kh="work-amt" data-id="' + esc(e.id) + '" aria-label="금액 수정">';
    } else {
      html += '<b class="kh-num">' + won(num(e.amount)) + '</b>';
    }
    html += '<button type="button" class="kh-x" data-kh="work-entry-del" data-id="' + esc(e.id) + '" aria-label="지우기">✕</button>';
    html += '</li>';
    return html;
  }

  /* 금액 입력 — 치는 동안엔 저장만 하고(화면 그대로), 저장을 누를 때 합계를 다시 그려요.
     리스트에 아직 살아 있는 항목이면 그쪽 amount도 함께 맞춰요. */
  function workEntrySetAmount(id, raw) {
    var es = workStore().entries;
    var e = null;
    for (var i = 0; i < es.length; i++) if (es[i].id === id) { e = es[i]; break; }
    if (!e) return;
    var digits = String(raw == null ? '' : raw).replace(/[^0-9]/g, '');
    var n = digits ? Math.round(Number(digits)) : 0;
    if (!isFinite(n) || n < 0) n = 0;
    var listItem = null;
    (K.state().workList || []).forEach(function (it) { if (it && it.id === id) listItem = it; });
    var changed = false;
    if (num(e.amount) !== n) { e.amount = n; changed = true; }
    if (listItem && num(listItem.amount) !== n) {
      listItem.amount = n;
      if ((listItem.title || listItem.platform) && K.workTextOf) listItem.text = K.workTextOf(listItem);
      changed = true;
    }
    if (changed) saveH();
  }

  /* 리스트에서 지운 항목 — 워크집계에서도 함께 빼요 (완료 후 다음 날 자동 삭제와는 달라요) */
  function workEntryDrop(id) {
    var w = workStore();
    var before = w.entries.length;
    w.entries = w.entries.filter(function (e) { return e.id !== id; });
    if (w.entries.length === before) return;
    saveH();
  }

  function wkDeleteItem(id) {
    var st = K.state();
    var list = st.workList || [];
    var hit = null;
    list.forEach(function (it) { if (it && it.id === id) hit = it; });
    if (!hit) return;
    st.workList = list.filter(function (it) { return !it || it.id !== id; });
    K.save();
    workEntryDrop(id);
    if (wkSel === id) wkSel = '';
    wkRender();
    K.toast('리스트와 워크집계에서 지웠어요');
  }

  function workEntryDel(id) {
    var w = workStore();
    var gone = null;
    w.entries = w.entries.filter(function (e) {
      if (e.id !== id) return true;
      gone = e;
      return false;
    });
    if (!gone) return;
    /* 리스트에 같은 항목이 남아 있어도 다시 살아나지 않게 숨김 기록을 남겨요 */
    workHiddenIds()[id] = num(gone.amount);
    saveH();
  }

  function workDrawer() {
    workSync();
    var h = H();
    var d = workDayList();
    var curM = Number(K.todayKey().slice(5, 7));
    var html = '';

    /* ① 오늘 · 이번 달 · 올해 금액 */
    var t = workTotals();
    html += '<div class="kh-three">'
      + '<div class="kh-card mini"><span class="kh-card-k">오늘</span><b class="kh-big-d">' + won(t.day) + '</b><span class="kh-sub">' + K.md(d.t) + '</span></div>'
      + '<div class="kh-card mini"><span class="kh-card-k">이번 달</span><b class="kh-big-d">' + won(t.month) + '</b><span class="kh-sub">' + curM + '월 누계</span></div>'
      + '<div class="kh-card mini"><span class="kh-card-k">올해</span><b class="kh-big-d">' + won(t.year) + '</b><span class="kh-sub">' + t.y + '년 1/1~</span></div>'
      + '</div>';
    var todayEntries = h.work.entries.filter(function (e) { return e.day === d.t; });
    var monthEntries = h.work.entries.filter(function (e) { return String(e.day).slice(0, 7) === String(d.t).slice(0, 7) && e.day !== d.t; })
      .sort(function (a, b) { return String(a.day) < String(b.day) ? -1 : (String(a.day) > String(b.day) ? 1 : 0); });
    var monthSum = monthEntries.reduce(function (a, e) { return a + num(e.amount); }, 0);
    html += '<div class="kh-card"><div class="kh-card-h"><b>오늘 금액 항목</b>'
      + '<span class="kh-card-side"><em>' + (todayEntries.length ? todayEntries.length + '건 · ' + won(t.day) : '없음') + '</em>'
      + '<button type="button" class="kh-mini kh-mini-edit' + (workEdit ? ' on' : '') + '" data-kh="work-edit" aria-pressed="' + !!workEdit + '">'
      + (workEdit ? '저장' : '수정') + '</button></span></div>';
    html += '<ul class="kh-rows">';
    if (!todayEntries.length) html += '<li class="kh-empty-row">오늘로 잡힌 [금액] 항목이 없어요</li>';
    todayEntries.forEach(function (e) { html += workEntryRowHtml(e, false); });
    html += '</ul>';
    html += '</div>';
    /* 이번 달 다른 날짜(미래 기한 포함) 항목 — 접어 두고 필요할 때 펴서 고치고 지워요 */
    if (monthEntries.length) {
      html += '<details class="kh-card kh-fold"><summary class="kh-card-h"><b>이번 달 금액 항목</b>'
        + '<span class="kh-card-side"><em>' + monthEntries.length + '건 · ' + won(monthSum) + '</em></span></summary>';
      html += '<div class="kh-fold-body"><ul class="kh-rows">';
      monthEntries.forEach(function (e) { html += workEntryRowHtml(e, true); });
      html += '</ul></div></details>';
    }
    html += '<div class="kh-card"><div class="kh-card-h"><b>월별 집계</b><span>' + t.y + '년 · 1/1~12/31</span></div>'
      + workMonthCells(t.months, curM) + '</div>';

    /* ③ 지난 연도 영구 기록 */
    var years = Object.keys(h.work.years || {}).sort().reverse();
    html += '<div class="kh-card"><div class="kh-card-h"><b>연도별 아카이브</b><span>' + (years.length ? years.length + '년' : '아직 없음') + '</span></div>';
    if (!years.length) {
      html += '<p class="kh-work-note">해가 바뀌면 지난해 일간 기록은 정리하고, 1~12월 월별 총액과 연간 총액만 여기에 영구히 남겨요.</p>';
    } else {
      years.forEach(function (y) {
        var rec = h.work.years[y] || {};
        html += '<div class="kh-year-block"><div class="kh-year-head"><b>' + esc(y) + '년</b><span>총 ' + won(num(rec.total)) + '</span></div>'
          + workMonthCells(rec.months || [], 0) + '</div>';
      });
      html += '<p class="kh-work-note">지난 연도는 일간 기록을 지우고 월별·연간 총액만 보관해요 (기기 저장 · Gist 동기화).</p>';
    }
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     14-1. 부서 서랍 — 이제 각 담당 방 맨 위에 접었다 펴는 칸으로 있어요
       · 재무=가계부 · 뷰티=2번 방 · 데일리=1번 방 · 워크=3번 방 · 펫케어=댕댕이수첩
  --------------------------------------------------------- */
  var DEPT_ROOM = { daily: '1', beauty: '2', work: '3', finance: '8', dog: 'passport' };
  var DEPT_HOST = {
    daily: 'dept-panel-1', beauty: 'dept-panel-2', work: 'dept-panel-3',
    finance: 'dept-panel-8', dog: 'dept-panel-passport'
  };

  function panelOpen(dept) {
    var h = H();
    if (!h.panelOpen || typeof h.panelOpen !== 'object') h.panelOpen = {};
    return !!h.panelOpen[dept];
  }
  function setPanelOpen(dept, on) {
    var h = H();
    if (!h.panelOpen || typeof h.panelOpen !== 'object') h.panelOpen = {};
    h.panelOpen[dept] = !!on;
    saveH();
  }

  function deptBodyHtml(dept) {
    if (dept === 'finance') return financeDrawer();
    if (dept === 'beauty') return beautyDrawer();
    if (dept === 'daily') return dailyDrawer();
    if (dept === 'dog') return dogDrawer();
    if (dept === 'work') return workDrawer();
    return '';
  }

  /* 접힌 채로도 보이는 한 줄 요약 */
  function deptSummary(dept) {
    try {
      var t = K.todayKey();
      if (dept === 'finance') {
        var ym = t.slice(0, 7);
        var sum = K.ledgerSum(ym);
        var dbt0 = debtOpenList();
        return '이번 달 ' + won(sum.expense) + ' · 살 것 ' + H().shop.want.length + '개'
          + (dbt0.length ? ' · 미납 ' + dbt0.length + '건 ' + won(debtTotal(dbt0)) : '');
      }
      if (dept === 'beauty') {
        var last = sleepLastNightMin();
        var sk = skinCheckedCount();
        return (last ? '어젯밤 수면 ' + sleepDur(last) : '수면 기록 없음')
          + (sk ? ' · 피부 ' + sk + '/5' : '');
      }
      if (dept === 'daily') {
        var d = (K.state().days || {})[t] || {};
        var tasks = K.state().tasks || [];
        var done = tasks.filter(function (x) { return d.tasks && d.tasks[x.id]; }).length;
        return '오늘 할 일 ' + done + '/' + tasks.length;
      }
      if (dept === 'dog') {
        var dw = K.dewormNextKey();
        return '구충제 ' + ddayText(dw);
      }
      if (dept === 'work') {
        var m = workTotals();
        return '오늘 ' + won(m.day) + ' · 리스트 ' + workDayList().today.length + '개';
      }
      if (dept === 'news') {
        var nw = newRoomBrief();
        return (nw.headline ? '헤드라인 ' + nw.headline : '새 소식 기다리는 중')
          + (nw.weather ? ' · ' + nw.weather : '');
      }
    } catch (e) { /* 무시 */ }
    return '';
  }

  function deptPanelHtml(dept) {
    var open = panelOpen(dept);
    var col = (DEPTS[dept] && DEPTS[dept].deep) || '#a2919a';
    var html = '<details class="dept-panel" data-dept-panel="' + dept + '"' + (open ? ' open' : '') + '>';
    html += '<summary aria-label="' + esc(deptName(dept)) + ' 서랍 ' + (open ? '접기' : '펴기') + '">'
      + '<span class="dp-dot" style="background:' + col + '"></span>'
      + '<b class="dp-name">' + esc(deptName(dept)) + '</b>'
      + '<span class="dp-sub">' + esc(deptSummary(dept)) + '</span>'
      + '<span class="dp-caret" aria-hidden="true">▾</span></summary>';
    html += '<div class="dp-body">' + deptBodyHtml(dept) + '</div></details>';
    return html;
  }

  /* 다섭 방의 서랍 칸을 다시 그려요 (안 보이는 방도 같이 — 값이 바뀌면 모두 최신으로) */
  function paintDeptPanels() {
    Object.keys(DEPT_HOST).forEach(function (dept) {
      var host = document.getElementById(DEPT_HOST[dept]);
      if (!host) return;
      host.innerHTML = deptPanelHtml(dept);
    });
    /* ≡ 팝업에 띄운 칸(일기·쇼핑 등)도 최신 값으로 */
    try { if (K.refreshPop) K.refreshPop(); } catch (e) { /* 무시 */ }
  }
  /* 예전 이름(칸이 바뀔 때마다 부르던 것) — 그대로 이어 써요 */
  function paintDrawer() { paintDeptPanels(); }

  /* 접힘/펴짐을 저장해요 (다음에 방에 들어와도 그대로) */
  document.addEventListener('toggle', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var dept = el.getAttribute('data-dept-panel');
    if (!dept) return;
    setPanelOpen(dept, !!el.open);
    var sub = el.querySelector('.dp-sub');
    if (sub) sub.textContent = deptSummary(dept);
  }, true);

  /* ---------------------------------------------------------
     14-3. 픽셀 오피스 (2026-12-05)
     · 가로 직사각형 픽셀 도면 — 부서 자리 · 회의실 · 탕비실
     · 가구 추가·드래그·삭제, 직원 배치, 출근/휴식 걷기 모션
     · 스마트폰 모양 케톡 버튼
  --------------------------------------------------------- */
  /* ---------- 두 픽셀룸 — 하우스(재무·뷰티·펫케어) · 오피스(비서실·워크·인턴) ---------- */
  var PO_ZONE = {
    office: {
      /* 2026-12-06 — 사용자가 지운 블로그 부서 자리는 비워 둬요 */
      office: { x0: 64, y0: 16, x1: 97, y1: 38, tab: '비서실' },
      work: { x0: 33, y0: 41.5, x1: 62, y1: 63.5, tab: 'WORK' },
      intern: { x0: 2, y0: 41.5, x1: 31, y1: 63.5, tab: '인턴' },
      meeting: { x0: 64, y0: 41.5, x1: 97, y1: 63.5, tab: '회의실' },
      pantry: { x0: 2, y0: 67, x1: 62, y1: 96 },
      door: { x0: 64, y0: 67, x1: 97, y1: 96 }
    },
    house: {
      finance: { x0: 2, y0: 16, x1: 31, y1: 38 },
      beauty: { x0: 33, y0: 16, x1: 62, y1: 38 },
      dog: { x0: 64, y0: 16, x1: 97, y1: 38 },
      meeting: { x0: 2, y0: 41.5, x1: 46, y1: 63.5 },
      pantry: { x0: 48, y0: 41.5, x1: 97, y1: 63.5 },
      door: { x0: 2, y0: 67, x1: 97, y1: 96 }
    }
  };
  /* 예전 오피스 도면에서 재무·뷰티가 있던 자리 — 하우스로 책상을 옮길 때 써요 */
  var PO_LEGACY = {
    finance: { x0: 2, y0: 16, x1: 31, y1: 38 },
    beauty: { x0: 33, y0: 16, x1: 62, y1: 38 }
  };
  var PO_DEPT_ZONES = { office: ['office', 'work', 'intern'], house: ['finance', 'beauty', 'dog'] };
  var PO_ZONE_NAMES = {
    office: { meeting: '회의실', pantry: '탕비실', door: '복도' },
    house: { meeting: '거실', pantry: '주방', door: '현관' }
  };
  var PO_BOX_COLORS = ['#e7e0f8', '#dcefdf', '#f8e3ea', '#e2ecfa', '#fbeed9'];
  var poSelZone = '';
  var poTrayOn = true;

  /* w — 도면 폭에 대한 가로 %, b — 바닥에 세우기, flat — 바닥에 눕히기(러그) */
  var PO_TYPES = {
    desk: { label: '책상', w: 12.4 },
    table: { label: '회의 테이블', w: 26 },
    plant: { label: '화분', w: 7, b: 1 },
    sofa: { label: '소파', w: 17 },
    bar: { label: '카페 바', w: 21 },
    shelf: { label: '책장', w: 10, b: 1 },
    desk2: { label: '듀얼 책상', w: 14.5 },
    chair: { label: '의자', w: 8 },
    coffee: { label: '커피바', w: 13 },
    fridge: { label: '냉장고', w: 10, b: 1 },
    vending: { label: '자판기', w: 10, b: 1 },
    dogbed: { label: '강아지 방석', w: 11 },
    bowl: { label: '밥그릇', w: 6.6 },
    cattower: { label: '캣타워', w: 9.4, b: 1 },
    rug: { label: '러그', w: 26, flat: 1 },
    lamp: { label: '스탠드', w: 7, b: 1 },
    cactus: { label: '선인장', w: 7.6, b: 1 },
    flower: { label: '꽃화분', w: 7.6, b: 1 },
    board: { label: '화이트보드', w: 15, b: 1 },
    partition: { label: '파티션', w: 17, b: 1 },
    printer: { label: '복합기', w: 12 },
    tv: { label: 'TV', w: 16, b: 1 },
    window: { label: '창문', w: 15, b: 1 },
    mirror: { label: '전신거울', w: 8, b: 1 },
    books: { label: '책더미', w: 7.4 },
    toy: { label: '장난감', w: 6.2 }
  };
  var poEdit = false;
  var poSelFurn = '';

  /* 지금 보고 있는 픽셀룸 — 하우스 / 오피스 */
  function poWing() { return (K.wingNow && K.wingNow() === 'office') ? 'office' : 'house'; }
  /* 이 직원이 어느 픽셀룸에 사는지 (재무·뷰티·펫케어 = 하우스, 나머지 = 오피스) */
  function poCodeWing(code) {
    var d = null;
    try { d = K.diyState(); } catch (e) { d = null; }
    var w = (d && d.botWings) ? d.botWings[code] : '';
    if (w === 'house' || w === 'office') return w;
    var dept = botDept(code);
    return (dept === 'finance' || dept === 'beauty' || dept === 'dog') ? 'house' : 'office';
  }
  function poCodesOf(wing) {
    return allCodes().filter(function (c) { return poCodeWing(c) === wing; });
  }
  function poZoneDef(wing) { return PO_ZONE[wing] || PO_ZONE.house; }

  function poBlankStore() {
    return { v: 1, mode: 'in', furn: null, staff: {}, seat: {}, boxes: {}, boxAdd: [], boxDel: [], zoneNames: {} };
  }
  function poNormalizeStore(o) {
    if (!o || typeof o !== 'object') o = poBlankStore();
    if (o.mode !== 'out') o.mode = 'in';
    if (!o.staff || typeof o.staff !== 'object') o.staff = {};
    if (!o.seat || typeof o.seat !== 'object') o.seat = {};
    if (!o.boxes || typeof o.boxes !== 'object') o.boxes = {};
    if (!Array.isArray(o.boxAdd)) o.boxAdd = [];
    if (!Array.isArray(o.boxDel)) o.boxDel = [];
    if (!o.zoneNames || typeof o.zoneNames !== 'object') o.zoneNames = {};
    return o;
  }
  /* 저장된 그대로(가구 기본값은 아직 안 채움) — 도면 계산이 스스로를 부르지 않게 */
  function poRawStore(wing) {
    var h = H();
    var key = (wing === 'office') ? 'office' : 'house';
    if (!h[key] || typeof h[key] !== 'object') {
      h[key] = poBlankStore();
      if (key === 'house') poMigrateHouse(h);
    }
    if (key === 'house') poHouseRepair(poNormalizeStore(h[key]));
    return poNormalizeStore(h[key]);
  }
  function poStoreNow() { return poRawStore(poWing()); }
  /* 가구까지 채운 저장본 (그리기·꾸미기에서 써요) */
  function poStoreFurn(wing) {
    var o = poRawStore(wing || poWing());
    if (!Array.isArray(o.furn)) o.furn = poDefaultFurn(wing || poWing());
    return o;
  }
  /* 처음 만든 하우스에 기본 가구가 비어 있으면 한 번만 채워요 (책상은 건드리지 않아요) */
  function poHouseRepair(o) {
    if (!o || o.v >= 3) return;
    o.v = 3;
    /* 예전 오피스에서 끌어다 둔 자리가 이 집 구역 밖이면 지워요 (한 번만) */
    try {
      var zs = poZones('house').rect;
      Object.keys(o.staff || {}).forEach(function (code) {
        var p = o.staff[code];
        var ok = false;
        Object.keys(zs).forEach(function (k) {
          var r = zs[k];
          if (p && num(p.x) >= r.x0 - 4 && num(p.x) <= r.x1 + 4 && num(p.y) >= r.y0 - 4 && num(p.y) <= r.y1 + 6) ok = true;
        });
        if (!ok) delete o.staff[code];
      });
    } catch (e) { /* 무시 */ }
    if (!Array.isArray(o.furn)) return;
    var types = {};
    o.furn.forEach(function (f) { if (f && f.type) types[f.type] = true; });
    if (types.table || types.bar || types.sofa) return;
    var extra = poDefaultFurn('house').filter(function (f) { return f.type !== 'desk'; });
    o.furn = o.furn.concat(extra);
  }

  function officeStore() { return poRawStore('office'); }
  function houseStore() { return poRawStore('house'); }

  /* 하우스 픽셀룸이 처음 열릴 때 — 오피스에 있던 재무·뷰티 책상·지정석을 그대로 옮겨 와요 */
  function poMigrateHouse(h) {
    var src = h.office, hh = h.house;
    if (!src || typeof src !== 'object' || !hh) return;
    var boxes = (src.boxes && typeof src.boxes === 'object') ? src.boxes : {};
    var fin = boxes.finance || PO_LEGACY.finance;
    var bea = boxes.beauty || PO_LEGACY.beauty;
    function inRect(r, x, y) {
      if (!r || !isFinite(x) || !isFinite(y)) return false;
      return x >= (r.x0 - 4) && x <= (r.x1 + 4) && y >= (r.y0 - 4) && y <= (r.y1 + 8);
    }
    var moved = [];
    if (Array.isArray(src.furn)) {
      var keep = [];
      src.furn.forEach(function (f) {
        if (!f || typeof f !== 'object') { keep.push(f); return; }
        var seatCode = (src.seat && typeof src.seat === 'object') ? src.seat[f.id] : '';
        var seatHouse = !!seatCode && poCodeWing(seatCode) === 'house';
        if (f.type === 'desk' && (seatHouse || inRect(fin, num(f.x), num(f.y)) || inRect(bea, num(f.x), num(f.y)))) moved.push(f);
        else keep.push(f);
      });
      src.furn = keep;
    }
    if (moved.length) {
      /* 옮겨 온 책상 + 하우스 기본 가구(회의 테이블·카페 바·소파·화분) */
      var extra = poDefaultFurn('house').filter(function (f) { return f.type !== 'desk'; });
      hh.furn = moved.concat(extra);
    } else {
      hh.furn = null;
    }
    if (src.seat && typeof src.seat === 'object') {
      Object.keys(src.seat).forEach(function (k) {
        if (poCodeWing(src.seat[k]) === 'house') { hh.seat[k] = src.seat[k]; delete src.seat[k]; }
      });
    }
    /* 하우스로 간 직원이 예전 오피스에서 끌어다 둔 자리는 그 자리에 그대로 */
    if (src.staff && typeof src.staff === 'object') {
      Object.keys(src.staff).forEach(function (code) {
        if (poCodeWing(code) !== 'house') return;
        var p = src.staff[code];
        if (p && inRect(fin, num(p.x), num(p.y))) hh.staff[code] = p;
        else if (p && inRect(bea, num(p.x), num(p.y))) hh.staff[code] = p;
        delete src.staff[code];
      });
    }
  }

  /* 도면 구역 — 사용자가 꾸민 값이 있으면 그대로, 없으면 그 픽셀룸의 기본 도면 */
  function poRectOf(z) {
    var r = {
      x0: Math.max(0, Math.min(96, num(z && z.x0, 0))),
      y0: Math.max(0, Math.min(94, num(z && z.y0, 0))),
      x1: Math.max(4, Math.min(100, num(z && z.x1, 0))),
      y1: Math.max(6, Math.min(100, num(z && z.y1, 0)))
    };
    if (r.x1 - r.x0 < 6) r.x1 = Math.min(100, r.x0 + 20);
    if (r.y1 - r.y0 < 4) r.y1 = Math.min(100, r.y0 + 12);
    return r;
  }
  function poZones(wing) {
    wing = wing || poWing();
    var o = poRawStore(wing);
    var defs = poZoneDef(wing);
    var out = { order: [], rect: {}, add: {}, addId: {} };
    function norm(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }
    function labelOf(k) {
      var nm = String((o.zoneNames && o.zoneNames[k]) || '').trim();
      if (nm) return nm;
      var names = PO_ZONE_NAMES[wing] || PO_ZONE_NAMES.house;
      if (names[k]) return names[k];
      try { return deptName(k); } catch (e) { return k; }
    }
    Object.keys(defs).forEach(function (k) { if (o.boxDel.indexOf(k) >= 0) return; out.order.push(k); });
    /* 내가 만든 구역 이름이 기존 부서 이름과 같으면 그 부서 방으로 합쳐요
       (같은 WORK 방이 둘로 보이던 것 — 내가 만든 방만 남기고 기본 방은 걷어요) */
    var byName = {};
    out.order.forEach(function (k) {
      var nm = norm(labelOf(k));
      if (!nm) return;
      if (!byName[nm]) byName[nm] = [];
      byName[nm].push(k);
    });
    var mergeOf = {}, taken = {};
    (o.boxAdd || []).forEach(function (b) {
      if (!b || !b.id) return;
      var nm = norm(b.name);
      var cands = nm ? (byName[nm] || []) : [];
      if (cands.length === 1 && !mergeOf[cands[0]]) {
        mergeOf[cands[0]] = b;
        taken[b.id] = true;
      }
    });
    var order = out.order.slice();
    out.order = [];
    order.forEach(function (k) {
      var mb = mergeOf[k];
      out.order.push(k);
      out.rect[k] = poRectOf(mb || o.boxes[k] || defs[k]);
      if (mb) { out.add[k] = mb; out.addId[k] = mb.id; }
    });
    (o.boxAdd || []).forEach(function (b) {
      if (!b || !b.id || taken[b.id]) return;
      out.order.push(b.id);
      out.rect[b.id] = poRectOf(b);
      out.add[b.id] = b;
      out.addId[b.id] = b.id;
    });
    return out;
  }
  function poZoneRect(key) { return poZones().rect[key] || null; }
  /* 기본 구역·직접 만든 구역 모두 한 값으로 저장해요 (기기 저장 · Gist 동기화) */
  function poSaveRect(key, r) {
    var o = poStoreNow();
    if (!o.boxes || typeof o.boxes !== 'object') o.boxes = {};
    var rec = { x0: +r.x0.toFixed(2), y0: +r.y0.toFixed(2), x1: +r.x1.toFixed(2), y1: +r.y1.toFixed(2) };
    var found = false;
    /* 부서 방으로 합쳐진 내 구역은 그 박스를 고쳐요 */
    var ids = [key];
    try {
      var z = poZones(poWing());
      if (z.addId[key] && z.addId[key] !== key) ids.push(z.addId[key]);
    } catch (e) { /* 무시 */ }
    (o.boxAdd || []).forEach(function (b) {
      if (b && ids.indexOf(b.id) >= 0) { b.x0 = rec.x0; b.y0 = rec.y0; b.x1 = rec.x1; b.y1 = rec.y1; found = true; }
    });
    if (!found) o.boxes[key] = rec;
    saveLayout();
  }

  function poZoneOf(code, wing) {
    wing = wing || poWing();
    var d = botDept(code);
    /* 뉴스·꿀팁 담당(탐구이)은 오피스가 아니라 하우스 NEW 방에서 살아요 */
    if (d === 'news') {
      var zn = poZones(wing);
      if (wing === 'house') {
        var newsKey = '';
        zn.order.forEach(function (k) {
          if (newsKey) return;
          var nm = String(poZoneLabel(k) || '').replace(/\s+/g, '').toUpperCase();
          if (nm === 'NEW' || nm.indexOf('NEW') === 0 || nm.indexOf('\uB274\uC2A4') >= 0) newsKey = k;
        });
        if (newsKey) return newsKey;
        if (zn.rect.meeting) return 'meeting';
        return zn.order[0] || '';
      }
      if (zn.rect.office) return 'office';
    }
    var key = d === 'daily' ? 'intern' : d;
    var z = poZones(wing);
    if (z.rect[key]) return key;
    var list = PO_DEPT_ZONES[wing] || [];
    for (var i = 0; i < list.length; i++) if (z.rect[list[i]]) return list[i];
    /* 하우스에는 부서 자리가 셋뿐 — 다른 부서 사원은 거실에 서 있어요 (지정석은 책상을 꾹 눌러 정해요) */
    if (wing === 'house') {
      if (z.rect.meeting) return 'meeting';
    }
    if (z.rect.work) return 'work';
    return list[0] || 'work';
  }
  function poMembersOf(zone, wing) {
    wing = wing || poWing();
    return poCodesOf(wing).filter(function (c) { return poZoneOf(c, wing) === zone; });
  }
  function poSlot(zone, idx, total, wing) {
    var all = poZones(wing);
    var z = all.rect[zone] || { x0: 4, y0: 40, x1: 60, y1: 63 };
    var cols = Math.min(3, Math.max(1, total));
    var rows = Math.ceil(total / cols);
    var cw = (z.x1 - z.x0) / cols;
    var ch = (z.y1 - z.y0) / Math.max(1, rows);
    var c = idx % cols, r = Math.floor(idx / cols);
    return {
      x: z.x0 + cw * (c + 0.5),
      y: z.y0 + ch * (r + 0.8),
      desk: { x: z.x0 + cw * (c + 0.5), y: z.y0 + ch * (r + 0.86) }
    };
  }
  function poDefaultSeat(code) {
    var zone = poZoneOf(code);
    var mates = poMembersOf(zone);
    var i = mates.indexOf(code);
    if (i < 0) i = 0;
    return poSlot(zone, i, mates.length);
  }
  function poPantrySpot(code) {
    var wing = poWing();
    var codes = poCodesOf(wing);
    var i = Math.max(0, codes.indexOf(code));
    var cols = 6, rows = Math.max(1, Math.ceil(codes.length / cols));
    var restKey = poRestKey();
    var z = poZoneRect(restKey) || poZoneDef(wing).pantry;
    var cw = (z.x1 - z.x0) / cols;
    var ch = (z.y1 - z.y0) / rows;
    return {
      x: z.x0 + cw * ((i % cols) + 0.5),
      y: Math.min(z.y1 - 2.5, z.y0 + ch * (Math.floor(i / cols) + 0.5))
    };
  }

  /* 책상 지정석 — 책상 하나에 직원 한 명 (출근할 때 자기 책상으로 걸어가요) */
  function poDeskList() {
    return poStoreFurn(poWing()).furn.filter(function (f) { return f && f.type === 'desk'; });
  }
  function poSeatMap() {
    var o = poStoreNow();
    if (!o.seat || typeof o.seat !== 'object') o.seat = {};
    return o.seat;
  }
  function poDeskOf(code) {
    var map = poSeatMap();
    var list = poDeskList();
    for (var i = 0; i < list.length; i++) {
      if (map[list[i].id] === code) return list[i];
    }
    return null;
  }
  function poSeatPos(code) {
    var d = poDeskOf(code);
    if (d) return { x: d.x, y: Math.max(6, d.y + 1.4) };
    var o = poStoreNow();
    return o.staff[code] || poDefaultSeat(code);
  }
  function poAssignSeat(deskId, code) {
    var map = poSeatMap();
    var o = poStoreNow();
    Object.keys(map).forEach(function (k) {
      if (map[k] === code) delete map[k];
    });
    if (code) {
      map[deskId] = code;
      delete o.staff[code];
    } else {
      delete map[deskId];
    }
    saveH();
  }

  /* 기본 가구 — 부서 자리마다 책상, 회의실(거실) 테이블, 탕비실(주방) 카페 바·소파 */
  function poDefaultFurn(wing) {
    wing = wing || poWing();
    var list = [];
    function add(type, x, y, extra) {
      list.push(Object.assign({ id: 'f' + wing + list.length + '-' + Math.round(x * 10) + Math.round(y * 10), type: type, x: +x.toFixed(2), y: +y.toFixed(2) }, extra || {}));
    }
    (PO_DEPT_ZONES[wing] || []).forEach(function (zone) {
      var mates = poMembersOf(zone, wing);
      if (!mates.length) return;
      mates.forEach(function (code, i) {
        var s = poSlot(zone, i, mates.length, wing);
        add('desk', s.desk.x, s.desk.y);
      });
    });
    var defs = poZoneDef(wing);
    var zm = poZones(wing).rect;
    var meet = zm.meeting || defs.meeting;
    var pant = zm.pantry || defs.pantry;
    var door = zm.door || defs.door;
    add('table', (meet.x0 + meet.x1) / 2, meet.y0 + 16);
    add('plant', meet.x0 + 3.4, meet.y1 - 3.2);
    add('plant', 96, 10.4);
    add('bar', (pant.x0 + pant.x1) / 2 - 12, pant.y0 + 8);
    add('sofa', pant.x1 - 12, pant.y1 - 9);
    add('shelf', door.x0 + 5, door.y0 + 10);
    add('plant', door.x1 - 4, door.y1 - 4.5);
    return list;
  }

  /* ---- 그림 ---- */
  /* 밝은 파스텔 픽셀 아트 — 위쪽 하이라이트 · 옆면 그늘 · 바닥 그림자로 입체감을 살려요 */
  var PO_FURN_ART = {
    desk2: { v: '0 0 46 26', s:
      '<rect x="3" y="2.6" width="16" height="11.4" rx="1.6" fill="#cfe4f8" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="5" y="4.6" width="12" height="7" fill="#eaf5ff"/>'
      + '<rect x="25" y="2.6" width="16" height="11.4" rx="1.6" fill="#dcd6f8" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="27" y="4.6" width="12" height="7" fill="#f4f0ff"/>'
      + '<circle cx="11" cy="8" r="2" fill="#bcd7f0"/><circle cx="33" cy="8" r="2" fill="#c8bdf0"/>'
      + '<rect x="10" y="14" width="3" height="2.4" fill="#8f7d90"/><rect x="32" y="14" width="3" height="2.4" fill="#8f7d90"/>'
      + '<rect x="1" y="16" width="44" height="4.4" rx="1" fill="#f4e0c4" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="1.6" y="16.4" width="42.8" height="1.5" fill="#fff6e7"/>'
      + '<rect x="4" y="20.4" width="3" height="5" fill="#e2c8a4" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="39" y="20.4" width="3" height="5" fill="#e2c8a4" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="17" y="17.4" width="11" height="2.4" rx="1" fill="#ffe6f0" stroke="#4c4356" stroke-width=".9"/>'
      + '<rect x="31" y="17.4" width="4.4" height="2.4" rx="1" fill="#fff3c9" stroke="#4c4356" stroke-width=".9"/>'
      + '<ellipse cx="23" cy="25.4" rx="18" ry="1.4" fill="#6e5874" opacity=".13"/>' },
    chair: { v: '0 0 26 32', s:
      '<rect x="5" y="2" width="16" height="14.6" rx="3" fill="#e3d9fb" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="7.4" y="4.4" width="11.2" height="8.6" rx="2" fill="#f7f2ff"/>'
      + '<rect x="2" y="13.4" width="2.6" height="3.4" rx=".8" fill="#cbbce6" stroke="#4c4356" stroke-width=".9"/>'
      + '<rect x="21.4" y="13.4" width="2.6" height="3.4" rx=".8" fill="#cbbce6" stroke="#4c4356" stroke-width=".9"/>'
      + '<rect x="3" y="16.4" width="20" height="4.6" rx="1.6" fill="#efe7fd" stroke="#4c4356" stroke-width="1.4"/>'
      + '<rect x="4.4" y="16.9" width="17.2" height="1.4" fill="#fdfaff"/>'
      + '<rect x="11.6" y="21" width="2.8" height="5" fill="#cbbce6" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="6" y="25.8" width="14" height="2.6" rx="1.2" fill="#e0d4f4" stroke="#4c4356" stroke-width="1.1"/>'
      + '<circle cx="7.4" cy="29.6" r="1.3" fill="#8f7d90"/><circle cx="18.6" cy="29.6" r="1.3" fill="#8f7d90"/>'
      + '<ellipse cx="13" cy="31.4" rx="11" ry="1.2" fill="#6e5874" opacity=".12"/>' },
    coffee: { v: '0 0 36 32', s:
      '<rect x="4" y="2" width="28" height="15" rx="2.2" fill="#d5efe4" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="5.4" y="3.4" width="25.2" height="3" fill="#effbf5"/>'
      + '<rect x="7" y="7.4" width="10" height="6" rx="1.4" fill="#fffdf8" stroke="#4c4356" stroke-width=".9"/>'
      + '<circle cx="10" cy="10.4" r="1.5" fill="#a9d3c1"/><circle cx="14" cy="10.4" r="1.5" fill="#f7c6a8"/>'
      + '<rect x="19.4" y="7.4" width="6.4" height="3" rx=".8" fill="#b9b0c4" stroke="#4c4356" stroke-width=".9"/>'
      + '<rect x="20.8" y="10.4" width="3.2" height="3" fill="#8f8496"/>'
      + '<rect x="19" y="13.4" width="6" height="3.6" rx="1" fill="#fff6e8" stroke="#4c4356" stroke-width=".9"/>'
      + '<rect x="1" y="17" width="34" height="5.2" rx="1.4" fill="#f7e3c9" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="1.6" y="17.6" width="32.8" height="1.6" fill="#fff4e4"/>'
      + '<rect x="4" y="22.2" width="3" height="8" fill="#e3c9a8" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="29" y="22.2" width="3" height="8" fill="#e3c9a8" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="22" y="2.4" width="4" height="1.6" rx=".6" fill="#f7c6d8"/>' },
    fridge: { v: '0 0 26 40', s:
      '<rect x="3" y="2.6" width="20" height="34.6" rx="2.4" fill="#ddeffb" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="4.4" y="3.6" width="17.2" height="2.6" rx="1" fill="#f3fbff"/>'
      + '<rect x="3" y="16" width="20" height="1.6" fill="#bfd9ec"/>'
      + '<rect x="18.4" y="7" width="2" height="6.2" rx="1" fill="#a9c6dd" stroke="#4c4356" stroke-width=".8"/>'
      + '<rect x="18.4" y="19.6" width="2" height="6.2" rx="1" fill="#a9c6dd" stroke="#4c4356" stroke-width=".8"/>'
      + '<circle cx="8.4" cy="22.4" r="1.8" fill="#f7b8cf" stroke="#4c4356" stroke-width=".7"/>'
      + '<rect x="4.4" y="27.4" width="10" height="6.4" rx="1.2" fill="#fffdf8" stroke="#4c4356" stroke-width=".7"/>'
      + '<rect x="6" y="29" width="6.8" height="1" fill="#cbd8e4"/><rect x="6" y="31" width="4.6" height="1" fill="#cbd8e4"/>'
      + '<rect x="3" y="35.4" width="20" height="2" fill="#c3dcef"/>'
      + '<ellipse cx="13" cy="38.8" rx="10" ry="1.2" fill="#6e5874" opacity=".12"/>' },
    vending: { v: '0 0 26 40', s:
      '<rect x="3" y="1.6" width="20" height="36.2" rx="2.2" fill="#f7dbe6" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="4.4" y="2.8" width="17.2" height="2.4" rx="1" fill="#fdeef4"/>'
      + '<rect x="5.4" y="6.4" width="15.2" height="16.4" rx="1.4" fill="#fffafd" stroke="#4c4356" stroke-width=".9"/>'
      + '<rect x="7" y="8" width="3.4" height="4.4" rx=".6" fill="#f9c6d6"/><rect x="11.4" y="8" width="3.4" height="4.4" rx=".6" fill="#cfe4f8"/>'
      + '<rect x="15.8" y="8" width="3.4" height="4.4" rx=".6" fill="#d9f0d8"/>'
      + '<rect x="7" y="13.4" width="3.4" height="4.4" rx=".6" fill="#ffe9a8"/><rect x="11.4" y="13.4" width="3.4" height="4.4" rx=".6" fill="#e7dcfb"/>'
      + '<rect x="15.8" y="13.4" width="3.4" height="4.4" rx=".6" fill="#f9c6d6"/>'
      + '<rect x="7" y="18.8" width="3.4" height="2.4" rx=".6" fill="#cfe4f8"/><rect x="11.4" y="18.8" width="3.4" height="2.4" rx=".6" fill="#d9f0d8"/>'
      + '<rect x="15.8" y="18.8" width="3.4" height="2.4" rx=".6" fill="#ffe9a8"/>'
      + '<rect x="5.4" y="24.4" width="6.4" height="5" rx="1" fill="#fdeef4" stroke="#4c4356" stroke-width=".7"/>'
      + '<rect x="7" y="25.8" width="3" height="1.1" fill="#b99aa8"/>'
      + '<circle cx="18" cy="26.6" r="2.2" fill="#ffd6e5" stroke="#4c4356" stroke-width=".8"/>'
      + '<rect x="5.4" y="31.4" width="15.2" height="4.2" rx="1" fill="#e9c7d6" stroke="#4c4356" stroke-width=".8"/>'
      + '<ellipse cx="13" cy="38.4" rx="10" ry="1.2" fill="#6e5874" opacity=".12"/>' },
    dogbed: { v: '0 0 34 20', s:
      '<ellipse cx="17" cy="11" rx="15.4" ry="7.4" fill="#f6d3e4" stroke="#4c4356" stroke-width="1.5"/>'
      + '<ellipse cx="17" cy="10.2" rx="15.4" ry="7" fill="#fbe3ee"/>'
      + '<ellipse cx="17" cy="10.4" rx="10.6" ry="4.8" fill="#fff5fa"/>'
      + '<circle cx="14.2" cy="9.8" r="1.5" fill="#f2b8d0"/><circle cx="19.8" cy="9.8" r="1.5" fill="#f2b8d0"/>'
      + '<ellipse cx="17" cy="11.6" rx="2.2" ry="1.8" fill="#f2b8d0"/>'
      + '<ellipse cx="17" cy="18.4" rx="14" ry="1.3" fill="#6e5874" opacity=".12"/>' },
    bowl: { v: '0 0 22 16', s:
      '<ellipse cx="11" cy="6" rx="9.4" ry="2.8" fill="#eaf5ff" stroke="#4c4356" stroke-width="1.3"/>'
      + '<ellipse cx="11" cy="6.4" rx="6.6" ry="1.7" fill="#f7cfae"/>'
      + '<path d="M1.8 6.4c0 4.4 3.6 6.8 9.2 6.8s9.2-2.4 9.2-6.8z" fill="#cfe4f8" stroke="#4c4356" stroke-width="1.3"/>'
      + '<path d="M3.4 8.2c1.8 2.4 12.8 2.4 15.2 0" fill="none" stroke="#eaf5ff" stroke-width="1.2"/>'
      + '<ellipse cx="11" cy="14" rx="9" ry="1.2" fill="#6e5874" opacity=".12"/>' },
    cattower: { v: '0 0 24 46', s:
      '<rect x="2" y="39" width="20" height="5" rx="2" fill="#e7dcfb" stroke="#4c4356" stroke-width="1.3"/>'
      + '<rect x="9.6" y="23" width="4.4" height="16" fill="#f2e6d6" stroke="#4c4356" stroke-width="1.1"/>'
      + '<rect x="1" y="19.6" width="22" height="4.4" rx="2" fill="#f9e0e9" stroke="#4c4356" stroke-width="1.3"/>'
      + '<rect x="1.8" y="20.2" width="20.4" height="1.3" fill="#fff2f8"/>'
      + '<rect x="10.4" y="10" width="3.4" height="9.6" fill="#f2e6d6" stroke="#4c4356" stroke-width="1.1"/>'
      + '<rect x="3.4" y="5.4" width="17.4" height="4.4" rx="2" fill="#e3f1fb" stroke="#4c4356" stroke-width="1.3"/>'
      + '<rect x="4.2" y="6" width="15.8" height="1.3" fill="#f4fbff"/>'
      + '<rect x="6.6" y="1" width="11" height="4.6" rx="1.6" fill="#fbe9d4" stroke="#4c4356" stroke-width="1.3"/>'
      + '<circle cx="12" cy="3.4" r="1.7" fill="#c9a98c"/>'
      + '<path d="M20.4 19v4.2" stroke="#4c4356" stroke-width=".9"/><circle cx="20.4" cy="24.6" r="1.7" fill="#a9d8bb" stroke="#4c4356" stroke-width=".7"/>'
      + '<ellipse cx="12" cy="44.8" rx="10" ry="1.1" fill="#6e5874" opacity=".12"/>' },
    rug: { v: '0 0 48 26', s:
      '<rect x="1.6" y="3.4" width="44.8" height="19.4" rx="9" fill="#fbe3ee" stroke="#4c4356" stroke-width="1.4"/>'
      + '<rect x="5" y="6.6" width="38" height="13" rx="6.4" fill="#fff4f9"/>'
      + '<rect x="2.6" y="5.4" width="42.8" height="1.6" rx=".8" fill="#f7c9dc"/>'
      + '<rect x="2.6" y="19.2" width="42.8" height="1.6" rx=".8" fill="#f7c9dc"/>'
      + '<rect x="9" y="10.6" width="10" height="4.8" rx="2.4" fill="#dceefb"/><rect x="22" y="10.6" width="10" height="4.8" rx="2.4" fill="#e7dcfb"/>'
      + '<rect x="35" y="10.6" width="4" height="4.8" rx="2" fill="#dff1e4"/>' },
    lamp: { v: '0 0 20 36', s:
      '<ellipse cx="10" cy="9" rx="10" ry="8" fill="#fff6d8" opacity=".55"/>'
      + '<path d="M3.6 2h12.8l2.6 9H1z" fill="#ffe9b8" stroke="#4c4356" stroke-width="1.4"/>'
      + '<path d="M4.6 3.4h4l-1.2 6.4H3.2z" fill="#fff6dd"/>'
      + '<rect x="8.8" y="11" width="2.4" height="19.4" fill="#cfc4d6" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="4" y="30" width="12" height="3.6" rx="1.6" fill="#e4d9ea" stroke="#4c4356" stroke-width="1.2"/>'
      + '<rect x="5.2" y="30.6" width="9.6" height="1.2" fill="#f7f1fa"/>'
      + '<ellipse cx="10" cy="34.6" rx="7" ry="1.1" fill="#6e5874" opacity=".12"/>' },
    cactus: { v: '0 0 22 36', s:
      '<rect x="4" y="25" width="14" height="9.4" rx="2" fill="#f3d6c2" stroke="#4c4356" stroke-width="1.3"/>'
      + '<rect x="2.8" y="23.4" width="16.4" height="3.4" rx="1.2" fill="#f9e2d2" stroke="#4c4356" stroke-width="1.2"/>'
      + '<rect x="8.8" y="6.4" width="5" height="18" rx="2.4" fill="#b6e3c3" stroke="#4c4356" stroke-width="1.2"/>'
      + '<rect x="9.8" y="8" width="1.6" height="14" fill="#d9f4e0"/>'
      + '<rect x="3.6" y="13" width="5.6" height="3.2" rx="1.6" fill="#b6e3c3" stroke="#4c4356" stroke-width="1.1"/>'
      + '<rect x="3.6" y="9.6" width="3.2" height="5" rx="1.6" fill="#b6e3c3" stroke="#4c4356" stroke-width="1.1"/>'
      + '<rect x="13.4" y="16" width="5" height="3" rx="1.5" fill="#a9dcb8" stroke="#4c4356" stroke-width="1.1"/>'
      + '<rect x="15.6" y="11.6" width="3" height="5.4" rx="1.5" fill="#a9dcb8" stroke="#4c4356" stroke-width="1.1"/>'
      + '<circle cx="11.2" cy="5" r="2.8" fill="#f9c3d8" stroke="#4c4356" stroke-width="1"/><circle cx="11.2" cy="5" r="1" fill="#fff3c9"/>'
      + '<ellipse cx="11" cy="34.8" rx="8" ry="1.1" fill="#6e5874" opacity=".12"/>' },
    flower: { v: '0 0 22 30', s:
      '<path d="M11 20V9M11 14c-3-3-6-3-7-2M11 12c3-3 6-3 7-2" fill="none" stroke="#8fb595" stroke-width="1.4"/>'
      + '<circle cx="6.6" cy="7.4" r="3.4" fill="#f9c3d8" stroke="#4c4356" stroke-width="1.1"/>'
      + '<circle cx="15.4" cy="6.6" r="3" fill="#d9cdf7" stroke="#4c4356" stroke-width="1.1"/>'
      + '<circle cx="11" cy="4.2" r="3" fill="#ffe1a8" stroke="#4c4356" stroke-width="1.1"/>'
      + '<circle cx="6.6" cy="7.4" r="1.1" fill="#fff3c9"/><circle cx="15.4" cy="6.6" r="1" fill="#fff3c9"/><circle cx="11" cy="4.2" r="1" fill="#f7c6a8"/>'
      + '<rect x="5" y="19.6" width="12" height="9" rx="2" fill="#f7dfd0" stroke="#4c4356" stroke-width="1.3"/>'
      + '<rect x="4" y="18.4" width="14" height="3.2" rx="1.2" fill="#fcebe0" stroke="#4c4356" stroke-width="1.1"/>'
      + '<ellipse cx="11" cy="29" rx="7" ry="1.1" fill="#6e5874" opacity=".12"/>' },
    board: { v: '0 0 40 30', s:
      '<rect x="2" y="2" width="36" height="20" rx="1.8" fill="#fffdf8" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="4" y="4" width="32" height="16" fill="#f4fbff"/>'
      + '<rect x="6" y="6" width="5.4" height="5.4" rx=".6" fill="#ffe9a8" stroke="#4c4356" stroke-width=".7"/>'
      + '<rect x="12.6" y="6" width="5.4" height="5.4" rx=".6" fill="#ffd6e5" stroke="#4c4356" stroke-width=".7"/>'
      + '<rect x="19.2" y="8.6" width="5.4" height="5.4" rx=".6" fill="#cfe8d8" stroke="#4c4356" stroke-width=".7"/>'
      + '<rect x="27" y="7" width="7" height="1.2" fill="#c9bccc"/><rect x="27" y="10" width="5" height="1.2" fill="#c9bccc"/><rect x="8" y="15" width="12" height="1.2" fill="#c9bccc"/>'
      + '<rect x="3" y="22" width="34" height="2.6" rx=".8" fill="#e7dcc9" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="8" y="24.6" width="2.6" height="4.4" fill="#dcc9b0" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="29.4" y="24.6" width="2.6" height="4.4" fill="#dcc9b0" stroke="#4c4356" stroke-width="1"/>'
      + '<ellipse cx="20" cy="29.4" rx="14" ry="1.1" fill="#6e5874" opacity=".12"/>' },
    partition: { v: '0 0 40 26', s:
      '<rect x="3" y="2.4" width="34" height="16.4" rx="2.6" fill="#dcefe4" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="5" y="4.2" width="30" height="12.8" rx="1.8" fill="#f1fbf6"/>'
      + '<rect x="3.4" y="2.8" width="33.2" height="1.6" fill="#f9fffb"/>'
      + '<rect x="8" y="7" width="24" height="1.2" fill="#cbe4d6"/><rect x="8" y="10.4" width="18" height="1.2" fill="#cbe4d6"/><rect x="8" y="13.8" width="21" height="1.2" fill="#cbe4d6"/>'
      + '<rect x="6" y="18.8" width="2.6" height="2" fill="#c3b6cd"/><rect x="31.4" y="18.8" width="2.6" height="2" fill="#c3b6cd"/>'
      + '<rect x="3" y="20.8" width="8" height="2.6" rx="1.2" fill="#e3d6ee" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="29" y="20.8" width="8" height="2.6" rx="1.2" fill="#e3d6ee" stroke="#4c4356" stroke-width="1"/>'
      + '<ellipse cx="20" cy="25" rx="16" ry="1.1" fill="#6e5874" opacity=".12"/>' },
    printer: { v: '0 0 30 24', s:
      '<rect x="7" y="1.6" width="16" height="5.6" rx="1.2" fill="#fffdf8" stroke="#4c4356" stroke-width="1.2"/>'
      + '<rect x="9" y="3.2" width="12" height="1" fill="#d8d2e0"/><rect x="9" y="5.2" width="9" height="1" fill="#d8d2e0"/>'
      + '<rect x="2.6" y="6.4" width="24.8" height="11.4" rx="2.2" fill="#e6e0f5" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="3.8" y="7.6" width="22.4" height="2.4" rx="1" fill="#f6f2ff"/>'
      + '<rect x="8" y="12" width="12" height="8.6" fill="#fffdf8" stroke="#4c4356" stroke-width="1.1"/>'
      + '<rect x="9.6" y="13.6" width="8.8" height="1" fill="#d8d2e0"/><rect x="9.6" y="15.6" width="6.4" height="1" fill="#d8d2e0"/>'
      + '<rect x="20.4" y="8" width="5.4" height="2.6" rx="1" fill="#cfe4f8" stroke="#4c4356" stroke-width=".7"/>'
      + '<circle cx="23" cy="15" r="1.4" fill="#a9d8bb" stroke="#4c4356" stroke-width=".6"/>'
      + '<ellipse cx="15" cy="23" rx="11" ry="1.1" fill="#6e5874" opacity=".12"/>' },
    tv: { v: '0 0 40 26', s:
      '<rect x="3" y="1.6" width="26" height="16.8" rx="2" fill="#e9e2f8" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="5" y="3.6" width="22" height="12.8" fill="#dff0fb"/>'
      + '<rect x="5" y="12.4" width="22" height="4" fill="#c9e8d2"/>'
      + '<circle cx="21" cy="7.4" r="2.4" fill="#ffe1a8" stroke="#4c4356" stroke-width=".7"/>'
      + '<rect x="7" y="9" width="5" height="3.4" fill="#f7c6d8" stroke="#4c4356" stroke-width=".7"/>'
      + '<rect x="14" y="14" width="3" height="2.4" fill="#8f7d90"/>'
      + '<rect x="15.6" y="17.6" width="2.6" height="2.4" fill="#cbbbe6"/>'
      + '<rect x="10" y="19.6" width="14" height="2.4" rx="1" fill="#e0d4f4" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="30.4" y="12" width="8" height="3.6" rx="1" fill="#fffdf8" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="30.8" y="16.6" width="7.2" height="3.4" rx="1.6" fill="#f7dbe6" stroke="#4c4356" stroke-width="1"/>'
      + '<circle cx="33" cy="18.3" r="1" fill="#fff"/><circle cx="35.8" cy="18.3" r="1" fill="#fff"/>'
      + '<ellipse cx="20" cy="24.4" rx="16" ry="1.2" fill="#6e5874" opacity=".12"/>' },
    window: { v: '0 0 34 34', s:
      '<rect x="2" y="1.6" width="30" height="29.6" rx="2.2" fill="#fffdf8" stroke="#4c4356" stroke-width="1.5"/>'
      + '<rect x="4.6" y="4" width="12" height="12" fill="#dcefFB" stroke="#4c4356" stroke-width=".9"/>'
      + '<rect x="17.4" y="4" width="12" height="12" fill="#e8f4ff" stroke="#4c4356" stroke-width=".9"/>'
      + '<rect x="4.6" y="16.8" width="12" height="12" fill="#eef8ff" stroke="#4c4356" stroke-width=".9"/>'
      + '<rect x="17.4" y="16.8" width="12" height="12" fill="#dcf0fb" stroke="#4c4356" stroke-width=".9"/>'
      + '<circle cx="10" cy="9" r="2.6" fill="#fff6d8"/>'
      + '<ellipse cx="22" cy="12" rx="4" ry="2" fill="#fff"/><ellipse cx="26" cy="10.6" rx="3" ry="1.8" fill="#fff"/>'
      + '<rect x="3.4" y="21" width="7" height="1.6" rx=".6" fill="#e3f1e8"/><rect x="3.4" y="24.4" width="5" height="1.6" rx=".6" fill="#e3f1e8"/>'
      + '<rect x="1" y="30.6" width="32" height="2.8" rx="1" fill="#f4e6d2" stroke="#4c4356" stroke-width="1.1"/>'
      + '<ellipse cx="17" cy="34" rx="14" ry="1" fill="#6e5874" opacity=".12"/>' },
    mirror: { v: '0 0 22 36', s:
      '<path d="M4 10a7 7 0 0 1 14 0v20.6H4z" fill="#eef8fd" stroke="#4c4356" stroke-width="1.5"/>'
      + '<path d="M6 10.2a5 5 0 0 1 10 0v18.2H6z" fill="#f8fdff"/>'
      + '<path d="M7.4 22l6.6-10" stroke="#dff0fa" stroke-width="1.8"/><path d="M9.6 24.6l5.4-8" stroke="#eaf7fe" stroke-width="1.4"/>'
      + '<rect x="2.4" y="30.6" width="17.2" height="2.8" rx="1.2" fill="#e3d6ee" stroke="#4c4356" stroke-width="1.1"/>'
      + '<ellipse cx="11" cy="34.6" rx="8" ry="1" fill="#6e5874" opacity=".12"/>' },
    books: { v: '0 0 22 18', s:
      '<rect x="2" y="12.6" width="18" height="4.2" rx="1" fill="#f9c6d6" stroke="#4c4356" stroke-width="1.1"/>'
      + '<rect x="2.6" y="13.2" width="16.8" height="1.2" fill="#ffe4ee"/>'
      + '<rect x="3.2" y="8.6" width="15.4" height="3.8" rx="1" fill="#cfe4f8" stroke="#4c4356" stroke-width="1.1"/>'
      + '<rect x="4.6" y="5" width="13.4" height="3.4" rx="1" fill="#d9f0d8" stroke="#4c4356" stroke-width="1.1"/>'
      + '<rect x="6" y="1.6" width="10.6" height="3.2" rx="1" fill="#ffe9a8" stroke="#4c4356" stroke-width="1.1"/>'
      + '<rect x="4.4" y="9.4" width="1.6" height="2.2" fill="#fff"/><rect x="6" y="5.8" width="1.6" height="1.8" fill="#fff"/><rect x="7.4" y="2.4" width="1.4" height="1.6" fill="#fff"/>'
      + '<ellipse cx="11" cy="17.4" rx="9" ry="1" fill="#6e5874" opacity=".12"/>' },
    toy: { v: '0 0 22 14', s:
      '<circle cx="5.6" cy="4.4" r="2.8" fill="#ffe1a8" stroke="#4c4356" stroke-width="1"/>'
      + '<circle cx="16.4" cy="4.4" r="2.8" fill="#f7c6d8" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="5.6" y="2.6" width="10.8" height="3.6" rx="1.6" fill="#fff3c9" stroke="#4c4356" stroke-width="1.1"/>'
      + '<rect x="2.4" y="9.2" width="8" height="3.4" rx="1.4" fill="#cfe4f8" stroke="#4c4356" stroke-width="1"/>'
      + '<circle cx="17" cy="10.4" r="3" fill="#d9f0d8" stroke="#4c4356" stroke-width="1"/><path d="M17 8.6l.8 1.8h-1.6z" fill="#a9d8bb"/>'
      + '<ellipse cx="11" cy="13.4" rx="9" ry=".9" fill="#6e5874" opacity=".12"/>' }
  };

  function poFurnSvg(type) {
    if (type === 'desk') {
      return '<svg viewBox="0 0 40 26" shape-rendering="crispEdges" aria-hidden="true">'
        + '<rect x="6" y="2.5" width="17" height="11" rx="1.4" fill="#cfe4f8" stroke="#4c4356" stroke-width="1.6"/>'
        + '<rect x="8.5" y="5" width="12" height="6" fill="#eef6ff"/>'
        + '<rect x="13" y="13.5" width="3" height="2.4" fill="#8f7d90"/>'
        + '<rect x="2" y="15.5" width="36" height="4.4" rx="1" fill="#f2dcbc" stroke="#4c4356" stroke-width="1.6"/>'
        + '<rect x="5" y="19.9" width="3" height="5.4" fill="#dcc09b" stroke="#4c4356" stroke-width="1.2"/>'
        + '<rect x="32" y="19.9" width="3" height="5.4" fill="#dcc09b" stroke="#4c4356" stroke-width="1.2"/>'
        + '<rect x="23" y="11.6" width="7" height="3" rx="1" fill="#ffe6f0" stroke="#4c4356" stroke-width="1.1"/>'
        + '</svg>';
    }
    if (type === 'table') {
      return '<svg viewBox="0 0 56 30" shape-rendering="crispEdges" aria-hidden="true">'
        + '<ellipse cx="28" cy="13" rx="24" ry="9.4" fill="#f7e6cd" stroke="#4c4356" stroke-width="1.8"/>'
        + '<ellipse cx="28" cy="12" rx="18" ry="6.4" fill="#fff8ec"/>'
        + '<rect x="12" y="9.4" width="6" height="4" rx="1" fill="#cfe4f8" stroke="#4c4356" stroke-width="1"/>'
        + '<rect x="35" y="9" width="7" height="4" rx="1" fill="#ffd6e5" stroke="#4c4356" stroke-width="1"/>'
        + '<circle cx="28" cy="8.4" r="2.4" fill="#b7e2c8" stroke="#4c4356" stroke-width="1"/>'
        + '<rect x="25" y="21" width="3" height="6" fill="#dcc09b" stroke="#4c4356" stroke-width="1.1"/>'
        + '<rect x="34" y="20" width="3" height="6" fill="#dcc09b" stroke="#4c4356" stroke-width="1.1"/>'
        + '</svg>';
    }
    if (type === 'plant') {
      return '<svg viewBox="0 0 26 30" shape-rendering="crispEdges" aria-hidden="true">'
        + '<rect x="8" y="17" width="10" height="10" rx="2" fill="#f0cdb2" stroke="#4c4356" stroke-width="1.6"/>'
        + '<path d="M13 17c0-6-4-8-7-9 3-1 6 1 7 5 1-5 5-6 7-5-3 2-6 4-6 9z" fill="#b7e2c1" stroke="#4c4356" stroke-width="1.4"/>'
        + '<path d="M13 12c-2-4-1-7 0-9 1 2 2 5 0 9z" fill="#9fd6b0" stroke="#4c4356" stroke-width="1.2"/>'
        + '</svg>';
    }
    if (type === 'sofa') {
      return '<svg viewBox="0 0 48 26" shape-rendering="crispEdges" aria-hidden="true">'
        + '<rect x="3" y="8" width="42" height="13" rx="3" fill="#e2d6f5" stroke="#4c4356" stroke-width="1.7"/>'
        + '<rect x="7" y="5" width="13" height="11" rx="3" fill="#efe7fb" stroke="#4c4356" stroke-width="1.4"/>'
        + '<rect x="22" y="5" width="13" height="11" rx="3" fill="#efe7fb" stroke="#4c4356" stroke-width="1.4"/>'
        + '<rect x="4" y="20" width="3.4" height="4" fill="#cbbbe6" stroke="#4c4356" stroke-width="1"/>'
        + '<rect x="40" y="20" width="3.4" height="4" fill="#cbbbe6" stroke="#4c4356" stroke-width="1"/>'
        + '</svg>';
    }
    if (type === 'bar') {
      return '<svg viewBox="0 0 60 30" shape-rendering="crispEdges" aria-hidden="true">'
        + '<rect x="2" y="12" width="56" height="9" rx="2" fill="#f6dfc6" stroke="#4c4356" stroke-width="1.8"/>'
        + '<rect x="2" y="21" width="56" height="4" fill="#e6c8a4" stroke="#4c4356" stroke-width="1.4"/>'
        + '<rect x="7" y="2" width="10" height="10" rx="1.6" fill="#cfe4f8" stroke="#4c4356" stroke-width="1.5"/>'
        + '<rect x="9.4" y="4.4" width="5" height="3" fill="#fff"/>'
        + '<rect x="22" y="6" width="5" height="6" rx="1" fill="#ffd6e5" stroke="#4c4356" stroke-width="1.1"/>'
        + '<rect x="30" y="6" width="5" height="6" rx="1" fill="#ffe9a8" stroke="#4c4356" stroke-width="1.1"/>'
        + '<path d="M42 12c0-4 3-6 6-6s6 2 6 6z" fill="#b7e2c8" stroke="#4c4356" stroke-width="1.3"/>'
        + '</svg>';
    }
    var art = PO_FURN_ART[type];
    if (art) return '<svg viewBox="' + art.v + '" shape-rendering="crispEdges" aria-hidden="true">' + art.s + '</svg>';
    return '<svg viewBox="0 0 32 30" shape-rendering="crispEdges" aria-hidden="true">'
      + '<rect x="3" y="3" width="26" height="24" rx="2" fill="#f3e2ca" stroke="#4c4356" stroke-width="1.7"/>'
      + '<rect x="5.5" y="6" width="21" height="5.6" fill="#cfe4f8" stroke="#4c4356" stroke-width="1"/>'
      + '<rect x="5.5" y="13" width="5" height="11" fill="#ffd6e5"/>'
      + '<rect x="11.5" y="13" width="4" height="11" fill="#b7e2c8"/>'
      + '<rect x="16.5" y="13" width="4" height="11" fill="#ffe9a8"/>'
      + '<rect x="21.5" y="13" width="5" height="11" fill="#d9d0f2"/>'
      + '</svg>';
  }
  function poFurnScale(f) {
    var k = num(f && f.s, 1);
    return Math.max(0.45, Math.min(2.6, k || 1));
  }
  function poFurnHtml(f) {
    var t = PO_TYPES[f.type] || PO_TYPES.desk;
    var w = t.w * poFurnScale(f);
    var cls = 'po-furn po-f-' + esc(f.type) + (t.b ? ' po-anchor-b' : '') + (t.flat ? ' po-flat' : '') + (poSelFurn === f.id ? ' on' : '');
    return '<div class="' + cls + '" data-id="' + esc(f.id) + '" data-s="' + poFurnScale(f) + '" style="left:' + f.x + '%;top:' + f.y + '%;--w:' + w.toFixed(2) + '%" aria-hidden="true">'
      + '<span class="po-fart">' + poFurnSvg(f.type) + '</span>'
      + (poEdit ? '<button type="button" class="po-del" data-kh="po-del" data-id="' + esc(f.id) + '" aria-label="가구 빼기">✕</button>' : '')
      + (poEdit ? '<button type="button" class="po-rs" data-kh="po-f-res" data-id="' + esc(f.id) + '" aria-label="가구 크기 조절">⤡</button>' : '')
      + '</div>';
  }

  function poZoneLabel(key) {
    var o = poStoreNow();
    var nm = String((o.zoneNames && o.zoneNames[key]) || '').replace(/\s+/g, ' ').trim();
    if (nm) return nm.slice(0, 12);
    /* 기본 부서 방은 부서 이름을 그대로 (내가 만든 구역을 합쳐 두었어도) */
    if ((PO_DEPT_ZONES[poWing()] || []).indexOf(key) >= 0) {
      try { return deptName(key).slice(0, 12); } catch (e) { /* 무시 */ }
    }
    var add = poZones().add[key];
    if (add) return String(add.name || '구역').slice(0, 12);
    var names = PO_ZONE_NAMES[poWing()] || PO_ZONE_NAMES.house;
    if (names[key]) return names[key];
    try { return deptName(key); } catch (e) { return '구역'; }
  }
  /* 휴식 — 이름이 '탕비실'인 구역, 그게 없으면 그 픽셀룸의 탕비실(주방) 자리 */
  function poRestKey() {
    var Z = poZones();
    var hit = '';
    Z.order.forEach(function (k) { if (!hit && poZoneLabel(k) === '탕비실') hit = k; });
    if (hit) return hit;
    if (Z.rect.pantry) return 'pantry';
    return Z.order[0] || 'pantry';
  }
  function poRoWord(w) {
    var s = String(w || '');
    var c = s.charCodeAt(s.length - 1);
    if (!(c >= 0xac00 && c <= 0xd7a3)) return '로';
    var jong = (c - 0xac00) % 28;
    return (jong === 0 || jong === 8) ? '로' : '으로';
  }
  function poZoneHtml(key, z) {
    var add = poZones().add[key];
    var cls = 'po-zone' + (add ? ' po-z-custom' : ' po-z-' + key) + (poSelZone === key ? ' on' : '');
    var bg = add ? ('background:' + (add.color || PO_BOX_COLORS[0]) + 'cc;') : '';
    var html = '<div class="' + cls + '" data-zone="' + esc(key) + '" style="left:' + z.x0 + '%;top:' + z.y0 + '%;width:' + (z.x1 - z.x0) + '%;height:' + (z.y1 - z.y0) + '%;' + bg + '">'
      + '<span class="po-ztab">' + esc(poZoneLabel(key)) + '</span>';
    if (poEdit) {
      ['nw', 'ne', 'sw', 'se'].forEach(function (c) {
        html += '<button type="button" class="po-res ' + c + '" data-kh="po-res" data-zone="' + esc(key) + '" data-corner="' + c + '" aria-label="' + esc(poZoneLabel(key)) + ' 크기 조절"></button>';
      });
    }
    html += '</div>';
    return html;
  }
  function poZonesHtml() {
    var Z = poZones();
    var html = '';
    Z.order.forEach(function (k) {
      if (!k || !Z.rect[k]) return;
      html += poZoneHtml(k, Z.rect[k]);
    });
    return html;
  }

  /* 도면 폭에 맞춰 캐릭터 크기를 정해요 (폰에서는 작게) */
  function poSpriteSize() {
    var host = document.getElementById('po-floor-host');
    var floorW = host ? host.clientWidth : 0;
    if (!floorW) {
      var w = (typeof window !== 'undefined' && window.innerWidth) || 390;
      floorW = w >= 900 ? Math.min(1180, w) * 0.52 : Math.min(900, w - 36);
    }
    return Math.max(20, Math.min(58, Math.round(floorW * 0.066)));
  }

  function poStaffHtml(code) {
    var o = poStoreNow();
    var SPR = poSpriteSize();
    var pos = (o.mode === 'out') ? poPantrySpot(code) : poSeatPos(code);
    var look = (K.lookOf ? K.lookOf(code) : 0) || 0;
    var bot = K.mbtiBot(code);
    var desk = poDeskOf(code);
    var art = look
      ? '<i class="po-sprite" style="' + K.spriteStyle(look, SPR) + '"></i>'
      : '<span class="po-av" style="--b:' + bot.base + ';--bd:' + K.tone(bot).deep + '">' + K.avatar(bot, 'po' + code) + '</span>';
    return '<div class="po-staff' + (desk ? ' seated' : '') + '" data-code="' + esc(code) + '" role="button" tabindex="0" aria-label="' + esc(botName(code)) + '"'
      + ' style="left:' + pos.x.toFixed(2) + '%;top:' + pos.y.toFixed(2) + '%;z-index:' + (6 + Math.round(pos.y / 4)) + '">'
      + (function () {
        var sy = poSayOf(code);
        return '<span class="po-bub' + (sy ? ' on' : '') + '" aria-hidden="true">' + (sy ? '<span class="po-say">' + esc(sy) + '</span>' : '') + '</span>';
      })()
      + '<span class="po-tag">' + esc(botName(code)) + '</span>'
      + '<span class="po-shadow"></span>'
      + '<span class="po-body">' + art + '</span>'
      + '</div>';
  }

  function poFloorHtml() {
    var wing = poWing();
    var o = poStoreFurn(wing);
    var Z = poZones(wing);
    var html = '<div class="po-floor" id="po-floor" data-mode="' + o.mode + '" data-editing="' + (poEdit ? '1' : '0') + '">';
    /* 벽 · 창문 · 시계 — 창문 두 칸에 제미나이 1·2 사용량 */
    html += '<div class="po-wall" aria-hidden="true">'
      + '<span class="po-win w1 po-usage"><b>사용량1</b><i>' + esc(K.aiUsageText ? K.aiUsageText('g1') : '00%') + '</i></span>'
      + '<span class="po-win w2 po-usage"><b>사용량2</b><i>' + esc(K.aiUsageText ? K.aiUsageText('g2') : '00%') + '</i></span>'
      + '<span class="po-clock"></span>'
      + '<span class="po-board"></span></div>';
    html += poZonesHtml();
    /* 부서 꾹 누르면 직원 목록 — 기본 부서 + 내가 만든 구역 모두 */
    var hitKeys = (PO_DEPT_ZONES[wing] || []).slice();
    Z.order.forEach(function (k) { if (Z.add[k] && hitKeys.indexOf(k) < 0) hitKeys.push(k); });
    hitKeys.forEach(function (k) {
      var z = Z.rect[k];
      if (!z) return;
      html += '<div class="po-hit" data-dept-hit="' + k + '" style="left:' + z.x0 + '%;top:' + z.y0 + '%;width:' + (z.x1 - z.x0) + '%;height:' + (z.y1 - z.y0) + '%" aria-hidden="true"></div>';
    });
    html += '<div class="po-furn-layer">' + o.furn.map(poFurnHtml).join('') + '</div>';
    html += '<div class="po-staff-layer">' + poCodesOf(wing).map(poStaffHtml).join('') + '</div>';
    html += '</div>';
    return html;
  }

  function poTrayHtml() {
    var html = '<div class="po-tray" id="po-tray"' + ((poEdit && poTrayOn) ? '' : ' hidden') + '>';
    if (poEdit) {
      html += '<button type="button" class="po-add po-add-zone" data-kh="po-box-add">'
        + '<span class="po-add-art">＋</span><b>부서 박스</b></button>';
      html += '<button type="button" class="po-add po-add-zone del" data-kh="po-box-del"' + (poSelZone ? '' : ' disabled') + '>'
        + '<span class="po-add-art">🗑</span><b>박스 지우기</b></button>';
    }
    Object.keys(PO_TYPES).forEach(function (t) {
      html += '<button type="button" class="po-add" data-kh="po-add" data-type="' + t + '">'
        + '<span class="po-add-art">' + poFurnSvg(t) + '</span><b>' + esc(PO_TYPES[t].label) + '</b></button>';
    });
    html += '</div>';
    return html;
  }

  /* 꾸미기 아이콘 바 — 꾸미기 중에는 상단 복도 띠 자리에 떠요 */
  var poDecorScroll = 0;
  function poDecorBarHtml() {
    var html = '<div class="po-decor-scroll">';
    html += '<button type="button" class="po-decor-item box" data-kh="po-box-add">'
      + '<span class="po-decor-art plus">＋</span><b>박스</b></button>';
    if (poSelZone) {
      html += '<button type="button" class="po-decor-item del" data-kh="po-box-del">'
        + '<span class="po-decor-art">🗑</span><b>지우기</b></button>';
    }
    if (poSelFurn) {
      html += '<button type="button" class="po-decor-item del" data-kh="po-f-del">'
        + '<span class="po-decor-art">🗑</span><b>빼기</b></button>';
    }
    Object.keys(PO_TYPES).forEach(function (t) {
      html += '<button type="button" class="po-decor-item" data-kh="po-add" data-type="' + t + '">'
        + '<span class="po-decor-art">' + poFurnSvg(t) + '</span><b>' + esc(PO_TYPES[t].label) + '</b></button>';
    });
    html += '</div>';
    html += '<button type="button" class="po-decor-done" data-kh="po-edit">완료</button>';
    return html;
  }
  function poPaintDecorBar() {
    var bar = document.getElementById('ow-decor-bar');
    var top = document.getElementById('kk-topbar');
    if (top) top.classList.toggle('decor', !!poEdit);
    if (!bar) return;
    var old = bar.querySelector('.po-decor-scroll');
    if (old) poDecorScroll = old.scrollLeft;
    bar.hidden = !poEdit;
    bar.innerHTML = poEdit ? poDecorBarHtml() : '';
    var now = bar.querySelector('.po-decor-scroll');
    if (now) now.scrollLeft = poDecorScroll;
  }

  var PO_PHONE_SVG = '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true" focusable="false">'
    + '<rect x="6" y="2.5" width="12" height="19" rx="2.6" fill="#4c4356"/>'
    + '<rect x="7.6" y="5" width="8.8" height="13.2" rx="1.2" fill="#fff7fb"/>'
    + '<rect x="9.4" y="7" width="5.2" height="1.8" rx=".9" fill="#cfe0f7"/>'
    + '<rect x="9.4" y="10.2" width="3.4" height="1.4" rx=".7" fill="#f6cfe0"/>'
    + '<circle cx="12" cy="20" r="1.1" fill="#fff7fb"/></svg>';
  /* 저장 — 화살표가 원반 위로 올라가는 모양 (이 기기 내용 올리기 · Gist 푸시) */
  var PO_SAVE_SVG = '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true" focusable="false">'
    + '<path d="M5 15.5v3.2c0 .7.6 1.3 1.3 1.3h11.4c.7 0 1.3-.6 1.3-1.3v-3.2" fill="none" stroke="#4c4356" stroke-width="1.9" stroke-linecap="round"/>'
    + '<path d="M12 16.2V4.6" fill="none" stroke="#4c4356" stroke-width="1.9" stroke-linecap="round"/>'
    + '<path d="M7.6 8.6 12 4.2l4.4 4.4" fill="none" stroke="#4c4356" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* Gist에서 내려받기 — 화살표가 원반 아래로 내려가는 모양 (PO_SAVE_SVG와 짝) */
  var PO_PULL_SVG = '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true" focusable="false">'
    + '<path d="M5 15.5v3.2c0 .7.6 1.3 1.3 1.3h11.4c.7 0 1.3-.6 1.3-1.3v-3.2" fill="none" stroke="#4c4356" stroke-width="1.9" stroke-linecap="round"/>'
    + '<path d="M12 4.4v11.4" fill="none" stroke="#4c4356" stroke-width="1.9" stroke-linecap="round"/>'
    + '<path d="M7.6 11.8 12 16.2l4.4-4.4" fill="none" stroke="#4c4356" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function poUsePct(id) {
    var p = 0;
    try { p = K.aiUsagePct ? Number(K.aiUsagePct(id)) : 0; } catch (e) { p = 0; }
    if (!isFinite(p) || p < 0) p = 0;
    return Math.round(p) + '%';
  }

  function poTopHtml() {
    var t = K.todayKey();
    var saving = false;
    try { saving = !!(K.gistInfo && K.gistInfo().saving); } catch (e) { saving = false; }
    var pinned = false;
    try { pinned = !!(K.isPinned && K.isPinned()); } catch (e1) { pinned = false; }
    /* 왼쪽 하우스/오피스 · 가운데 꾸미기바 · 오른쪽 사용량·날짜·화면 고정·저장·Gist에서 내려받기·📱 */
    return '<div class="po-bar">'
      + '<span class="po-use u1" data-use="g1" title="제미나이 사용량1" aria-label="제미나이 사용량1">' + esc(poUsePct('g1')) + '</span>'
      + '<span class="po-use u2" data-use="g2" title="제미나이 사용량2" aria-label="제미나이 사용량2">' + esc(poUsePct('g2')) + '</span>'
      + '<span class="po-date">' + K.md(t) + ' ' + weekdayOf(t) + '</span>'
      + '<button type="button" class="po-pin-btn' + (pinned ? ' is-pinned' : '') + '" data-kh="po-pin" aria-label="화면 고정" title="화면 고정" aria-pressed="' + (pinned ? 'true' : 'false') + '">✓</button>'
      + '<button type="button" class="po-save-btn' + (saving ? ' is-busy' : '') + '" data-kh="po-save" aria-label="지금 저장" title="지금 저장"' + (saving ? ' disabled aria-busy="true"' : '') + '>' + PO_SAVE_SVG + '</button>'
      + '<button type="button" class="po-reload-btn" data-kh="po-reload" aria-label="Gist에서 내려받기" title="Gist에서 내려받기">' + PO_PULL_SVG + '</button>'
      + '<button type="button" class="po-phone-btn" data-kh="po-talk" aria-label="케톡 열기" title="케톡">' + PO_PHONE_SVG + '</button>'
      + '</div>';
  }
  function poPaintTopBar() {
    var barA = document.getElementById('po-bar-host');
    if (barA) barA.innerHTML = poTopHtml();
  }
  K.paintTopBar = poPaintTopBar;

  function poPaintFloor() {
    var host = document.getElementById('po-floor-host');
    if (!host) return;
    /* 하우스·오피스 모두 픽셀룸을 없앴어요 — 도면·가구·직원을 그리지 않고 팝업칸이 화면이 돼요 */
    host.innerHTML = '';
    var trayA = document.getElementById('po-tray-host');
    if (trayA) trayA.innerHTML = '';
    var barA = document.getElementById('po-bar-host');
    if (barA) barA.innerHTML = poTopHtml();
    poPaintDecorBar();
  }

  /* 걷기 — 지금 자리에서 목표 자리로 */
  function poWalkTo(el, x, y, ms) {
    if (!el) return;
    el.style.transition = 'left ' + ms + 'ms linear, top ' + ms + 'ms linear';
    el.classList.add('walk');
    var sprite = el.querySelector('.po-body');
    if (sprite) {
      var fromX = parseFloat(el.style.left) || x;
      sprite.style.transform = (x < fromX ? 'scaleX(-1)' : 'scaleX(1)');
    }
    /* 다음 프레임에 옮겨야 transition이 걸려요 */
    window.requestAnimationFrame(function () {
      el.style.left = x.toFixed(2) + '%';
      el.style.top = y.toFixed(2) + '%';
    });
    window.setTimeout(function () {
      el.classList.remove('walk');
      el.style.transition = '';
    }, ms + 60);
  }

  function poSetMode(mode, quiet) {
    var o = poStoreNow();
    mode = mode === 'out' ? 'out' : 'in';
    var wasOut = o.mode === 'out';
    o.mode = mode;
    saveH();
    var floor = document.getElementById('po-floor');
    if (floor) floor.setAttribute('data-mode', mode);
    if (!floor) return;
    poCodesOf(poWing()).forEach(function (code) {
      var el = floor.querySelector('.po-staff[data-code="' + code + '"]');
      if (!el) return;
      var to = (mode === 'out') ? poPantrySpot(code) : poSeatPos(code);
      if (mode === 'in' && wasOut) {
        /* 탕비실에서 걸어 나와요 */
        var from = poPantrySpot(code);
        el.style.transition = 'none';
        el.style.left = from.x.toFixed(2) + '%';
        el.style.top = from.y.toFixed(2) + '%';
        window.setTimeout(function () { poWalkTo(el, to.x, to.y, 1100 + (Math.abs(from.x - to.x) * 12)); }, 80);
      } else {
        poWalkTo(el, to.x, to.y, 900 + (Math.abs((parseFloat(el.style.left) || 0) - to.x) * 10));
      }
    });
    if (!quiet) {
      var restName = poZoneLabel(poRestKey()) || '탕비실';
      K.toast(mode === 'out' ? ('직원들이 ' + restName + poRoWord(restName) + ' 가요') : '직원들이 자리로 갑니다');
    }
    /* 상단 버튼 상태 */
    var bar = document.getElementById('po-bar-host');
    if (bar) bar.innerHTML = poTopHtml();
  }

  function poBubble(code) {
    var el = document.querySelector('.po-staff[data-code="' + code + '"]');
    if (!el) return;
    var b = el.querySelector('.po-bub');
    if (!b) return;
    b.innerHTML = '<b>' + esc(botName(code)) + '</b><span>' + esc(bubbleLine(code)) + '</span>';
    el.classList.add('talking');
    window.clearTimeout(el._poT);
    el._poT = window.setTimeout(function () { el.classList.remove('talking'); }, 3400);
  }

  function poAddFurn(type) {
    var o = poStoreFurn(poWing());
    var w = (PO_TYPES[type] || PO_TYPES.desk).w;
    o.furn.push({
      id: 'f' + Date.now().toString(36),
      type: PO_TYPES[type] ? type : 'desk',
      x: 50, y: 52
    });
    saveH();
    poPaintFloor();
    K.toast('가구를 놓았어요 · 끌어서 옮겨 보세요');
  }
  function poDelFurn(id) {
    var o = poStoreFurn(poWing());
    o.furn = o.furn.filter(function (f) { return f.id !== id; });
    var map = poSeatMap();
    if (map[id]) delete map[id];
    if (poSelFurn === id) poSelFurn = '';
    saveH();
    poPaintFloor();
  }

  /* 가구·직원 끌어 옮기기 */
  var poDrag = null;
  document.addEventListener('pointerdown', function (e) {
    var floor = document.getElementById('po-floor');
    if (!floor || !e.target.closest) return;
    var staffEl = e.target.closest('.po-staff');
    var furnEl = e.target.closest('.po-furn');
    if (e.target.closest('.po-del') || e.target.closest('.po-rs')) return;
    if (!staffEl && !furnEl) return;
    if (furnEl && !poEdit) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    var r = floor.getBoundingClientRect();
    poDrag = {
      el: staffEl || furnEl, staff: !!staffEl,
      code: staffEl ? staffEl.getAttribute('data-code') : '',
      id: furnEl ? furnEl.getAttribute('data-id') : '',
      onBub: !!(e.target.closest && e.target.closest('.po-bub')),
      x0: e.clientX, y0: e.clientY, moved: false, r: r
    };
    poDrag.el.classList.add('grab');
  });
  document.addEventListener('pointermove', function (e) {
    if (!poDrag) return;
    var dx = e.clientX - poDrag.x0, dy = e.clientY - poDrag.y0;
    if (!poDrag.moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
    poDrag.moved = true;
    var r = poDrag.r;
    var x = (e.clientX - r.left) / r.width * 100;
    var y = (e.clientY - r.top) / r.height * 100;
    x = Math.max(1.5, Math.min(98.5, x));
    y = Math.max(4, Math.min(98, y));
    poDrag.el.style.left = x.toFixed(2) + '%';
    poDrag.el.style.top = y.toFixed(2) + '%';
  }, { passive: true });
  function poDropSave() {
    if (!poDrag) return;
    var d = poDrag;
    poDrag = null;
    d.el.classList.remove('grab');
    var x = parseFloat(d.el.style.left) || 50;
    var y = parseFloat(d.el.style.top) || 50;
    if (d.moved) {
      if (d.staff) {
        var o = poStoreNow();
        /* 직접 끌어 옮긴 직원은 책상 지정석에서 벗어나요 */
        var map = poSeatMap();
        Object.keys(map).forEach(function (k) { if (map[k] === d.code) delete map[k]; });
        o.staff[d.code] = { x: +x.toFixed(2), y: +y.toFixed(2) };
        saveLayout();
      } else {
        var o2 = poStoreFurn(poWing());
        o2.furn.forEach(function (f) {
          if (f.id === d.id) { f.x = +x.toFixed(2); f.y = +y.toFixed(2); }
        });
        saveLayout();
      }
    } else if (d.staff) {
      /* 버그봇이 오류 말풍선을 띄운 상태에서 말풍선을 톡 누르면 그 톡을 열어요 */
      if (d.onBub && d.code === 'BUG' && poSayOf('BUG')) {
        poStaffLongFired = Date.now();
        openTalkWith('BUG');
        return;
      }
      poBubble(d.code);
    } else if (d.el.classList.contains('po-f-desk')) {
      /* 꾸미기 중에 책상을 톡 누르면 그 책상 지정석을 골라요 */
      openSeatPick(d.id);
    } else {
      /* 가구를 톡 누르면 골라져요 — 상단 바의 ‘빼기’로 지워요 */
      poSelFurn = (poSelFurn === d.id) ? '' : d.id;
      poPaintFloor();
    }
  }
  document.addEventListener('pointerup', poDropSave);
  document.addEventListener('pointercancel', function () {
    if (poDrag) { poDrag.el.classList.remove('grab'); poDrag = null; }
  });

  /* ---------------------------------------------------------
     14-4. 책상 지정석 — 책상을 꾹 누르면 그 책상에 앉을 직원 한 명
  --------------------------------------------------------- */
  function poSeatPickHtml(deskId) {
    var map = poSeatMap();
    var cur = map[deskId] || '';
    var html = '<div class="po-pick" id="po-pick"><div class="po-pick-bg" data-kh="po-pick-close"></div>'
      + '<div class="po-pick-card" role="dialog" aria-modal="true" aria-label="책상 지정석">'
      + '<div class="po-pick-head"><b>이 책상에 앉을 직원</b><button type="button" data-kh="po-pick-close" aria-label="닫기">✕</button></div>'
      + '<div class="po-pick-list">';
    allCodes().forEach(function (code) {
      html += '<button type="button" class="po-pick-row' + (cur === code ? ' on' : '') + '" data-kh="po-seat" data-desk="' + esc(deskId) + '" data-code="' + esc(code) + '">'
        + avatar(code, 28)
        + '<span class="po-pick-body"><b>' + esc(botName(code)) + '</b><em>' + esc(botRole(code)) + '</em></span>'
        + (cur === code ? '<i class="po-pick-on">지정됨</i>' : '')
        + '</button>';
    });
    html += '</div>'
      + '<button type="button" class="po-pick-clear" data-kh="po-seat" data-desk="' + esc(deskId) + '" data-code="">지정 해제</button>'
      + '</div></div>';
    return html;
  }
  function poSeatPickClose() {
    var el = document.getElementById('po-pick');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function openSeatPick(deskId) {
    if (!deskId) return;
    poSeatPickClose();
    var wrap = document.createElement('div');
    wrap.innerHTML = poSeatPickHtml(deskId);
    document.body.appendChild(wrap.firstChild);
  }

  var deskPress = null;
  function deskPressCancel() {
    if (!deskPress) return;
    window.clearTimeout(deskPress.timer);
    deskPress = null;
  }
  document.addEventListener('pointerdown', function (e) {
    if (poEdit) return;
    var desk = e.target.closest ? e.target.closest('.po-f-desk') : null;
    if (!desk) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    deskPressCancel();
    var id = desk.getAttribute('data-id');
    deskPress = {
      x: e.clientX, y: e.clientY,
      timer: window.setTimeout(function () {
        deskPress = null;
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        openSeatPick(id);
      }, 420)
    };
  });
  document.addEventListener('pointermove', function (e) {
    if (!deskPress) return;
    if (Math.abs(e.clientX - deskPress.x) > 10 || Math.abs(e.clientY - deskPress.y) > 10) deskPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', deskPressCancel);
  document.addEventListener('pointercancel', deskPressCancel);

  /* ---------------------------------------------------------
     14-4b. 구역 박스 꾹 누르면 이름·색 고치기 (380ms)
  --------------------------------------------------------- */
  var poZoneEditKey = '';
  var poZColor = '';
  var poZOpenAt = 0;

  function poZoneEditClose() {
    var el = document.getElementById('po-zedit');
    if (el && el.parentNode) el.parentNode.removeChild(el);
    poZoneEditKey = '';
  }
  function poZoneAddOf(key) {
    var o = poStoreNow();
    var add = null;
    (o.boxAdd || []).forEach(function (b) { if (b && b.id === key) add = b; });
    return add;
  }
  function poZoneEditHtml(key) {
    var isDept = (PO_DEPT_ZONES[poWing()] || []).indexOf(key) >= 0;
    var add = poZoneAddOf(key);
    var cur = isDept ? deptName(key) : poZoneLabel(key);
    var html = '<div class="po-pick po-zedit" id="po-zedit"><div class="po-pick-bg" data-kh="po-zone-close"></div>'
      + '<div class="po-pick-card" role="dialog" aria-modal="true" aria-label="구역 고치기">'
      + '<div class="po-pick-head"><b>구역</b><button type="button" data-kh="po-zone-close" aria-label="닫기">✕</button></div>'
      + '<label class="po-zedit-field"><span>이름</span>'
      + '<input type="text" id="po-zedit-name" maxlength="12" value="' + esc(cur) + '" aria-label="구역 이름" autocomplete="off" spellcheck="false"></label>';
    if (add) {
      html += '<div class="po-zedit-colors">';
      PO_BOX_COLORS.forEach(function (c) {
        html += '<button type="button" class="po-zedit-color' + (((add.color || PO_BOX_COLORS[0]) === c) ? ' on' : '') + '"'
          + ' data-kh="po-zone-color" data-color="' + esc(c) + '" style="background:' + esc(c) + '" aria-label="색"></button>';
      });
      html += '</div>';
    }
    html += '<div class="po-zedit-btns">';
    if (add) html += '<button type="button" class="po-zedit-del" data-kh="po-zone-del" data-zone="' + esc(key) + '">지우기</button>';
    html += '<button type="button" class="po-zedit-save" data-kh="po-zone-save" data-zone="' + esc(key) + '">저장</button>'
      + '</div></div></div>';
    return html;
  }
  function openPoZoneEdit(key) {
    if (!key) return;
    if ((PO_DEPT_ZONES[poWing()] || []).indexOf(key) >= 0) {
      var dn = '';
      try { dn = deptName(key); } catch (e) { dn = ''; }
      if (!dn) return;
    }
    poZoneEditClose();
    var add = poZoneAddOf(key);
    poZColor = add ? (add.color || PO_BOX_COLORS[0]) : '';
    poZoneEditKey = key;
    var wrap = document.createElement('div');
    wrap.innerHTML = poZoneEditHtml(key);
    document.body.appendChild(wrap.firstChild);
    poZOpenAt = Date.now();
  }
  function poZoneSaveNow(key) {
    if (!key) return;
    var inp = document.getElementById('po-zedit-name');
    var nm = String(inp ? inp.value : '').replace(/\s+/g, ' ').trim().slice(0, 12);
    var o = poStoreNow();
    var add = poZoneAddOf(key);
    var isDept = (PO_DEPT_ZONES[poWing()] || []).indexOf(key) >= 0;
    if (!nm) nm = isDept ? deptName(key) : poZoneLabel(key);
    if (isDept) {
      H().depts[key].name = nm;
    } else if (add) {
      add.name = nm;
      if (poZColor) add.color = poZColor;
    } else {
      if (!o.zoneNames || typeof o.zoneNames !== 'object') o.zoneNames = {};
      o.zoneNames[key] = nm;
    }
    saveH();
    poZoneEditClose();
    poPaintFloor();
    K.toast('구역 이름을 바꿨어요');
  }

  /* 박스를 꾹 누르면(380ms) 이름 고치기 — 끌기·크기 조절과 겹치지 않게 움직이면 취소 */
  var poZonePress = null;
  var poZonePressAt = 0;
  function poZonePressCancel() {
    if (!poZonePress) return;
    window.clearTimeout(poZonePress.timer);
    poZonePress = null;
  }
  document.addEventListener('pointerdown', function (e) {
    if (!e.target.closest) return;
    var zEl = e.target.closest('.po-zone');
    if (!zEl) return;
    if (e.target.closest('.po-res') || e.target.closest('.po-del') || e.target.closest('.po-rs')) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    var key = zEl.getAttribute('data-zone');
    if (!key) return;
    poZonePressCancel();
    poZonePress = {
      key: key, x: e.clientX, y: e.clientY,
      timer: window.setTimeout(function () {
        poZonePress = null;
        poZonePressAt = Date.now();
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        openPoZoneEdit(key);
      }, 380)
    };
  });
  document.addEventListener('pointermove', function (e) {
    if (!poZonePress) return;
    if (Math.abs(e.clientX - poZonePress.x) > 6 || Math.abs(e.clientY - poZonePress.y) > 6) poZonePressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', poZonePressCancel);
  document.addEventListener('pointercancel', poZonePressCancel);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var t = e.target;
    if (!t || t.id !== 'po-zedit-name') return;
    e.preventDefault();
    poZoneSaveNow(poZoneEditKey);
  });

  /* ---------------------------------------------------------
     14-5. 픽셀룸 ≡ 메뉴 · 부서 박스 꾸미기(크기·추가·삭제)
  --------------------------------------------------------- */
  function poMenuClose() {
    var el = document.getElementById('po-tools-pop');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function openPoMenu() {
    if (document.getElementById('po-tools-pop')) { poMenuClose(); return; }
    var html = '<div class="po-tools-pop" id="po-tools-pop">'
      + '<div class="po-tools-bg" data-kh="po-menu-close"></div>'
      + '<div class="po-tools-card" role="menu" aria-label="픽셀룸 메뉴">'
      + '<button type="button" role="menuitem" data-kh="po-edit">' + (poEdit ? '꾸미기 끝' : '꾸미기') + '</button>';
    if (poEdit) {
      html += '<button type="button" role="menuitem" data-kh="po-tray-toggle">가구 서랍</button>'
        + '<button type="button" role="menuitem" data-kh="po-box-add">부서 박스 추가</button>'
        + '<button type="button" role="menuitem" data-kh="po-box-del"' + (poSelZone ? '' : ' disabled') + '>박스 지우기</button>';
    }
    html += '</div></div>';
    var wrap = document.createElement('div');
    wrap.innerHTML = html;
    var pop = wrap.firstChild;
    document.body.appendChild(pop);
    /* ≡ 버튼 바로 아래에 붙여요 */
    var btn = document.querySelector('.po-tools-btn');
    if (btn) {
      var r = btn.getBoundingClientRect();
      var card = pop.querySelector('.po-tools-card');
      if (card) {
        card.style.top = Math.round(Math.min(window.innerHeight - 180, r.bottom + 8)) + 'px';
        card.style.right = Math.round(Math.max(10, window.innerWidth - r.right)) + 'px';
      }
    }
  }

  function poAddBox() {
    K.openSheet({
      title: '부서 박스 추가',
      fields: [{ name: 'name', label: '이름', value: '새 구역', placeholder: '예) 스터디룸' }],
      onSubmit: function (v) {
        var o = poStoreNow();
        if (!Array.isArray(o.boxAdd)) o.boxAdd = [];
        var n = o.boxAdd.length;
        var id = 'bz-' + Date.now().toString(36);
        o.boxAdd.push({
          id: id,
          name: String(v.name || '').trim().slice(0, 12) || '새 구역',
          color: PO_BOX_COLORS[n % PO_BOX_COLORS.length],
          x0: 8 + (n % 2) * 26, y0: 66, x1: 32 + (n % 2) * 26, y1: 88
        });
        poSelZone = id;
        saveH();
        poPaintFloor();
      }
    });
  }
  function poDelBoxNow(key) {
    var o = poStoreNow();
    var boxIds = [key];
    try {
      var z = poZones(poWing());
      if (z.addId[key] && z.addId[key] !== key) boxIds.push(z.addId[key]);
    } catch (e) { /* 무시 */ }
    var isAdd = (o.boxAdd || []).some(function (b) { return b && boxIds.indexOf(b.id) >= 0; });
    if (isAdd) {
      o.boxAdd = o.boxAdd.filter(function (b) { return !b || boxIds.indexOf(b.id) < 0; });
    } else {
      if (!Array.isArray(o.boxDel)) o.boxDel = [];
      if (o.boxDel.indexOf(key) < 0) o.boxDel.push(key);
    }
    poSelZone = '';
    saveH();
    poPaintFloor();
  }
  function poDelBox() {
    if (!poSelZone) { K.toast('지울 박스를 먼저 눌러 주세요'); return; }
    var key = poSelZone;
    K.askConfirm({
      text: '이 박스를 지울까요?',
      ok: '지우기', cancel: '취소', ico: '🗑',
      onOk: function () { poDelBoxNow(key); }
    });
  }

  /* 박스 모서리를 끌어 크기를 바꿔요 */
  var poZoneDrag = null;
  document.addEventListener('pointerdown', function (e) {
    var h = e.target.closest ? e.target.closest('.po-res') : null;
    if (!h) return;
    var floor = document.getElementById('po-floor');
    if (!floor) return;
    e.preventDefault();
    e.stopPropagation();
    var key = h.getAttribute('data-zone');
    var z = poZoneRect(key);
    if (!z) return;
    poZoneDrag = {
      key: key, corner: String(h.getAttribute('data-corner') || 'se'),
      r: floor.getBoundingClientRect(),
      z: { x0: z.x0, y0: z.y0, x1: z.x1, y1: z.y1 },
      el: floor.querySelector('.po-zone[data-zone="' + key + '"]')
    };
    poSelZone = key;
  });
  document.addEventListener('pointermove', function (e) {
    if (!poZoneDrag) return;
    var d = poZoneDrag;
    var x = Math.max(0, Math.min(100, (e.clientX - d.r.left) / d.r.width * 100));
    var y = Math.max(0, Math.min(100, (e.clientY - d.r.top) / d.r.height * 100));
    if (d.corner.indexOf('w') >= 0) d.z.x0 = Math.min(x, d.z.x1 - 6);
    if (d.corner.indexOf('e') >= 0) d.z.x1 = Math.max(x, d.z.x0 + 6);
    if (d.corner.indexOf('n') >= 0) d.z.y0 = Math.min(y, d.z.y1 - 4);
    if (d.corner.indexOf('s') >= 0) d.z.y1 = Math.max(y, d.z.y0 + 4);
    if (d.el) {
      d.el.style.left = d.z.x0.toFixed(2) + '%';
      d.el.style.top = d.z.y0.toFixed(2) + '%';
      d.el.style.width = (d.z.x1 - d.z.x0).toFixed(2) + '%';
      d.el.style.height = (d.z.y1 - d.z.y0).toFixed(2) + '%';
    }
  }, { passive: true });
  document.addEventListener('pointerup', function () {
    if (!poZoneDrag) return;
    var d = poZoneDrag;
    poZoneDrag = null;
    poSaveRect(d.key, d.z);
    poPaintFloor();
  });
  document.addEventListener('pointercancel', function () {
    if (!poZoneDrag) return;
    poZoneDrag = null;
    poPaintFloor();
  });

  /* 박스를 끌어 옮겨요 — 꾸미기에서 구역 자체를 이동 */
  var poZoneMove = null;
  document.addEventListener('pointerdown', function (e) {
    if (!poEdit) return;
    if (!e.target.closest) return;
    if (e.target.closest('.po-res') || e.target.closest('.po-del') || e.target.closest('.po-rs')) return;
    var zEl = e.target.closest('.po-zone');
    if (!zEl) return;
    var floor = document.getElementById('po-floor');
    if (!floor) return;
    var key = zEl.getAttribute('data-zone');
    var z = poZoneRect(key);
    if (!z) return;
    poZoneMove = {
      key: key, el: zEl, r: floor.getBoundingClientRect(),
      x0: e.clientX, y0: e.clientY, moved: false,
      z: { x0: z.x0, y0: z.y0, x1: z.x1, y1: z.y1 }
    };
  });
  document.addEventListener('pointermove', function (e) {
    if (!poZoneMove) return;
    var d = poZoneMove;
    var dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    d.moved = true;
    var px = dx / d.r.width * 100, py = dy / d.r.height * 100;
    var w = d.z.x1 - d.z.x0, h = d.z.y1 - d.z.y0;
    var nx = Math.max(0, Math.min(100 - w, d.z.x0 + px));
    var ny = Math.max(12, Math.min(100 - h, d.z.y0 + py));
    d.el.style.left = nx.toFixed(2) + '%';
    d.el.style.top = ny.toFixed(2) + '%';
    d.now = { x0: nx, x1: nx + w, y0: ny, y1: ny + h };
  }, { passive: true });
  function poZoneMoveEnd() {
    if (!poZoneMove) return;
    var d = poZoneMove;
    poZoneMove = null;
    if (d.moved && d.now) {
      poSelZone = d.key;
      poSaveRect(d.key, d.now);
      poPaintFloor();
    }
  }
  document.addEventListener('pointerup', poZoneMoveEnd);
  document.addEventListener('pointercancel', poZoneMoveEnd);

  /* 가구 크기 — ⤡ 손잡이를 끌어 키우고 줄여요 */
  var poFurnRes = null;
  document.addEventListener('pointerdown', function (e) {
    if (!poEdit) return;
    var h = e.target.closest ? e.target.closest('.po-rs') : null;
    if (!h) return;
    var floor = document.getElementById('po-floor');
    if (!floor) return;
    e.preventDefault();
    e.stopPropagation();
    var id = h.getAttribute('data-id');
    var el = h.closest('.po-furn');
    var f = null;
    poStoreFurn(poWing()).furn.forEach(function (x) { if (x.id === id) f = x; });
    if (!el || !f) return;
    poFurnRes = {
      id: id, el: el, f: f, r: floor.getBoundingClientRect(),
      x0: e.clientX, s0: poFurnScale(f)
    };
  });
  document.addEventListener('pointermove', function (e) {
    if (!poFurnRes) return;
    var d = poFurnRes;
    var dx = (e.clientX - d.x0) / Math.max(40, d.r.width) * 100;
    var s = Math.max(0.45, Math.min(2.6, d.s0 + dx / Math.max(4, (PO_TYPES[d.f.type] || PO_TYPES.desk).w)));
    d.now = s;
    var w = (PO_TYPES[d.f.type] || PO_TYPES.desk).w * s;
    d.el.style.setProperty('--w', w.toFixed(2) + '%');
  }, { passive: true });
  function poFurnResEnd() {
    if (!poFurnRes) return;
    var d = poFurnRes;
    poFurnRes = null;
    if (d.now) {
      d.f.s = Math.round(d.now * 100) / 100;
      saveH();
    }
    poPaintFloor();
  }
  document.addEventListener('pointerup', poFurnResEnd);
  document.addEventListener('pointercancel', poFurnResEnd);

  /* 꾸미기 중에 박스를 누르면 골라져요 (그 박스만 지우기 버튼이 열려요) */
  document.addEventListener('click', function (e) {
    if (!poEdit) return;
    if (poZonePressAt && Date.now() - poZonePressAt < 700) { poZonePressAt = 0; return; }
    if (e.target.closest && e.target.closest('.po-res')) return;
    var z = e.target.closest ? e.target.closest('.po-zone') : null;
    if (!z) return;
    var key = z.getAttribute('data-zone');
    if (!key) return;
    poSelZone = (poSelZone === key ? '' : key);
    poPaintFloor();
  });

  /* ---------------------------------------------------------
     15. 케로홀딩스 화면 그리기
  --------------------------------------------------------- */
  function holdingHtml() {
    poStoreNow();
    var html = '<div id="holding-root" class="kh-root po-root">';
    /* 2026-12-15 — 보고서(일간·월간·년간) 칸은 없앴어요. 부서장 보고는 케톡 개인톡으로 와요. */
    html += '</div>';
    return html;
  }

  function renderHoldingRoom(room) {
    var body = document.getElementById('room-custom-body');
    if (!body) return;
    if (room && room.name) {
      var titleEl = document.getElementById('room-custom-title');
      if (titleEl) titleEl.textContent = room.name;
    }
    ensureReports();
    poEdit = false;
    body.innerHTML = holdingHtml();
    try { if (K.paintRoomTools) K.paintRoomTools(); } catch (e) { /* 무시 */ }
  }

  function rerenderHolding() {
    var id = K.currentRoom();
    var d = K.diyState();
    var room = null;
    d.customRooms.forEach(function (r) { if (r.id === id) room = r; });
    if (room && K.isHoldingName(room.name)) renderHoldingRoom(room);
  }

  /* ---------------------------------------------------------
     16. 케톡 — 친구 · 채팅
  --------------------------------------------------------- */
  /* 케톡은 📱 버튼으로 여는 오버레이 한 곳에만 그려요 (고정 케톡 칸은 없앴어요) */
  function talkBodyEl() {
    return document.getElementById('briefing-body');
  }
  var talkTab = 'chats';
  var talkScreen = 'friends';
  var chatFilter = 'dm';
  var openKey = '';
  var drafts = {};
  var chatListScroll = 0;

  function dmKeys() { return allCodes().map(function (c) { return 'b:' + c; }); }
  function groupKeyByName(name) {
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].name === name) return GROUPS[i].key;
    return '';
  }

  function friendsHtml() {
    ensureDeptMembers();
    var html = '<div class="kh-talk-head"><b>친구 ' + allCodes().length + '</b>'
      + '<span class="kh-head-btns">'
      + '<button type="button" class="kh-head-b" data-kh="staff-add" aria-label="사원 추가" title="사원 추가">＋</button>'
      + '<button type="button" class="kh-head-b' + (friendDragMode ? ' on' : '') + '" data-kh="friends-edit" aria-label="친구 순서 변경" title="순서 변경"' + (friendDragMode ? ' aria-pressed="true"' : '') + '>···</button>'
      + '</span></div>';
    html += '<div class="kh-friends' + (friendDragMode ? ' editing' : '') + '">';
    deptOrderOf().forEach(function (dept) {
      if (!DEPT_MEMBERS[dept]) return;
      var members = botOrderOf(dept);
      /* 사원이 없는 부서 머리는 그리지 않아요 (빈 WORK 묶음이 남지 않게) */
      if (!members.length) return;
      html += '<div class="kh-fdept" data-botdept="' + esc(dept) + '"><b>' + esc(deptName(dept)) + '</b>'
        + (friendDragMode ? '<span class="kh-fdept-mv">'
          + '<button type="button" data-kh="dept-up" data-dept="' + esc(dept) + '" aria-label="' + esc(deptName(dept)) + ' 위로">▲</button>'
          + '<button type="button" data-kh="dept-down" data-dept="' + esc(dept) + '" aria-label="' + esc(deptName(dept)) + ' 아래로">▼</button>'
          + '</span>' : '')
        + '</div>';
      members.forEach(function (code) {
        var un = unreadOf('b:' + code);
        html += '<div class="kh-frow" data-bot="' + code + '">'
          + '<button type="button" class="kh-frow-main" data-kh="open-chat" data-key="b:' + esc(code) + '" title="' + esc(botName(code) + ' · 누르면 채팅') + '">'
          + avatar(code, 38)
          + '<span class="kh-frow-body"><b>' + esc(botName(code)) + '</b><em>' + esc(lastPreviewOf('b:' + code)) + '</em></span>'
          + (un ? '<span class="kh-unread">' + un + '</span>' : '')
          + '</button>'
          + '<button type="button" class="kh-frow-e" data-kh="friend-edit" data-bot="' + esc(code) + '" aria-label="' + esc(botName(code)) + ' 수정">✎</button>'
          + '</div>';
      });
    });
    html += '</div>';
    return html;
  }

  /* 친구 순서 — 지금 화면의 부서별 차례를 그대로 저장해요 */
  function saveFriendOrder() {
    var box = document.querySelector('.kh-friends');
    if (!box) return;
    var h = H();
    if (!h.botOrder || typeof h.botOrder !== 'object') h.botOrder = {};
    var dept = '';
    var map = {};
    var dorder = [];
    Array.prototype.forEach.call(box.children, function (el) {
      if (!el.classList) return;
      if (el.classList.contains('kh-fdept')) {
        dept = el.getAttribute('data-botdept') || '';
        if (dept && dorder.indexOf(dept) < 0) dorder.push(dept);
        if (dept && !map[dept]) map[dept] = [];
        return;
      }
      var code = el.getAttribute ? el.getAttribute('data-bot') : '';
      if (!dept || !code) return;
      if (!map[dept]) map[dept] = [];
      map[dept].push(code);
    });
    /* 부서 차례도 화면에서 본 차례로 저장해요 */
    if (dorder.length) {
      deptOrderOf().forEach(function (k) { if (dorder.indexOf(k) < 0) dorder.push(k); });
      h.deptOrder = dorder;
    }
    Object.keys(map).forEach(function (k) {
      var rest = (DEPT_MEMBERS[k] || []).filter(function (c) { return map[k].indexOf(c) < 0; });
      h.botOrder[k] = map[k].concat(rest);
    });
    saveH();
    if (K.saveLayout) K.saveLayout();
  }
  function frowDept(row) {
    var el = row ? row.previousElementSibling : null;
    while (el && !(el.classList && el.classList.contains('kh-fdept'))) el = el.previousElementSibling;
    return el ? String(el.getAttribute('data-botdept') || '') : '';
  }

  /* 사원 추가 · 뻘기 — 케톡 친구 목록과 픽셀룸에서 같이 씨요 */
  function openStaffAdd() {
    var depts = DEPT_ORDER.filter(function (k) { return !!DEPTS[k]; });
    var wing = poWing();
    var firstDept = wing === 'house' ? 'beauty' : 'work';
    K.openSheet({
      title: '사원 추가',
      fields: [
        { name: 'name', label: '이름', value: '', placeholder: '예) 글빛이' },
        {
          name: 'dept', label: '부서', type: 'select', value: firstDept,
          options: depts.map(function (k) { return { value: k, label: deptName(k) }; })
        },
        { name: 'role', label: '맡은 업무', value: '', placeholder: '예) 사진 → 텍스트 변환' }
      ],
      onSubmit: function (v) {
        var nm = String(v.name || '').replace(/\s+/g, ' ').trim().slice(0, 12);
        if (!nm) { K.toast('이름을 적어 주세요'); openStaffAdd(); return; }
        var dept = DEPTS[v.dept] ? v.dept : 'work';
        var rank = '';
        var role = String(v.role || '').replace(/\s+/g, ' ').trim().slice(0, 30);
        var code = 'U' + Date.now().toString(36).toUpperCase().slice(-5);
        while (BOT_META[code] || customBots()[code]) code = 'U' + (Date.now() + Math.floor(Math.random() * 999)).toString(36).toUpperCase().slice(-5);
        var d = K.diyState();
        if (!d.customBots || typeof d.customBots !== 'object') d.customBots = {};
        d.customBots[code] = { name: nm, base: '#dce8f8', dept: dept, rank: rank, role: role || '새 사원' };
        if (!d.botDepts || typeof d.botDepts !== 'object') d.botDepts = {};
        d.botDepts[code] = dept;
        if (!d.botRanks || typeof d.botRanks !== 'object') d.botRanks = {};
        d.botRanks[code] = rank;
        if (role) {
          if (!d.botRoles || typeof d.botRoles !== 'object') d.botRoles = {};
          d.botRoles[code] = role;
        }
        if (d.botGone && d.botGone[code]) delete d.botGone[code];
        if (d.deletedBots && d.deletedBots[code]) delete d.deletedBots[code];
        if (!d.botWings || typeof d.botWings !== 'object') d.botWings = {};
        d.botWings[code] = wing;
        deptMemberSig = '';
        saveH();
        K.toast(nm + ' 사원을 채었어요');
        renderTalk();
        poPaintFloor();
      }
    });
  }
  function removeStaff(code) {
    if (!code) return;
    var d = K.diyState();
    if (!d.botGone || typeof d.botGone !== 'object') d.botGone = {};
    if (!d.deletedBots || typeof d.deletedBots !== 'object') d.deletedBots = {};
    d.botGone[code] = 1;
    d.deletedBots[code] = 1;
    /* 이 사원이 WORK 단계 담당으로 적혀 있었다면 비워서 다른 사원으로 채워요 */
    var w = workDesk();
    Object.keys(w.stageStaff || {}).forEach(function (k) { if (w.stageStaff[k] === code) delete w.stageStaff[k]; });
    deptMemberSig = '';
    saveH();
    if (K.saveLayout) K.saveLayout();
    sheetClose();
    K.toast(botName(code) + ' 사원을 뻐어요');
    renderTalk();
    poPaintFloor();
  }

  /* 친구 목록과 똑같은 차례 — 부서 차례 × 그 부서에서 정한 친구 차례 */
  function friendOrderKeys() {
    ensureDeptMembers();
    var out = [];
    deptOrderOf().forEach(function (dept) {
      if (!DEPT_MEMBERS[dept] || !DEPT_MEMBERS[dept].length) return;
      botOrderOf(dept).forEach(function (code) { if (code) out.push('b:' + code); });
    });
    allCodes().forEach(function (c) { if (out.indexOf('b:' + c) < 0) out.push('b:' + c); });
    return out;
  }
  function chatRowsHtml() {
    var rows = [];
    friendOrderKeys().forEach(function (key) {
      var code = key.slice(2);
      rows.push({ key: key, name: botName(code), code: code, last: lastMsgOf(key), role: botRoleText(code) });
    });
    var html = '<div class="kh-chat-list">';
    rows.forEach(function (r) {
      var un = unreadOf(r.key);
      var prev = r.last ? ((r.last.who === 'me' ? '나: ' : '') + preview(r.last.text)) : r.role;
      html += '<button type="button" class="kh-crow" data-kh="open-chat" data-key="' + esc(r.key) + '">';
      if (r.code) html += avatar(r.code, 42);
      else html += '<span class="kh-gicon">' + esc(r.icon) + '</span>';
      html += '<span class="kh-crow-body"><b>' + esc(r.name) + '</b><em>' + esc(prev) + '</em></span>';
      if (un) html += '<span class="kh-unread">' + un + '</span>';
      else if (r.last) html += '<span class="kh-time">' + hm(r.last.at) + '</span>';
      html += '</button>';
    });
    html += '</div>';
    return html;
  }

  function chatsHtml() {
    var html = '<div class="kh-talk-head"><b>채팅</b><span>' + unreadTotal() + '</span></div>';
    html += chatRowsHtml();
    return html;
  }

  function voteHtml() {
    var h = H();
    var v = h.votes;
    var html = '<div class="kh-vote-card">';
    if (!v) {
      html += '<div class="kh-vote-empty">아직 안건이 없어요</div>';
      html += '</div>';
      return html;
    }
    var shown = v.items.slice(0, num(v.shown));
    var yes = shown.filter(function (i) { return i.vote === '찬성'; }).length;
    var hold = shown.filter(function (i) { return i.vote === '보류'; }).length;
    var no = shown.filter(function (i) { return i.vote === '반대'; }).length;
    var total = Math.max(1, shown.length);
    html += '<div class="kh-vote-topic">' + esc(v.topic) + '</div>';
    html += '<div class="kh-vote-bar"><i class="y" style="width:' + (yes / total * 100) + '%"></i><i class="h" style="width:' + (hold / total * 100) + '%"></i><i class="n" style="width:' + (no / total * 100) + '%"></i></div>';
    html += '<div class="kh-vote-counts"><span class="y">찬성 <b>' + yes + '</b></span><span class="h">보류 <b>' + hold + '</b></span><span class="n">반대 <b>' + no + '</b></span><span class="kh-sub">' + shown.length + '/' + v.items.length + '</span></div>';
    html += '<div class="kh-vote-list">';
    shown.forEach(function (it) {
      html += '<div class="kh-vote-row"><b>' + esc(botName(it.code)) + '</b>'
        + '<i class="' + (it.vote === '찬성' ? 'y' : it.vote === '반대' ? 'n' : 'h') + '">' + esc(it.vote) + '</i>'
        + '<span>' + esc(it.text) + '</span></div>';
    });
    html += '</div></div>';
    return html;
  }

  function paintVote() {
    var el = document.getElementById('kh-vote');
    if (el) el.innerHTML = voteHtml();
  }

  function chatScreenHtml(key) {
    var isGroup = false;   /* 개인톡만 */
    var code = key.slice(2);
    var name = chatName(key);
    var html = '<div class="kh-chat-screen">';
    html += '<div class="kh-chat-top">'
      + '<button type="button" class="kh-back" data-kh="talk-back" aria-label="뒤로">‹</button>';
    if (code) html += avatar(code, 32);
    html += '<div class="kh-chat-top-body"><b>' + esc(name) + '</b><em>' + esc(chatRole(key)) + '</em></div></div>';
    /* 오류 감시 인턴 — 지금 상태와 최근 오류 지우기 */
    if (code === 'BUG') {
      var bt = bugTodayCount();
      var bl = bugStore();
      html += '<div class="kh-bugbar"><b>' + (bt ? ('오늘 오류 ' + bt + '건') : '오늘 0건 · 이상 없음') + '</b>'
        + '<span>' + (bl.lastAt ? ('마지막 보고 ' + hm(bl.lastAt)) : '화면·저장·동기화를 지켜보는 중') + '</span>'
        + '<button type="button" data-kh="bug-clear">최근 오류 지우기</button></div>';
    }
    html += '<div class="kh-msgs" id="kh-msgs">';
    var chat = chatOf(key, false);
    if (!chat.length) html += '<div class="kh-msgs-empty">' + (code === 'BUG' ? '아직 보고된 오류가 없어요 · 이상 없음' : '아직 대화가 없어요') + '</div>';
    /* 카톡처럼 날짜가 바뀔 때마다 가운데에 날짜 구분선을 넣어요 */
    var prevDayKey = '';
    chat.forEach(function (m) {
      var dk = msgDayKey(m);
      if (dk && dk !== prevDayKey) { html += dateBarHtml(dk); prevDayKey = dk; }
      html += msgHtml(m, key);
    });
    html += '</div>';
    html += '<form class="kh-send" data-kh-form="talk" data-key="' + esc(key) + '">'
      + '<textarea name="text" rows="1" maxlength="1200" data-kh-draft="' + esc(key) + '" placeholder="메시지" aria-label="메시지">' + esc(drafts[key] || '') + '</textarea>'
      + (key.indexOf('b:') === 0 && K.aiOn()
        ? '<button type="button" class="kh-send-ai" data-kh="ai-ask" data-key="' + esc(key) + '" aria-label="이 직원이 고른 AI에게 묻기" title="이 직원이 고른 AI에게 묻기">🤖</button>'
        : '')
      + '<button type="submit">전송</button></form>';
    html += '</div>';
    return html;
  }

  /* 메시지가 언제 왔는지 — at(ms) 말고 예전에 적힌 ts·date도 같이 읽어요 */
  function msgAtMs(m) {
    if (!m) return 0;
    var v = num(m.at) || num(m.ts);
    if (v > 0) return v;
    var raw = String(m.date || m.at || '');
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      var p = raw.split('-');
      var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
      if (!isNaN(d.getTime())) return d.getTime();
    }
    return 0;
  }
  function msgDayKey(m) {
    var v = msgAtMs(m);
    return v ? K.dayKey(new Date(v)) : '';
  }
  /* '오후 9:56' — 카톡처럼 오전/오후로 보여 줘요 */
  function clockText(ms) {
    var d = new Date(Number(ms) || nowMs());
    var h = d.getHours();
    var hh = h % 12;
    if (hh === 0) hh = 12;
    return (h < 12 ? '오전' : '오후') + ' ' + hh + ':' + K.pad2(d.getMinutes());
  }
  /* 가운데 날짜 구분선 — '2026년 12월 4일 금요일' */
  function dateBarHtml(key) {
    var label = Number(key.slice(0, 4)) + '년 ' + Number(key.slice(5, 7)) + '월 ' + Number(key.slice(8, 10)) + '일 ' + weekdayOf(key) + '요일';
    return '<div class="kh-datebar"><span>' + esc(label) + '</span></div>';
  }

  function msgHtml(m, key) {
    if (!m) return '';
    var tm = msgAtMs(m);
    var timeTag = tm ? '<em class="kh-m-time">' + esc(clockText(tm)) + '</em>' : '';
    if (m.who === 'me') {
      var pic = m.img ? '<img src="' + esc(m.img) + '" alt="">' : '';
      return '<div class="kh-m me">' + timeTag + '<div class="kh-mb me">' + pic + (m.text ? linkify(m.text) : '') + '</div></div>';
    }
    if (m.who === 'sys') {
      return '<div class="kh-m sys"><span>' + esc(m.text) + '</span></div>';
    }
    var isGroup = key.indexOf('g:') === 0;
    var acts = (Array.isArray(m.actions) && m.actions.length)
      ? '<div class="kh-acts">' + m.actions.map(function (a) {
        return '<button type="button" data-kh="cosmo-act" data-key="' + esc(key) + '" data-msg="' + esc(m.id) + '" data-mode="' + esc(a.id) + '">' + esc(a.label) + '</button>';
      }).join('') + '</div>'
      : '';
    return '<div class="kh-m bot">' + avatar(m.code, 28)
      + '<div class="kh-m-side">' + (isGroup ? '<em class="kh-m-name">' + esc(botName(m.code)) + '</em>' : '')
      + '<div class="kh-mb bot">' + linkify(briefHeadless(m.text)) + '</div>' + acts + '</div>' + timeTag + '</div>';
  }

  function talkFolderTabsHtml() {
    var onF = talkScreen !== 'titles';
    return '<div class="kh-ftabs" role="tablist" aria-label="케톡">'
      + '<button type="button" class="kh-ftab' + (onF ? ' on' : '') + '" data-kh="talk-tab" data-tab="friends" role="tab" aria-selected="' + (onF ? 'true' : 'false') + '">친구</button>'
      + '<button type="button" class="kh-ftab' + (!onF ? ' on' : '') + '" data-kh="talk-tab" data-tab="titles" role="tab" aria-selected="' + (!onF ? 'true' : 'false') + '">칭호</button>'
      + '</div>';
  }

  function talkHtml() {
    if (openKey) return chatScreenHtml(openKey);
    /* 상단 폴더형 친구 | 칭호 탭 — 친구창은 그대로, 칭호는 진열장으로 교체 */
    if (talkScreen === 'titles') {
      return talkFolderTabsHtml() + '<div class="kh-titles">' + (K.titlesHtml ? K.titlesHtml() : '') + '</div>';
    }
    return talkFolderTabsHtml() + friendsHtml();
  }

  function scrollMsgs() {
    var el = document.getElementById('kh-msgs');
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }

  /* 케톡 스크롤 — 화면을 다시 그려도 보던 자리를 그대로 (맨 위로 튀지 않게) */
  var talkScrollPos = { msg: 0, friends: 0, chats: 0 };
  function talkScrollEl() {
    var body = talkBodyEl();
    if (!body) return null;
    if (openKey) return body.querySelector('.kh-msgs');
    return body.querySelector('.kh-friends') || body.querySelector('.kh-chat-list') || body.querySelector('.kh-titles');
  }
  function talkScrollKind(el) {
    if (!el || !el.classList) return '';
    if (el.classList.contains('kh-msgs')) return 'msg';
    if (el.classList.contains('kh-friends')) return 'friends';
    if (el.classList.contains('kh-chat-list')) return 'chats';
    if (el.classList.contains('kh-titles')) return 'titles';
    return '';
  }

  function renderTalk() {
    var body = talkBodyEl();
    if (!body) return;
    var title = document.getElementById('briefing-title');
    if (title) title.textContent = '케톡';
    var kicker = document.querySelector('#briefing .briefing-kicker');
    if (kicker) kicker.textContent = 'KERO TALK';
    ensureReports();
    ensureProactive();
    ensureDailyTip();
    ensureConsPing();
    ensureTrendPing();
    ensureMonthly();
    ensureTeamTalk();
    var t = K.todayKey();
    var reps = H().reports[t] || {};
    REPORT_DEPTS.forEach(function (d) { if (reps[d]) pushDailyGroup(d, reps[d]); });
    /* 다시 그리기 전에 보던 스크롤 자리를 기억해 둬요 */
    var beforeEl = talkScrollEl();
    var beforeKind = talkScrollKind(beforeEl);
    var beforeTop = beforeEl ? beforeEl.scrollTop : 0;
    var wasBottom = false;
    if (beforeKind) {
      talkScrollPos[beforeKind] = beforeTop;
      if (beforeKind === 'msg') {
        wasBottom = (beforeEl.scrollHeight - beforeTop - beforeEl.clientHeight) < 48;
      }
    }
    body.innerHTML = '<div class="kh-talk-root">'
      + (K.gardenPanelsHtml ? '<div class="kh-talk-panel">' + K.gardenPanelsHtml() + '</div>' : '')
      + talkHtml() + '</div>';
    var afterEl = talkScrollEl();
    var afterKind = talkScrollKind(afterEl);
    if (afterEl) {
      if (afterKind === 'msg') {
        /* 대화방은 새로 열 때·맨 아래를 보고 있을 때만 맨 아래로 */
        afterEl.scrollTop = (beforeKind === 'msg' && !wasBottom) ? talkScrollPos.msg : afterEl.scrollHeight;
      } else {
        afterEl.scrollTop = talkScrollPos[afterKind] || 0;
      }
    }
  }

  function openChat(key) {
    setOpenKey(key);
    clearUnread(key);
    renderTalk();
    /* 입력칸은 자동으로 잡지 않아요 — 화면을 열자마자 키패드가 올라오지 않게 */
  }

  /* 대화방을 열고 닫을 때 히스토리 칸을 같이 맞춰요 (뒤로가기가 방을 건드리지 않게) */
  function setOpenKey(k, opts) {
    var was = openKey;
    openKey = k;
    if (!was && k) {
      if (K.talkLayerPush) K.talkLayerPush();
    } else if (was && !k) {
      if (!(opts && opts.noHistory) && K.talkLayerDrop) K.talkLayerDrop();
    }
  }

  function groupReply(key, text) {
    if (key === GROUP_KEYS.vote) {
      startVote(text);
      return [];
    }
    if (key === GROUP_KEYS.company) return companyReply(text);
    var dept = deptOfGroupKey(key);
    if (dept) return deptReply(dept, text);
    if (key === GROUP_KEYS.monthly) {
      var mLead = teamLead('finance') || allStaff()[0] || '';
      if (!mLead) return [];
      return [{ code: mLead, text: '[이번 달 다시 계산]\n' + monthlyLines().map(function (l) { return '· ' + l; }).join('\n') }];
    }
    var rLead = teamLead('office') || teamLead('intern') || '';
    if (!rLead) return [];
    return [{ code: rLead, text: '오늘 일간 보고는 위에 정리해 두었어요. ' + nightBrief() }];
  }

  /* ---------------------------------------------------------
     14-1. 반짝이(워크부팀장) 개인톡 — 체험단·협찬 글을 보내면 워크 리스트로 등록
     · "올리브영 수분크림 / 리뉴엣 / 35000 / 12-10 / 인스타 / 가이드라인: ..." 같은 글을 읽어요
  --------------------------------------------------------- */
  /* 글 안에서 이름이 통째로 들어 있는 자리 — 앞뒤가 띄어쓰기·구분자일 때만 */
  function platHit(work, name) {
    var t = String(work), n = String(name);
    var i = t.indexOf(n);
    while (i >= 0) {
      var before = i === 0 ? ' ' : t.charAt(i - 1);
      var after = t.charAt(i + n.length) || ' ';
      if (/[\s\[\/,·|]/.test(before) && /[\s\]\/,·|]/.test(after)) return i;
      i = t.indexOf(n, i + 1);
    }
    return -1;
  }

  /* 12-10 · 2026-12-10 · 12월 10일 → 2026-12-10 (반년 넘게 지난 날짜면 내년) */
  function pasteDateKey(s) {
    var t = String(s || '').trim();
    var m = t.match(/^(20\d{2})\s*[-.\/년]\s*(\d{1,2})\s*[-.\/월]\s*(\d{1,2})\s*일?$/);
    if (!m) m = t.match(/^(\d{1,2})\s*[-.\/]\s*(\d{1,2})$/);
    if (!m) m = t.match(/^(\d{1,2})\s*월\s*(\d{1,2})\s*일?$/);
    if (!m) return '';
    var y, mo, da;
    if (m.length === 4) { y = Number(m[1]); mo = Number(m[2]); da = Number(m[3]); }
    else { y = Number(K.todayKey().slice(0, 4)); mo = Number(m[1]); da = Number(m[2]); }
    if (!(mo >= 1 && mo <= 12 && da >= 1 && da <= 31)) return '';
    var key = K.dayKey(new Date(y, mo - 1, da));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return '';
    if (m.length === 3 && K.diffDays(K.todayKey(), key) < -180) {
      key = K.dayKey(new Date(y + 1, mo - 1, da));
    }
    return key;
  }

  /* 붙여넣은 글 → 리스트 항목 (읽을 게 없으면 null) */
  function parseWorkPaste(raw) {
    var text = String(raw || '').replace(/\r/g, '').trim();
    if (!text || text.length < 4) return null;
    if (/[?？]/.test(text)) return null;

    /* 가이드라인 — 뒤에 오는 글은 통째로 메모 */
    var guide = '';
    var gm = text.match(/(?:가이드라인|가이드|유의사항|주의사항|조건)\s*[:：]\s*([\s\S]*)$/);
    if (gm) {
      guide = String(gm[1] || '').replace(/^[\s\/,·|]+/, '').trim();
      text = text.slice(0, gm.index);
    }

    var work = ' ' + text + ' ';
    var platform = '';
    var pm = work.match(/플랫폼\s*[:：]\s*([^\n\/,·|]+)/);
    if (pm) { platform = String(pm[1]).replace(/\s+/g, ' ').trim().slice(0, 14); work = work.replace(pm[0], ' '); }
    if (!platform) {
      var presets = (K.platformPresets ? K.platformPresets() : []) || [];
      for (var i = 0; i < presets.length; i++) {
        var at = platHit(work, presets[i]);
        if (at >= 0) { platform = presets[i]; work = work.slice(0, at) + ' ' + work.slice(at + presets[i].length); break; }
      }
    }

    var insta = false;
    if (/인스타|인스타그램|instagram|릴스/i.test(work)) {
      insta = true;
      work = work.replace(/\s*(?:인스타그램|인스타|instagram|릴스)\s*/ig, ' ');
    }

    /* 12/10 처럼 슬래시로 쓴 날짜는 구분자로 자르기 전에 12-10 으로 바꿔 둬요 */
    work = work.replace(/(^|[^\d])(\d{1,2})\s*\/\s*(\d{1,2})(?!\d)/g, '$1$2-$3');

    /* 한 덩어리씩 — 날짜·금액은 따로 떼고 나머지는 이름으로 모아요 */
    var due = '';
    var amount = 0;
    var guideParts = [];
    var titleParts = [];
    work.split(/[\n\/|·]+|,(?!\d)/).forEach(function (seg) {
      var t = String(seg).replace(/\s+/g, ' ').trim();
      if (!t) return;
      var mk;
      if ((mk = t.match(/^(?:가이드라인|가이드|유의사항|주의사항|조건)\s*[:：]?\s*([\s\S]*)$/))) { guideParts.push(mk[1].trim()); return; }
      if ((mk = t.match(/^(?:브랜드|제품|물품|상품)\s*[:：]\s*(.+)$/))) { titleParts.push(mk[1].trim()); return; }
      if ((mk = t.match(/^(?:날짜|기한|마감일?|게시일|마감기한)\s*[:：]?\s*(.+)$/))) {
        var k1 = pasteDateKey(mk[1]) || pasteDateKey(mk[1].replace(/\s*(?:마감|까지|일)\s*$/, ''));
        if (k1) { due = k1; return; }
      }
      if ((mk = t.match(/^(?:금액|단가|원고료|비용)\s*[:：]?\s*(.+)$/))) {
        var a1 = K.workAmountValue ? K.workAmountValue(mk[1]) : 0;
        if (a1) { amount = a1; return; }
      }
      var kSeg = pasteDateKey(t);
      if (kSeg) { due = kSeg; return; }
      if (/\d/.test(t) && /^[\d,.\s]*(?:만\s*원|만원|원)?$/.test(t)) {
        var a2 = K.workAmountValue ? K.workAmountValue(t) : 0;
        if (a2 >= 100) { amount = a2; return; }
      }
      titleParts.push(t);
    });

    /* 이름 한 덩어리에 붙은 날짜·금액은 뒤에서 떼어 내요 */
    if (!due) {
      for (var j = 0; j < titleParts.length; j++) {
        var dm = titleParts[j].match(/(20\d{2})\s*[-.\/년]\s*(\d{1,2})\s*[-.\/월]\s*(\d{1,2})\s*일?\s*$/)
          || titleParts[j].match(/(\d{1,2})\s*[-.\/]\s*(\d{1,2})\s*(?:일|까지|마감)?\s*$/);
        if (!dm) continue;
        var dkJ = pasteDateKey(dm[0].replace(/\s*(?:일|까지|마감)\s*$/, '').trim());
        if (!dkJ) continue;
        due = dkJ;
        titleParts[j] = titleParts[j].slice(0, dm.index).trim();
        break;
      }
    }
    if (!amount) {
      for (var k2 = 0; k2 < titleParts.length; k2++) {
        var am = titleParts[k2].match(/(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?\s*만\s*원?|\d{3,7})\s*(만\s*원|만원|원)?\s*$/);
        if (!am) continue;
        var a3 = K.workAmountValue ? K.workAmountValue(am[0]) : 0;
        if (!a3) continue;
        amount = a3;
        titleParts[k2] = titleParts[k2].slice(0, am.index).trim();
        break;
      }
    }

    var title = titleParts.join(' ').replace(/\s+/g, ' ').trim();
    title = title.replace(/^(?:브랜드|제품|물품|상품)\s*[:：]\s*/i, '');
    if (title.length > 60) title = title.slice(0, 60);
    if (guideParts.length) guide = (guideParts.join(' ') + (guide ? ' ' + guide : '')).trim();
    if (!title || title.length < 2) return null;
    if (!amount && !due) return null;
    return { title: title, platform: platform, amount: amount, due: due, insta: insta, guideline: guide.slice(0, 2000) };
  }

  function addWorkFromPaste(p) {
    var st = K.state();
    if (!Array.isArray(st.workList)) st.workList = [];
    var item = {
      id: K.uid('wl-'),
      platform: p.platform,
      title: p.title,
      amount: p.amount,
      insta: !!p.insta,
      blog: !p.insta,
      guideline: p.guideline || '',
      text: K.workTextOf ? K.workTextOf({ platform: p.platform, title: p.title, amount: p.amount }) : p.title,
      due: p.due || '',
      done: false, checkedAt: '', created: Date.now()
    };
    st.workList.push(item);
    K.save();
    try { if (K.refreshHoldingReports) K.refreshHoldingReports(); } catch (e) { /* 무시 */ }
    return item;
  }

  function workPasteReply(item) {
    var lines = ['워크 리스트에 등록했어요'];
    lines.push('· ' + (item.platform ? '[' + item.platform + '] ' : '') + item.title
      + (item.amount ? ' · ' + won(item.amount) : ''));
    var sub = [];
    if (item.due) sub.push(K.md(item.due) + ' ' + ddayText(item.due));
    if (item.insta) sub.push('인스타');
    if (item.blog) sub.push('블로그');
    if (item.guideline) sub.push('가이드라인 저장');
    if (sub.length) lines.push('· ' + sub.join(' · '));
    return lines.join('\n');
  }

  function sendTalk(key, raw) {
    var text = String(raw || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (!text) return;
    drafts[key] = '';
    if (key === GROUP_KEYS.vote) {
      startVote(text);
      return;
    }
    pushMsg(key, { who: 'me', text: text });

    if (key.indexOf('b:') === 0) {
      var code = key.slice(2);
      /* 반짝이 — 보낸 글에서 브랜드·물품·플랫폼·금액·날짜·인스타·가이드라인을 뽑아 리스트에 올려요 */
      if (code === 'ESFP') {
        var paste = null;
        try { paste = parseWorkPaste(text); } catch (e) { paste = null; }
        if (paste) {
          var made = addWorkFromPaste(paste);
          pushMsg(key, { who: 'bot', code: code, text: workPasteReply(made) });
          saveH();
          renderTalk();
          return;
        }
      }
      if (code === 'COCO') {
        var cr = cosmoChatReply(text);
        pushMsg(key, { who: 'bot', code: code, text: cr.text, actions: cr.actions });
        saveH();
        renderTalk();
        return;
      }
      if (code === 'ISFP' && K.aiOn()) {
        var est = estimateMeal(text);
        var botMsg = pushMsg(key, { who: 'bot', code: code, text: '기록하고 있어요…' });
        saveH();
        renderTalk();
        askGeminiMeal(text, est, botMsg.id, key);
        return;
      }
      var reply = replyFor(code, text);
      /* 스크립트에 없는 말 — 이 비서봇이 고른 AI가 봇 말투로 답해요 */
      if (reply === genericBotReply(code) && K.aiOn()) {
        aiBotReply(code, key, text);
        return;
      }
      pushMsg(key, { who: 'bot', code: code, text: reply });
      saveH();
    } else {
      var replies = (groupReply(key, text) || []).map(function (r) {
        return Array.isArray(r) ? { code: r[0], text: r[1] } : r;
      }).filter(function (r) { return r && r.text; });
      if (!replies.length) { renderTalk(); return; }
      pushMsg(key, { who: 'bot', code: replies[0].code, text: replies[0].text });
      saveH();
      renderTalk();
      /* 여러 봇이 이어 말하듯 조금씩 띄워요 */
      replies.slice(1).forEach(function (r, i) {
        window.setTimeout(function () {
          if (!talkBodyEl()) return;
          pushMsg(key, { who: 'bot', code: r.code, text: r.text });
          saveH();
          if (openKey === key) renderTalk();
        }, 750 * (i + 1));
      });
      return;
    }
    renderTalk();
  }

  /* ---------------------------------------------------------
     17. 작은 창 — 부서 직원 · 이름 수정 · 프로필
  --------------------------------------------------------- */
  function sheetClose() {
    var el = document.querySelector('.kh-sheet-wrap');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function sheetOpen(html, wide) {
    sheetClose();
    var wrap = document.createElement('div');
    wrap.className = 'kh-sheet-wrap';
    wrap.innerHTML = '<div class="kh-sheet-bg" data-kh="sheet-close"></div>'
      + '<div class="kh-sheet' + (wide ? ' wide' : '') + '" role="dialog" aria-modal="true">'
      + '<div class="kh-sheet-grab" aria-hidden="true"></div>' + html + '</div>';
    document.body.appendChild(wrap);
    return wrap;
  }

  function openDeptPop(key) {
    var h = H();
    var isDept = !!(DEPTS[key] && (PO_DEPT_ZONES[poWing()] || []).indexOf(key) >= 0);
    var headName = isDept ? h.depts[key].name : poZoneLabel(key);
    var codes = isDept ? botKeys(key) : poMembersOf(key);
    var html = '<div class="kh-pop-head"><b>' + esc(headName) + '</b>'
      + '<em>' + codes.length + '명</em></div>';
    html += '<ul class="kh-pop-list">';
    codes.forEach(function (code) {
      html += '<li>' + avatar(code, 34)
        + '<div><b>' + esc(botName(code)) + '</b><span>' + esc(botRole(code)) + '</span></div>'
        + '<button type="button" class="kh-mini" data-kh="profile" data-bot="' + code + '">톡</button></li>';
    });
    html += '</ul>';
    html += '<div class="kh-pop-btns">'
      + (isDept
        ? '<button type="button" class="kh-pop-edit" data-kh="dept-edit" data-dept="' + key + '">수정</button>'
        : '<button type="button" class="kh-pop-edit" data-kh="po-zone-open-edit" data-zone="' + esc(key) + '">수정</button>')
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">닫기</button></div>';
    sheetOpen(html);
  }

  function openDeptEdit(key) {
    var h = H();
    var html = '<form data-kh-form="dept-edit" data-dept="' + key + '">';
    html += '<div class="kh-pop-head"><b>' + esc(DEPTS[key].zone) + ' 고치기</b></div>';
    html += '<label class="kh-field"><span>부서 이름</span><input type="text" name="dept" maxlength="12" value="' + esc(h.depts[key].name) + '"></label>';
    botKeys(key).forEach(function (code) {
      html += '<label class="kh-field"><span>' + esc(botRole(code)) + '</span><input type="text" name="n-' + code + '" maxlength="12" value="' + esc(botName(code)) + '"></label>';
    });
    html += '<div class="kh-pop-btns"><button type="submit" class="kh-pop-edit">저장</button>'
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">취소</button></div></form>';
    sheetOpen(html, true);
  }

  function openClearSheet(key) {
    var isGroup = key.indexOf('g:') === 0;
    var name = chatName(key);
    var html = '<div class="kh-pop-head"><b>' + esc(name) + '</b><em>' + (isGroup ? '그룹톡' : '개인톡') + '</em></div>'
      + '<div class="kh-pop-btns kh-clear-btns">'
      + '<button type="button" class="kh-pop-edit danger" data-kh="chat-clear" data-key="' + esc(key) + '">대화 내용 지우기</button>'
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">닫기</button>'
      + '</div>';
    sheetOpen(html);
  }

  function clearChat(key) {
    var h = H();
    h.chats[key] = [];
    h.unread[key] = 0;
    if (key === GROUP_KEYS.vote) h.votes = null;
    /* 회사·부서 단톡방은 지운 뒤 오늘 대화가 다시 올라오지 않게 오늘 날짜로 표시해 둬요 */
    if (key.indexOf('g:dept-') === 0 || key === GROUP_KEYS.company) {
      var k = key === GROUP_KEYS.company ? 'company' : key.slice(7);
      if (!h.talkSeed || typeof h.talkSeed !== 'object') h.talkSeed = {};
      h.talkSeed[k] = K.todayKey();
    }
    saveH();
    sheetClose();
    if (openKey === key) setOpenKey('', { noHistory: true });
    renderTalk();
    K.toast('대화 내용을 지웠어요');
  }

  /* 직원 수정창의 '대화 지우기' — 그 직원과의 케톡 기록만 비워요 (이름·외형·맡은 업무는 그대로) */
  function clearBotChat(code, opt) {
    if (!code) return;
    var key = 'b:' + code;
    var h = H();
    if (!h.chats || typeof h.chats !== 'object') h.chats = {};
    h.chats[key] = [];
    if (h.unread && typeof h.unread === 'object') delete h.unread[key];
    if (h.readAt && typeof h.readAt === 'object') delete h.readAt[key];
    saveH();
    if (!(opt && opt.keepSheet)) sheetClose();
    /* 지금 열어 둔 대화든 친구 목록이든 바로 빈 상태로 다시 그려요 */
    if (openKey === key) drafts[key] = '';
    renderTalk();
    paintVeroBadge();
    K.toast('대화를 지웠어요');
  }
  K.clearBotChat = clearBotChat;

  /* 친구 목록에서 직원 수정 — 이름 · 외형(동물 44종) · 부서 · AI를 한 번에 */
  var LOOK_COUNT = 44;
  var RANK_CHIPS = [];
  function deptChipsHtml(code) {
    var cur = botDept(code);
    return DEPT_ORDER.map(function (k) {
      if (!DEPTS[k]) return '';
      return '<button type="button" class="kh-dept-chip' + (k === cur ? ' on' : '') + '" data-kh="dept-chip" data-d="' + esc(k) + '">'
        + esc(deptName(k)) + '</button>';
    }).join('');
  }
  function openFriendEdit(code) {
    var cur = botName(code);
    var look = (K.botLook && K.botLook(code)) || 0;
    var rank = botRank(code);
    var d = K.diyState();
      var html = '<form data-kh-form="friend-edit" data-bot="' + esc(code) + '">'
      + '<div class="kh-pop-head"><b>수정</b><em>' + esc(code + ' · ' + deptName(botDept(code))) + '</em></div>'
      + '<div class="kh-edit-preview">' +
        '<span class="kh-edit-av" id="kh-edit-av">' + avatar(code, 64) + '</span>' +
        '<span class="kh-edit-name"><b>' + esc(cur) + '</b><em>' + esc(botRole(code)) + '</em></span>' +
      '</div>'
      + '<div class="kh-duo">'
      + '<label class="kh-field"><span>이름</span><input type="text" name="name" maxlength="12" value="' + esc(cur) + '" placeholder="예: ' + esc((K.botDefaultName ? K.botDefaultName(code) : '') || '이름') + '"></label>'
      + '<label class="kh-field"><span>맡은 업무</span><input type="text" name="role" maxlength="30" value="' + esc((K.botRoleMine && K.botRoleMine(code)) || botRole(code)) + '" placeholder="예) 제품 분석"></label>'
      + '</div>'
      + '<div class="kh-field"><span>외형</span>'
      + '<div class="kh-look-grid" id="kh-look-grid">'
      + '<button type="button" class="kh-look basic' + (look ? '' : ' on') + '" data-kh="look-pick" data-look="0" aria-label="기본 외형"><span class="kh-look-basic">자동</span></button>'
      + (function () {
        var hid = (d.hiddenLooks && typeof d.hiddenLooks === 'object') ? d.hiddenLooks : {};
        var out = '';
        for (var i = 1; i <= LOOK_COUNT; i++) {
          if (hid[i]) continue;
          out += '<button type="button" class="kh-look' + (look === i ? ' on' : '') + '" data-kh="look-pick" data-look="' + i + '" aria-label="외형 ' + i + ' · 꾹 누르면 숨기기">'
            + '<i style="' + K.spriteStyle(i, 40) + '"></i></button>';
        }
        return out;
      })()
      + '</div>'
      + (function () {
        var hid = (d.hiddenLooks && typeof d.hiddenLooks === 'object') ? d.hiddenLooks : {};
        var n = Object.keys(hid).filter(function (k) { var v = parseInt(k, 10); return hid[k] && v >= 1 && v <= LOOK_COUNT; }).length;
        return n ? '<button type="button" class="kh-look-restore" data-kh="look-restore">숨긴 외형 ' + n + '개 되살리기</button>' : '';
      })()
      + '</div>'
      + '<label class="kh-field"><span>주의사항</span><textarea name="note" rows="3" maxlength="600" placeholder="이 직원이 AI 일을 할 때 꼭 지킬 것(말투·금지어·형식 등)">' + esc((K.botNoteOf && K.botNoteOf(code)) || '') + '</textarea></label>'
      + '<div class="kh-field"><span>부서</span></div>'
      + '<div class="kh-dept-chips" id="kh-dept-chips">' + deptChipsHtml(code) + '</div>'
      + '<input type="hidden" name="dept" value="' + esc(botDept(code)) + '">'
      + '<input type="hidden" name="look" value="' + look + '">'
      + '<div class="kh-pop-btns"><button type="submit" class="kh-pop-edit">저장</button>'
      + '<button type="button" class="kh-pop-close" data-kh="bot-chat-clear" data-bot="' + esc(code) + '">대화 지우기</button>'
      + '<button type="button" class="kh-pop-close danger" data-kh="friend-del" data-bot="' + esc(code) + '">삭제</button>'
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">취소</button></div></form>';
    sheetOpen(html, true);
  }
  function openFriendRename(code) { openFriendEdit(code); }

  /* 살 것 가격 고치기 — 이번 달 남은 예산을 함께 보여 줘요 */
  function openPriceSheet(id) {
    var h = H();
    var w = null;
    h.shop.want.forEach(function (x) { if (x.id === id) w = x; });
    if (!w) return;
    var b = monthBudget();
    var hint = b.has
      ? '이번 달 남은 예산은 ' + won(b.left) + '이에요. 가격을 넣으면 지금 사도 되는지 바로 비교해 드려요.'
      : '가계부에서 이번 달 예산을 정해 두면 가격과 비교해 드려요.';
    var html = '<form data-kh-form="want-price" data-id="' + esc(id) + '">'
      + '<div class="kh-pop-head"><b>가격 적기</b><em>' + esc(w.text) + '</em></div>'
      + '<label class="kh-field"><span>가격 (원)</span><input type="text" name="price" inputmode="numeric" maxlength="9" value="' + (num(w.price) ? num(w.price) : '') + '" placeholder="예: 89000"></label>'
      + '<p class="kh-sheet-hint">' + esc(hint) + '</p>'
      + '<div class="kh-pop-btns"><button type="submit" class="kh-pop-edit">저장</button>'
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">취소</button></div></form>';
    sheetOpen(html);
  }

  /* 소모품 교체 주기·마지막 교체일 고치기 */
  function openConsSheet(id) {
    var h = H();
    var c = null;
    h.shop.consumables.forEach(function (x) { if (x.id === id) c = x; });
    if (!c) return;
    var html = '<form data-kh-form="cons-edit" data-id="' + esc(id) + '">'
      + '<div class="kh-pop-head"><b>소모품 고치기</b><em>' + esc(consDdayText(c)) + '</em></div>'
      + '<label class="kh-field"><span>이름</span><input type="text" name="text" maxlength="30" value="' + esc(c.text) + '"></label>'
      + '<label class="kh-field"><span>교체 주기 (일)</span><input type="text" name="cycle" inputmode="numeric" maxlength="4" value="' + c.cycle + '"></label>'
      + '<label class="kh-field"><span>마지막 교체일</span><input type="date" name="last" value="' + esc(c.last) + '"></label>'
      + '<div class="kh-pop-btns"><button type="submit" class="kh-pop-edit">저장</button>'
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">취소</button></div></form>';
    sheetOpen(html, true);
  }

  /* 오늘 식단 — 꾹 누르면 그 자리에서 먹은 것·칼로리를 고치고 지워요 */
  function openMealSheet(id) {
    var h = H();
    var m = null;
    h.meals.forEach(function (x) { if (x.id === id) m = x; });
    if (!m) return;
    var html = '<form data-kh-form="meal-edit" data-id="' + esc(id) + '">'
      + '<div class="kh-pop-head"><b>식단 고치기</b><em>' + esc(K.md(m.date)) + ' ' + esc(hm(m.at)) + '</em></div>'
      + '<div class="kh-field"><span>끼니</span>' + mealPickHtml(mealKindOf(m) || mealKindNow(m.at), 'edit') + '</div>'
      + '<label class="kh-field"><span>먹은 것</span><input type="text" name="text" maxlength="60" value="' + esc(m.text) + '" placeholder="예: 김치찌개 1인분"></label>'
      + '<label class="kh-field"><span>칼로리 (kcal · 비워도 돼요)</span><input type="text" name="kcal" inputmode="numeric" maxlength="5" value="' + Math.round(num(m.kcal)) + '"></label>'
      + '<input type="hidden" name="meal" value="' + esc(mealKindOf(m) || mealKindNow(m.at)) + '">'
      + '<div class="kh-pop-btns"><button type="submit" class="kh-pop-edit">저장</button>'
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">취소</button></div>'
      + '<button type="button" class="kh-meal-del-btn" data-kh="meal-edit-del" data-id="' + esc(id) + '">이 기록 지우기</button></form>';
    sheetOpen(html);
  }

  /* 살 것 · 산 것 · 소모품을 꾹 눌렀을 때 — 그 자리에서 이름·금액을 고쳐요 */
  function openWantSheet(id) {
    var h = H();
    var w = null;
    h.shop.want.forEach(function (x) { if (x.id === id) w = x; });
    if (!w) return;
    var html = '<form data-kh-form="want-edit" data-id="' + esc(id) + '">'
      + '<div class="kh-pop-head"><b>살 것 고치기</b><em>' + (num(w.price) ? won(num(w.price)) : '가격 없음') + '</em></div>'
      + '<label class="kh-field"><span>이름</span><input type="text" name="text" maxlength="40" value="' + esc(w.text) + '"></label>'
      + '<label class="kh-field"><span>가격 (원 · 비워도 돼요)</span><input type="text" name="price" inputmode="numeric" maxlength="9" value="' + (num(w.price) ? num(w.price) : '') + '" placeholder="예: 89000"></label>'
      + '<label class="kh-field"><span>우선순위</span><select name="prio">'
      + '<option value="high"' + (w.prio === 'high' ? ' selected' : '') + '>상</option>'
      + '<option value="mid"' + (!w.prio || w.prio === 'mid' ? ' selected' : '') + '>중</option>'
      + '<option value="low"' + (w.prio === 'low' ? ' selected' : '') + '>하</option>'
      + '</select></label>'
      + '<div class="kh-pop-btns"><button type="submit" class="kh-pop-edit">저장</button>'
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">취소</button></div></form>';
    sheetOpen(html);
  }

  function openBoughtSheet(id) {
    var h = H();
    var b = null;
    h.shop.bought.forEach(function (x) { if (x.id === id) b = x; });
    if (!b) return;
    var like = boughtLike(b);
    var html = '<form data-kh-form="bought-edit" data-id="' + esc(id) + '">'
      + '<div class="kh-pop-head"><b>산 것 고치기</b><em>' + (num(b.at) ? K.shortDate(K.dayKey(new Date(num(b.at)))) : '') + '</em></div>'
      + '<label class="kh-field"><span>브랜드명 (비워도 돼요)</span><input type="text" name="brand" maxlength="30" value="' + esc(b.brand || '') + '" placeholder="예: 무신사"></label>'
      + '<label class="kh-field"><span>제품명</span><input type="text" name="text" maxlength="40" value="' + esc(b.text) + '"></label>'
      + '<label class="kh-field"><span>가격 (원 · 비워도 돼요)</span><input type="text" name="price" inputmode="numeric" maxlength="9" value="' + (num(b.price) ? num(b.price) : '') + '" placeholder="예: 12900"></label>'
      + '<label class="kh-field"><span>판매주소 (선택)</span><input type="text" name="seller" maxlength="500" value="' + esc(cleanSeller(b.seller)) + '" placeholder="판매주소 (선택)"></label>'
      + '<div class="kh-field"><span>평가</span><div class="kh-rate-pick-row">'
      + '<label class="kh-rate-pick"><input type="radio" name="like" value="like"' + (like ? ' checked' : '') + '><span>좋아</span></label>'
      + '<label class="kh-rate-pick"><input type="radio" name="like" value="dislike"' + (like ? '' : ' checked') + '><span>싫어</span></label>'
      + '</div></div>'
      + '<div class="kh-pop-btns"><button type="submit" class="kh-pop-edit">저장</button>'
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">취소</button></div></form>';
    sheetOpen(html);
  }

  /* 저장 용량 — 버그봇을 누르면 바로 보여 줘요 */
  function kbText(n) {
    var v = Math.max(0, Number(n) || 0);
    if (v >= 1024 * 1024) return (v / 1024 / 1024).toFixed(1) + 'MB';
    if (v >= 1024) return Math.round(v / 1024) + 'KB';
    return Math.round(v) + 'B';
  }
  function storageCardHtml() {
    var s = null;
    try { s = K.storageInfo ? K.storageInfo() : null; } catch (e) { s = null; }
    if (!s) return '';
    var level = s.level || 'ok';
    var badge = level === 'bad' ? '주의 · 거의 참' : (level === 'warn' ? '조금씩 차요' : '넉넉합니다');
    var note = level === 'bad'
      ? '저장 자리가 거의 찼어요 · 아래 백업 정리를 먼저 눌러 보세요'
      : (level === 'warn'
        ? '절반을 넘었어요 · 백업 정리를 누르면 바로 여유가 생겨요'
        : '저장할 자리가 넉넉해요 · 지금처럼 쓰셔도 돼요');
    var pct = Math.max(1, Math.min(100, Math.round(s.pct || 0)));
    var html = '<div class="disk-card" id="disk-card">';
    html += '<div class="disk-h"><b>저장 용량 체크</b><span class="disk-badge' + (level === 'ok' ? '' : (level === 'warn' ? ' warn' : ' bad')) + '">' + esc(badge) + '</span></div>';
    html += '<div class="disk-row"><span>앱 데이터</span><b>' + kbText(s.data) + '</b></div>';
    html += '<div class="disk-row"><span>자동 백업 ' + (s.backups || 0) + '개</span><b>' + kbText(s.backupBytes) + '</b></div>';
    html += '<div class="disk-row"><span>Gist 백업</span><b>' + (s.gistOn ? kbText(s.gist) : '연결 안 됨') + '</b></div>';
    html += '<div class="disk-bar"><i class="' + (level === 'ok' ? '' : level) + '" style="width:' + pct + '%"></i></div>';
    html += '<div class="disk-row"><span>기기 저장 ' + pct + '% 사용</span><b>남은 ' + kbText(s.free) + '</b></div>';
    html += '<p class="disk-note">' + esc(note) + '</p>';
    html += '<div class="disk-clean-row"><button type="button" class="disk-clean" data-kh="bk-clean">백업 정리</button></div>';
    html += '</div>';
    return html;
  }
  K.storageCardHtml = storageCardHtml;
  /* '백업 정리' — 가장 최근 한 장만 남기고 오래된 자동 백업을 비워요
     · 한 장만 남았을 땐 그것까지 지울지 한 번 물어봐요 (Gist 백업은 그대로) */
  function storageClean() {
    var out = null;
    try { out = K.autoBkClean ? K.autoBkClean(true) : null; } catch (e) { out = null; }
    if (!out) { K.toast('정리할 백업이 없어요'); return; }
    var repaint = function () {
      var host = document.getElementById('disk-card');
      if (host) host.outerHTML = storageCardHtml();
    };
    if (out.removed) {
      K.toast('오래된 자동 백업 ' + out.removed + '개를 지웠어요 · ' + kbText(out.freed) + ' 비웠어요');
      repaint();
      return;
    }
    var s = null;
    try { s = K.storageInfo ? K.storageInfo() : null; } catch (e2) { s = null; }
    if (!s || !s.backups) { K.toast('지울 백업이 없어요'); return; }
    var all = null;
    K.askConfirm({
      text: '최근 자동 백업 1개(' + kbText(s.backupBytes) + ')까지 지울까요? Gist 백업은 그대로 남아요.',
      ok: '지우기', cancel: '그대로', tone: 'danger', ico: '🗑',
      onOk: function () {
        try { all = K.autoBkClean ? K.autoBkClean(false) : null; } catch (e3) { all = null; }
        K.toast(all && all.removed ? ('자동 백업을 비웠어요 · ' + kbText(all.freed) + ' 비웠어요') : '지울 백업이 없어요');
        repaint();
      }
    });
  }

  /* 저장 용량 안전장치 — 기기 저장이 80%를 넘으면 버그봇이 하루 한 번 알려요 */
  var stCheckAt = 0;
  function storageAlarmCheck() {
    try {
      var now = Date.now();
      if (now - stCheckAt < 60000) return;
      stCheckAt = now;
      var s = K.storageInfo ? K.storageInfo() : null;
      if (!s) return;
      if (num(s.pct) < 80) return;
      var h = H();
      if (!h.storageAlarm || typeof h.storageAlarm !== 'object') h.storageAlarm = {};
      var day = K.dayKey(new Date());
      var key = 'p80-' + day;
      var old = 'p80-' + K.dayKey(K.addDays(new Date(), -14));
      Object.keys(h.storageAlarm).forEach(function (k) { if (k < old) delete h.storageAlarm[k]; });
      if (h.storageAlarm[key]) return;
      h.storageAlarm[key] = 1;
      khBugReport({
        source: '저장 용량',
        message: '기기 저장이 ' + Math.round(num(s.pct)) + '% 찼어요 · 오래된 작업물·일기를 정리해 주세요',
        where: '남은 ' + kbText(s.free)
      });
    } catch (e) { /* 무시 */ }
  }
  K.storageCheck = storageAlarmCheck;

  function openBotProfile(code) {
    var html = '<div class="kh-profile">'
      + '<div class="kh-profile-av">' + avatar(code, 76) + '</div>'
      + '<b class="kh-profile-name">' + esc(botName(code)) + '</b>'
      + '<span class="kh-profile-role">' + esc(deptName(botDept(code)) + (botRole(code) ? ' · ' + botRole(code) : '')) + '</span>'
      + '<div class="kh-pop-btns"><button type="button" class="kh-pop-edit" data-kh="bot-chat" data-bot="' + code + '">1:1 채팅</button>'
      + '<button type="button" class="kh-pop-close" data-kh="bot-rename" data-bot="' + code + '">수정</button>'
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">닫기</button></div></div>';
    if (code === 'BUG') html = storageCardHtml() + html;
    sheetOpen(html);
  }

  function bmiVerdict(v) {
    if (v == null) return '';
    if (v < 18.5) return '저체중';
    if (v < 23) return '정상';
    if (v < 25) return '과체중';
    if (v < 30) return '1단계 비만';
    if (v < 35) return '2단계 비만';
    return '3단계 비만';
  }
  function fatVerdict(v) {
    if (v == null) return '';
    if (v < 20) return '낮음';
    if (v < 28) return '정상';
    if (v < 35) return '높음';
    return '너무 높음';
  }

  function openInbodySheet() {
    K.openSheet({
      title: '인바디 직접 기록',
      fields: [
        { name: 'weight', label: '체중 (kg)', type: 'text', value: '', placeholder: '예) 88.9' },
        { name: 'bodyFat', label: '체지방률 (%)', type: 'text', value: '', placeholder: '예) 46.6' },
        { name: 'muscle', label: '골격근량 (kg)', type: 'text', value: '', placeholder: '예) 26.2' },
        { name: 'bmi', label: 'BMI', type: 'text', value: '', placeholder: '예) 33.5' },
        { name: 'fatMass', label: '체지방량 (kg)', type: 'text', value: '', placeholder: '예) 41.4' }
      ],
      onSubmit: function (v) {
        var w = parseFloat(String(v.weight).replace(/[^\d.]/g, ''));
        var bf = parseFloat(String(v.bodyFat).replace(/[^\d.]/g, ''));
        if (!w || !bf) { K.toast('체중과 체지방률을 적어 주세요'); return; }
        var mus = parseFloat(String(v.muscle).replace(/[^\d.]/g, '')) || 0;
        var bmi = parseFloat(String(v.bmi).replace(/[^\d.]/g, '')) || 0;
        var fm = parseFloat(String(v.fatMass).replace(/[^\d.]/g, '')) || Math.round(w * bf) / 100;
        saveInbody({
          weight: w, bodyFat: bf, muscle: mus, bmi: bmi, fatMass: fm,
          verdicts: { bodyFat: fatVerdict(bf), muscle: '', bmi: bmiVerdict(bmi), fatMass: fatVerdict(bf) }
        });
        paintDrawer();
        K.toast('인바디를 기록했어요');
      }
    });
  }

  /* ---------------------------------------------------------
     18. 이벤트
  --------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-kh]') : null;
    if (!el) return;
    var act = el.getAttribute('data-kh');

    switch (act) {
      case 'sheet-close': sheetClose(); break;
      /* ---- 픽셀 오피스 ---- */
      case 'po-mode': poSetMode(el.getAttribute('data-mode')); break;
      case 'po-edit':
        poEdit = !poEdit;
        if (!poEdit) { poSelZone = ''; poSelFurn = ''; }
        poTrayOn = false;
        poMenuClose();
        poPaintFloor();
        K.toast(poEdit ? '꾸미기 — 박스 크기와 가구를 고쳐요' : '꾸미기 끝');
        break;
      case 'po-menu': openPoMenu(); break;
      case 'po-menu-close': poMenuClose(); break;
      case 'po-tray-toggle': poMenuClose(); poTrayOn = !poTrayOn; poPaintFloor(); break;
      case 'po-box-add': poMenuClose(); poAddBox(); break;
      case 'po-box-del': poMenuClose(); poDelBox(); break;
      case 'po-seat': {
        var pkDesk = el.getAttribute('data-desk');
        var pkCode = el.getAttribute('data-code') || '';
        poAssignSeat(pkDesk, pkCode);
        poSeatPickClose();
        poPaintFloor();
        if (pkCode) K.toast(botName(pkCode) + (poStoreNow().mode === 'out' ? ' 자리를 지정했어요' : ' 지정석에 앉았어요'));
        break;
      }
      case 'po-pick-close': poSeatPickClose(); break;
      case 'po-zone-close':
        if (Date.now() - poZOpenAt < 700) break;
        poZoneEditClose(); break;
      case 'po-zone-color': {
        poZColor = el.getAttribute('data-color') || '';
        var wrapC = el.parentNode;
        if (wrapC) Array.prototype.forEach.call(wrapC.querySelectorAll('.po-zedit-color'), function (b) {
          b.classList.toggle('on', b === el);
        });
        break;
      }
      case 'po-zone-save': poZoneSaveNow(el.getAttribute('data-zone')); break;
      case 'po-zone-del': {
        var dzKey = el.getAttribute('data-zone');
        K.askConfirm({
          text: '이 박스를 지울까요?', ok: '지우기', cancel: '취소', ico: '🗑',
          onOk: function () { poZoneEditClose(); poDelBoxNow(dzKey); }
        });
        break;
      }
      case 'po-add': poAddFurn(el.getAttribute('data-type')); break;
      case 'po-del': poDelFurn(el.getAttribute('data-id')); break;
      case 'po-f-del': if (poSelFurn) poDelFurn(poSelFurn); break;
      case 'po-talk':
        try { if (K.openBriefing) K.openBriefing(); } catch (e) { /* 무시 */ }
        break;
      case 'po-zone-open-edit':
        sheetClose();
        openPoZoneEdit(el.getAttribute('data-zone'));
        break;
      case 'po-staff-add': openStaffAdd(); break;
      case 'po-save': if (K.saveNow) K.saveNow(); break;
      case 'po-pin': if (K.togglePin) K.togglePin(); break;
      case 'po-reload': if (K.pullNow) K.pullNow(); break;
      case 'staff-add': openStaffAdd(); break;
      case 'friends-edit':
        friendDragMode = !friendDragMode;
        renderTalk();
        break;
      case 'dept-up': moveDept(el.getAttribute('data-dept'), 'up'); break;
      case 'dept-down': moveDept(el.getAttribute('data-dept'), 'down'); break;
      case 'look-restore': {
        var rform = document.querySelector('form[data-kh-form="friend-edit"]');
        var rcode = rform ? rform.getAttribute('data-bot') : '';
        var rd = K.diyState();
        rd.hiddenLooks = {};
        K.save();
        sheetClose();
        if (rcode) openFriendEdit(rcode);
        break;
      }
      case 'friend-del': {
        var delCode = el.getAttribute('data-bot');
        if (!delCode) break;
        K.askConfirm({
          text: botName(delCode) + ' 사원을 목록에서 뻘까요?',
          ok: '뻘기', cancel: '취소', ico: '🗑',
          onOk: function () { removeStaff(delCode); }
        });
        break;
      }
      /* 친구 수정 창 — 외형 고르기 · 직급 칩 */
      case 'look-pick': {
        var lookBtn = el;
        var grid = document.getElementById('kh-look-grid');
        if (grid) Array.prototype.forEach.call(grid.querySelectorAll('.kh-look'), function (b) { b.classList.remove('on'); });
        lookBtn.classList.add('on');
        var form1 = document.querySelector('form[data-kh-form="friend-edit"]');
        if (form1) {
          var hidLook = form1.querySelector('input[name="look"]');
          if (hidLook) hidLook.value = lookBtn.getAttribute('data-look') || '0';
          var av = document.getElementById('kh-edit-av');
          var bot = form1.getAttribute('data-bot');
          if (av) {
            var n = Number(lookBtn.getAttribute('data-look')) || 0;
            av.innerHTML = n ? ('<span class="kh-av kh-av-sprite" style="width:64px;height:64px"><i class="kh-sprite" style="' + K.spriteStyle(n, 64) + '"></i></span>') : avatar(bot, 64);
          }
        }
        break;
      }
      case 'rank-chip': {
        var form2 = document.querySelector('form[data-kh-form="friend-edit"]');
        if (!form2) break;
        var inp = form2.querySelector('input[name="rank"]');
        if (inp) inp.value = el.getAttribute('data-r') || '';
        Array.prototype.forEach.call(form2.querySelectorAll('.kh-rank-chip'), function (b) { b.classList.toggle('on', b === el); });
        break;
      }
      case 'dept-chip': {
        var formD = document.querySelector('form[data-kh-form="friend-edit"]');
        if (!formD) break;
        var dIn = formD.querySelector('input[name="dept"]');
        if (dIn) dIn.value = el.getAttribute('data-d') || '';
        Array.prototype.forEach.call(formD.querySelectorAll('.kh-dept-chip'), function (b) { b.classList.toggle('on', b === el); });
        break;
      }
      /* 식단 끼니 칩 — 누르면 같은 폼의 hidden meal 값을 바꿔요 */
      case 'meal-pick': {
        var pickVal = mealKindValid(el.getAttribute('data-meal'));
        if (!pickVal) break;
        var form0 = el.closest('form');
        if (form0) {
          var hid = form0.querySelector('input[name="meal"]');
          if (hid) hid.value = pickVal;
          Array.prototype.forEach.call(form0.querySelectorAll('.kh-meal-chip'), function (b) {
            var on = b.getAttribute('data-meal') === pickVal;
            b.classList.toggle('on', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        }
        break;
      }
      /* 미납 · 채무 — 가계부 맨 위 카드의 관리 팝업에서 시작했으면 끝에 그 팝업으로 돌아와요 */
      case 'debt-add': debtFromPop = debtInPop(el); openDebtSheet(''); break;
      case 'debt-edit': debtFromPop = debtInPop(el); openDebtSheet(el.getAttribute('data-id')); break;
      case 'debt-done':
        if (Date.now() - debtLongFired < 800) break;
        debtFromPop = debtInPop(el);
        openDebtPaySheet(el.getAttribute('data-id')); break;
      case 'debt-pay':
        debtPay(el.getAttribute('data-id'), el.getAttribute('data-expense') === '1'); break;
      case 'debt-del': {
        debtFromPop = debtInPop(el);
        var delId = el.getAttribute('data-id');
        var hh0 = H();
        hh0.debts = debtStore().filter(function (d) { return d.id !== delId; });
        saveH();
        paintDrawer();
        refreshPendingReports(['finance']);
        K.toast('완납 기록을 지웠어요');
        debtBackToPop();
        break;
      }
      case 'tab': {
        var tb = el.getAttribute('data-tab') === 'friends' ? 'friends' : 'chats';
        if (tb === 'chats' && talkTab === 'chats' && !openKey) {
          chatFilter = chatFilter === 'dm' ? 'group' : 'dm';
        }
        talkTab = tb; setOpenKey(''); renderTalk(); break;
      }
      case 'talk-tab': {
        talkScreen = el.getAttribute('data-tab') === 'titles' ? 'titles' : 'friends';
        setOpenKey('');
        renderTalk();
        break;
      }
      case 'tt-rep': {
        if (Date.now() - ttLongFired < 900) break;
        var ttId = el.getAttribute('data-id') || '';
        if (K.titleSetRep) K.titleSetRep(ttId);
        renderTalk();
        break;
      }
      case 'filter': chatFilter = el.getAttribute('data-v') === 'group' ? 'group' : 'dm'; renderTalk(); break;
      case 'open-chat':
        if (Date.now() - chatLongFired < 800) break;
        /* 친구를 꾹 눌러 수정창을 열었을 때는 뒤따라오는 누르기를 삼켜요 */
        if (Date.now() - friendLongFired < 800) break;
        openChat(el.getAttribute('data-key')); break;
      case 'talk-back': setOpenKey(''); renderTalk(); break;
      case 'friend-edit':
        if (Date.now() - friendLongFired < 800) break;
        openFriendEdit(el.getAttribute('data-bot')); break;
      case 'profile':
        if (Date.now() - friendLongFired < 800) break;
        openBotProfile(el.getAttribute('data-bot')); break;
      case 'ai-ask': {
        var aqKey = el.getAttribute('data-key') || '';
        var aqForm = el.closest('form');
        var aqTa = aqForm ? aqForm.querySelector('textarea') : null;
        var aqText = String(aqTa ? aqTa.value : '').replace(/\s+/g, ' ').trim();
        if (!aqText) { K.toast('AI에게 물어볼 말을 적어 주세요'); break; }
        drafts[aqKey] = '';
        pushMsg(aqKey, { who: 'me', text: aqText });
        aiBotReply(aqKey.slice(2), aqKey, aqText);
        break;
      }
      case 'bot-chat': {
        openTalkWith(el.getAttribute('data-bot'));
        break;
      }
      case 'dept-edit': openDeptEdit(el.getAttribute('data-dept')); break;
      case 'bug-clear': {
        var hb = H();
        hb.bugs = { items: [], lastAt: 0 };
        hb.chats[BUG_KEY] = [];
        if (hb.unread) delete hb.unread[BUG_KEY];
        saveH();
        paintVeroBadge();
        renderTalk();
        K.toast('최근 오류 내역을 지웠어요');
        break;
      }
      case 'bot-rename': openFriendRename(el.getAttribute('data-bot')); break;
      case 'bot-chat-clear': {
        var cbc = el.getAttribute('data-bot') || '';
        if (!cbc) break;
        K.askConfirm({
          text: botName(cbc) + '와의 케톡 대화를 모두 지울까요?', ok: '지우기', cancel: '그대로', tone: 'danger', ico: '🗑',
          onOk: function () { clearBotChat(cbc); }
        });
        break;
      }
      /* 화장품 담당 신입 — 채팅 아래 버튼 */
      case 'cosmo-act': {
        var cMode = el.getAttribute('data-mode');
        var cKey = el.getAttribute('data-key') || openKey;
        if (cMode === 'add') { K.openProductSheet(null); break; }
        if (cMode === 'skin') {
          K.openSheet({ title: '오늘 피부 체크', body: K.skinCardHtml(), hideActions: true, skinCard: true });
          break;
        }
        if (cMode === 'plan') {
          var cPick = deptRoleCode('beauty', ['화장품', '피부', '루틴']);
          if (!cPick) break;
          pushMsg(cKey, { who: 'bot', code: cPick, text: skinPlanDetailText() || '오늘 피부 체크를 먼저 해 주세요.' });
          saveH();
          if (openKey === cKey) renderTalk();
          break;
        }
        break;
      }
      /* 방 ≡ 브리핑의 [피부 체크하기] — 2번 방 BEAUTY 서랍을 펼쳐요 */
      case 'skin-open': {
        sheetClose();
        setPanelOpen('beauty', true);
        paintDrawer();
        var dHost = document.getElementById('dept-panel-2');
        if (dHost && dHost.scrollIntoView) {
          try { dHost.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { /* 무시 */ }
        }
        break;
      }
      case 'chat-clear': clearChat(el.getAttribute('data-key')); break;

      case 'shop-tab': {
        var tabv = el.getAttribute('data-tab');
        H().shopTab = (tabv === 'bought' || tabv === 'cons') ? tabv : 'want';
        shopQuery = ''; shopFilter = 'all'; shopSort = 'default'; shopResetPage();
        saveH(); paintDrawer(); break;
      }
      case 'shop-filter': {
        shopFilter = el.getAttribute('data-v') || 'all';
        shopResetPage();
        paintShopList(); break;
      }
      case 'shop-sort': {
        shopSortNext();
        shopResetPage();
        paintShopList(); break;
      }
      case 'shop-more': {
        shopLimit += SHOP_PAGE;
        paintShopList(); break;
      }
      case 'shop-search-clear': {
        shopQuery = ''; shopResetPage();
        var sEl = document.getElementById('kh-shop-search');
        if (sEl) { sEl.value = ''; }
        paintShopList(); break;
      }
      case 'want-price': openPriceSheet(el.getAttribute('data-id')); break;
      case 'want-edit': openWantSheet(el.getAttribute('data-id')); break;
      case 'buy-edit': openBoughtSheet(el.getAttribute('data-id')); break;
      case 'cons-done': consDone(el.getAttribute('data-id')); paintDrawer(); break;
      case 'cons-edit': openConsSheet(el.getAttribute('data-id')); break;
      case 'cons-del': {
        var hcd = H();
        hcd.shop.consumables = hcd.shop.consumables.filter(function (c) { return c.id !== el.getAttribute('data-id'); });
        saveH(); refreshPendingReports(['finance']); paintDrawer(); break;
      }
      case 'want-prio': {
        var h = H();
        h.shop.want.forEach(function (w) {
          if (w.id !== el.getAttribute('data-id')) return;
          w.prio = w.prio === 'high' ? 'mid' : (w.prio === 'mid' ? 'low' : 'high');
        });
        saveH(); paintDrawer(); break;
      }
      case 'want-bought': {
        var h2 = H();
        var it = null;
        h2.shop.want.forEach(function (w) { if (w.id === el.getAttribute('data-id')) it = w; });
        if (it) {
          h2.shop.want = h2.shop.want.filter(function (w) { return w.id !== it.id; });
          addBought(it.text, true, it.price);
        }
        paintDrawer(); break;
      }
      case 'want-del': {
        var h3 = H();
        h3.shop.want = h3.shop.want.filter(function (w) { return w.id !== el.getAttribute('data-id'); });
        saveH(); paintDrawer(); break;
      }
      case 'buy-rate': {
        var h4 = H();
        var rv = el.getAttribute('data-v') === 'dislike' ? false : true;
        h4.shop.bought.forEach(function (b) { if (b.id === el.getAttribute('data-id')) b.like = rv; });
        saveH(); paintShopList(); break;
      }
      case 'buy-del': {
        var h6 = H();
        h6.shop.bought = h6.shop.bought.filter(function (b) { return b.id !== el.getAttribute('data-id'); });
        saveH(); paintDrawer(); break;
      }
      case 'meal-del': {
        var h7 = H();
        h7.meals = h7.meals.filter(function (m) { return m.id !== el.getAttribute('data-id'); });
        saveH(); refreshPendingReports(['beauty']); paintDrawer(); break;
      }
      /* 한 달 식단 달력 */
      case 'meal-month': openMealMonth(); break;
      case 'meal-month-prev': mealMonthShift(-1); break;
      case 'meal-month-next': mealMonthShift(1); break;
      case 'meal-month-now':
        mealMonthYm = mealYmNow();
        mealMonthDay = K.todayKey();
        paintMealMonth();
        break;
      case 'meal-month-day': {
        if (Date.now() < mealMonthQuiet) break;
        var mck = el.getAttribute('data-date') || '';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(mck)) break;
        mealMonthDay = mck;
        paintMealMonth();
        break;
      }
      /* 보고서 큰 칸 순서 — 순서 창에서 ▲▼ */
      /* ---- 워크집계 금액 항목 — 수정 · ✕ 지우기 ---- */
      case 'work-edit': {
        workEdit = !workEdit;
        paintDrawer();
        if (!workEdit) K.toast('금액을 저장했어요');
        break;
      }
      case 'work-entry-del': {
        workEntryDel(el.getAttribute('data-id'));
        paintDrawer();
        K.toast('금액 항목을 지웠어요 · 집계에서만 빠져요');
        break;
      }
      case 'sec-order': openSecOrder(); break;
      case 'sec-up': moveSec(el.getAttribute('data-sec'), -1); break;
      case 'sec-down': moveSec(el.getAttribute('data-sec'), 1); break;
      /* 월간·년간 보고서 안 부서 항목 순서 */
      case 'kp-up': movePeriodRow(el.getAttribute('data-scope'), el.getAttribute('data-dept'), -1); break;
      case 'kp-down': movePeriodRow(el.getAttribute('data-scope'), el.getAttribute('data-dept'), 1); break;
      case 'meal-edit-del': {
        var hmd = H();
        hmd.meals = hmd.meals.filter(function (m) { return m.id !== el.getAttribute('data-id'); });
        saveH(); refreshPendingReports(['beauty']);
        sheetClose(); paintDrawer();
        K.toast('식단 기록을 지웠어요');
        break;
      }
      case 'study-del': {
        var h8 = H();
        h8.study = h8.study.filter(function (s) { return s.id !== el.getAttribute('data-id'); });
        saveH(); paintDrawer(); break;
      }
      case 'dog-check': {
        setDogCheck(el.getAttribute('data-v'), '');
        paintDrawer(); refreshPassportDoctor(); break;
      }
      case 'inbody-add': openInbodySheet(); break;

      case 'rep-ok': repAction(el.getAttribute('data-dept'), true); break;
      case 'rep-no': repAction(el.getAttribute('data-dept'), false); break;
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target.closest ? e.target.closest('[data-kh-form]') : null;
    if (!form) return;
    e.preventDefault();
    var kind = form.getAttribute('data-kh-form');
    var fd = new FormData(form);

    if (kind === 'talk') {
      var key = form.getAttribute('data-key');
      sendTalk(key, fd.get('text'));
      return;
    }
    /* 워크부장 페이지 안의 접이식 기획서 — 새 리스트 / 수정 */
    if (kind === 'wk-plan-new' || kind === 'wk-plan-edit') {
      var pv = K.workPlanValues ? K.workPlanValues(form) : null;
      if (!pv) return;
      var pr = kind === 'wk-plan-new' ? K.workPlanCreate(pv) : K.workPlanSave(form.getAttribute('data-id'), pv);
      if (!pr || !pr.ok) { K.toast((pr && pr.msg) || '저장하지 못했어요'); return; }
      if (kind === 'wk-plan-new') {
        wkSel = pr.id || wkSel;
        K.toast('리스트를 추가했어요');
      } else {
        wkPlanOpen = '';
        K.toast('리스트를 고쳤어요');
      }
      wkRender();
      return;
    }
    if (kind === 'src-add') {
      srcAddTopic(form.getAttribute('data-note'), fd.get('topic'));
      return;
    }
    if (kind === 'wk-card-rework') {
      wkCardRework(form.getAttribute('data-id'), fd.get('note'));
      return;
    }
    if (kind === 'gi-rework') {
      giRework(form.getAttribute('data-id'), String(fd.get('note') || ''));
      return;
    }
    if (kind === 'want') {
      var parsedWant = parseWantInput(String(fd.get('text') || ''));
      var fieldPrice = Math.round(Number(String(fd.get('price') || '').replace(/[^0-9]/g, '')));
      var price = (isFinite(fieldPrice) && fieldPrice > 0) ? fieldPrice : parsedWant.price;
      if (!parsedWant.text) { K.toast('살 것을 적어 주세요'); return; }
      var added = addWant(parsedWant.text, String(fd.get('prio') || 'mid'), price);
      paintDrawer();
      if (added && price) {
        var vb = wishVerdict(price);
        K.toast(vb.kind === 'ok' ? '지금 사도 여유 있어요 · 남은 예산 ' + won(monthBudget().left)
          : (vb.kind === 'over' ? '다음 달 추천 · 남은 예산 ' + won(monthBudget().left) : '살 것에 올렸어요'));
      }
      return;
    }
    if (kind === 'want-price') {
      var wpid = form.getAttribute('data-id');
      var wp = Math.round(Number(String(fd.get('price') || '').replace(/[^0-9]/g, '')));
      var hw = H();
      hw.shop.want.forEach(function (w) { if (w.id === wpid) w.price = (isFinite(wp) && wp > 0) ? wp : 0; });
      saveH(); refreshPendingReports(['finance']);
      sheetClose(); paintDrawer();
      K.toast(wp > 0 ? '가격을 ' + won(wp) + '으로 적었어요' : '가격을 비웠어요');
      return;
    }
    if (kind === 'want-edit') {
      var weId = form.getAttribute('data-id');
      var we = null;
      var hwe = H();
      hwe.shop.want.forEach(function (w) { if (w.id === weId) we = w; });
      if (!we) { sheetClose(); return; }
      var weName = String(fd.get('text') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (!weName) { K.toast('이름을 적어 주세요'); return; }
      var wePrice = Math.round(Number(String(fd.get('price') || '').replace(/[^0-9]/g, '')));
      we.text = weName;
      we.price = (isFinite(wePrice) && wePrice > 0) ? wePrice : 0;
      var wePrio = String(fd.get('prio') || 'mid');
      we.prio = (wePrio === 'high' || wePrio === 'low') ? wePrio : 'mid';
      saveH(); refreshPendingReports(['finance']);
      sheetClose(); paintDrawer();
      K.toast('살 것을 고쳤어요');
      return;
    }
    if (kind === 'bought-edit') {
      var beId = form.getAttribute('data-id');
      var be = null;
      var hbe = H();
      hbe.shop.bought.forEach(function (b) { if (b.id === beId) be = b; });
      if (!be) { sheetClose(); return; }
      var beName = String(fd.get('text') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      var beBrand = String(fd.get('brand') || '').replace(/\s+/g, ' ').trim().slice(0, 30);
      if (!beName && !beBrand) { K.toast('제품명을 적어 주세요'); return; }
      var bePrice = Math.round(Number(String(fd.get('price') || '').replace(/[^0-9]/g, '')));
      be.brand = beBrand;
      be.text = beName || beBrand;
      be.price = (isFinite(bePrice) && bePrice > 0) ? bePrice : 0;
      be.like = String(fd.get('like') || 'like') !== 'dislike';
      var beSeller = cleanSeller(fd.get('seller'));
      if (beSeller) be.seller = beSeller; else delete be.seller;
      saveH(); refreshPendingReports(['finance']);
      sheetClose(); paintDrawer();
      K.toast('산 것을 고쳤어요 · ' + (be.like ? '좋아' : '싫어'));
      return;
    }
    if (kind === 'diary-days') {
      var dyDate = form.getAttribute('data-date');
      var dyBody = String(fd.get('text') || '').trim();
      var hdy = H();
      var dyEnt = hdy.diary.filter(function (x) { return x.date === dyDate; })[0];
      if (!dyEnt) { sheetClose(); return; }
      if (!dyBody) { K.toast('내용이 비어 있어요 · 지우지 않았어요'); return; }
      dyEnt.text = dyBody;
      dyEnt.at = nowMs();
      saveH(); sheetClose(); paintDrawer();
      K.toast('일기를 고쳤어요');
      return;
    }
    if (kind === 'cons') {
      var cn = saveCons('', String(fd.get('text') || ''), fd.get('cycle'), String(fd.get('last') || ''));
      paintDrawer();
      if (cn) K.toast("'" + cn.text + "' 소모품에 넣었어요 · " + consDdayText(cn));
      return;
    }
    if (kind === 'cons-edit') {
      saveCons(form.getAttribute('data-id'), String(fd.get('text') || ''), fd.get('cycle'), String(fd.get('last') || ''));
      sheetClose(); paintDrawer();
      K.toast('소모품을 고쳤어요');
      return;
    }
    if (kind === 'bought') {
      var bInLike = String(fd.get('like') || 'like') !== 'dislike';
      var bInPrice = Math.round(Number(String(fd.get('price') || '').replace(/[^0-9]/g, '')));
      var bIn = addBought(String(fd.get('text') || ''), bInLike, bInPrice, String(fd.get('brand') || ''), String(fd.get('seller') || ''));
      paintDrawer();
      if (bIn) K.toast("'" + bIn.text + "' 산 것에 넣었어요 · " + (bInLike ? '좋아' : '싫어'));
      else K.toast('제품명을 적어 주세요');
      return;
    }
    if (kind === 'meal') {
      var text = String(fd.get('text') || '').replace(/\s+/g, ' ').trim();
      if (!text) return;
      var mKind = mealKindValid(fd.get('meal')) || mealKindNow();
      saveMeal(text, estimateMeal(text), mKind);
      paintDrawer(); return;
    }
    if (kind === 'meal-edit') {
      var meId = form.getAttribute('data-id');
      var me = null;
      var hme = H();
      hme.meals.forEach(function (m) { if (m.id === meId) me = m; });
      if (!me) { sheetClose(); return; }
      var meText = String(fd.get('text') || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      if (!meText) { K.toast('먹은 것을 적어 주세요'); return; }
      me.text = meText;
      var meKind = mealKindValid(fd.get('meal'));
      if (meKind) me.meal = meKind;
      var meKcalRaw = String(fd.get('kcal') || '').replace(/[^0-9]/g, '');
      if (meKcalRaw) {
        var meKcal = Math.round(Number(meKcalRaw));
        if (isFinite(meKcal)) me.kcal = meKcal;
      }
      saveH(); refreshPendingReports(['beauty']);
      sheetClose(); paintDrawer();
      K.toast('식단을 고쳤어요 · ' + Math.round(num(me.kcal)) + 'kcal');
      return;
    }
    if (kind === 'diary') {
      var body = String(fd.get('text') || '').trim();
      if (!body) return;
      saveDiary(body);
      paintDrawer();
      K.toast('일기를 저장했어요');
      return;
    }
    if (kind === 'study') {
      var nm = String(fd.get('name') || '').trim();
      var dt = String(fd.get('date') || '');
      if (!nm || !/^\d{4}-\d{2}-\d{2}$/.test(dt)) { K.toast('이름과 날짜를 적어 주세요'); return; }
      addStudy(nm, String(fd.get('type') || '시험일'), dt);
      paintDrawer(); return;
    }
    if (kind === 'dogw') {
      var kero = parseFloat(String(fd.get('kero') || '').replace(/[^\d.]/g, ''));
      var bero = parseFloat(String(fd.get('bero') || '').replace(/[^\d.]/g, ''));
      /* 예전 화면(한 마리 입력)도 케로로 받아요 */
      var oldKg = parseFloat(String(fd.get('kg') || '').replace(/[^\d.]/g, ''));
      if ((!kero || !isFinite(kero)) && oldKg && isFinite(oldKg)) kero = oldKg;
      var kOk = kero && isFinite(kero) && kero > 0 && kero < 100;
      var bOk = bero && isFinite(bero) && bero > 0 && bero < 100;
      if (!kOk && !bOk) { K.toast('케로·베로 체중을 숫자로 적어 주세요'); return; }
      var h = H();
      var today = K.todayKey();
      var wBefore = dogWeightSnap();
      var rec = null;
      h.dog.weights.forEach(function (w) { if (w.date === today) rec = w; });
      if (!rec) { rec = { date: today }; h.dog.weights.push(rec); }
      if (kOk) rec.kero = Math.round(kero * 100) / 100;
      if (bOk) rec.bero = Math.round(bero * 100) / 100;
      h.dog.weights.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
      if (h.dog.weights.length > 400) h.dog.weights = h.dog.weights.slice(-400);
      saveH(); refreshPendingReports(['dog']); paintDrawer(); refreshPassportDoctor();
      try { dogWeightAlert(wBefore); } catch (e) { /* 무시 */ }
      var said = [];
      if (kOk) said.push('케로 ' + f1(rec.kero) + 'kg');
      if (bOk) said.push('베로 ' + f1(rec.bero) + 'kg');
      K.toast(said.join(' · ') + ' 기록했어요');
      return;
    }
    if (kind === 'sleep') {
      var sh = String(fd.get('h') || '').replace(/[^0-9]/g, '');
      var sm = String(fd.get('m') || '').replace(/[^0-9]/g, '');
      var hasInput = sh !== '' || sm !== '';
      var min = (Number(sh) || 0) * 60 + (Number(sm) || 0);
      var ss = sleepStore();
      var st = K.todayKey();
      if (!hasInput || min <= 0) {
        delete ss.days[st];
        K.save();
        paintDrawer();
        K.toast('오늘 수면 기록을 지웠어요');
        return;
      }
      if (min > 1440) min = 1440;
      ss.days[st] = Math.round(min);
      K.save();
      paintDrawer();
      try { if (K.refreshHoldingReports) K.refreshHoldingReports(); } catch (e) { /* 무시 */ }
      K.toast('오늘 수면을 ' + sleepDur(min) + '으로 적었어요 · 2번 방 기록과 같아요');
      return;
    }
    if (kind === 'friend-edit' || kind === 'friend-rename') {
      var fcode = form.getAttribute('data-bot');
      var df = K.diyState();
      if (!df.botNames || typeof df.botNames !== 'object') df.botNames = {};
      if (!df.botLooks || typeof df.botLooks !== 'object') df.botLooks = {};
      if (!df.botRanks || typeof df.botRanks !== 'object') df.botRanks = {};
      var wantReset = !!(e.submitter && e.submitter.getAttribute && e.submitter.getAttribute('name') === 'reset');
      if (wantReset) {
        delete df.botNames[fcode];
      } else {
        var fname = String(fd.get('name') || '').replace(/\s+/g, ' ').trim().slice(0, 12);
        if (!fname) { K.toast('이름을 적어 주세요'); return; }
        if (fname === ((K.botDefaultName ? K.botDefaultName(fcode) : '') || '')) delete df.botNames[fcode];
        else df.botNames[fcode] = fname;
      }
      /* 외형 — 0이면 기본 파스텔 아바타 */
      var lookN = Math.round(Number(fd.get('look')));
      if (isFinite(lookN) && lookN >= 1 && lookN <= LOOK_COUNT) df.botLooks[fcode] = lookN;
      else delete df.botLooks[fcode];
      /* 직급 — 기본 직급과 같으면 지워요 */
      var rankIn = String(fd.get('rank') || '').replace(/\s+/g, ' ').trim().slice(0, 10);
      var rankDefault = (BOT_META[fcode] && BOT_META[fcode].rank) || '';
      if (rankIn && rankIn !== rankDefault) df.botRanks[fcode] = rankIn;
      else delete df.botRanks[fcode];
      /* 맡은 업무 — 사용자가 적은 값은 화면에 보이던 값과 같아도 그대로 저장해요
         (불러오기·새로고침에서 기본 업무로 되돌아가지 않게) */
      if (!df.botRoles || typeof df.botRoles !== 'object') df.botRoles = {};
      var roleIn = String(fd.get('role') || '').replace(/\s+/g, ' ').trim().slice(0, 30);
      if (!roleIn) delete df.botRoles[fcode];
      else df.botRoles[fcode] = roleIn;
      /* 부서 — 기본 부서와 같으면 지워요 (diy.botDepts는 Gist 동기화에 함께 실려요) */
      if (!df.botDepts || typeof df.botDepts !== 'object') df.botDepts = {};
      var deptIn = String(fd.get('dept') || '');
      var deptDefault = (BOT_META[fcode] && BOT_META[fcode].dept) || '';
      if (deptIn && DEPTS[deptIn] && deptIn !== deptDefault) df.botDepts[fcode] = deptIn;
      else delete df.botDepts[fcode];
      /* 주의사항 — 이 직원이 AI 일을 할 때 프롬프트 맨 앞에서 무조건 지켜요 */
      if (!df.botNotes || typeof df.botNotes !== 'object') df.botNotes = {};
      var noteIn = String(fd.get('note') || '').replace(/\r/g, '').trim().slice(0, 600);
      if (noteIn) df.botNotes[fcode] = noteIn;
      else delete df.botNotes[fcode];
      /* 부서 명단을 새로 채우고 화면·보고서를 다시 그려요 */
      deptMemberSig = '';
      ensureDeptMembers();
      K.save();
      if (K.saveLayout) K.saveLayout();
      sheetClose();
      renderTalk();
      try { if (K.botNamesChanged) K.botNamesChanged(); } catch (e) { /* 무시 */ }
      try { rerenderHolding(); } catch (e) { /* 무시 */ }
      try { if (K.paintOfficeFloor) K.paintOfficeFloor(); } catch (e) { /* 무시 */ }
      try { if (K.refreshHoldingReports) K.refreshHoldingReports(); } catch (e) { /* 무시 */ }
      K.toast('수정했어요');
      return;
    }
    if (kind === 'dept-edit') {
      var dk = form.getAttribute('data-dept');
      var h2 = H();
      var newName = String(fd.get('dept') || '').replace(/\s+/g, ' ').trim().slice(0, 12);
      if (newName) h2.depts[dk].name = newName;
      var diy = K.diyState();
      if (!diy.botNames || typeof diy.botNames !== 'object') diy.botNames = {};
      botKeys(dk).forEach(function (code) {
        var v = String(fd.get('n-' + code) || '').replace(/\s+/g, ' ').trim().slice(0, 12);
        if (v) diy.botNames[code] = v;
      });
      saveH();
      if (K.saveLayout) K.saveLayout();
      sheetClose();
      rerenderHolding();
      /* 이름을 쓰는 다른 화면(가계부·글감·정원·케톡)도 같이 새로 그려요 */
      try { if (K.botNamesChanged) K.botNamesChanged(); } catch (e) { /* 무시 */ }
      K.toast('부서와 직원 이름을 저장했어요');
      return;
    }
  });

  /* 재무 서랍 검색 — 글자를 칠 때마다 목록만 다시 그려요 (한글 조합 유지) */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.id !== 'kh-shop-search') return;
    shopQuery = el.value;
    shopResetPage();
    if (e.isComposing) return;
    paintShopList();
  });
  document.addEventListener('compositionend', function (e) {
    var el = e.target;
    if (!el || el.id !== 'kh-shop-search') return;
    shopQuery = el.value;
    shopResetPage();
    paintShopList();
  });

  document.addEventListener('input', function (e) {
    var k = e.target && e.target.getAttribute ? e.target.getAttribute('data-kh-draft') : '';
    if (k) drafts[k] = e.target.value;
    if (e.target && e.target.matches && e.target.matches('.kh-send textarea')) {
      e.target.style.height = 'auto';
      e.target.style.height = Math.min(96, e.target.scrollHeight) + 'px';
    }
  });

  /* 워크집계 금액 입력 — 치는 동안 값만 담아 두고 화면은 그대로 둬요 */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute || el.getAttribute('data-kh') !== 'work-amt') return;
    workEntrySetAmount(el.getAttribute('data-id'), el.value);
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute || el.getAttribute('data-kh') !== 'work-amt') return;
    workEntrySetAmount(el.getAttribute('data-id'), el.value);
    el.value = String(num(workEntryFind(el.getAttribute('data-id')) ? workEntryFind(el.getAttribute('data-id')).amount : 0));
  });

  /* 채팅 입력칸 — Enter는 보내기, Shift+Enter는 줄바꿈 */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.shiftKey) return;
    var ta = e.target;
    if (!ta || !ta.matches || !ta.matches('.kh-send textarea')) return;
    e.preventDefault();
    var form = ta.closest('form');
    if (form) form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  });

  /* 3D 도면 — 부서를 350ms 꾹 누르면 직원 목록 */
  var deptPress = null;
  function deptPressCancel() {
    if (!deptPress) return;
    window.clearTimeout(deptPress.timer);
    if (deptPress.el) deptPress.el.classList.remove('pressing');
    deptPress = null;
  }
  document.addEventListener('pointerdown', function (e) {
    var hit = e.target.closest ? e.target.closest('[data-dept-hit]') : null;
    if (!hit) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    deptPressCancel();
    var key = hit.getAttribute('data-dept-hit');
    deptPress = {
      el: hit, key: key, x: e.clientX, y: e.clientY,
      timer: window.setTimeout(function () {
        var p = deptPress;
        deptPress = null;
        if (!p) return;
        p.el.classList.remove('pressing');
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        openDeptPop(p.key);
      }, 350)
    };
    hit.classList.add('pressing');
  });
  document.addEventListener('pointermove', function (e) {
    if (!deptPress) return;
    if (Math.abs(e.clientX - deptPress.x) > 10 || Math.abs(e.clientY - deptPress.y) > 10) deptPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', deptPressCancel);
  document.addEventListener('pointercancel', deptPressCancel);
  document.addEventListener('contextmenu', function (e) {
    if (e.target.closest && e.target.closest('[data-dept-hit], .kh-bot, .po-f-desk')) e.preventDefault();
  });

  /* 케톡 친구 목록 — 직원을 350ms 꾹 누르면 이름 바꾸기 */
  var friendDragMode = false;
  var friendPress = null;
  var friendLongFired = 0;
  function friendPressCancel() {
    if (!friendPress) return;
    window.clearTimeout(friendPress.timer);
    if (friendPress.el) friendPress.el.classList.remove('pressing');
    friendPress = null;
  }
  document.addEventListener('pointerdown', function (e) {
    var row = e.target.closest ? e.target.closest('.kh-frow[data-bot]') : null;
    if (!row) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    friendPressCancel();
    friendPress = {
      el: row, x: e.clientX, y: e.clientY,
      timer: window.setTimeout(function () {
        var p = friendPress;
        friendPress = null;
        if (!p) return;
        p.el.classList.remove('pressing');
        friendLongFired = Date.now();
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        sheetClose();
        openFriendEdit(p.el.getAttribute('data-bot'));
      }, 350)
    };
    row.classList.add('pressing');
  });
  document.addEventListener('pointermove', function (e) {
    if (!friendPress) return;
    if (Math.abs(e.clientX - friendPress.x) > 10 || Math.abs(e.clientY - friendPress.y) > 10) friendPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', friendPressCancel);
  document.addEventListener('pointercancel', friendPressCancel);
  document.addEventListener('contextmenu', function (e) {
    if (e.target.closest && e.target.closest('.kh-frow[data-bot]')) e.preventDefault();
  });

  /* 케톡 > 칭호 진열장 — 카드를 470ms 꾹 누르면(또는 우클릭) 조건·단계 상세 팝업
     · 짧게 누르면 기존처럼 대표칭호 지정/해제 (ttLongFired 로 바로 뒤따라오는 누르기를 삼켜요)
     · 손가락이 10px 넘게 움직이면(스크롤) 롱프레스를 취소해요 */
  var ttPress = null;
  var ttLongFired = 0;
  function ttPressCancel() {
    if (!ttPress) return;
    window.clearTimeout(ttPress.timer);
    if (ttPress.el) ttPress.el.classList.remove('pressing');
    ttPress = null;
  }
  function openTitleDetail(id) {
    if (!id || !K.titleDetailHtml) return;
    var html = K.titleDetailHtml(id);
    if (!html) return;
    sheetOpen(html, true);
  }
  document.addEventListener('pointerdown', function (e) {
    var card = e.target.closest ? e.target.closest('.tt-card[data-id]') : null;
    if (!card) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    ttPressCancel();
    ttPress = {
      el: card, x: e.clientX, y: e.clientY,
      timer: window.setTimeout(function () {
        var p = ttPress;
        ttPress = null;
        if (!p) return;
        p.el.classList.remove('pressing');
        ttLongFired = Date.now();
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        openTitleDetail(p.el.getAttribute('data-id'));
      }, 470)
    };
    card.classList.add('pressing');
  });
  document.addEventListener('pointermove', function (e) {
    if (!ttPress) return;
    if (Math.abs(e.clientX - ttPress.x) > 10 || Math.abs(e.clientY - ttPress.y) > 10) ttPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', ttPressCancel);
  document.addEventListener('pointercancel', ttPressCancel);
  document.addEventListener('contextmenu', function (e) {
    var card = e.target.closest ? e.target.closest('.tt-card[data-id]') : null;
    if (!card) return;
    e.preventDefault();
    ttPressCancel();
    ttLongFired = Date.now();
    openTitleDetail(card.getAttribute('data-id'));
  });

  /* 외형 그리드 — 마음에 안 드는 외형을 500ms 꾹 누르면 숨기기 */
  var lookPress = null;
  function lookPressCancel() {
    if (!lookPress) return;
    window.clearTimeout(lookPress.timer);
    if (lookPress.el) lookPress.el.classList.remove('pressing');
    lookPress = null;
  }
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest ? e.target.closest('.kh-look[data-look]') : null;
    if (!el) return;
    var n = Math.round(Number(el.getAttribute('data-look')));
    if (!n) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    lookPressCancel();
    lookPress = {
      el: el, n: n, x: e.clientX, y: e.clientY,
      timer: window.setTimeout(function () {
        var p = lookPress;
        lookPress = null;
        if (!p) return;
        p.el.classList.remove('pressing');
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        var form = document.querySelector('form[data-kh-form="friend-edit"]');
        var code = form ? form.getAttribute('data-bot') : '';
        K.askConfirm({
          text: '외형 ' + p.n + '을(를) 목록에서 숨길까요?',
          ok: '숨기기', cancel: '취소', ico: '🗑',
          onOk: function () {
            var d = K.diyState();
            if (!d.hiddenLooks || typeof d.hiddenLooks !== 'object') d.hiddenLooks = {};
            d.hiddenLooks[p.n] = 1;
            K.save();
            sheetClose();
            if (code) openFriendEdit(code);
          }
        });
      }, 500)
    };
    el.classList.add('pressing');
  });
  document.addEventListener('pointermove', function (e) {
    if (!lookPress) return;
    if (Math.abs(e.clientX - lookPress.x) > 10 || Math.abs(e.clientY - lookPress.y) > 10) lookPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', lookPressCancel);
  document.addEventListener('pointercancel', lookPressCancel);

  /* 친구 순서 바꾸기 — 오른쪽 위 ···를 누르면 핸들이 없어도 카드를 끌어 옮겨요
     부서 머리를 끌면 그 부서에 딸린 사원까지 통째로 옮겨요 (deptOrder) */
  var friendDrag = null;
  var friendDragMoved = false;
  function deptBlockEls(head) {
    var arr = [head];
    var el = head ? head.nextElementSibling : null;
    while (el && !(el.classList && el.classList.contains('kh-fdept'))) { arr.push(el); el = el.nextElementSibling; }
    return arr;
  }
  function deptBlockMove(head, target, after) {
    var box = head ? head.parentNode : null;
    if (!box || !target || target === head) return;
    var block = deptBlockEls(head);
    var anchor = after ? (deptBlockEls(target).pop().nextSibling) : target;
    /* 이미 그 자리에 있으면 그대로 둬요 */
    if (anchor === block[block.length - 1].nextSibling) return;
    block.forEach(function (el) { box.insertBefore(el, anchor); });
  }
  document.addEventListener('pointerdown', function (e) {
    if (!friendDragMode) return;
    var tgt = e.target;
    if (!tgt || !tgt.closest) return;
    var row = tgt.closest('.kh-frow[data-bot]');
    var head = row ? null : tgt.closest('.kh-fdept[data-botdept]');
    if (!row && !head) return;
    /* 부서 머리의 ▲▼는 누르는 대로 옮겨요 — 끌기로 잡지 않아요 */
    if (head && tgt.closest('button')) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    friendDrag = { el: row || head, row: !!row, x: e.clientX, y: e.clientY };
    friendDragMoved = false;
    if (row) row.classList.add('dragging');
    else deptBlockEls(head).forEach(function (el) { el.classList.add('dragging'); });
    if (e.cancelable) e.preventDefault();
  });
  document.addEventListener('pointermove', function (e) {
    if (!friendDrag) return;
    if (!friendDragMoved && Math.abs(e.clientX - friendDrag.x) < 4 && Math.abs(e.clientY - friendDrag.y) < 4) return;
    friendDragMoved = true;
    if (e.cancelable) e.preventDefault();
    var box = document.querySelector('.kh-friends');
    if (!box) return;
    var over = document.elementFromPoint(e.clientX, e.clientY);
    if (!over || !over.closest) return;
    if (!friendDrag.row) {
      var th = over.closest('.kh-fdept[data-botdept]');
      if (!th || th === friendDrag.el) return;
      var rh = th.getBoundingClientRect();
      deptBlockMove(friendDrag.el, th, e.clientY > rh.top + rh.height / 2);
      return;
    }
    var row = over.closest('.kh-frow[data-bot]');
    if (!row || row === friendDrag.el) return;
    if (frowDept(row) !== frowDept(friendDrag.el)) return;
    var r = row.getBoundingClientRect();
    if (e.clientY > r.top + r.height / 2) box.insertBefore(friendDrag.el, row.nextSibling);
    else box.insertBefore(friendDrag.el, row);
  }, { passive: false });
  function friendDragEnd() {
    if (!friendDrag) return;
    var d = friendDrag;
    friendDrag = null;
    if (d.row) d.el.classList.remove('dragging');
    else deptBlockEls(d.el).forEach(function (el) { el.classList.remove('dragging'); });
    if (!friendDragMoved) return;
    saveFriendOrder();
    friendDragMoved = false;
    renderTalk();
  }
  document.addEventListener('pointerup', friendDragEnd);
  document.addEventListener('pointercancel', friendDragEnd);

  /* 채팅 목록을 350ms 꾹 누르면 대화 내용 지우기 */
  var chatPress = null;
  var chatLongFired = 0;
  function chatPressCancel() {
    if (!chatPress) return;
    window.clearTimeout(chatPress.timer);
    if (chatPress.el) chatPress.el.classList.remove('pressing');
    chatPress = null;
  }
  document.addEventListener('pointerdown', function (e) {
    var row = e.target.closest ? e.target.closest('.kh-crow') : null;
    if (!row) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    chatPressCancel();
    chatPress = {
      el: row, x: e.clientX, y: e.clientY,
      timer: window.setTimeout(function () {
        var p = chatPress;
        chatPress = null;
        if (!p) return;
        p.el.classList.remove('pressing');
        chatLongFired = Date.now();
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        sheetClose();
        openClearSheet(p.el.getAttribute('data-key'));
      }, 350)
    };
    row.classList.add('pressing');
  });
  document.addEventListener('pointermove', function (e) {
    if (!chatPress) return;
    if (Math.abs(e.clientX - chatPress.x) > 10 || Math.abs(e.clientY - chatPress.y) > 10) chatPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', chatPressCancel);
  document.addEventListener('pointercancel', chatPressCancel);

  /* 재무 서랍 — 살 것·산 것·소모품을 350ms 꾹 누르면 수정 시트 */
  var shopPress = null;  var shopLongFired = 0;
  function shopPressCancel() {
    if (!shopPress) return;
    window.clearTimeout(shopPress.timer);
    if (shopPress.el) shopPress.el.classList.remove('pressing');
    shopPress = null;
  }
  function shopPressRow(target) {
    if (!target || !target.closest) return null;
    if (target.closest('.kh-seller')) return null;
    return target.closest('[data-want]') || target.closest('[data-buy]') || target.closest('[data-cons]');
  }
  /* 판매처 링크는 새 탭으로 열기만 하고 수정 팝업으로 번지지 않게 */
  document.addEventListener('click', function (e) {
    var chip = e.target && e.target.closest ? e.target.closest('.kh-seller') : null;
    if (!chip) return;
    e.stopPropagation();
  });
  document.addEventListener('pointerdown', function (e) {
    var row = shopPressRow(e.target);
    if (!row) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    shopPressCancel();
    shopPress = {
      el: row, x: e.clientX, y: e.clientY,
      timer: window.setTimeout(function () {
        var p = shopPress;
        shopPress = null;
        if (!p) return;
        p.el.classList.remove('pressing');
        shopLongFired = Date.now();
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        if (p.el.getAttribute('data-want')) openWantSheet(p.el.getAttribute('data-want'));
        else if (p.el.getAttribute('data-buy')) openBoughtSheet(p.el.getAttribute('data-buy'));
        else if (p.el.getAttribute('data-cons')) openConsSheet(p.el.getAttribute('data-cons'));
      }, 350)
    };
    row.classList.add('pressing');
  });
  document.addEventListener('pointermove', function (e) {
    if (!shopPress) return;
    if (Math.abs(e.clientX - shopPress.x) > 10 || Math.abs(e.clientY - shopPress.y) > 10) shopPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', shopPressCancel);
  document.addEventListener('pointercancel', shopPressCancel);
  document.addEventListener('contextmenu', function (e) {
    if (shopPressRow(e.target)) e.preventDefault();
  });

  /* 미납 · 채무 — 항목을 350ms 꾹 누르면 수정·삭제 시트 */
  var debtPress = null;
  var debtLongFired = 0;
  function debtPressCancel() {
    if (!debtPress) return;
    window.clearTimeout(debtPress.timer);
    if (debtPress.el) debtPress.el.classList.remove('pressing');
    debtPress = null;
  }
  function debtPressRow(target) {
    if (!target || !target.closest) return null;
    return target.closest('[data-debt]');
  }
  document.addEventListener('pointerdown', function (e) {
    var row = debtPressRow(e.target);
    if (!row) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    debtPressCancel();
    debtPress = {
      el: row, x: e.clientX, y: e.clientY,
      timer: window.setTimeout(function () {
        var p = debtPress;
        debtPress = null;
        if (!p) return;
        p.el.classList.remove('pressing');
        debtLongFired = Date.now();
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        openDebtSheet(p.el.getAttribute('data-debt'));
      }, 350)
    };
    row.classList.add('pressing');
  });
  document.addEventListener('pointermove', function (e) {
    if (!debtPress) return;
    if (Math.abs(e.clientX - debtPress.x) > 10 || Math.abs(e.clientY - debtPress.y) > 10) debtPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', debtPressCancel);
  document.addEventListener('pointercancel', debtPressCancel);
  document.addEventListener('contextmenu', function (e) {
    if (debtPressRow(e.target)) e.preventDefault();
  });

  /* BEAUTY 오늘 식단 — 먹은 것을 350ms 꾹 누르면 수정 시트 */
  var mealPress = null;
  var mealLongFired = 0;
  function mealPressCancel() {
    if (!mealPress) return;
    window.clearTimeout(mealPress.timer);
    if (mealPress.el) mealPress.el.classList.remove('pressing');
    mealPress = null;
  }
  function mealPressRow(target) {
    if (!target || !target.closest) return null;
    return target.closest('[data-meal]');
  }
  document.addEventListener('pointerdown', function (e) {
    var row = mealPressRow(e.target);
    if (!row) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    mealPressCancel();
    mealPress = {
      el: row, x: e.clientX, y: e.clientY,
      timer: window.setTimeout(function () {
        var p = mealPress;
        mealPress = null;
        if (!p) return;
        p.el.classList.remove('pressing');
        mealLongFired = Date.now();
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        openMealSheet(p.el.getAttribute('data-meal'));
      }, 350)
    };
    row.classList.add('pressing');
  });
  document.addEventListener('pointermove', function (e) {
    if (!mealPress) return;
    if (Math.abs(e.clientX - mealPress.x) > 10 || Math.abs(e.clientY - mealPress.y) > 10) mealPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', mealPressCancel);
  document.addEventListener('pointercancel', mealPressCancel);
  document.addEventListener('contextmenu', function (e) {
    if (mealPressRow(e.target)) e.preventDefault();
  });

  /* 꾹 누른 바로 뒤에 따라오는 누름은 삼켜요 (샀어요·별점·지우기 버튼이 같이 눌리지 않게) */
  document.addEventListener('click', function (e) {
    if (Date.now() - shopLongFired < 400 || Date.now() - mealLongFired < 400) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  /* 도면의 직원을 톡 누르면 프로필 */
  document.addEventListener('click', function (e) {
    var bot = e.target.closest ? e.target.closest('.kh-bot') : null;
    if (!bot) return;
    openBotProfile(bot.getAttribute('data-bot'));
  });

  /* 키보드 접근 — 부서 영역 */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var hit = e.target.closest ? e.target.closest('[data-dept-hit]') : null;
    if (!hit) return;
    e.preventDefault();
    openDeptPop(hit.getAttribute('data-dept-hit'));
  });

  /* ---------------------------------------------------------
     19. 시작
  --------------------------------------------------------- */
  K.renderTalk = renderTalk;
  /* 2026-12-20 — 칭호 축하 배너를 누르면 케톡 > 칭호 진열장으로 바로 열어요 */
  K.showTitles = function () {
    talkScreen = 'titles';
    talkTab = 'friends';
    chatFilter = 'dm';
    openKey = '';
    if (K.openBriefing) K.openBriefing();
    renderTalk();
  };
  K.renderHoldingRoom = renderHoldingRoom;
  /* 통합 검색에서 케로홀딩스 기록을 누르면 그 서랍·칸을 바로 펼쳐요 */
  /* x게시판 등에서 '재무 부서 서랍을 펼쳐 줘' 하고 부를 때 — 그 방으로 가서 서랍을 편다 */
  K.openHoldingDrawer = function (dept, tab) {
    if (!DEPT_HOST[dept]) return;
    if (tab) {
      H().shopTab = (tab === 'bought' || tab === 'cons') ? tab : 'want';
      shopQuery = ''; shopFilter = 'all'; shopSort = 'default'; shopResetPage();
      saveH();
    }
    setPanelOpen(dept, true);
    if (dept === 'dog') { try { if (K.openPassport) K.openPassport(); } catch (e) { /* 무시 */ } }
    else if (DEPT_ROOM[dept]) { try { K.go(DEPT_ROOM[dept]); } catch (e) { /* 무시 */ } }
    window.setTimeout(function () {
      paintDeptPanels();
      var host = document.getElementById(DEPT_HOST[dept]);
      if (host) {
        try { host.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { /* 무시 */ }
      }
    }, 320);
  };
  K.paintDeptPanels = paintDeptPanels;
  /* ---- 오피스 탭 — 픽셀룸을 바로 그리고, ≡ 팝업이 쓸 내용을 넘겨요 ---- */
  K.paintOffice = function () {
    try { ensureReports(); } catch (e) { /* 무시 */ }
    poPaintFloor();
  };
  K.paintOfficeFloor = poPaintFloor;
  /* 픽셀룸 꾸미기 켜고 끄기 — ≡ 메뉴 설정에서 불러요 */
  K.setDecor = function (on) {
    poEdit = !!on;
    poTrayOn = false;
    poSelZone = '';
    poSelFurn = '';
    poPaintFloor();
  };
  K.decorOn = function () { return !!poEdit; };
  K.pixelWing = poWing;
  K.financeTopHtml = financeTopHtml;
  K.debtManageHtml = debtManageHtml;
  K.debtBrief = function () {
    var open = debtOpenList();
    return { n: open.length, total: debtTotal(open) };
  };
  K.shopPopHtml = shopPopHtml;
  K.dailyDrawerHtml = dailyDrawer;
  K.officeFloorHtml = poFloorHtml;
  K.reportsDayHtml = function () {
    try { ensureReports(); } catch (e) { /* 무시 */ }
    return reportsHtml();
  };
  K.periodHtml = function (scope) { return periodAccHtml(scope === 'y' ? 'y' : 'm'); };
  K.briefHtml = function (depts) {
    var list = (Array.isArray(depts) && depts.length) ? depts : REPORT_DEPTS;
    return roomBriefHtml('', list);
  };
  K.reportDepts = REPORT_DEPTS.slice();
  K.deptLabelOf = deptName;
  K.workTallyHtml = workDrawer;
  /* 리스트 쪽에서 금액·기한·이름을 고치면 바로 집계에 반영 — 바깥(앱)도 같은 한 곳을 부릅니다 */
  K.workSyncNow = function () { try { return workSync(); } catch (e) { return null; } };
  /* 리스트에서 ✕로 지운 항목은 집계에서도 빼요 */
  K.workEntryDrop = function (id) { try { workEntryDrop(id); } catch (e) { /* 무시 */ } };
  K.isHoldingName = function (name) {
    var t = String(name || '').replace(/\s+/g, '').toLowerCase();
    return t.indexOf('홀딩스') >= 0 || t.indexOf('holding') >= 0;
  };
  K.holdUnread = unreadTotal;
  /* 가계부·인바디 같은 데이터가 바뀌면 오늘 보고서를 최신 수치로 다시 써요 */
  K.refreshHoldingReports = function () {
    try {
      ensureReports();
      refreshPendingReports(REPORT_DEPTS);
    } catch (e) { /* 무시 */ }
  };
  /* 휴대폰 뒤로가기 — 대화방이 열려 있으면 채팅 목록으로 먼저 (히스토리는 popstate가 맞춰요) */
  K.talkBackChat = function () {
    if (!openKey) return false;
    openKey = '';
    renderTalk();
    return true;
  };
  /* 케톡 안에서 뒤로가기로 닫을 게 있으면 하나만 닫고 무엇을 닫았는지 알려 줘요
     (프로필·수정창 → 대화방 → 목록 → 메인 순서) */
  K.talkBackInner = function () {
    if (document.querySelector('.kh-sheet-wrap')) { sheetClose(); return 'sheet'; }
    if (openKey) { openKey = ''; renderTalk(); return 'chat'; }
    return '';
  };
  /* 케톡을 닫을 때 안에 열려 있던 창·대화방도 같이 정리 */
  K.talkReset = function () {
    try { sheetClose(); } catch (e) { /* 무시 */ }
    openKey = '';
  };
  K.refreshPeople = function () {
    try {
      if (talkBodyEl()) renderTalk();
    } catch (e) { /* 무시 */ }
    rerenderHolding();
  };

  window.setTimeout(function () {
    try { migrateGroupTalkOut(); } catch (e) { /* 무시 */ }
    try { if (migrateWorkV2()) renderTalk(); } catch (e) { /* 무시 */ }
    try { migrateWorkRoles(); } catch (e) { /* 무시 */ }
    try { if (migrateSubmitRole()) renderTalk(); } catch (e) { /* 무시 */ }
    try { if (migrateReviewStaff()) renderTalk(); } catch (e) { /* 무시 */ }
    try {
      ensureProactive();
      ensureDailyTip();
      try { ensureWorkBrief(); } catch (e) { /* 무시 */ }
      try { ensureChiefBriefs(); } catch (e) { /* 무시 */ }
      try { ensureBugBrief(); } catch (e) { /* 무시 */ }
      ensureConsPing();
      kickTrendPing(4);
      paintVeroBadge();
      try { paintDeptPanels(); } catch (e) { /* 무시 */ }
      var id = K.currentRoom();
      if (id && id.indexOf('rc-') === 0) rerenderHolding();
      if (document.getElementById('briefing') && !document.getElementById('briefing').hidden) renderTalk();
    } catch (e) { /* 무시 */ }
  }, 500);

  /* ---------------------------------------------------------
     21. WORK — 워크부장 · 업무지시 파이프라인 · 완성한 작업물 · 설정
     · 기획서(플랫폼·금액·인스타·기간은 빼고) + 사진 + 주의사항으로
       WORK 사원들이 단계별로 이어서 일해요
     · 사원 머리 위 말풍선: 시작할게요! → 진행중... → 완료했습니다!
     · 단계별 결과물과 최종본은 '완성한 작업물'에 남아요
  --------------------------------------------------------- */
  /* WORK 단계 — 워크부장이 지시하면 이 차례대로 사원들이 이어서 일해요 */
  /* 업무지시(워크부장) 다음에 남는 두 단계 — 2026-12-07 방향·제목·초안·검수·기안서는 없앴어요 */
  var WK_STAGES = [
    { key: 'product', label: '제품 및 브랜드 분석', tokens: 1800 },
    { key: 'seo', label: 'SEO 및 키워드 분석', tokens: 1800 }
  ];
  /* 글감분석 — 리스트가 아니라 소재 > 반려견에서 '업무지시'했을 때만 도는 단계 (2026-12-08) */
  var WK_IDEA_STAGE = { key: 'idea', label: '글감분석', tokens: 3200 };
  var WK_STAGE_ALL = WK_STAGES.concat([WK_IDEA_STAGE]);
  /* 예전 단계 이름 — 그 일을 맡던 사원을 인턴으로 옮길 때 찾는 말 */
  var WK_GONE_STAGES = ['콘텐츠방향기획', '제목및문단작성', '본문구성및초안작성', '검수'];
  function wkWantedStage(key) {
    for (var i = 0; i < WK_STAGE_ALL.length; i++) if (WK_STAGE_ALL[i].key === key) return WK_STAGE_ALL[i];
    return null;
  }
  /* 보관 기간 — 단계별 작업물 14일 · 기안서(완료건·검수 결과) 30일 (하루 5건씩 쌓여도 기기가 버티게) */
  var WK_KEEP_ORDER_MS = 14 * 24 * 60 * 60 * 1000;
  var WK_KEEP_DRAFT_MS = 30 * 24 * 60 * 60 * 1000;
  function workDesk() {
    var h = H();
    if (!h.workDesk || typeof h.workDesk !== 'object') h.workDesk = {};
    var w = h.workDesk;
    if (!Array.isArray(w.orders)) w.orders = [];
    if (!Array.isArray(w.bossNotes)) w.bossNotes = [];
    if (!Array.isArray(w.teamNotes)) w.teamNotes = [];
    /* 2026-12-06 — 검수를 마치고 올라온 기안서와, 사원별 완료·실수 횟수 */
    if (!Array.isArray(w.drafts)) w.drafts = [];
    if (!w.stats || typeof w.stats !== 'object') w.stats = {};
    if (!w.stageNotes || typeof w.stageNotes !== 'object') w.stageNotes = {};
    if (!w.stageStaff || typeof w.stageStaff !== 'object') w.stageStaff = {};
    WK_STAGE_ALL.forEach(function (st) {
      if (!Array.isArray(w.stageNotes[st.key])) w.stageNotes[st.key] = [];
    });
    w.orders = w.orders.filter(function (o) { return o && typeof o === 'object' && o.id; });
    /* 예전에 저장해 둔 작업물 썸네일(사진)은 지워요 — 기기 저장을 크게 먹었어요 */
    w.orders.forEach(function (o) { if (o.thumb) { delete o.thumb; } });
    /* 보관 기간 — 단계별 완성한 작업물은 14일, 기안서(완료건·원고 검수 결과)는 30일 */
    var nowT = Date.now();
    var cutOrder = nowT - WK_KEEP_ORDER_MS;
    if (w.orders.some(function (o) { return num(o.at) < cutOrder; })) {
      w.orders = w.orders.filter(function (o) { return num(o.at) >= cutOrder; });
    }
    var cutDraft = nowT - WK_KEEP_DRAFT_MS;
    if (w.drafts.some(function (d) { return d && num(d.at) < cutDraft; })) {
      w.drafts = w.drafts.filter(function (d) { return !(d && num(d.at) < cutDraft); });
    }
    return w;
  }
  /* 단계별 담은 사원 — 정해 두지 않았으면 WORK 사원 차례대로 나눠 맡아요 */
  function wkWorkStaff() {
    ensureDeptMembers();
    var gone = botGone();
    var list = botOrderOf('work').filter(function (c) { return !gone[c]; });
    if (list.length) return list;
    /* WORK 부서가 비었으면 지금 있는 사원으로 채워요 (뻔 사원은 빼고) */
    var rest = allCodes().filter(function (c) { return !gone[c]; });
    return rest.length ? rest : [];
  }
  /* 단계 맡은 사원 고르기 — WORK 부서 사원이 먼저, 그 뒤에 새로 들어온 신입까지 */
  function wkPickStaff() {
    var gone = botGone();
    var out = wkWorkStaff().slice();
    allCodes().forEach(function (c) {
      if (!c || gone[c] || c === 'BUG' || out.indexOf(c) >= 0) return;
      out.push(c);
    });
    return out;
  }
  /* 단계 이름과 사원 이름이 같으면 그 사원이 그 단계를 맡아요
     (예: '제품 및 브랜드 분석' 이라는 이름으로 바꾼 사원 → 제품 및 브랜드 분석 단계) */
  function wkNormName(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }
  function wkStageOwner(stageKey) {
    var st = wkWantedStage(stageKey);
    if (!st) return '';
    var gone = botGone();
    var want = wkNormName(st.label);
    var hit = '';
    wkWorkStaff().forEach(function (code) {
      if (hit || gone[code]) return;
      if (wkNormName(botName(code)) === want) hit = code;
    });
    if (hit) return hit;
    /* 이름이 다르면 WORK 부서 사원을 단계 차례대로 (글감분석은 인턴의 '반글'이 먼저) */
    if (stageKey === 'idea') return wkIdeaStaff();
    var staff = wkWorkStaff();
    var i = 0;
    WK_STAGES.forEach(function (s, idx) { if (s.key === stageKey) i = idx; });
    return staff.length ? staff[i % staff.length] : '';
  }
  function wkStageStaff(key) {
    var w = workDesk();
    var code = String(w.stageStaff[key] || '');
    if (code && !botGone()[code]) return code;
    if (code && botGone()[code]) { delete w.stageStaff[key]; }
    return wkStageOwner(key);
  }
  function wkStageNotes(key) {
    var w = workDesk();
    if (!Array.isArray(w.stageNotes[key])) w.stageNotes[key] = [];
    return w.stageNotes[key];
  }
  /* 워크부장 — 리스트 설정에서 고른 사원이 있으면 그 사원,
     없으면 이름을 '워크부장'으로 바꾼 사원, 그것도 없으면 WORK 팀장(ESFP) */
  function wkBossStaff() {
    var w = workDesk();
    var gone = botGone();
    var picked = String(w.stageStaff.boss || '');
    if (picked && !gone[picked]) return picked;
    if (picked && gone[picked]) { delete w.stageStaff.boss; }
    var staff = wkWorkStaff();
    for (var i = 0; i < staff.length; i++) {
      if (!gone[staff[i]] && wkNormName(botName(staff[i])) === '워크부장') return staff[i];
    }
    /* WORK 팀장(기본은 ESFP) — 그 사원이 아직 WORK에 있을 때만 */
    if (!gone.ESFP && botDept('ESFP') === 'work') return 'ESFP';
    var wLead = teamLead('work');
    if (wLead) return wLead;
    var pick = wkPickStaff();
    return pick.length ? pick[0] : '';
  }
  function wkBossCode() { return wkBossStaff(); }
  var wkPhoto = null;     /* 지금 첨부한 사진 — { data, mime, thumb, name } (사진 원본은 이 화면에만) */
  var wkSel = '';
  var wkQuery = '';       /* 리스트 검색어 — 다시 그려도 남아 있게 */
  var wkAddOpen = true;   /* '새 리스트' 입력칸 — 처음엔 펼쳐 두고, 접어 두면 그대로 기억해요 */
  var wkPlanOpen = '';    /* 페이지 안에서 기획서를 펼쳐 고치는 리스트 id */
  var wkStaffOpen = '';   /* 설정에서 '직원' 목록을 펼쳐 둔 칸 ('' 이면 접힘) */

  /* 기획서 값 — 앱(app.js)이 넘겨주는 필드 양식에 그대로 넣어요 */
  function wkPlanValuesOf(it) {
    var parts = K.workItemParts ? K.workItemParts(it) : { title: it.title || '', platform: it.platform || '', amount: it.amount || 0 };
    return {
      category: it.category || '',
      title: parts.title || '', brand: it.brand || '', kwMain: it.kwMain || '', kwSub: it.kwSub || '',
      ctype: it.ctype || '', tone: it.tone || '', length: it.length || '', realReview: it.realReview || '',
      platform: parts.platform || '', amount: parts.amount ? String(parts.amount) : '',
      due: it.due || '', insta: !!it.insta, blog: it.blog !== false, clip: !!it.clip, guideline: it.guideline || ''
    };
  }
  /* 자세히 — 기획서 전체 내용을 한눈에 */
  function wkFullHtml(it, parts) {
    var rows = [];
    function add(label, v) { var t = String(v == null ? '' : v).replace(/\r/g, '').trim(); if (t) rows.push('<p><b>' + label + '</b>' + esc(t) + '</p>'); }
    add('제품', parts.title || it.title || '');
    add('제품 카테고리', it.category);
    add('브랜드', it.brand);
    add('메인 키워드', it.kwMain);
    add('서브 키워드', it.kwSub);
    add('콘텐츠 유형', it.ctype);
    add('말투', it.tone);
    add('분량', it.length);
    add('가이드라인', it.guideline);
    add('대표님 실후기', it.realReview);
    add('플랫폼', parts.platform);
    add('금액', parts.amount ? K.wonText(parts.amount) : '');
    add('기간', it.due ? K.md(it.due) : '');
    if (it.insta) add('인스타', '표시');
    if (it.blog) add('블로그', '표시');
    if (!rows.length) rows.push('<p>아직 적은 내용이 없어요</p>');
    return rows.join('');
  }
  var wkBusy = false;
  var wkRunId = '';
  var wkPasting = false;

  function wkList() {
    var st = K.state();
    if (!Array.isArray(st.workList)) st.workList = [];
    return st.workList;
  }
  function wkItem(id) {
    var list = wkList();
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }
  /* 소재(주제) 한 줄도 리스트처럼 업무지시할 수 있게 같은 모양으로 바꿔 줘요 */
  function wkItemAny(id) {
    var it = wkItem(id);
    if (it) return it;
    if (!id) return null;
    var notes = (K.state().workNotes || []);
    for (var i = 0; i < notes.length; i++) {
      var n = notes[i];
      if (!n || !Array.isArray(n.items)) continue;
      for (var j = 0; j < n.items.length; j++) {
        var x = n.items[j];
        if (!x || x.id !== id) continue;
        return {
          id: x.id, title: String(x.text || ''), brand: '', kwMain: '', kwSub: '',
          realReview: '', guideline: '', source: true, noteId: n.id
        };
      }
    }
    return null;
  }
  function wkOrderOf(id) {
    var w = workDesk();
    for (var i = 0; i < w.orders.length; i++) if (w.orders[i].id === id) return w.orders[i];
    return null;
  }
  /* 기획서에서 AI에게 넘기는 부분 — 플랫폼 · 금액 · 인스타 · 기간은 빼요 */
  function wkFormText(it) {
    if (!it) return '';
    var lines = [];
    function add(label, v) { var s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); if (s) lines.push(label + ': ' + s); }
    add('제품 카테고리', it.category);
    add('제품명', it.title);
    add('브랜드명', it.brand);
    add('메인 키워드', it.kwMain);
    add('서브 키워드', it.kwSub);
    add('콘텐츠 유형', it.ctype);
    add('글의 말투', it.tone);
    add('원고 분량', it.length);
    if (it.guideline) lines.push('[가이드라인 — 반드시 지킬 것]\n' + String(it.guideline).trim());
    if (it.realReview) lines.push('[대표님 실후기 — 직접 써 보고 느낀 점, 글의 중심]\n' + String(it.realReview).trim());
    return '[블로그 콘텐츠 기획서]\n' + lines.join('\n');
  }
  /* WORK 전체 설정 + 그 단계 설정을 모두 모아요 (워크부장 설정은 없앴어요) */
  function wkCautionText(stageKey) {
    var w = workDesk();
    var out = [];
    var team = w.teamNotes.map(function (n) { return String((n && n.text) || '').trim(); }).filter(Boolean);
    var mine = wkStageNotes(stageKey || '').map(function (n) { return String((n && n.text) || '').trim(); }).filter(Boolean);
    if (team.length) out.push('[WORK 공통 주의사항]\n' + team.map(function (t) { return '- ' + t; }).join('\n'));
    if (mine.length) out.push('[이 단계 주의사항]\n' + mine.map(function (t) { return '- ' + t; }).join('\n'));
    return out.join('\n\n');
  }
  /* 업무지시 — 워크부장 없이 담당 사원이 바로 맡아요 (리스트는 제품·SEO, 소재는 글감분석) */
  function wkPlanSteps(hasPhoto, onlyStage) {
    var out = [];
    if (onlyStage === 'idea') {
      out.push({
        code: wkIdeaStaff(), key: 'idea', stage: 'idea', label: WK_IDEA_STAGE.label, maxTokens: WK_IDEA_STAGE.tokens,
        photo: false
      });
      return out;
    }
    WK_STAGES.forEach(function (st) {
      if (onlyStage && st.key !== onlyStage) return;
      out.push({
        code: wkStageStaff(st.key), key: st.key, stage: st.key, label: st.label, maxTokens: st.tokens,
        photo: false
      });
    });
    return out;
  }
  function wkStepName(code) {
    try { return botName(code); } catch (e) { return code; }
  }
  function wkStepRole(code) {
    try { return botRole(code); } catch (e) { return ''; }
  }
  /* 2026-12-23 — 글감분석 단계의 부제는 '글감분석'을 또 쓰지 않고, 클릭한 원본 주제를 적어요 */
  function wkOrderTopic(order) {
    if (!order) return '';
    var t = (order.form && order.form.title) || order.title || '';
    t = String(t).replace(/\s+/g, ' ').trim();
    /* 예전에 잘려 저장된 주제면 '소재 > 반려견' 원본 전체를 돌려줘요 */
    return wkIdeaOriginFull(t) || t;
  }
  function wkStepSub(order, s) {
    if (!s) return '';
    if (s.stage === 'idea' || s.key === 'idea') {
      var t = wkOrderTopic(order);
      if (t) return t;
    }
    return s.label || '';
  }

  /* 사원 머리 위 말풍선 — 글자만 크게 (도면을 다시 그려도 살아 있게 기억해 둬요) */
  var poSays = {};
  function poSayOf(code) {
    var s2 = poSays[code];
    if (!s2) return '';
    if (s2.until < Date.now()) { delete poSays[code]; return ''; }
    return s2.text;
  }
  function poSayText(code, text, holdMs) {
    if (!code) return;
    poSays[code] = { text: text, until: Date.now() + (holdMs || 3000) };
    var el = document.querySelector('.po-staff[data-code="' + code + '"]');
    if (!el) return;
    var b = el.querySelector('.po-bub');
    if (!b) return;
    b.innerHTML = '<span class="po-say">' + esc(text) + '</span>';
    b.classList.add('on');
    el.classList.add('talking', 'wk-talking');
    window.clearTimeout(el._wkT);
    el._wkT = window.setTimeout(function () {
      el.classList.remove('talking', 'wk-talking');
      delete poSays[code];
    }, holdMs || 3000);
  }
  K.poSay = poSayText;

  /* 사진 — 브라우저에서 자동 압축 (긴 쪽 1,100px · JPEG) */
  function wkCompressImage(file, cb) {
    if (!file || !/^image\//.test(String(file.type || ''))) { K.toast('사진 파일만 올릴 수 있어요'); return; }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      try {
        var max = 1100;
        var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        if (w > max || h > max) {
          var k = Math.min(max / w, max / h);
          w = Math.max(1, Math.round(w * k));
          h = Math.max(1, Math.round(h * k));
        }
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        var dataUrl = c.toDataURL('image/jpeg', 0.72);
        var tw = 320, th = Math.max(1, Math.round(h * (tw / w)));
        var c2 = document.createElement('canvas');
        c2.width = tw; c2.height = th;
        c2.getContext('2d').drawImage(img, 0, 0, tw, th);
        var thumb = c2.toDataURL('image/jpeg', 0.6);
        URL.revokeObjectURL(url);
        var b64 = String(dataUrl.split(',')[1] || '');
        if (!b64) { K.toast('사진을 읽지 못했어요'); return; }
        wkPhoto = { data: b64, mime: 'image/jpeg', thumb: thumb, name: String(file.name || '사진').slice(0, 40) };
        wkRender();
        K.toast('사진을 첨부했어요');
      } catch (e) {
        try { URL.revokeObjectURL(url); } catch (e2) { /* 무시 */ }
        K.toast('사진을 읽지 못했어요');
      }
    };
    img.onerror = function () {
      try { URL.revokeObjectURL(url); } catch (e) { /* 무시 */ }
      K.toast('사진을 읽지 못했어요');
    };
    img.src = url;
  }


  function wkRender() {
    try { if (K.refreshPop) K.refreshPop(); } catch (e) { /* 무시 */ }
    try {
      var body = document.getElementById('ow-side-body');
      if (body && wkBusy) {
        var bar = body.querySelector('.wk-run');
        if (bar) bar.scrollIntoView({ block: 'nearest' });
      }
    } catch (e2) { /* 무시 */ }
  }

  /* 기한별 3묶음 — 오늘(지난 마감 포함) · 이번 주 남은 날 · 다음(다음 주 이후·기한 없음) */
  function wkWeekEndKey() {
    var now = new Date();
    var off = (now.getDay() + 6) % 7;   /* 월요일 시작 */
    return K.dayKey(K.addDays(K.addDays(now, -off), 6));
  }
  function wkDueGroups(list) {
    var t = K.todayKey();
    var sun = wkWeekEndKey();
    var groups = [
      { key: 'today', label: '오늘 리스트', items: [] },
      { key: 'week', label: '이번 주 리스트', items: [] },
      { key: 'next', label: '다음 리스트', items: [] }
    ];
    list.forEach(function (it) {
      var due = String((it && it.due) || '');
      var k = (!due || due > sun) ? 'next' : (due <= t ? 'today' : 'week');
      for (var i = 0; i < groups.length; i++) {
        if (groups[i].key === k) { groups[i].items.push(it); return; }
      }
    });
    groups.forEach(function (g) {
      g.items.sort(function (a, b) {
        var ad = String(a.due || ''), bd = String(b.due || '');
        if (ad && bd && ad !== bd) return ad < bd ? -1 : 1;
        if (ad && !bd) return -1;
        if (!ad && bd) return 1;
        return (a.created || 0) - (b.created || 0);
      });
    });
    return groups;
  }
  /* 리스트 배지 — 블로그 · 인스타 · 클립 */
  function wkPlatBadges(it) {
    return (it.insta ? '<i class="wk-badge insta">인스타</i>' : '')
      + (it.blog ? '<i class="wk-badge blog">블로그</i>' : '')
      + (it.clip ? '<i class="wk-badge clip">클립</i>' : '');
  }
  function wkRowHtml(it) {
    var html = '';
    var parts = K.workItemParts ? K.workItemParts(it) : { title: it.title || '', platform: it.platform || '', amount: it.amount || 0 };
    var dday = wkDDay(it.due);
    var kw = [];
    if (it.kwMain) kw.push('#' + it.kwMain);
    if (it.kwSub) kw.push('#' + it.kwSub);
    var sub = [];
    if (it.brand) sub.push(it.brand);
    if (kw.length) sub.push(kw.join(' '));
    html += '<div class="wk-row' + (it.done ? ' done' : '') + (wkSel === it.id ? ' on' : '') + '">'
      + '<button type="button" class="wk-pick" data-kh="wk-sel" data-id="' + esc(it.id) + '">'
      + '<i class="wk-radio" aria-hidden="true"></i>'
      + '<span class="wk-row-t">'
      + '<span class="wk-row-l1">'
      + '<b>' + esc(parts.title || '제목 없음') + '</b></span>'
      + '<span class="wk-row-meta">'
      + '<i class="wk-badge plat">' + esc(parts.platform || '플랫폼 —') + '</i>'
      + (parts.amount ? '<i class="wk-badge amt">' + esc(K.wonText(parts.amount)) + '</i>' : '')
      + (it.due ? '<i class="wk-badge due">' + esc(K.md(it.due)) + '</i>' : '')
      + (dday ? '<i class="wk-badge dday ' + esc(wkDDayTone(it.due)) + '">' + esc(dday) + '</i>' : '')
      + wkPlatBadges(it)
      + '</span>'
      + (sub.length ? '<span class="wk-row-sub">' + esc(sub.join(' · ')) + '</span>' : '')
      + (it.realReview ? '<span class="wk-row-brief">' + esc(String(it.realReview).replace(/\s+/g, ' ').trim().slice(0, 90)) + '</span>' : '')
      + '</span>'
      + '</button>'
      + '<button type="button" class="wk-done-btn' + (it.done ? ' on' : '') + '" data-kh="wk-toggle" data-id="' + esc(it.id) + '"'
      + ' aria-pressed="' + !!it.done + '" title="' + (it.done ? '완료 취소' : '완료 — 다음 날 리스트에서 지워져요') + '">'
      + (it.done ? '완료됨' : '완료') + '</button>'
      + '<button type="button" class="wk-del" data-kh="wk-del" data-id="' + esc(it.id) + '" aria-label="' + esc(parts.title || '리스트') + ' 지우기">✕</button>'
      + '<button type="button" class="wk-row-e" data-kh="wk-edit" data-id="' + esc(it.id) + '" aria-label="기획서 고치기">✎</button>'
      + '</div>';
    /* ✎ 를 누르면 그 줄 바로 아래에 기획서가 접이식으로 펼쳐져요 */
    if (wkPlanOpen === it.id) {
      html += '<details class="wk-plan" open><summary>블로그 콘텐츠 기획서 수정</summary>'
        + '<form data-kh-form="wk-plan-edit" data-id="' + esc(it.id) + '" autocomplete="off">'
        + (K.workPlanFieldsHtml ? K.workPlanFieldsHtml(wkPlanValuesOf(it)) : '')
        + '<div class="wk-plan-btns"><button type="submit" class="wk-plan-save">저장</button>'
        + '<button type="button" class="wk-plan-cancel" data-kh="wk-plan-close">취소</button></div>'
        + '</form></details>';
    }
    return html;
  }
  /* 기한까지 남은 날 — D-Day · D-2 · D+1 */
  function wkDDay(due) {
    var k = String(due || '');
    if (!k) return '';
    var n = K.diffDays(K.todayKey(), k);
    if (n === 0) return 'D-Day';
    return n > 0 ? ('D-' + n) : ('D+' + (-n));
  }
  function wkDDayTone(due) {
    var k = String(due || '');
    if (!k) return '';
    var n = K.diffDays(K.todayKey(), k);
    if (n <= 0) return 'now';
    if (n <= 3) return 'soon';
    return 'far';
  }

  /* ---- 리스트 검색 ---- */
  function wkQueryNorm() { return String(wkQuery || '').trim().toLowerCase(); }
  function wkSearchMatch(it, q) {
    if (!q) return true;
    var parts = K.workItemParts ? K.workItemParts(it) : { title: it.title || '', platform: it.platform || '', amount: it.amount || 0 };
    var hay = [parts.title, it.title, it.category, it.brand, it.kwMain, it.kwSub, it.ctype, it.tone, it.length, it.realReview, it.guideline,
      parts.platform, it.due, it.due ? K.md(it.due) : '', it.insta ? '인스타' : '', it.blog ? '블로그' : '', it.clip ? '클립' : ''].filter(Boolean).join(' ').toLowerCase();
    var words = q.split(/\s+/);
    for (var i = 0; i < words.length; i++) {
      if (words[i] && hay.indexOf(words[i]) < 0) return false;
    }
    return true;
  }
  /* 리스트 결과 — 검색 중이면 걸러낸 것만 · 기한별 3묶음 뒤에 완료 묶음 */
  function wkListResultsHtml(list) {
    var q = wkQueryNorm();
    var items = q ? (list || []).filter(function (it) { return wkSearchMatch(it, q); }) : (list || []);
    var openItems = items.filter(function (it) { return !it.done; });
    var doneItems = items.filter(function (it) { return !!it.done; }).sort(function (a, b) {
      if (String(a.checkedAt || '') !== String(b.checkedAt || '')) return String(a.checkedAt || '') < String(b.checkedAt || '') ? 1 : -1;
      return (b.created || 0) - (a.created || 0);
    });
    var html = '';
    if (q) html += '<p class="wk-hit">🔍 <b>' + esc(String(wkQuery).trim()) + '</b> · ' + items.length + '건</p>';
    if (!items.length) {
      return html + '<p class="kh-empty-row">' + (q ? '맞는 리스트가 없어요 · 다른 글자로 찾아보세요' : '리스트가 비었어요 · 위에 적고 추가해 보세요') + '</p>';
    }
    /* 기한별 3묶음 — 오늘(지난 마감 포함) · 이번 주 남은 날 · 다음(다음 주 이후·기한 없음) */
    wkDueGroups(openItems).forEach(function (g) {
      if (!g.items.length) return;
      html += '<div class="wk-group-h ' + g.key + '"><b>' + g.label + '</b><i>' + g.items.length + '</i></div>';
      g.items.forEach(function (it) { html += wkRowHtml(it); });
    });
    if (doneItems.length) {
      html += '<div class="wk-group-h done"><b>완료</b><i>' + doneItems.length + '</i></div>';
      doneItems.forEach(function (it) { html += wkRowHtml(it); });
    }
    return html;
  }
  function wkPaintResults() {
    var host = document.getElementById('wk-list-results');
    if (host) host.innerHTML = wkListResultsHtml(wkList());
    var btn = document.getElementById('wk-list-clear');
    if (btn) btn.classList.toggle('on', !!wkQueryNorm());
  }

  /* 단계 상태 글자 — 완료 · 진행중 · 실패 · 중지됨 · 대기 */
  function wkStatusText(st) {
    if (st === 'done') return '완료';
    if (st === 'run') return '진행중…';
    if (st === 'fail') return '실패';
    if (st === 'stop') return '중지됨';
    return '대기';
  }

  /* 복사 — 고른 리스트의 '대표님 실후기'와 '가이드라인' 내용만 클립보드로
     · 라벨은 붙이지 않고, 둘 사이는 엔터 한 번만 (2026-12-08) */
  function wkCopyPlan() {
    var it = wkItemAny(wkSel);
    if (!it) { K.toast('리스트를 먼저 골라 주세요'); return; }
    var rv = String(it.realReview || '').replace(/\r/g, '').trim();
    var gd = String(it.guideline || '').replace(/\r/g, '').trim();
    if (!rv && !gd) { K.toast('복사할 실후기·가이드라인이 없어요'); return; }
    var text = rv && gd ? (rv + '\n' + gd) : (rv || gd);
    if (K.copyText) K.copyText(text, '실후기·가이드라인을 복사했어요');
  }

  function workBossHtml() {
    var list = wkList().filter(function (it) { return !!it; });
    var openList = list.filter(function (it) { return !it.done; });
    var sel = wkSel ? wkItem(wkSel) : null;
    if (sel && sel.done) { sel = null; wkSel = ''; }
    if (!wkSel && openList.length) wkSel = openList[0].id;
    if (wkSel && !wkItem(wkSel)) wkSel = '';
    var html = '<div class="wk">';
    /* 리스트 — 새 리스트 입력칸은 처음에 펼쳐 두고, 접어 두면 그대로 기억해요 */
    html += '<div class="wk-list">';
    html += '<details class="wk-addbox" id="wk-addbox"' + (wkAddOpen ? ' open' : '') + '>'
      + '<summary>새 리스트</summary>'
      + '<form data-kh-form="wk-plan-new" autocomplete="off">'
      + '<div class="wk-quick">'
      + '<input type="text" name="title" maxlength="60" placeholder="제품명" aria-label="제품명">'
      + '</div>'
      + '<div class="wk-quick">'
      + '<input type="text" name="platform" maxlength="14" placeholder="플랫폼" aria-label="플랫폼" data-plat-pick="1" autocomplete="off">'
      + '<input type="text" name="amount" inputmode="numeric" maxlength="12" placeholder="금액" aria-label="금액">'
      + '<input type="date" name="due" value="' + esc(K.workLastDue ? K.workLastDue() : '') + '" aria-label="기간">'
      + '<label class="wk-insta-pick pick-insta"><input type="checkbox" name="insta"><span>인스타</span></label>'
      + '<label class="wk-insta-pick pick-blog"><input type="checkbox" name="blog" checked><span>블로그</span></label>'
      + '<label class="wk-insta-pick pick-clip"><input type="checkbox" name="clip"><span>클립</span></label>'
      + '</div>'
      + '<div class="wk-add-save"><button type="submit" class="wk-plan-save">등록</button></div>'
      + '</form></details>';
    /* 검색창 */
    var run = wkRunId ? wkOrderOf(wkRunId) : null;
    /* 2026-12-23 — 글감분석은 오피스 > 리스트와 상관없어요 · 소재에서 돌린 작업은 리스트 아래에 띄우지 않아요 */
    if (run && (run.topic || !wkItem(run.listId))) run = null;
    var running = !!wkBusy && !!run && run.status === 'run';
    html += '<div class="wk-search-row"><div class="wk-search">'
      + '<input class="wk-search-in" id="wk-list-search" type="text" value="' + esc(wkQuery) + '"'
      + ' placeholder="🔍 제품명·플랫폼 검색" aria-label="리스트 검색" autocomplete="off" spellcheck="false" enterkeyhint="search">'
      + '<button type="button" class="wk-search-x' + (wkQueryNorm() ? ' on' : '') + '" id="wk-list-clear" data-kh="wk-q-clear" aria-label="검색어 지우기">✕</button>'
      + '</div></div>';
    html += '<div id="wk-list-results">' + wkListResultsHtml(list) + '</div>';
    html += '</div>';
    if (run) {
      html += '<div class="wk-run">';
      run.steps.forEach(function (s, i) {
        var st = s.status || 'wait';
        html += '<div class="wk-step ' + esc(st) + '">'
          + '<span class="wk-step-n">' + (i + 1) + '</span>'
          + '<span class="wk-step-w"><b>' + esc(s.name || wkStepName(s.code)) + '</b><em>' + esc(wkStepSub(run, s)) + '</em></span>'
          + '<span class="wk-step-s">' + esc(wkStatusText(st)) + '</span>'
          + '</div>';
      });
      if (run.status === 'done') {
        html += '<button type="button" class="wk-open-done" data-kh="wk-go-done">글감분석에서 보기</button>';
      }
      if (run.status === 'stopped') {
        html += '<div class="wk-halted">중지했어요</div>';
      }
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  /* 완성한 작업물 — scope: 'boss' 전체 단계 · 단계 키('product'…)는 그 단계 결과만 */
  function workDoneHtml(scope) {
    var w = workDesk();
    scope = String(scope || 'boss');
    var isBoss = scope === 'boss';
    var stage = isBoss ? null : wkWantedStage(scope);
    if (!isBoss && !stage) isBoss = true;
    var list = w.orders.slice();
    if (!isBoss) {
      list = list.filter(function (o) {
        return (o.steps || []).some(function (st) { return st.stage === scope && st.status === 'done' && st.text; });
      });
    }
    if (!list.length) return '<p class="kh-empty-row">아직 완성한 작업물이 없어요</p>';
    var html = '<div class="wk-done">';
    if (!isBoss) {
      html += '<div class="wk-scope"><b>' + esc(stage.label) + '</b>'
        + '<em>' + esc(wkStepName(wkStageStaff(scope))) + '</em></div>';
    }
    list.forEach(function (o) {
      var label = o.status === 'done' ? ((o.issues && o.issues.length) ? '기안서 · 보완 필요' : '완성')
        : (o.status === 'run' ? '진행 중' : (o.status === 'stopped' ? '중지됨' : '미완성'));
      var idx = list.indexOf(o);
      html += '<details class="wk-done-card"' + (o.id === wkRunId || (!wkRunId && idx === 0) ? ' open' : '') + '>'
        + '<summary><b>' + esc(o.title || '제목 없음') + '</b><em>' + esc(hm(o.at) + ' · ' + label) + '</em></summary>'
        + '<div class="wk-done-body">';
      if (o.thumb) html += '<img class="wk-thumb" src="' + o.thumb + '" alt="">';
      (o.steps || []).forEach(function (s, i) {
        if (!isBoss && s.stage !== scope) return;
        html += '<div class="wk-step-out">'
          + '<div class="wk-step-h"><b>' + (isBoss && s.stage !== 'boss' ? (i + 1) + '. ' : '') + esc(s.name || wkStepName(s.code)) + '</b><em>' + esc(wkStepSub(o, s)) + '</em>'
          + (s.status === 'done' && s.text ? '<button type="button" class="wk-copy" data-kh="wk-copy" data-oid="' + esc(o.id) + '" data-i="' + i + '">복사</button>' : '<span>' + esc(wkStatusText(s.status === 'run' ? 'run' : (s.status || 'wait'))) + '</span>')
          + '</div>'
          + (s.err ? '<p class="wk-err">' + esc(s.err) + '</p>' : '')
          + (s.text ? '<pre class="wk-out">' + esc(s.text) + '</pre>' : '')
          + '</div>';
      });
      if (isBoss && o.final) {
        html += '<div class="wk-final"><div class="wk-step-h"><b>최종 완성본</b>'
          + '<button type="button" class="wk-copy" data-kh="wk-copy" data-oid="' + esc(o.id) + '" data-i="final">복사</button></div>'
          + '<pre class="wk-out">' + esc(o.final) + '</pre></div>';
      }
      html += '</div></details>';
    });
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     소재 — 리스트처럼 주제를 고르고 업무지시(제품·SEO 분석)해요
     · 기한 구간(오늘·이번 주·다음)은 두지 않고 적은 차례대로 보여 줘요
     · 반려견 칸은 맨 위에 매일 새 글감 3개를 인턴 한 명이 추천해 와요
  --------------------------------------------------------- */
  var srcSel = '';
  var srcOpen = '';   /* 2026-12-23 — 소재 > 반려견에서 눌러서 뒷글까지 펼쳐 둔 주제 */
  var ideaBusy = false;
  var ideaSeq = 0;   /* 글감 작업 번호 — 워치독이 접은 뒤에 늦게 온 옛 답은 버려요 */

  function srcNote(id) {
    var list = K.state().workNotes || [];
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }
  function srcIsDog(note) { return /반려견/.test(String((note && note.title) || '')); }
  function srcSave() { try { K.save(); } catch (e) { /* 무시 */ } }
  function srcRepaint() { wkRender(); }

  /* 글감 추천 상태 (하루 1회 · 이력은 AI 프롬프트에서 제외) */
  function dogIdeaState() {
    var h = H();
    if (!h.dogIdeas || typeof h.dogIdeas !== 'object') h.dogIdeas = { day: '', items: [], seen: [] };
    if (!Array.isArray(h.dogIdeas.items)) h.dogIdeas.items = [];
    if (!Array.isArray(h.dogIdeas.seen)) h.dogIdeas.seen = [];
    if (typeof h.dogIdeas.day !== 'string') h.dogIdeas.day = '';
    if (typeof h.dogIdeas.lastErr !== 'string') h.dogIdeas.lastErr = '';
    return h.dogIdeas;
  }
  /* 글감 담당 — 인턴 중 이름이나 맡은 업무에 '반글'이 있는 사원이 맡아요.
     (없으면 인턴 첫 사람, 인턴이 비면 WORK 사원) */
  function ideaStaff() {
    var gone = botGone();
    function hit(code) {
      var nm = wkNormName(botName(code));
      var role = wkNormName(botRole(code));
      return nm.indexOf('반글') >= 0 || role.indexOf('반글') >= 0;
    }
    var interns = deptStaff('intern').filter(function (c) { return c && !gone[c] && hit(c); });
    if (interns.length) return interns[0];
    var any = allCodes().filter(function (c) { return c && !gone[c] && hit(c); });
    if (any.length) return any[0];
    var list = deptStaff('intern');
    if (list.length) return list[0];
    var fallback = wkPickStaff();
    return fallback.length ? fallback[0] : '';
  }
  /* 글감은 하루 3~5개 — 부를 때마다 조금씩 달라요 */
  function dogIdeaCount() { return 3 + Math.floor(Math.random() * 3); }
  /* 글감분석 담당 — 인턴 중 '글감분석' 이름(맡은 업무)인 사원이 맡아요.
     없으면 인턴의 '반글', 그것도 없으면 인턴 첫 사람 */
  function wkIdeaStaff() {
    var gone = botGone();
    function named(word) {
      return function (c) {
        if (!c || gone[c]) return false;
        var nm = wkNormName(botName(c));
        var role = wkNormName(botRole(c));
        return nm.indexOf(word) >= 0 || role.indexOf(word) >= 0;
      };
    }
    var hitIntern = deptStaff('intern').filter(named('글감분석'));
    if (hitIntern.length) return hitIntern[0];
    var hitAny = allCodes().filter(named('글감분석'));
    if (hitAny.length) return hitAny[0];
    return ideaStaff();
  }
  /* ---------------------------------------------------------
     반려견 글감 중복 방지 — 문장부호·공백 무시 정규화 + 핵심 키워드 유사도
     · '반려견 글감'에 이미 있는 항목, 과거 추천·추가 이력과 비슷한 주제는 거른다
     · AI 가 실패하거나 부족하면 아래 로컬 풀에서도 같은 기준으로 골라 채운다
  --------------------------------------------------------- */
  var DOG_IDEA_SEEN_MAX = 400;
  var DOG_IDEA_GENERIC = ['강아지', '반려견', '댕댕이', '막둥이', '뭉뭉이', '멍멍이'];
  var DOG_IDEA_STOP = (function () {
    var raw = '언제 어떻게 왜 무슨 어떤 무엇 뭘 뭐 이유 때 것 수 있는 있을까 있을까요 있나요 할까 할까요 될까 될까요 일까 일까요 까요 '
      + '해요 해도 하면 하는 하고 해서 진짜 사실 정말 너무 최근 요즘 우리나라 총정리 정리 알아봐요 알아보기 확인 방법 궁금 걱정 비밀 '
      + '사실일까요 뭘까요 어쩌지 좋을까요 괜찮을까요 해야할까요 맞을까요 걸까요 건가요 나요 인가요 '
      + '대한 위해 통해 이번 오늘 저는 내가 우리가 그냥 다시 계속 얼마나 몇개 몇 마리 한개 두개 의미 있는지 무엇일까요 어떤건지 다 다른 이렇게 그렇게 저렇게 '
      + '혹시 과연 대체 도대체 딱 꼭 더 잘 못 안 때문 하나 하나요 했을까 했을까요 해줄 필요 좋은 많은 많이 적게 조금 아주 매우 제일 가장 자주 가끔 아직 이미 절대 특히 항상 매번 '
      + '미리 알고 준비하는 준비할 때마다 요즘같은 이런 저런 어떤게 어떤걸 엄청 완전 너무나 굉장히 어느순간 갑자기 '
      + '알아둬야 알아야 알아볼까 알아볼까요 알아봐야 해야할까 해야하나 해야해요 해야한다면 해주면 해주는 해줘야 해줄까 해준다면 '
      + '있을 때는 때도 때하면 거예요 거죠 거야 건데 안전한 위험한 크게 낮은 필수 보면 와서 주는 해줄 데도 없어도 없으면 아이 보호자 보호자님 집사 우리';
    var o = {};
    raw.split(/\s+/).forEach(function (w) { if (w) o[w] = 1; });
    DOG_IDEA_GENERIC.forEach(function (w) { o[w] = 1; });
    return o;
  })();
  var DOG_IDEA_PARTICLES = ['에서는', '에서도', '에게는', '한테는', '으로는', '으로도', '까지는', '부터는', '에서', '에게', '한테', '으로', '까지', '부터', '처럼', '같이', '보다', '이나', '이라도', '이라는', '이란', '라는', '은', '는', '이', '가', '을', '를', '에', '의', '도', '와', '과', '로', '만', '나', '야', '아'];
  var DOG_IDEA_VERB_SUF = ['해야할까요', '해야할까', '있을까요', '있을까', '있나요', '있나', '할까요', '될까요', '일까요', '할까', '될까', '일까', '하는지', '하는걸까요', '하는걸까', '하는', '해서', '하면', '해도', '하고', '했다', '한다', '되는', '되어', '되나요', '되나', '있어요', '있다', '있는', '없는', '없이', '없나요', '먹어도', '먹으면', '먹을', '먹고', '먹는', '주면', '줘도', '줄까', '볼까요', '볼까', '갈까요', '갈까', '올까요', '올까', '해요', '이에요', '예요', '인가요', '까요', '게요', '데요', '군요', '네요', '지요', '어요', '아요', '여요', '세요', '으세요', '하면은', '해야', '해줘', '주는', '줄때', '줄', '왔을때'];
  /* 로컬 폴백 글감 풀 — AI 가 실패·부족할 때 중복 필터를 통과한 것만 골라요 */
  var DOG_IDEA_POOL = [
    '강아지에게 크리스마스 선물로 장난감을 고를 때 피해야 할 소재와 안전 기준은?',
    '연말 불꽃놀이와 폭죽 소리에 놀란 강아지를 위한 대비법은?',
    '새해 카운트다운, 강아지와 함께 집에서 안전하게 보내는 방법은?',
    '크리스마스 트리와 전구를 강아지가 건드리지 않게 하는 방법이 있을까?',
    '겨울철 실내 난방으로 건조해진 강아지 피부, 보습 관리는 어떻게 할까?',
    '한파에 산책 대신 집에서 할 수 있는 노즈워크 놀이에는 뭐가 있을까?',
    '2027년 반려동물 관련 달라지는 제도, 미리 알아둬야 할 것은?',
    '반려견 보험 가입 전 꼭 확인해야 할 보장 범위와 면책 조항은?',
    '펫보험 청구가 거절되는 흔한 이유는 무엇일까?',
    '반려견 유치원 등원 전 확인해야 할 적응 훈련과 준비물은?',
    '펫시터에게 맡기기 전에 꼭 확인해야 할 안전 체크리스트는?',
    '층간소음으로 인한 반려견 짖음 민원, 어떻게 줄이고 대처할까?',
    '강아지가 산책 중 다른 개를 만나면 보내는 신호, 어떤 행동을 조심해야 할까?',
    '강아지가 보호자 몰래 시선을 피할 때, 혹시 불안하다는 뜻일까?',
    '강아지와 함께 사는 집에 손님이 왔을 때 스트레스를 줄이는 방법은?',
    '강아지가 침대에 올라오는 행동, 허용해도 괜찮을까?',
    '강아지가 문 앞에서 머뭇거리며 나가지 않으려 할 때는?',
    '강아지가 물건을 숨기는 행동, 그냥 두어도 되나?',
    '노령견에게 나타나는 인지기능장애 증상과 집에서 해줄 수 있는 환경 개선은?',
    '강아지 슬개골 탈구 예방, 집안에서 해결할 수 있는 미끄럼 방지와 운동은?',
    '수의사가 말하는 강아지 정기검진 항목, 나이대별로 무엇이 다를까?',
    '강아지 치석 제거 후에도 재발하지 않게 하는 관리법은?',
    '강아지가 밤에 자다가 일어나 헛짖을 때, 노화일까 불안일까?',
    '겨울철 관절이 약한 노령견을 위한 실내 체온 관리 팁은?',
    '강아지가 갑자기 물을 많이 마실 때 확인해야 할 질환은?',
    '중성화한 강아지의 체중 관리, 사료량과 간식 조절은 어떻게 할까?',
    '강아지 간식 알레르기, 흔한 원료와 대체 간식은?',
    '강아지 식사 후 바로 구토할 때 사료 알갱이 크기가 원인일 수 있을까?',
    '겨울철 강아지 수분 섭취, 물을 잘 안 마시면 어떻게 할까?',
    '강아지 피부와 털로 보이는 영양 불균형 신호, 아연 결핍은 어떤 증상일까?',
    '강아지 GPS 목걸이 선택 시 확인해야 할 통신 방식과 배터리 기준은?',
    '강아지 자동급식기 사용 시 주의할 점, 사료가 눅눅해지지 않게 하려면?',
    '반려견용 물티슈 워머, 진짜 필요할까?',
    '강아지 미끄럼 방지 매트, 소재별 장단점은?',
    '강아지 방석 세탁 주기와 소재별 관리법은?',
    '반려견 유모차, 경사와 계단에서 안전하게 끄는 방법은?',
    '요즘 인기인 강아지 노즈워크 매트, 실제 효과는?',
    '반려견 전용 수영장 이용 전 고려할 점은?',
    '2027년 반려동물 수제 간식 표시제, 달라지는 점은?',
    '강아지가 좋아하는 음악 장르가 따로 있을까?',
    '반려견과 함께 탈 수 있는 국내 기차·고속버스 규정 총정리',
    '강아지 사진 잘 찍는 법, 초점과 조명만 바꿔도 달라지는 팁',
    '반려견 동반 캠핑장 예약 시 확인해야 할 규정과 준비물은?',
    '강아지가 택배 상자를 보면 신나하는 이유가 있을까?',
    '겨울철 반려견 배변 패드 관리, 냄새 줄이는 보관법은?',
    '강아지 이름 짓기, 부르기 좋은 발음과 피해야 할 이름은?',
    '반려견 미용 후 스트레스 신호, 집에서 달래주는 방법은?',
    '강아지 노즈워크 장난감을 처음 시작할 때 난이도 조절은?',
    '강아지가 산책할 때 리드줄을 물고 놀려고 할 때 대처법은?',
    '반려견 장례·추모 문화, 요즘은 어떻게 달라지고 있을까?',
    '강아지와 함께 사는 1인 가구, 장시간 외출 시 안전 점검은?',
    '겨울철 반려견 옷, 입히는 게 좋을까 체온으로 판단하는 기준은?',
    '강아지가 신발을 보면 반가워하는 이유, 산책 예측일까?',
    '반려견 영양제 성분표 보는 법, 함량과 원산지는 어떻게 확인할까?'
  ];
  var dogIdeaSigCache = {};

  function dogIdeaNorm(t) {
    var s = String(t || '').toLowerCase().replace(/[^0-9a-z\uac00-\ud7a3]+/g, '');
    for (var i = 0; i < DOG_IDEA_GENERIC.length; i++) s = s.split(DOG_IDEA_GENERIC[i]).join('');
    return s;
  }
  function dogIdeaTokens(t) {
    var raw = String(t || '').toLowerCase().match(/[0-9a-z\uac00-\ud7a3]+/g) || [];
    var out = [];
    raw.forEach(function (w) {
      if (DOG_IDEA_STOP[w]) return;
      var i, p, sf;
      for (i = 0; i < DOG_IDEA_PARTICLES.length; i++) {
        p = DOG_IDEA_PARTICLES[i];
        if (w.length - p.length >= 2 && w.slice(-p.length) === p) { w = w.slice(0, -p.length); break; }
      }
      if (DOG_IDEA_STOP[w]) return;
      for (i = 0; i < DOG_IDEA_VERB_SUF.length; i++) {
        sf = DOG_IDEA_VERB_SUF[i];
        if (w.length - sf.length >= 2 && w.slice(-sf.length) === sf) { w = w.slice(0, -sf.length); break; }
      }
      if (w.length >= 2 && !DOG_IDEA_STOP[w] && out.indexOf(w) < 0) out.push(w);
    });
    return out;
  }
  function dogIdeaNgramSet(s, n) {
    var o = {};
    if (!s) return o;
    if (s.length < n) { o[s] = 1; return o; }
    for (var i = 0; i <= s.length - n; i++) o[s.slice(i, i + n)] = 1;
    return o;
  }
  function dogIdeaDice(a, b) {
    var ka = Object.keys(a), kb = Object.keys(b);
    if (!ka.length || !kb.length) return 0;
    var hit = 0;
    for (var i = 0; i < ka.length; i++) if (b[ka[i]]) hit++;
    return (2 * hit) / (ka.length + kb.length);
  }
  function dogIdeaSig(t) {
    var s = String(t || '').replace(/\s+/g, ' ').trim();
    var hit = dogIdeaSigCache[s];
    if (hit) return hit;
    if (Object.keys(dogIdeaSigCache).length > 800) dogIdeaSigCache = {};
    var sig = { n: dogIdeaNorm(s), t: dogIdeaTokens(s), g2: null, g3: null };
    dogIdeaSigCache[s] = sig;
    return sig;
  }
  function dogIdeaTokenMatch(a, b) {
    if (a === b) return true;
    if (a.length >= 2 && b.length >= 2 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return true;
    return a.length >= 3 && b.length >= 3 && a.slice(0, 2) === b.slice(0, 2);
  }
  function dogIdeaSimilar(a, b) {
    var sa = (a && typeof a === 'object') ? a : dogIdeaSig(a);
    var sb = (b && typeof b === 'object') ? b : dogIdeaSig(b);
    if (!sa || !sb || !sa.n || !sb.n) return false;
    if (sa.n === sb.n) return true;
    if (sa.n.length >= 8 && sb.n.length >= 8 && (sa.n.indexOf(sb.n) >= 0 || sb.n.indexOf(sa.n) >= 0)) return true;
    if (sa.t.length && sb.t.length) {
      var common = 0, usedB = {};
      for (var i = 0; i < sa.t.length; i++) {
        for (var j = 0; j < sb.t.length; j++) {
          if (!usedB[j] && dogIdeaTokenMatch(sa.t[i], sb.t[j])) { common++; usedB[j] = 1; break; }
        }
      }
      var mn = Math.min(sa.t.length, sb.t.length), mx = Math.max(sa.t.length, sb.t.length);
      if (common >= 3 && (common / mx >= 0.3 || common / mn >= 0.5)) return true;
      if (common >= 2 && common / mx >= 0.45) return true;
      if (common >= 2 && common / mn >= 0.6 && mn <= 4) return true;
    }
    if (!sa.g2) sa.g2 = dogIdeaNgramSet(sa.n, 2);
    if (!sb.g2) sb.g2 = dogIdeaNgramSet(sb.n, 2);
    if (dogIdeaDice(sa.g2, sb.g2) >= 0.5) return true;
    if (!sa.g3) sa.g3 = dogIdeaNgramSet(sa.n, 3);
    if (!sb.g3) sb.g3 = dogIdeaNgramSet(sb.n, 3);
    return dogIdeaDice(sa.g3, sb.g3) >= 0.38;
  }
  function dogIdeaListHas(list, t) {
    var sig = dogIdeaSig(t);
    for (var i = 0; i < list.length; i++) if (dogIdeaSimilar(sig, list[i])) return true;
    return false;
  }
  function dogNoteTexts(note) {
    var out = [];
    ((note && note.items) || []).forEach(function (x) {
      var t = String((x && x.text) || '').replace(/\s+/g, ' ').trim();
      if (t) out.push(t);
    });
    return out;
  }
  /* 현재 '반려견 글감'에 있는 모든 항목 + 과거 추천·추가 이력 (정규화 기준 중복 제거) */
  function dogSeenList(note) {
    var st = dogIdeaState();
    var out = [], keys = {};
    function push(t) {
      t = String(t || '').replace(/\s+/g, ' ').trim();
      if (!t) return;
      var k = dogIdeaNorm(t);
      if (!k || keys[k]) return;
      keys[k] = 1;
      out.push(t);
    }
    dogNoteTexts(note).forEach(push);
    (st.items || []).forEach(push);
    (st.seen || []).forEach(push);
    return out;
  }
  /* 현재 추천 목록에 남아 있던 항목 중 '반려견 글감'에 이미 있는 것·서로 비슷한 것을 정리 */
  function dogPruneIdeas(note) {
    var st = dogIdeaState();
    if (!st.items.length) return false;
    var noteSigs = dogNoteTexts(note).map(dogIdeaSig);
    var kept = [];
    var changed = false;
    st.items.forEach(function (raw) {
      var t = String(raw || '').replace(/\s+/g, ' ').trim();
      if (!t) { changed = true; return; }
      var sig = dogIdeaSig(t);
      for (var i = 0; i < noteSigs.length; i++) {
        if (dogIdeaSimilar(sig, noteSigs[i])) { changed = true; return; }
      }
      for (var j = 0; j < kept.length; j++) {
        if (dogIdeaSimilar(sig, kept[j])) { changed = true; return; }
      }
      if (t !== raw) changed = true;
      kept.push(t);
    });
    if (changed) {
      st.items = kept;
      try { saveH(); } catch (e) { /* 무시 */ }
    }
    return changed;
  }
  /* 로컬 폴백 풀에서 제외 목록과 겹치지 않는 글감을 골라요 */
  function dogPickFallback(want, exclude) {
    var out = [];
    var pool = DOG_IDEA_POOL.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    var ex = exclude || [];
    for (var k = 0; k < pool.length && out.length < want; k++) {
      var t = pool[k];
      if (dogIdeaListHas(ex, t)) continue;
      if (out.some(function (x) { return dogIdeaSimilar(x, t); })) continue;
      out.push(t);
    }
    return out;
  }
  function parseIdeaLines(text, seen, want) {
    var max = Math.max(3, Math.min(5, Number(want) || 3));
    var out = [];
    String(text || '').split(/\n+/).forEach(function (line) {
      var t = String(line || '')
        .replace(/^\s*(?:[-•·*]|\d+[.)]|[①-⑳])\s*/, '')
        .replace(/^\s*주제\s*[:：]\s*/, '')
        .replace(/[*#`]/g, '')
        .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
        .replace(/\s+/g, ' ').trim();
      if (!t || t.length < 4) return;
      if (/^[\[(]/.test(t)) return;
      if (dogIdeaListHas(seen, t)) return;
      if (out.some(function (x) { return dogIdeaSimilar(x, t); })) return;
      out.push(t);
    });
    return out.slice(0, max);
  }
  function ensureDogIdeas(force, note) {
    var st = dogIdeaState();
    var t = K.todayKey();
    if (!force && st.day === t) return;
    if (ideaBusy) return;
    /* 한 번 실패한 뒤에는 10분쯤 쉬어요 — 화면을 열 때마다 계속 부르지 않게 */
    if (!force && st.tryAt && Date.now() - num(st.tryAt) < 10 * 60 * 1000) return;
    if (!(K.aiOn && K.aiOn())) { if (force) K.toast('AI 키를 먼저 등록해 주세요'); return; }
    var who = ideaStaff();
    var seen = dogSeenList(note);
    var want = dogIdeaCount();
    /* 사장님이 소재 > 반려견에 직접 적어 둔 주제 — 말투·길이·모양을 예시로 보여 줘요 */
    var samples = dogNoteTexts(note).slice(-12);
    var ownNote = K.botNoteBlock ? String(K.botNoteBlock(who) || '').trim() : '';
    var sys = (ownNote ? (ownNote + '\n\n') : '')
      + '너는 케로홀딩스 인턴 ' + (botName(who) || '사원') + '이다. 네이버 블로그 케로베로네(반려견 케로·베로 이야기)에 쓸 새 글감을 찾아 온다.\n'
      + '사장님은 짧고 구체적인 걸 좋아한다. 이미 쓴 주제와 겹치면 안 된다.\n'
      + '답은 글감만 한 줄에 하나씩 쓴다. 번호·따옴표·설명·인사말 없이 쓴다.';
    var user = (seen.length ? ('[이미 저장했거나 추천했던 주제 — 아래와 같거나 비슷한 주제는 절대 다시 내지 마]\n' + seen.map(function (x) { return '- ' + x; }).join('\n') + '\n\n') : '')
      + (samples.length ? ('[사장님이 직접 적어 둔 글감 — 이 문체·길이·모양 그대로 써]\n' + samples.map(function (x) { return '- ' + x; }).join('\n') + '\n\n') : '')
      + '오늘은 ' + t + '이다.\n'
      + '이번에 처음 다룰 반려견 블로그 글감 ' + want + '개를 서로 다른 결로 골라 줘.\n'
      + '· 위 목록의 주제와 핵심 소재(질환·행동·음식·용품·법규·계절 등)가 겹치거나 말만 바꾼 제목은 금지.\n'
      + '· 최신 트렌드·계절·행동·건강·용품·법규·식습관 등 기존에 다루지 않은 방향에서 겨울·연말 등 지금 시기에 맞는 것도 섞어.\n'
      + '· "강아지 딸기 급여량 5kg 소형"처럼 키워드만 나열하지 말고, 위 예시처럼 사람이 블로그 제목으로 바로 쓸 수 있는 문장으로 써.\n'
      + '· 검색해서 유입될 만한 구체적인 주제로. 개수는 딱 ' + want + '개.';
    ideaBusy = true;
    srcRepaint();
    st.tryAt = Date.now();
    try { saveH(); } catch (e0) { /* 무시 */ }
    /* 2026-12-17 — 하루 1회 글감 3개는 빠르고 가벼운 작업이라 Flash로 바로, 18초 안에?
       · fast:true (Flash 즉시 · thinking 꺼짐) · Pro는 건너뛰어요
       · 그래도 안 끝나면 20초 워치독이 '찾는 중…'을 강제로 내리고, 실패 원인은 st.lastErr에 남겨요
       · AI 가 실패하거나 답이 부족하면 로컬 풀에서 같은 중복 필터를 거쳐 보충해요 */
    var runTag = ++ideaSeq;
    function finishResult(picked, why, ok) {
      ideaBusy = false;
      var s2 = dogIdeaState();
      /* 답을 기다리는 사이 사장님이 '반려견 글감'에 추가한 항목도 다시 걸러요 */
      var freshNote = kkWorkNoteByWordsDog() || note;
      var noteSigs = dogNoteTexts(freshNote).map(dogIdeaSig);
      var clean = [];
      (picked || []).forEach(function (raw) {
        var tt = String(raw || '').replace(/\s+/g, ' ').trim();
        if (!tt) return;
        var sg = dogIdeaSig(tt);
        for (var i = 0; i < noteSigs.length; i++) if (dogIdeaSimilar(sg, noteSigs[i])) return;
        if (clean.some(function (x) { return dogIdeaSimilar(sg, x); })) return;
        clean.push(tt);
      });
      if (clean.length < want) {
        var more = dogPickFallback(want - clean.length, seen.concat(clean));
        clean = clean.concat(more);
      }
      if (clean.length) {
        var outSeen = [], keys = {};
        seen.concat(clean).forEach(function (x) {
          var tt = String(x || '').replace(/\s+/g, ' ').trim();
          if (!tt) return;
          var k = dogIdeaNorm(tt);
          if (!k || keys[k]) return;
          keys[k] = 1;
          outSeen.push(tt);
        });
        s2.day = t;
        s2.items = clean;
        s2.seen = outSeen.slice(-DOG_IDEA_SEEN_MAX);
        s2.tryAt = 0;
        s2.lastErr = ok ? '' : (why || '');
        saveH();
        srcRepaint();
        if (force) K.toast('새 글감을 받아 왔어요');
      } else {
        /* 실패 원인은 카드에 바로 보여 줘요 — 10분 쿨다운(st.tryAt) 동안은 다시 부르지 않아요 */
        s2.lastErr = why || (ok ? '새 주제 없음' : '알 수 없는 이유');
        try { saveH(); } catch (eS) { /* 무시 */ }
        srcRepaint();
        if (force) K.toast('글감을 받지 못했어요 (' + (why || '알 수 없는 이유') + ')');
      }
    }
    window.setTimeout(function () {
      if (runTag !== ideaSeq || !ideaBusy) return;
      ideaSeq++;              /* 늦게 오는 옛 답은 버려요 */
      finishResult([], '시간 초과', false);
    }, 20000);
    function finishCb(fn) {
      return function (arg) {
        if (runTag !== ideaSeq) return;   /* 이미 워치독이 접은 작업 */
        fn(arg);
      };
    }
    try {
      var run = K.callGemini(sys, [], user, {
        maxTokens: 1800, temperature: 0.95,
        fast: true, smart: false, proOnce: false, fastOnFallback: true,
        perModelMs: 8000, timeoutMs: 18000, json: false
      });
      if (!run || typeof run.then !== 'function') { finishResult([], '연결 실패', false); return; }
      run.then(finishCb(function (text) {
        var picked = parseIdeaLines(text, seen, want);
        finishResult(picked, '', true);
      })).catch(finishCb(function (err) {
        finishResult([], ideaErrText(err), false);
      }));
    } catch (e) {
      finishResult([], ideaErrText(e), false);
    }
  }
  /* 실패 토스트에 한 단어로 붙일 사유 */
  function ideaErrText(err) {
    if (!err) return '알 수 없는 이유';
    var st = Number(err.status);
    var msg = String(err.message || '');
    if (err.timeout) return '시간 초과';
    if (msg === 'no-key') return 'AI 키 없음';
    if (st === 429) return '한도 초과';
    if (st === 400 || st === 401 || st === 403) return '키 오류';
    if (st === 404) return '모델 사용 불가';
    if (st >= 500) return '서버 오류';
    if (/^empty/.test(msg)) return '빈 답';
    if (/^all-failed/.test(msg)) return '응답 없음';
    return '연결 실패';
  }
  function dogIdeasHtml(note) {
    dogPruneIdeas(note);
    var st = dogIdeaState();
    var html = '<div class="wk-ideas">';
    html += '<div class="wk-ideas-h"><b>반려견 글감 추천</b>'
      + (ideaBusy ? '<span class="wk-ideas-busy">찾는 중…</span>' : '')
      + '<button type="button" class="wk-ideas-refresh' + (ideaBusy ? ' on' : '') + '" data-kh="idea-refresh" aria-label="새 글감 받기"'
      + (ideaBusy ? ' disabled aria-disabled="true"' : '') + '>↻</button></div>';
    if (st.items.length) {
      html += '<div class="wk-ideas-list">';
      st.items.forEach(function (t2, i) {
        html += '<div class="wk-idea"><span>' + esc(t2) + '</span>'
          + '<button type="button" class="wk-idea-add" data-kh="idea-add" data-i="' + i + '">추가</button></div>';
      });
      html += '</div>';
    } else {
      var missHtml = ideaBusy ? '글감을 찾는 중…'
        : (st.day === K.todayKey() ? '새 글감은 ↻ 버튼으로 받아요'
          : (st.lastErr ? ('오늘 글감을 못 가져왔어요 (' + esc(st.lastErr) + ')') : '오늘의 글감을 기다리고 있어요'));
      html += '<p class="wk-idea-empty">' + missHtml + '</p>';
    }
    html += '</div>';
    return html;
  }

  function workSourceHtml(noteId) {
    var note = srcNote(noteId);
    if (!note) return '';
    var isDog = srcIsDog(note);
    if (isDog) {
      dogPruneIdeas(note);
      ensureDogIdeas(false, note);
    }
    var items = Array.isArray(note.items) ? note.items : [];
    if (srcSel && !items.some(function (x) { return x && x.id === srcSel; })) srcSel = '';
    if (srcOpen && !items.some(function (x) { return x && x.id === srcOpen; })) srcOpen = '';
    if (!srcSel && items.length) srcSel = items[0].id;
    var run = wkRunId ? wkOrderOf(wkRunId) : null;
    var running = !!wkBusy && !!run && run.status === 'run';
    var html = '<div class="wk wk-src" data-src-note="' + esc(note.id) + '">';
    if (isDog) html += dogIdeasHtml(note);
    /* 주제 적기 — 접지 않고 바로 적어서 추가 */
    html += '<form class="wk-src-add" data-kh-form="src-add" data-note="' + esc(note.id) + '" autocomplete="off">'
      + '<input type="text" name="topic" placeholder="주제" aria-label="주제">'
      + '<button type="submit">등록</button></form>';
    /* 주제 목록 — 적은 차례대로 */
    html += '<div class="wk-src-list">';
    if (!items.length) html += '<p class="kh-empty-row">아직 주제가 없어요 · 위에 적고 등록해 보세요</p>';
    items.forEach(function (it) {
      if (!it || !it.id) return;
      /* 2026-12-23 — 평소 1줄 말줄임, 누르면 그 자리에서 줄바꿈해 뒷글 전체를 펼쳐요 */
      var isOpen = srcOpen === it.id;
      html += '<div class="wk-row' + (srcSel === it.id ? ' on' : '') + (isOpen ? ' open' : '') + '">'
        + '<button type="button" class="wk-pick" data-kh="src-sel" data-id="' + esc(it.id) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '">'
        + '<i class="wk-radio" aria-hidden="true"></i>'
        + '<span class="wk-row-t"><span class="wk-row-l1"><b>' + esc(it.text) + '</b></span>'
        + (it.done ? '<span class="wk-row-meta"><i class="wk-badge due">쓴 글</i></span>' : '')
        + '</span></button>'
        + '<button type="button" class="wk-done-btn' + (it.done ? ' on' : '') + '" data-kh="src-done" data-id="' + esc(it.id) + '" aria-pressed="' + (!!it.done) + '">'
        + (it.done ? '완료됨' : '완료') + '</button>'
        + '<button type="button" class="wk-del" data-kh="src-del" data-id="' + esc(it.id) + '" aria-label="주제 지우기">✕</button>'
        + '</div>';
    });
    html += '</div>';
    if (run) {
      html += '<div class="wk-run">';
      run.steps.forEach(function (s, i) {
        var stt = s.status || 'wait';
        html += '<div class="wk-step ' + esc(stt) + '">'
          + '<span class="wk-step-n">' + (i + 1) + '</span>'
          + '<span class="wk-step-w"><b>' + esc(s.name || wkStepName(s.code)) + '</b><em>' + esc(wkStepSub(run, s)) + '</em></span>'
          + '<span class="wk-step-s">' + esc(wkStatusText(stt)) + '</span>'
          + '</div>';
      });
      if (run.status === 'done') {
        html += '<button type="button" class="wk-open-done" data-kh="wk-go-done">' + (run.topic ? '글감분석에서 보기' : '제품 분석에서 보기') + '</button>';
      }
      if (run.status === 'stopped') {
        html += '<div class="wk-halted">중지했어요 · 다시 하려면 시작을 눌러 주세요</div>';
      }
      html += '</div>';
    }
    /* 시작 / 중지 — 오른쪽 아래 둥 떠 있는 버튼 (스크롤해도 그 자리)
       2026-12-23 — 시작은 연파랑·연보라 하트 모양(뽀송 입체감 + 동동 떠다님) */
    var canStart = !!(srcSel && !wkBusy);
    html += running
      ? '<button type="button" class="wk-fab stop on" data-kh="wk-stop">중지</button>'
      : '<button type="button" class="wk-fab start' + (canStart ? ' on' : '') + '" data-kh="src-order"'
        + (canStart ? '' : ' disabled aria-disabled="true"') + '>' + wkFabHeartSvg() + '<span class="wk-fab-t">시작</span></button>';
    html += '</div>';
    return html;
  }
  K.workSourceHtml = workSourceHtml;
  /* 소재 > 반려견 시작 버튼 — 하트 실루엣(연파랑→연보라) + 부드러운 안쪽 하이라이트·그림자 */
  function wkFabHeartSvg() {
    var heart = 'M50 86 C 24 67 6 49 6 30 C 6 15 17 5 31 5 C 40 5 46 9 50 17 C 54 9 60 5 69 5 C 83 5 94 15 94 30 C 94 49 76 67 50 86 Z';
    return '<svg class="wk-fab-heart" viewBox="0 0 100 92" aria-hidden="true" focusable="false">'
      + '<defs>'
      + '<linearGradient id="wkFabHFill" x1="12" y1="4" x2="88" y2="88" gradientUnits="userSpaceOnUse">'
      + '<stop offset="0" stop-color="#eaf6ff"/><stop offset=".45" stop-color="#d2e4ff"/><stop offset="1" stop-color="#d3c3fb"/>'
      + '</linearGradient>'
      + '<radialGradient id="wkFabHGlow" cx=".34" cy=".22" r=".62">'
      + '<stop offset="0" stop-color="#ffffff" stop-opacity=".92"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>'
      + '</radialGradient>'
      + '<linearGradient id="wkFabHShade" x1="50" y1="46" x2="50" y2="92" gradientUnits="userSpaceOnUse">'
      + '<stop offset="0" stop-color="#ae9bea" stop-opacity="0"/><stop offset="1" stop-color="#a48fe6" stop-opacity=".45"/>'
      + '</linearGradient>'
      + '<filter id="wkFabHBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.4"/></filter>'
      + '<clipPath id="wkFabHClip"><path d="' + heart + '"/></clipPath>'
      + '</defs>'
      + '<path d="' + heart + '" fill="url(#wkFabHFill)" stroke="#c5bcf0" stroke-width="1.6"/>'
      + '<g clip-path="url(#wkFabHClip)">'
      + '<ellipse cx="34" cy="25" rx="19" ry="11" fill="url(#wkFabHGlow)" transform="rotate(-24 34 25)"/>'
      + '<ellipse cx="70" cy="25" rx="9" ry="5.5" fill="#ffffff" opacity=".38" transform="rotate(20 70 25)" filter="url(#wkFabHBlur)"/>'
      + '<ellipse cx="50" cy="86" rx="36" ry="20" fill="url(#wkFabHShade)" filter="url(#wkFabHBlur)"/>'
      + '</g>'
      + '<path d="' + heart + '" fill="none" stroke="#ffffff" stroke-opacity=".6" stroke-width="1.3" transform="translate(1.6 2) scale(.968)"/>'
      + '</svg>';
  }

  /* 소재 주제 한 줄 더하기 · 지우기 · 쓴 글 표시 */
  function srcAddTopic(noteId, text) {
    var note = srcNote(noteId);
    if (!note) return;
    var t = String(text || '').replace(/\s+/g, ' ').trim();
    if (!t) { K.toast('주제를 적어 주세요'); return; }
    if (!Array.isArray(note.items)) note.items = [];
    note.items.unshift({ id: K.uid('wni-'), text: t });
    srcSel = note.items[0].id;
    srcOpen = '';
    srcSave();
    srcRepaint();
  }
  function srcDelTopic(noteId, itemId) {
    var note = srcNote(noteId);
    if (!note || !Array.isArray(note.items)) return;
    note.items = note.items.filter(function (x) { return !x || x.id !== itemId; });
    if (srcSel === itemId) srcSel = '';
    if (srcOpen === itemId) srcOpen = '';
    srcSave();
    srcRepaint();
  }
  function srcToggleDone(noteId, itemId) {
    var note = srcNote(noteId);
    if (!note || !Array.isArray(note.items)) return;
    note.items.forEach(function (x) { if (x && x.id === itemId) x.done = !x.done; });
    srcSave();
    srcRepaint();
  }
  /* 추천 글감을 주제로 넣기 — 목록에서 바로 빼고 이력에도 남겨 다시 안 나오게 */
  function ideaAdd(i) {
    var st = dogIdeaState();
    var note = kkWorkNoteByWordsDog();
    if (!note) return;
    var t = String(st.items[i] || '').replace(/\s+/g, ' ').trim();
    if (!t) return;
    if (!Array.isArray(note.items)) note.items = [];
    if (!note.items.some(function (x) { return x && dogIdeaSimilar(x.text, t); })) {
      note.items.unshift({ id: K.uid('wni-'), text: t });
      srcSel = note.items[0].id;
      srcOpen = '';
    }
    /* 지금 추천 목록에서 같은 항목·비슷한 항목을 즉시 지워요 */
    st.items = st.items.filter(function (x) { return !dogIdeaSimilar(x, t); });
    if (!st.seen.some(function (x) { return dogIdeaSimilar(x, t); })) st.seen.push(t);
    st.seen = st.seen.slice(-DOG_IDEA_SEEN_MAX);
    srcSave();
    saveH();
    srcRepaint();
    K.toast('주제에 넣었어요');
  }
  function kkWorkNoteByWordsDog() {
    var list = K.state().workNotes || [];
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n && !n.hr && String(n.title || '').indexOf('반려견') >= 0) return n;
    }
    return null;
  }

  /* 설정 — kind: 'boss' · 'team' · 단계 키 */
  function workSetHtml(kind) {
    var w = workDesk();
    kind = String(kind || 'boss');
    var notes = kind === 'team' ? w.teamNotes : (kind === 'boss' ? w.bossNotes : wkStageNotes(kind));
    var html = '<div class="wk-set">';
    /* 상단 고정 바 — 입력 · 직원(누르면 목록이 접었다 펴저요) */
    html += '<div class="wk-set-bar">'
      + '<button type="button" class="wk-bar-in" data-kh="wk-note-add" data-kind="' + esc(kind) + '">입력</button>';
    html += '</div>';
    html += '<div class="wk-set-list">';
    if (!notes.length) html += '<p class="kh-empty-row">아직 주의사항 카드가 없어요</p>';
    notes.forEach(function (n) {
      html += '<div class="wk-note" data-note="' + esc(n.id) + '">'
        + '<span class="wk-note-t">' + esc(n.text) + '</span>'
        + '<button type="button" class="wk-note-e" data-kh="wk-note-edit" data-kind="' + esc(kind) + '" data-id="' + esc(n.id) + '" aria-label="고치기">✎</button>'
        + '<button type="button" class="wk-note-x" data-kh="wk-note-del" data-kind="' + esc(kind) + '" data-id="' + esc(n.id) + '" aria-label="지우기">✕</button>'
        + '</div>';
    });
    html += '</div>';
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     WORK 카드칸 — 제품 분석 · SEO 분석 결과를 칸마다 담고 결재해요
     · 수락 → 승인건(부제)으로 옮기고 5개까지만 남겨요(6번째면 가장 오래된 것부터)
     · 보완요청 → 그 사원에게 다시 맡겨요 · 거절 → 지워요
  --------------------------------------------------------- */
  var wkCardNoteOpen = '';
  var wkCardOpen = {};      /* 사용자가 펼쳐 둔 카드 결과 */
  function wkStageLabel(stage) {
    if (stage === 'seo') return 'SEO 및 키워드 분석';
    if (stage === 'idea') return '글감분석';
    return '제품 및 브랜드 분석';
  }
  /* 분석건·승인건은 한 단계마다 5개까지만 — 넘치면 가장 오래된 것부터 지워요 (2026-12-08) */
  var WK_KEEP_CARDS = 5;
  function wkAnalysisKindOf(x) { return (x && x.status === 'accepted') ? 'accepted' : 'pending'; }
  function wkTrimAnalyses(list) {
    var arr = Array.isArray(list) ? list : [];
    var cut = {};
    ['product', 'seo', 'idea'].forEach(function (st) {
      ['accepted', 'pending'].forEach(function (kind) {
        arr.filter(function (x) { return x && x.stage === st && wkAnalysisKindOf(x) === kind; })
          .sort(function (a, b) { return (num(b.acceptedAt) || num(b.at)) - (num(a.acceptedAt) || num(a.at)); })
          .slice(WK_KEEP_CARDS)
          .forEach(function (x) { cut[x.id] = 1; });
      });
    });
    var ids = Object.keys(cut);
    if (!ids.length) return arr;
    ids.forEach(function (id) { delete wkCardOpen[id]; if (wkCardNoteOpen === id) wkCardNoteOpen = ''; });
    return arr.filter(function (x) { return !cut[x.id]; });
  }
  /* 화면을 그리는 중에 저장이 겹치지 않게 — 5개를 넘겨 지운 게 있으면 다음 틱에 한 번만 저장 */
  var wkTrimSaveT = 0;
  function wkTrimSaveSoon() {
    if (wkTrimSaveT) return;
    wkTrimSaveT = window.setTimeout(function () {
      wkTrimSaveT = 0;
      try { saveH(); } catch (e) { /* 무시 */ }
    }, 0);
  }
  function wkAnalyses() {
    var w = workDesk();
    if (!Array.isArray(w.analyses)) w.analyses = [];
    w.analyses = w.analyses.filter(function (x) {
      return x && typeof x === 'object' && x.id && (x.stage === 'product' || x.stage === 'seo' || x.stage === 'idea');
    });
    w.analyses.forEach(function (x) {
      if (!Array.isArray(x.cards)) x.cards = [];
      if (x.status !== 'accepted') x.status = 'pending';
    });
    var was = w.analyses.length;
    w.analyses = wkTrimAnalyses(w.analyses);
    if (w.analyses.length !== was) wkTrimSaveSoon();
    return w.analyses;
  }
  /* 카드 글로 다듬기 — AI가 text 를 배열·객체로 보내도 글자로 펴져요
     (예전에는 [object Object] 나 "text": {...} 가 그대로 카드에 보였어요) */
  function wkCellText(v, depth) {
    depth = Number(depth) || 0;
    if (v == null) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'number' || typeof v === 'boolean') return String(v);
    if (depth > 3) return '';
    if (Array.isArray(v)) {
      var lines = [];
      v.forEach(function (x) {
        if (x == null) return;
        if (typeof x === 'string' || typeof x === 'number') {
          var s = String(x).trim();
          if (s) lines.push(/^[-•·*]|^\d+[.)]/.test(s) ? s : ('- ' + s));
          return;
        }
        if (typeof x === 'object') {
          var t = x.title || x.name || x.label || x.head || x.key || '';
          var b = (x.text != null ? x.text : (x.body != null ? x.body : (x.desc != null ? x.desc : (x.content != null ? x.content : x.value))));
          var bt = wkCellText(b, depth + 1);
          if (t && bt) lines.push('- ' + String(t).trim() + ': ' + bt.replace(/^-\s*/, ''));
          else if (t || bt) lines.push('- ' + (bt || String(t)));
        }
      });
      return lines.join('\n');
    }
    if (typeof v === 'object') {
      var out = [];
      Object.keys(v).forEach(function (k) {
        var one = wkCellText(v[k], depth + 1);
        if (one) out.push('- ' + k + ': ' + one.replace(/^-\s*/, ''));
      });
      return out.join('\n');
    }
    return String(v);
  }
  /* 글로 온 값이 JSON 조각이면 풀어서 보여 줘요 ("text": "..." 같은 키가 카드에 남지 않게) */
  function wkTextClean(v) {
    var s = wkCellText(v, 0).replace(/\r/g, '').trim();
    if (!s) return '';
    var t = s.replace(/^\s*```[a-z]*\s*/i, '').replace(/\s*```\s*$/, '').trim();
    if (/^[[{]/.test(t) && /[\]}]$/.test(t)) {
      var o = wkJsonParseLoose(t);
      if (o && typeof o === 'object') {
        if (o.text != null) s = wkCellText(o.text, 1);
        else if (o.card || o.body || o.content) s = wkCellText(o.card || o.body || o.content, 1);
        else s = wkCellText(o, 1);
      }
    }
    /* 앞에 붙은 "text": 같은 키 조각을 떼어내요 */
    return String(s).replace(/^\s*["']?(?:text|body|content|desc|value)["']?\s*[:：]\s*/i, '').trim();
  }
  /* 잘린 JSON도 건지기 — 문자열·괄호를 닫아 다시 읽어 봐요 */
  function wkJsonClose(s) {
    var src = String(s || '');
    var stack = [], str = false, esc2 = false;
    for (var i = 0; i < src.length; i++) {
      var ch = src.charAt(i);
      if (str) {
        if (esc2) esc2 = false;
        else if (ch === '\\') esc2 = true;
        else if (ch === '"') str = false;
        continue;
      }
      if (ch === '"') { str = true; continue; }
      if (ch === '{' || ch === '[') stack.push(ch);
      else if (ch === '}' || ch === ']') { if (stack.length) stack.pop(); }
    }
    var out = src;
    if (esc2) out = out.slice(0, -1);
    if (str) out += '"';
    out = out.replace(/[,\s]+$/, '');
    out = out.replace(/[:,\s]+$/, '');
    while (stack.length) {
      var o = stack.pop();
      out += (o === '{' ? '}' : ']');
    }
    return out;
  }
  function wkJsonParseLoose(s) {
    var src = String(s || '').trim();
    if (!src) return null;
    var a = src.indexOf('{');
    if (a < 0) a = src.indexOf('[');
    if (a < 0) return null;
    var body = src.slice(a);
    var tries = [body, wkJsonClose(body)];
    var last = body.lastIndexOf('}');
    if (last > 0) tries.push(wkJsonClose(body.slice(0, last + 1)));
    for (var i = 0; i < tries.length; i++) {
      try {
        var o = JSON.parse(tries[i]);
        if (o && typeof o === 'object') return o;
      } catch (e) { /* 다음 방법 */ }
    }
    return null;
  }

  /* 제목 순서와 칸 수를 맞춰요 — AI가 빠뜨린 칸은 빈 칸으로 두고 제목만 세워 둬요 */
  function wkNormCards(stage, list) {
    var titles = wkCardTitles(stage);
    var got = {};
    var rest = [];
    (list || []).forEach(function (it) {
      if (!it) return;
      var t = String(it.title || it.name || it.head || it.label || '').replace(/\s+/g, ' ').trim();
      var body = wkTextClean(it.text != null ? it.text : (it.body != null ? it.body : (it.content != null ? it.content : (it.desc != null ? it.desc : (it.value != null ? it.value : it.items)))));
      var hit = -1;
      for (var k = 0; k < titles.length; k++) {
        if (wkNormName(titles[k]) === wkNormName(t)) { hit = k; break; }
      }
      if (hit < 0) { rest.push(body); return; }
      if (got[hit] == null) got[hit] = body;
    });
    var ri = 0;
    return titles.map(function (t, i) {
      if (got[i] == null && ri < rest.length) { got[i] = rest[ri]; ri += 1; }
      return { title: t, text: wkTextClean(got[i] == null ? '' : got[i]) };
    });
  }
  /* AI 답을 카드로 — JSON이 아니면 제목 줄로 나눠 봐요 */
  function wkParseCards(text, stage) {
    var titles = wkCardTitles(stage);
    var raw = String(text || '').replace(/\r/g, '').trim();
    var obj = wkJsonParseLoose(raw);
    var list = null;
    if (obj && typeof obj === 'object') {
      if (Array.isArray(obj.cards)) list = obj.cards;
      else if (Array.isArray(obj.items)) list = obj.items;
      else if (Array.isArray(obj[stage])) list = obj[stage];
      else if (Array.isArray(obj.data)) list = obj.data;
      else {
        /* {"카드제목": "내용"} 모양으로 왔을 때 */
        var keys = Object.keys(obj).filter(function (k) { return obj[k] != null && typeof obj[k] !== 'function'; });
        if (keys.length) {
          list = keys.map(function (k) { return { title: k, text: obj[k] }; });
        }
      }
    }
    if (!list) {
      var idxs = titles.map(function (t) { return raw.indexOf(t); });
      var any = idxs.some(function (i) { return i >= 0; });
      if (any) {
        list = [];
        for (var i = 0; i < titles.length; i++) {
          var st = idxs[i];
          var en = raw.length;
          for (var j = 0; j < titles.length; j++) if (idxs[j] > st && idxs[j] < en) en = idxs[j];
          list.push({ title: titles[i], text: st >= 0 ? raw.slice(st + titles[i].length, en).replace(/^[\s:·:—–\-]+/, '').trim() : '' });
        }
      } else {
        list = [{ title: titles[0], text: raw }];
      }
    }
    return wkNormCards(stage, list);
  }
  /* 단계가 끝나면 카드 결과를 저장해요 (같은 업무·같은 단계는 덮어써요) */
  function wkSaveAnalysis(order, st, cards) {
    var list = wkAnalyses();
    var id = 'wa-' + order.id + '-' + st.stage;
    var row = null;
    list.forEach(function (x) { if (x.id === id) row = x; });
    var it = wkItemAny(order.listId);
    var parts = (it && K.workItemParts) ? K.workItemParts(it) : { title: (it && it.title) || order.title || '' };
    if (!row) { row = { id: id, stage: st.stage, orderId: order.id, listId: order.listId, status: 'pending' }; list.unshift(row); }
    row.title = parts.title || order.title || '제목 없음';
    row.brand = (it && it.brand) || order.brand || '';
    row.staff = st.code || '';
    row.cards = wkNormCards(st.stage, cards);
    row.at = Date.now();
    row.round = num(st.round, 1);
    /* 글감분석 — 수락 때 '소재 > 반려견' 원본 주제를 찾아 지울 수 있게 연결 키를 남겨요 (기존 필드 보존) */
    if (st.stage === 'idea' && (order.topic || order.noteId)) {
      if (order.noteId) row.noteId = order.noteId;
      if (order.listId) row.itemId = order.listId;
      if (!row.topic) row.topic = wkOrderTopic(order);
    }
    /* 5개를 넘긴 분석건·승인건은 저장할 때도 오래된 것부터 지워요 */
    list = wkTrimAnalyses(list);
    workDesk().analyses = list;
    if (list.length > 40) {
      var keep = list.filter(function (x) { return x.status === 'accepted'; });
      var pend = list.filter(function (x) { return x.status !== 'accepted'; });
      var room = Math.max(0, 40 - keep.length);
      list.length = 0;
      Array.prototype.push.apply(list, keep.concat(pend.slice(0, room)));
    }
    return row;
  }
  function wkAnalysisOf(id) {
    var hit = null;
    wkAnalyses().forEach(function (x) { if (x.id === id) hit = x; });
    return hit;
  }
  function wkAnalysisRows(stage, status) {
    return wkAnalyses().filter(function (x) {
      return x.stage === stage && (status === 'accepted' ? x.status === 'accepted' : x.status !== 'accepted');
    }).sort(function (a, b) {
      return (num(b.acceptedAt) || num(b.at)) - (num(a.acceptedAt) || num(a.at));
    });
  }
  function wkCardGridHtml(row) {
    var html = '<div class="wk-cgrid">';
    (row.cards || []).forEach(function (c, i) {
      html += '<div class="wk-ccell">'
        + '<div class="wk-ccell-h"><b>' + esc(c.title) + '</b>'
        + (row.status === 'accepted' ? '' : '<button type="button" class="wk-ctitle" data-kh="wk-card-title" data-id="' + esc(row.id) + '" data-i="' + i + '" aria-label="카드 제목 고치기">✎</button>')
        + '<button type="button" class="wk-ccopy" data-kh="wk-card-copy" data-id="' + esc(row.id) + '" data-i="' + i + '" aria-label="이 칸 복사">복사</button>'
        + '</div>'
        + '<pre class="wk-ctext">' + esc(wkTextClean(c.text) || '—') + '</pre>'
        + '</div>';
    });
    html += '</div>';
    return html;
  }
  function wkStageNorm(stage) {
    var s = String(stage || '');
    return (s === 'seo' || s === 'idea') ? s : 'product';
  }
  /* 카드 머리말의 사원 줄 — 글감분석은 '글감분석 글감분석' 두 번 쓰지 않고 하나만 두고 그 옆에 날짜·시간을 적어요 (2026-12-23) */
  function wkCresWhoHtml(row, stage, accepted, tail) {
    var label = wkStageLabel(stage);
    var name = botName(row.staff) || '';
    var html = '<div class="wk-cres-who">' + avatar(row.staff, 28);
    if (stage === 'idea') {
      html += '<b>' + esc(label) + '</b>';
      if (name && wkNormName(name) !== wkNormName(label)) html += '<em class="wk-who-name">' + esc(name) + '</em>';
      html += '<em class="wk-cres-at">' + esc(fileTime(accepted ? (row.acceptedAt || row.at) : row.at) + (accepted ? ' 수락' : '')) + '</em>';
    } else {
      html += '<b>' + esc(name || '사원') + '</b><em>' + esc(label) + '</em>';
    }
    html += String(tail || '') + '</div>';
    return html;
  }
  function workAnalysisHtml(stage) {
    stage = wkStageNorm(stage);
    var isIdea = stage === 'idea';
    var rows = wkAnalysisRows(stage, 'pending');
    var html = '<div class="wk-cards">';
    if (!rows.length) html += '<p class="kh-empty-row">아직 올라온 분석이 없어요 · 시작을 누르면 여기로 올라와요</p>';
    rows.forEach(function (row) {
      html += '<details class="wk-cres' + (isIdea ? ' idea' : '') + '" data-wkc="' + esc(row.id) + '"' + (wkCardOpen[row.id] || rows.length === 1 ? ' open' : '') + '>'
        + '<summary><b' + (isIdea ? ' class="wk-cres-t" style="white-space:normal;overflow:visible;text-overflow:clip;line-height:1.42;word-break:break-word;overflow-wrap:anywhere"' : '') + '>' + esc(isIdea ? wkIdeaFullTitle(row) : row.title) + '</b>'
        + (isIdea ? '' : '<em>' + esc((row.brand ? row.brand + ' · ' : '') + fileTime(row.at)) + '</em>') + '</summary>'
        + '<div class="wk-cres-body">'
        + wkCresWhoHtml(row, stage, false)
        + wkCardGridHtml(row)
        + '<div class="wk-cbtns">'
        + '<button type="button" class="wk-cok" data-kh="wk-card-ok" data-id="' + esc(row.id) + '">수락</button>'
        + '<button type="button" class="wk-cno" data-kh="wk-card-no" data-id="' + esc(row.id) + '">보완요청</button>'
        + '<button type="button" class="wk-cdel" data-kh="wk-card-del" data-id="' + esc(row.id) + '">거절</button>'
        + '</div>'
        + (wkCardNoteOpen === row.id
          ? '<form class="wk-cnote" data-kh-form="wk-card-rework" data-id="' + esc(row.id) + '" autocomplete="off">'
            + '<textarea name="note" rows="3" maxlength="600" placeholder="보완할 내용을 적어 주세요"></textarea>'
            + '<div class="wk-cnote-btns"><button type="submit" class="wk-cok">보낼게요</button>'
            + '<button type="button" class="wk-cno" data-kh="wk-card-no-cancel">취소</button></div></form>'
          : '')
        + '</div></details>';
    });
    html += '</div>';
    return html;
  }
  /* 승인건 전체 복사 — 카드칸을 '- 제목 / 내용' 차례로 (제목 추천 칸은 빼요) */
  function wkCopyLine(s) { return String(s == null ? '' : s).replace(/[ \t]+/g, ' ').trim(); }
  /* '제목 추천 및 소제목 추천'처럼 한 칸에 같이 있으면 소제목 부분만 남겨요 */
  function wkCopySubHeads(body) {
    var s = String(body || '').replace(/\r/g, '');
    var re = /(?:^|\n)[ \t>*#\-•·]*\s*소제목/g;
    var m, at = -1;
    while ((m = re.exec(s))) {
      at = m.index + (m[0].charAt(0) === '\n' ? 1 : 0);
      if (re.lastIndex <= m.index) re.lastIndex = m.index + 1;
    }
    if (at < 0) at = s.indexOf('소제목');
    if (at < 0) return '';
    /* 앞에 붙은 빈 줄·목록 기호·콜론을 먼저 떼어야 머리말이 '소제목'으로 시작해요 */
    var tail = s.slice(at).replace(/^[\s:：·\-–—]+/, '');
    var head = tail.match(/^소제목[^\n:：]{0,24}[:：]?[ \t]*\n?/);
    if (head) tail = tail.slice(head[0].length);
    return tail.replace(/^[\s:：·\-–—]+/, '').replace(/[ \t]+$/, '').replace(/\s+$/, '');
  }
  function wkApprovedCopyText(row) {
    var lines = [];
    ((row && row.cards) || []).forEach(function (c) {
      var title = wkCopyLine(c && c.title);
      var body = wkTextClean(c && c.text);
      if (!title || !body) return;
      var hasTitle = /제목/.test(title);
      var hasSub = /소제목/.test(title);
      if (hasTitle && !hasSub) return;          /* 제목 추천 칸은 복사에서 빼요 */
      if (hasTitle && hasSub) {                  /* 제목·소제목이 한 칸이면 소제목만 */
        body = wkCopySubHeads(body);
        if (!body) return;
        title = '소제목 추천';
      }
      lines.push('- ' + title + '\n' + body);
    });
    return lines.join('\n');
  }
  function workApprovedCardsHtml(stage) {
    stage = wkStageNorm(stage);
    var rows = wkAnalysisRows(stage, 'accepted');
    var html = '<div class="wk-cards wk-approved">';
    if (!rows.length) html += '<p class="kh-empty-row">아직 수락한 분석이 없어요 · 수락을 누르면 여기로 와요</p>';
    var isIdea = stage === 'idea';
    rows.forEach(function (row) {
      html += '<details class="wk-cres ok' + (isIdea ? ' idea' : '') + '" data-wkc="' + esc(row.id) + '"' + (wkCardOpen[row.id] ? ' open' : '') + '>'
        + '<summary><b' + (isIdea ? ' class="wk-cres-t" style="white-space:normal;overflow:visible;text-overflow:clip;line-height:1.42;word-break:break-word;overflow-wrap:anywhere"' : '') + '>' + esc(isIdea ? wkIdeaFullTitle(row) : row.title) + '</b>'
        + (isIdea ? '' : '<em>' + esc(fileTime(row.acceptedAt || row.at) + ' 수락') + '</em>') + '</summary>'
        + '<div class="wk-cres-body">'
        + wkCresWhoHtml(row, stage, true,
            '<button type="button" class="wk-ccopyall" data-kh="wk-card-copyall" data-id="' + esc(row.id) + '">복사</button>'
            + '<button type="button" class="wk-cdel" data-kh="wk-card-del" data-id="' + esc(row.id) + '">지우기</button>')
        + wkCardGridHtml(row)
        + '</div></details>';
    });
    html += '</div>';
    return html;
  }
  /* 글감분석 수락 — 연결된 '소재 > 반려견' 원본 주제 한 조건만 지워요 (2026-12-23)
     · ID 우선 매칭, ID가 없거나 못 찾으면 정확한 제목이 같은 항목 하나만 지워요
     · 연결된 반려견 칸이 아니면 건드리지 않아요 */
  function wkNormTopic(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase(); }
  /* 2026-12-23 — 예전에 잘려 저장된 글감분석 제목을 '소재 > 반려견' 원본 주제 전체로 되살려요
     · 저장된 제목이 20자 이상이고 원본의 앞부분과 같을 때, 그런 원본이 딱 하나면 전체를 돌려줘요 */
  function wkTopicSp(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function wkIdeaOriginFull(stored) {
    var t = wkTopicSp(stored);
    if (t.length < 20) return '';
    var tl = t.toLowerCase();
    var notes = K.state().workNotes || [];
    var hit = '', n = 0;
    /* 같은 글이 원본 목록에 그대로 있으면 잘린 게 아니라 원래 그 주제예요 */
    for (var k = 0; k < notes.length; k++) {
      var nk = notes[k];
      if (!nk || !srcIsDog(nk) || !Array.isArray(nk.items)) continue;
      for (var m = 0; m < nk.items.length; m++) {
        if (wkTopicSp(nk.items[m] && nk.items[m].text).toLowerCase() === tl) return '';
      }
    }
    for (var i = 0; i < notes.length; i++) {
      var note = notes[i];
      if (!note || !srcIsDog(note) || !Array.isArray(note.items)) continue;
      for (var j = 0; j < note.items.length; j++) {
        var o = wkTopicSp(note.items[j] && note.items[j].text);
        if (o.length <= t.length) continue;
        if (o.toLowerCase().indexOf(tl) !== 0) continue;
        if (o === hit) continue;
        hit = o; n += 1;
      }
    }
    return n === 1 ? hit : '';
  }
  function wkIdeaFullTitle(row) {
    if (!row) return '';
    var cands = [wkTopicSp(row.title), wkTopicSp(row.topic)];
    var best = '';
    cands.forEach(function (c) {
      if (!c) return;
      var f = wkIdeaOriginFull(c) || c;
      if (f.length > best.length) best = f;
    });
    return best || wkTopicSp(row.title || row.topic || '');
  }
  function wkDeleteIdeaSource(row) {
    if (!row) return false;
    var notes = K.state().workNotes || [];
    var iid = String(row.itemId || row.listId || '');
    var titleN = wkNormTopic(wkIdeaFullTitle(row));
    var list = [];
    var nid = String(row.noteId || '');
    if (nid) {
      for (var i = 0; i < notes.length; i++) {
        var n0 = notes[i];
        if (n0 && n0.id === nid && srcIsDog(n0) && list.indexOf(n0) < 0) list.push(n0);
      }
    }
    for (var j = 0; j < notes.length; j++) {
      var n1 = notes[j];
      if (n1 && srcIsDog(n1) && list.indexOf(n1) < 0) list.push(n1);
    }
    var hitNote = null, hitIdx = -1;
    /* 1) ID 우선 매칭 */
    if (iid) {
      for (var a = 0; a < list.length && hitIdx < 0; a++) {
        var it1 = Array.isArray(list[a].items) ? list[a].items : [];
        for (var b = 0; b < it1.length; b++) {
          if (it1[b] && it1[b].id && String(it1[b].id) === iid) { hitNote = list[a]; hitIdx = b; break; }
        }
      }
    }
    /* 2) ID 없는 항목·연결 ID가 없는 기존 건 — 정확한 제목 일치(공백 정리·대소문자 무시)만 */
    if (hitIdx < 0 && titleN) {
      for (var c = 0; c < list.length && hitIdx < 0; c++) {
        var it2 = Array.isArray(list[c].items) ? list[c].items : [];
        for (var d = 0; d < it2.length; d++) {
          var x = it2[d];
          if (x && !x.id && wkNormTopic(x.text) === titleN) { hitNote = list[c]; hitIdx = d; break; }
        }
        if (hitIdx < 0) {
          for (var e = 0; e < it2.length; e++) {
            if (it2[e] && wkNormTopic(it2[e].text) === titleN) { hitNote = list[c]; hitIdx = e; break; }
          }
        }
      }
    }
    if (!hitNote || hitIdx < 0) return false;
    var gone = hitNote.items.splice(hitIdx, 1)[0];
    if (gone && gone.id && srcSel === gone.id) srcSel = '';
    if (gone && gone.id && srcOpen === gone.id) srcOpen = '';
    return true;
  }
  function wkCardAccept(id) {
    var row = wkAnalysisOf(id);
    if (!row) return;
    var wasPending = row.status !== 'accepted';
    row.status = 'accepted';
    row.acceptedAt = Date.now();
    wkCardNoteOpen = '';
    /* 글감분석을 수락하면 소재 > 반려견에 있던 그 주제는 자동으로 지워요 (미수락은 그대로) */
    if (row.stage === 'idea' && wasPending) wkDeleteIdeaSource(row);
    /* 승인건·분석건은 그 영역마다 5개까지만 — 넘치면 가장 오래된 것부터 지워요 */
    wkAnalyses();
    saveH();
    wkRender();
    K.toast('승인건에 넣었어요');
  }
  function wkCardReject(id) {
    var row = wkAnalysisOf(id);
    if (!row) return;
    var w = workDesk();
    var name = row.title || '이 분석';
    K.askConfirm({
      text: '「' + name + '」 ' + wkStageLabel(row.stage) + ' 결과를 지울까요?',
      ok: '지우기', cancel: '취소', tone: 'danger', ico: '🗑',
      onOk: function () {
        w.analyses = wkAnalyses().filter(function (x) { return x.id !== id; });
        delete wkCardOpen[id];
        if (wkCardNoteOpen === id) wkCardNoteOpen = '';
        saveH();
        wkRender();
        K.toast('결과를 지웠어요');
      }
    });
  }
  /* 보완요청 — 그 사원에게 다시 맡겨요 (사진 없이 기획서와 이전 결과만으로) */
  function wkCardRework(id, note) {
    var row = wkAnalysisOf(id);
    if (!row) return;
    var text = String(note || '').replace(/\r/g, '').trim().slice(0, 600);
    if (!text) { K.toast('보낼 내용을 적어 주세요'); return; }
    if (wkBusy) { K.toast('지금 작업하고 있어요'); return; }
    if (!(K.aiOn && K.aiOn())) { K.toast('제미나이 키를 먼저 등록해 주세요'); return; }
    var staff = row.staff || wkStageStaff(row.stage);
    if (staff) {
      pushMsg('b:' + staff, {
        who: 'bot', code: staff,
        text: '[' + wkStageLabel(row.stage) + ' 보완요청] ' + (row.title || '') + '\n' + text + '\n\n다시 맡아서 고쳐 올릴게요.'
      }, true);
      bumpUnread('b:' + staff);
    }
    wkCardNoteOpen = '';
    saveH();
    var order = wkOrderOf(row.orderId);
    if (order) {
      order.reworkNote = text;
      order.status = 'run';
      if (!Array.isArray(order.steps)) order.steps = [];
      var st0 = order.steps.filter(function (s) { return s && s.stage === row.stage; }).pop();
      order.steps.push({
        code: staff || (st0 && st0.code) || wkStageStaff(row.stage),
        name: wkStepName(staff || (st0 && st0.code) || ''), role: wkStepRole(staff || (st0 && st0.code) || ''),
        label: '보완 · ' + wkStageLabel(row.stage), key: row.stage, stage: row.stage, maxTokens: 1800,
        photo: false, status: 'wait', text: '', err: '', round: num(st0 && st0.round, 1) + 1
      });
      wkRunId = order.id;
      wkSetBusy(true);
      saveH();
      wkRender();
      wkRunOrder(order, null, function () {
        wkSetBusy(false);
        saveH();
        wkRender();
      });
      K.toast('보완요청을 보냈어요 · 다시 분석해서 올려요');
      return;
    }
    var it = wkItemAny(row.listId);
    if (!it) { wkRender(); K.toast('리스트를 찾지 못했어요 · 보완요청만 적어 두었어요'); return; }
    wkBeginOrder(it, { reworkNote: text, noPhoto: true, onlyStage: row.stage });
    K.toast('보완요청을 보냈어요 · 다시 분석해서 올려요');
  }
  K.workAnalysisHtml = workAnalysisHtml;
  K.workApprovedCardsHtml = workApprovedCardsHtml;

  /* ---------------------------------------------------------
     제품리뷰 — 분석 · 승인건 · 설정을 왼쪽(제품분석) · 오른쪽(SEO분석) 두 칸으로
     (PC는 좌우 2열, 폰은 위아래 — CSS .wk-cols)
  --------------------------------------------------------- */
  function wkColHtml(head, body, cls) {
    return '<section class="wk-col' + (cls ? ' ' + cls : '') + '">'
      + '<div class="wk-col-h"><b>' + esc(head) + '</b></div>'
      + body + '</section>';
  }
  function workReviewHtml(status) {
    var acc = (status === 'accepted');
    return '<div class="wk-cols wk-cols-review">'
      + wkColHtml('제품분석', acc ? workApprovedCardsHtml('product') : workAnalysisHtml('product'), 'wk-col-product')
      + wkColHtml('SEO분석', acc ? workApprovedCardsHtml('seo') : workAnalysisHtml('seo'), 'wk-col-seo')
      + '</div>';
  }
  K.workReviewHtml = workReviewHtml;
  /* 글감분석 — 한 칸(4카드)을 읽기 좋은 폭으로 */
  function workIdeaHtml(status) {
    var body = status === 'accepted' ? workApprovedCardsHtml('idea') : workAnalysisHtml('idea');
    return '<div class="wk-cols"><section class="wk-col wk-col-idea">' + body + '</section></div>';
  }
  K.workIdeaHtml = workIdeaHtml;
  function workReviewSettingsHtml() {
    return '<div class="wk-cols wk-cols-review">'
      + wkColHtml('제품분석 설정', workSetHtml('product'), 'wk-col-product')
      + wkColHtml('SEO분석 설정', workSetHtml('seo'), 'wk-col-seo')
      + '</div>';
  }
  K.workReviewSettingsHtml = workReviewSettingsHtml;
  function workIdeaSettingsHtml() {
    return '<div class="wk-cols">' + wkColHtml('글감분석 설정', workSetHtml('idea')) + '</div>';
  }
  K.workIdeaSettingsHtml = workIdeaSettingsHtml;
  /* 남은 분석 수 — 탭 배지에 써요 (제품리뷰 · 글감분석) */
  function wkPendingCount(stages) {
    var n = 0;
    wkAnalyses().forEach(function (x) { if (x.status !== 'accepted' && stages.indexOf(x.stage) >= 0) n += 1; });
    return n;
  }
  K.workPendingCount = function (kind) {
    if (kind === 'review') return wkPendingCount(['product', 'seo']);
    if (kind === 'idea') return wkPendingCount(['idea']);
    return 0;
  };
  function wkCardTitleSheet(id, i) {
    var row = wkAnalysisOf(id);
    if (!row) return;
    var card = (row.cards || [])[i];
    if (!card) return;
    K.openSheet({
      title: '카드 제목 고치기',
      fields: [{ name: 'title', label: '제목', value: card.title, placeholder: '예) 주 타깃 · 서브 타깃' }],
      onSubmit: function (v) {
        var t = String(v.title || '').replace(/\s+/g, ' ').trim().slice(0, 30);
        if (!t) { K.toast('제목을 적어 주세요'); return; }
        card.title = t;
        saveH();
        wkRender();
        K.toast('제목을 고쳤어요');
      }
    });
  }
  document.addEventListener('toggle', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    /* 새 리스트 입력칸을 접었는지 기억해요 (다시 그려도 접은 대로) */
    if (el.id === 'wk-addbox') { wkAddOpen = !!el.open; return; }
    var id = el.getAttribute('data-wkc');
    if (!id) return;
    if (el.open) wkCardOpen[id] = 1;
    else delete wkCardOpen[id];
  }, true);

  /* ---- WORK 설정 › 예시글 — 직접 쓴 블로그 글을 붙여 두면 제목·본문·검수가 그 말투를 따라요 ---- */
  var wkExOpen = {};   /* 펼쳐 둔 예시글 카드 */
  document.addEventListener('toggle', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var id = el.getAttribute('data-wkex');
    if (!id) return;
    if (el.open) wkExOpen[id] = 1;
    else delete wkExOpen[id];
  }, true);
  function wkExamples() {
    var w = workDesk();
    if (!Array.isArray(w.styleExamples)) w.styleExamples = [];
    w.styleExamples = w.styleExamples.filter(function (x) {
      return x && typeof x === 'object' && x.id && String(x.text || '').trim();
    });
    return w.styleExamples;
  }
  function wkExampleTitle(x) {
    var t = String((x && x.title) || '').trim();
    if (t) return t;
    var first = String((x && x.text) || '').split('\n')[0].trim();
    return first.slice(0, 30) || '예시글';
  }
  function workExamplesHtml() {
    var list = wkExamples();
    var html = '<div class="wk-set wk-ex">';
    html += '<div class="wk-set-bar">'
      + '<button type="button" class="wk-bar-in" data-kh="wk-ex-add">+ 예시글</button>'
      + '<span class="wk-ex-n">' + list.length + '편</span></div>';
    html += '<div class="wk-set-list">';
    if (!list.length) {
      html += '<p class="kh-empty-row">직접 쓴 블로그 글을 붙여 두면 제목·본문·검수가 그 말투로 써요</p>';
    }
    list.forEach(function (x) {
      var n = String(x.text || '').replace(/\s+/g, ' ').trim().length;
      html += '<details class="wk-ex-card" data-wkex="' + esc(x.id) + '"' + (wkExOpen[x.id] ? ' open' : '') + '>'
        + '<summary><b>' + esc(wkExampleTitle(x)) + '</b><em>' + n + '자</em></summary>'
        + '<div class="wk-ex-body"><p class="wk-ex-text">' + esc(x.text) + '</p>'
        + '<div class="wk-ex-btns">'
        + '<button type="button" class="wk-ex-e" data-kh="wk-ex-edit" data-id="' + esc(x.id) + '">수정</button>'
        + '<button type="button" class="wk-ex-x" data-kh="wk-ex-del" data-id="' + esc(x.id) + '">지우기</button>'
        + '</div></div></details>';
    });
    html += '</div></div>';
    return html;
  }
  K.workExamplesHtml = workExamplesHtml;
  function wkExampleSheet(id) {
    var list = wkExamples();
    var cur = null;
    list.forEach(function (x) { if (x.id === id) cur = x; });
    K.openSheet({
      title: cur ? '예시글 고치기' : '예시글 붙여넣기',
      fields: [
        { name: 'title', label: '제목 (비워도 돼요)', value: cur ? (cur.title || '') : '', placeholder: '예: 케로 산책 후기' },
        { name: 'text', label: '블로그 글', type: 'textarea', value: cur ? cur.text : '', placeholder: '직접 쓴 글을 붙여넣어 주세요 (1,500자 내외)' }
      ],
      onSubmit: function (v) {
        var text = String(v.text || '').replace(/\r/g, '').trim().slice(0, 4000);
        if (!text) { K.toast('글을 붙여넣어 주세요'); return; }
        var title = String(v.title || '').replace(/\s+/g, ' ').trim().slice(0, 40);
        if (cur) {
          cur.title = title; cur.text = text; cur.at = Date.now();
        } else {
          list.unshift({ id: K.uid('wx-'), title: title, text: text, at: Date.now() });
        }
        saveH();
        wkRender();
        K.toast(cur ? '예시글을 고쳤어요' : '예시글을 넣었어요');
      }
    });
  }
  function wkExampleDel(id) {
    var list = wkExamples();
    var hit = null;
    list.forEach(function (x) { if (x.id === id) hit = x; });
    if (!hit) return;
    K.askConfirm({
      text: '이 예시글을 지울까요?', ok: '지우기', cancel: '그대로', tone: 'danger', ico: '🗑',
      onOk: function () {
        var w = workDesk();
        delete wkExOpen[id];
        w.styleExamples = wkExamples().filter(function (x) { return x.id !== id; });
        saveH();
        wkRender();
        K.toast('예시글을 지웠어요');
      }
    });
  }
  /* 제목·본문·검수 프롬프트에 붙는 [작성자 실제 말투 예시글] — 너무 길면 6,000자까지만 */
  function wkExampleBlock(stage) {
    var list = wkExamples();
    if (!list.length) return '';
    var out = [], total = 0;
    list.forEach(function (x, i) {
      if (out.length >= 4) return;
      var t = String(x.text || '').trim();
      if (!t) return;
      var piece = '[' + (i + 1) + '] ' + (x.title ? x.title + '\n' : '') + t;
      if (total + piece.length > 6000 && out.length) return;
      total += piece.length;
      out.push(piece);
    });
    if (!out.length) return '';
    var head = stage === 'review'
      ? '아래는 작성자가 직접 쓴 글이다. 원고의 말투·어미·문장 호흡이 이 글들과 다르면 발행 적합성·문장 자연스러움을 깎는다.\n\n'
      : '아래는 작성자가 직접 쓴 글이다. 이 글들의 말투·어미·문장 호흡을 그대로 따라 써.\n\n';
    return '\n\n[작성자 실제 말투 예시글]\n' + head + out.join('\n\n---\n\n');
  }

  /* 최근 7일 체중 그래프 — 체중 상태 카드를 누르면 그 아래로 펼쳐져요 */
  function weekWeightRows() {
    var t = K.todayKey();
    var by = {};
    var rows = weighRows();
    rows.forEach(function (r) { if (r.date <= t) by[r.date] = r.kg; });
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var k = K.dayKey(K.addDays(new Date(), -i));
      out.push({ date: k, kg: by[k] || 0 });
    }
    return out;
  }
  /* ---- 체중 상태 — 뷰티 맨 위 카드 (2026-12-15)
     · 윗줄: 현재체중 · 체지방률 · 골격근량 · BMI / 아랫줄: 남은 kg · 체지방량
     · 누른 칸의 그래프만 그 아래로 펼쳐지고, 같은 칸을 다시 누르면 접혀요 ---- */
  var wStatPick = '';
  var WSTAT = { kg: '현재체중', fat: '체지방률', muscle: '골격근량', bmi: 'BMI', remain: '남은 kg', fatmass: '체지방량' };
  function inbodyRows() {
    var list = [];
    try { list = (H().inbody || []).slice(); } catch (e0) { list = []; }
    return list.filter(function (r) {
      return r && /^\d{4}-\d{2}-\d{2}$/.test(String(r.date));
    }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
  }
  function ibFatMass(r) {
    if (!r) return 0;
    var v = num(r.fatMass);
    if (!v && num(r.weight) && num(r.bodyFat)) v = Math.round(num(r.weight) * num(r.bodyFat)) / 100;
    return v;
  }
  function ibVal(r, metric) {
    if (!r) return 0;
    if (metric === 'fat') return num(r.bodyFat);
    if (metric === 'muscle') return num(r.muscle);
    if (metric === 'bmi') return num(r.bmi);
    if (metric === 'fatmass') return ibFatMass(r);
    if (metric === 'kg') return num(r.weight);
    return 0;
  }
  function wStatNow() {
    var cur = curWeightKg();
    var goal = goalWeightKg();
    var ib = latestInbody();
    var kg = cur ? num(cur.kg) : (ib ? num(ib.weight) : 0);
    return {
      cur: cur, goal: goal, ib: ib, kg: kg,
      fat: ib ? num(ib.bodyFat) : 0,
      muscle: ib ? num(ib.muscle) : 0,
      bmi: ib ? num(ib.bmi) : 0,
      fatMass: ibFatMass(ib),
      remain: (kg && goal) ? Math.round((kg - goal) * 10) / 10 : 0
    };
  }
  function mdText(dateKey) {
    var d = new Date(String(dateKey).replace(/-/g, '/') + ' 12:00');
    if (isNaN(d.getTime())) return '';
    return (d.getMonth() + 1) + '/' + d.getDate();
  }
  /* 칸마다 그래프에 쓸 값 — 체중·남은 kg은 최근 7일, 인바디 넷은 최근 기록 7개 */
  function wStatSlots(metric) {
    var out = [];
    if (metric === 'kg' || metric === 'remain') {
      var goal = goalWeightKg();
      weekWeightRows().forEach(function (r) {
        var v = 0;
        if (r.kg) v = metric === 'remain' ? Math.round((r.kg - goal) * 10) / 10 : r.kg;
        out.push({ label: mdText(r.date), v: v, has: !!r.kg });
      });
      return out;
    }
    inbodyRows().slice(-7).forEach(function (r) {
      var v = ibVal(r, metric);
      out.push({ label: mdText(r.date), v: v, has: !!v });
    });
    return out;
  }
  function wStatSvg(metric) {
    var list = wStatSlots(metric);
    var pts = [];
    list.forEach(function (r, i) { if (r.has) pts.push({ x: i, v: r.v }); });
    var W = 320, H = 132, L = 38, R = 12, T = 18, B = 26;
    var svg = '<svg class="pt-graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(WSTAT[metric] || '') + ' 그래프">';
    if (!pts.length) {
      svg += '<text x="' + (W / 2) + '" y="' + (H / 2) + '" text-anchor="middle" font-size="11" fill="#b3a2ac">기록 없음</text></svg>';
      return svg;
    }
    var goal = goalWeightKg();
    var vals = pts.map(function (p) { return p.v; });
    var min = Math.min.apply(null, vals);
    var max = Math.max.apply(null, vals);
    /* 점선 — 체중은 목표 체중, 남은 kg은 0(목표) */
    var lineOn = metric === 'remain' || (metric === 'kg' && !!goal);
    var lineVal = metric === 'remain' ? 0 : goal;
    if (metric === 'remain') { min = Math.min(min, 0); max = Math.max(max, 0); }
    else if (metric === 'kg' && goal) { min = Math.min(min, goal); max = Math.max(max, goal); }
    if (max - min < 1) { max += 0.5; min -= 0.5; }
    var pad = (max - min) * 0.18;
    min -= pad; max += pad;
    var step = Math.max(1, list.length - 1);
    function X(i) { return L + (W - L - R) * (i / step); }
    function Y(v) { return T + (H - T - B) * (1 - (v - min) / (max - min)); }
    /* 눈금 — 가장 위·아래 값 */
    svg += '<text x="' + (L - 5) + '" y="' + (Y(max) + 3) + '" text-anchor="end" font-size="8" fill="#b3a2ac">' + f1(max) + '</text>';
    svg += '<text x="' + (L - 5) + '" y="' + (Y(min) + 3) + '" text-anchor="end" font-size="8" fill="#b3a2ac">' + f1(min) + '</text>';
    if (lineOn) {
      svg += '<line x1="' + L + '" y1="' + Y(lineVal) + '" x2="' + (W - R) + '" y2="' + Y(lineVal) + '" stroke="#c9a8d8" stroke-width="1" stroke-dasharray="3 3" opacity=".75"/>';
    }
    if (pts.length > 1) {
      svg += '<polyline fill="none" stroke="#c98ba2" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="'
        + pts.map(function (p) { return X(p.x) + ',' + Y(p.v); }).join(' ') + '"/>';
    }
    pts.forEach(function (p) {
      var anchor = p.x === 0 ? 'start' : (p.x === list.length - 1 ? 'end' : 'middle');
      var lx = p.x === 0 ? X(p.x) - 1 : (p.x === list.length - 1 ? X(p.x) + 1 : X(p.x));
      svg += '<circle cx="' + X(p.x) + '" cy="' + Y(p.v) + '" r="3.1" fill="#fff" stroke="#c98ba2" stroke-width="1.8"/>';
      svg += '<text x="' + lx + '" y="' + (Y(p.v) - 7) + '" text-anchor="' + anchor + '" font-size="8.4" font-weight="700" fill="#8a7480">' + f1(p.v) + '</text>';
    });
    list.forEach(function (r, i) {
      svg += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="7.6" fill="#b3a2ac">' + esc(r.label) + '</text>';
    });
    svg += '</svg>';
    return svg;
  }
  function wStatCell(metric, valHtml, sub) {
    return '<button type="button" class="pt-w-cell' + (wStatPick === metric ? ' on' : '') + '" data-wstat="' + metric + '"'
      + ' aria-pressed="' + (wStatPick === metric) + '">'
      + '<span>' + WSTAT[metric] + '</span><b>' + valHtml + '</b>'
      + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</button>';
  }
  /* 누른 칸만 다시 그려요 — 팝업 전체를 새로 그리지 않아 빠릅니다 */
  function wStatPaint() {
    var all = document.querySelectorAll('.pt-weight');
    if (!all.length) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = weightStatusHtml();
    var fresh = tmp.firstChild;
    if (!fresh) return;
    Array.prototype.forEach.call(all, function (el) {
      if (el.parentNode) el.parentNode.replaceChild(fresh.cloneNode(true), el);
    });
  }
  document.addEventListener('click', function (e) {
    var cell = e.target && e.target.closest ? e.target.closest('[data-wstat]') : null;
    if (!cell || !cell.classList || !cell.classList.contains('pt-w-cell')) return;
    var m = cell.getAttribute('data-wstat');
    if (!WSTAT[m]) return;
    wStatPick = (wStatPick === m) ? '' : m;
    wStatPaint();
  });
  function weightStatusHtml() {
    var s = wStatNow();
    var todayKg = 0;
    try {
      var wl = (K.state().diet && K.state().diet.weigh) || [];
      wl.forEach(function (r) { if (r && r.date === K.todayKey()) todayKg = num(r.kg); });
    } catch (e) { todayKg = 0; }
    var html = '<div class="pt-weight">';
    html += '<div class="pt-w-head"><b>체중 상태</b><span>' + (s.cur ? K.shortDate(s.cur.date) : '기록 없음') + '</span></div>';
    /* 2026-12-15 — 3열 × 2행 (윗줄: 현재체중·체지방률·골격근량 / 아랫줄: BMI·체지방량·남은 kg) */
    html += '<div class="pt-w-grid">'
      + wStatCell('kg', s.kg ? f1(s.kg) + '<i>kg</i>' : '—')
      + wStatCell('fat', s.fat ? f1(s.fat) + '<i>%</i>' : '—')
      + wStatCell('muscle', s.muscle ? f1(s.muscle) + '<i>kg</i>' : '—')
      + wStatCell('bmi', s.bmi ? f1(s.bmi) : '—', s.bmi ? bmiVerdict(s.bmi) : '')
      + wStatCell('fatmass', s.fatMass ? f1(s.fatMass) + '<i>kg</i>' : '—')
      + wStatCell('remain', s.kg && s.goal ? (s.remain > 0 ? f1(s.remain) + '<i>kg</i>' : '목표') : '—', s.goal ? '목표 ' + f1(s.goal) + 'kg' : '')
      + '</div>';
    if (wStatPick && WSTAT[wStatPick]) {
      html += '<div class="pt-week">' + wStatSvg(wStatPick);
      if (wStatPick === 'kg' || wStatPick === 'remain') {
        html += '<form class="dz-wform" id="diet-weight-form" autocomplete="off">'
          + '<label class="dz-field"><span>오늘</span>'
          + '<input type="number" name="kg" step="0.1" min="0" max="300" inputmode="decimal" value="' + (todayKg ? f1(todayKg) : '') + '" placeholder="0.0"><i>kg</i></label>'
          + '<label class="dz-field"><span>목표</span>'
          + '<input type="number" name="goal" step="0.1" min="0" max="300" inputmode="decimal" value="' + (s.goal ? f1(s.goal) : '') + '" placeholder="0.0"><i>kg</i></label>'
          + '<button type="submit" class="dz-save">저장</button></form>';
      }
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  /* 픽셀룸 창문 두 칸의 사용량 글자만 새로고침 */
  function paintUsageWins() {
    var els = document.querySelectorAll('.po-use');
    Array.prototype.forEach.call(els, function (el) {
      var id = el.getAttribute('data-use') || (/u1/.test(el.className) ? 'g1' : 'g2');
      el.textContent = poUsePct(id);
    });
    var wins = document.querySelectorAll('.po-usage');
    if (!wins.length) return;
    Array.prototype.forEach.call(wins, function (el) {
      var i = el.querySelector('i');
      if (!i) return;
      var id = /w1/.test(el.className) ? 'g1' : 'g2';
      i.textContent = K.aiUsageText ? K.aiUsageText(id) : '00%';
    });
  }
  K.paintUsageWins = paintUsageWins;

  /* 버그봇 — 사용량이 90%를 넘거나 429가 나면 개인톡으로 보고 */
  K.aiUsageReport = function (label, pct, over) {
    try {
      var b = bugStore();
      if (!b.aiSeen || typeof b.aiSeen !== 'object') b.aiSeen = {};
      var key = String(label) + ':' + K.todayKey();
      var level = over ? 'over' : (pct >= 90 ? 'near' : '');
      if (!level) return;
      if (b.aiSeen[key] === level) return;
      b.aiSeen[key] = level;
      var text = '[사용량 보고] ' + label + '\n'
        + '· 오늘 ' + pct + '%' + (over ? ' · 한도 초과(429)를 받았어요' : ' · 한도에 가까워요') + '\n'
        + (over ? '· 내일까지는 제미나이 2나 다른 칸으로 넘겨서 답할게요' : '· 남은 호출이 얼마 없으니 긴 작업은 나눠서 할게요');
      pushMsg(BUG_KEY, { who: 'bot', code: 'BUG', text: text }, true);
      saveH();
      bumpUnread(BUG_KEY);
      if (openKey === BUG_KEY) renderTalk();
      else paintVeroBadge();
    } catch (e) { /* 무시 */ }
  };

  /* 앱(app.js) 팝업이 그리는 창구 */
  K.workBossHtml = workBossHtml;
  K.workDoneHtml = workDoneHtml;
  K.workSetHtml = workSetHtml;
  K.workBusy = wkIsBusy;      /* 파이프라인이 돌고 있나 (Gist 자동 불러오기를 마룰 때) */
  K.workStop = wkStopOrder;   /* 다른 화면에서도 부를 수 있게 */
  K.weightStatusHtml = weightStatusHtml;

  /* 업무지시 — 단계별로 이어서 (소재 > 반려견 주제는 글감분석만 돌려요) */
  function wkStartOrder() {
    var it = wkItemAny(wkSel);
    var ideaOnly = !!(it && it.source);
    wkBeginOrder(it, { onlyStage: ideaOnly ? 'idea' : '' });
  }
  /* 기안서 보완요청 · 보통 업무지시 둘 다 이걸로 시작해요 */
  function wkBeginOrder(it, opt) {
    opt = opt || {};
    if (!it) { K.toast('리스트를 먼저 골라 주세요'); return; }
    if (wkBusy) { K.toast('지금 작업하고 있어요'); return; }
    if (!(K.aiOn && K.aiOn())) { K.toast('제미나이 키를 먼저 등록해 주세요'); return; }
    var w = workDesk();
    var steps = wkPlanSteps(false, opt.onlyStage).map(function (s) {
      return {
        code: s.code, name: wkStepName(s.code), role: wkStepRole(s.code),
        label: s.label, key: s.key, stage: s.stage || '', maxTokens: s.maxTokens,
        photo: !!s.photo, status: 'wait', text: '', err: '', round: 1
      };
    });
    var order = {
      id: K.uid('wo-'), at: Date.now(), listId: it.id,
      title: (it.title || '') + (it.brand ? '' : ''), brand: it.brand || '',
      topic: !!it.source, noteId: it.noteId || '',
      form: {
        category: it.category || '', title: it.title || '', brand: it.brand || '', kwMain: it.kwMain || '', kwSub: it.kwSub || '',
        ctype: it.ctype || '', tone: it.tone || '', length: it.length || '', realReview: it.realReview || '',
        guideline: it.guideline || ''
      },
      /* 썸네일은 기기에 남기지 않아요 — 사진은 이 화면에서 잠깐 보기만 하고, 저장엔 안 실어요 */
      thumb: '',
      reworkNote: String(opt.reworkNote || ''),
      fromDraft: String(opt.fromDraft || ''),
      steps: steps, final: '', issues: [], status: 'run'
    };
    w.orders.unshift(order);
    if (w.orders.length > 20) w.orders = w.orders.slice(0, 20);
    saveH();
    wkSetBusy(true);
    wkRunId = order.id;
    wkRender();
    wkRunOrder(order, null, function () {
      wkSetBusy(false);
      saveH();
      /* 끝난 뒤에 한 번 더 그려야 '업무지시' 버튼이 잠김에서 풀려요 */
      wkRender();
    });
  }

  /* 사원별 완료·실수 횟수 — 사원을 지우면 이 기록도 함께 빠져요 */
  function wkStatOf(code) {
    if (!code) return null;
    var w = workDesk();
    if (!w.stats[code] || typeof w.stats[code] !== 'object') w.stats[code] = { done: 0, mistake: 0 };
    if (!isFinite(Number(w.stats[code].done))) w.stats[code].done = 0;
    if (!isFinite(Number(w.stats[code].mistake))) w.stats[code].mistake = 0;
    return w.stats[code];
  }
  function wkStatText(code) {
    var s = wkStatOf(code);
    return '완료 ' + (s ? s.done : 0) + '회 · 실수 ' + (s ? s.mistake : 0) + '회';
  }
  function wkCountDone(code) { var s = wkStatOf(code); if (s) s.done += 1; }
  function wkCountMistake(stageKey) {
    var code = wkStageStaff(stageKey);
    var s = wkStatOf(code);
    if (s) s.mistake += 1;
  }
  /* 제출 실장 — 사용자가 만든 '제출'이라는 이름의 사원을 이름으로 찾아요 */
  function wkSubmitCode() {
    var want = '제출';
    var all = allCodes();
    for (var i = 0; i < all.length; i++) {
      if (String(botName(all[i])).replace(/\s+/g, '') === want) return all[i];
    }
    return '';
  }
  /* 그 단계에서 가장 마지막으로 나온 결과 (재작업이 있으면 재작업 것) */
  function wkLatestStageText(order, stageKey) {
    var steps = (order && order.steps) || [];
    for (var i = steps.length - 1; i >= 0; i--) {
      var s = steps[i];
      if (s && s.stage === stageKey && s.text) return s.text;
    }
    return '';
  }
  function wkLatestReview(order) {
    var steps = (order && order.steps) || [];
    for (var i = steps.length - 1; i >= 0; i--) {
      if (steps[i] && steps[i].stage === 'review' && steps[i].review) return steps[i].review;
    }
    return null;
  }

  function wkSystemPrompt(st) {
    var lines = [];
    /* 그 사원의 '주의사항'은 무엇보다 먼저, 무조건 지키게 해요 */
    var own = K.botNoteBlock ? K.botNoteBlock(st.code) : '';
    if (own) lines.push(own);
    if (st.stage === 'idea' || st.key === 'idea') {
      lines.push('너는 케로홀딩스 ' + (st.name || st.code) + '(' + (st.role || '인턴') + ')다. 네이버 블로그 케로베로네의 글 주제(소재)를 분석하는 일을 맡았다.');
    } else {
      lines.push('너는 케로홀딩스 WORK 부서의 ' + (st.name || st.code) + '(' + (st.role || '사원') + ')다.');
    }
    if (st.stage === 'review') {
      lines.push('너는 검수 실장이다. 앞 단계 사원들이 넘긴 결과물이 기획서와 설정에 맞는지 대조해 문제가 있는지 판정한다.');
      lines.push('판정과 함께 원고 품질 점수표(quality: 종합 점수·항목 9개 점수·주요 수정 권장 사항)도 매긴다.');
      lines.push('답은 반드시 JSON 하나만 쓴다. 인사말·설명·코드블록 표시(```)를 붙이지 않는다.');
    } else {
      lines.push('맡은 한 단계만 정확히 끝낸다. 앞 단계 사원이 넘긴 결과를 이어받아 일한다.');
      if (st.key === 'product' || st.key === 'seo' || st.key === 'idea') lines.push('답은 정해진 카드칸으로 나눠 JSON 하나로만 쓴다.');
    }
    /* 설정·주의사항은 이 답에서 가장 먼저 지켜야 하는 규칙이에요 */
    var caut = wkCautionText(st.stage || st.key || '');
    var setBlocks = wkStageSettingsText(st.stage || st.key || '');
    if (caut || setBlocks) {
      lines.push('[설정 · 주의사항 — 이 답에서 가장 먼저 지킨다. 하나라도 어기는 답은 쓰지 않는다]\n' + [setBlocks, caut].filter(Boolean).join('\n\n'));
    }
    lines.push(st.stage === 'review' ? '한국어로 JSON만 답한다.' : '한국어로, 다른 인사말이나 설명 없이 결과만 답한다.');
    return lines.join('\n\n');
  }
  /* 제품리뷰 · 글감분석 > 설정에 적어 둔 내용 (단계 설정 + WORK 공통 설정) */
  function wkStageSettingsText(stageKey) {
    var w = workDesk();
    var out = [];
    function push(label, arr) {
      var l = (arr || []).map(function (n) { return String((n && n.text) || '').trim(); }).filter(Boolean);
      if (l.length) out.push(label + '\n' + l.map(function (t) { return '- ' + t; }).join('\n'));
    }
    push('[WORK 설정]', w.teamNotes);
    if (stageKey) push('[' + wkStageLabel(stageKey) + ' 설정]', w.stageNotes[stageKey] || []);
    return out.join('\n\n');
  }
  /* 글빛이·다듬이에게 늘 붙이는 말 — AI가 쓴 티가 나지 않게 */
  var WK_NO_AI = 'AI가 쓴 티가 나지 않게 써. 아래 표현은 한 번도 쓰지 마: "~에 대해 알아보겠습니다", "결론적으로", "~할 수 있습니다", "다양한 장점이 있습니다", "~하는 것이 중요합니다", "~에 도움을 줄 수 있어요", "고민이신 분들께 추천해요", "전반적으로 만족스러웠어요", "충분히 감수할 만해요". 문장 맨 앞에 "또한", "특히", "따라서", "무엇보다", "뿐만 아니라"를 붙이는 것도 남발하지 마 — 정말 필요할 때 한두 번만 써. '
    + '문단마다 마지막 문장을 "~해서 좋았어요", "~한 점이 인상적이었어요"처럼 예쁘게 요약해 닫지 마. 문단 끝은 말하듯 흘려도 되고, 다음 문단으로 그냥 넘어가도 돼. '
    + '사람이 쓴 블로그처럼 문단 길이와 호흡을 불규칙하게 섞어. "솔직히 처음엔 별 기대 안 했거든요?", "근데 진짜 웃긴 게" 같은 1~2줄짜리 짧은 속마음·감탄·질문을 중간중간 끼우고, 사용 장면을 길게 풀어 쓴 문단과 번갈아 놓아. 문단마다 길이가 비슷하게 나란히 서면 AI 티가 나. '
    + '앞 단계(제품 분석·SEO)에 적힌 딱딱한 보고서 문장을 그대로 베끼지 마. 그 내용을 내 말투로 풀어서, 읽는 사람에게 말 걸듯 다시 써. 어미(~해요, ~거든요, ~더라고요 등)도 기획서 말투에 맞게 자연스럽게 섞어 써.';
  /* 카드칸 기본 제목 — 결과는 이 칸들로 나눠 담아요 */
  var WK_CARDS = {
    product: ['주 타깃 · 서브 타깃', '장점 및 차별점', '경쟁 제품과의 비교', '블로그 강조 포인트'],
    seo: ['서브키워드 · 롱테일키워드', '검색 의도 파악', '경쟁 콘텐츠 분석', '차별화 & 독창적 방향 제시', '제목 추천 5가지'],
    /* 글감분석 — 소재 > 반려견 주제 하나로 네 칸 (2026-12-08) */
    idea: ['주 타깃 및 서브타깃', '경쟁 콘텐츠 분석', '차별화 & 독창적 방향제시', '제목 추천 및 소제목 추천']
  };
  function wkCardTitles(stage) { return (WK_CARDS[stage] || []).slice(); }
  /* 카드 JSON을 쓰게 하는 안내 — 세 단계 모두 같은 모양으로 받아요 */
  function wkCardJsonRule(stage) {
    var t = wkCardTitles(stage);
    return '답은 아래 모양의 JSON 하나만 쓴다. 인사말·설명·코드블록 표시(```)를 붙이지 않는다.\n'
      + '{"cards":[' + t.map(function (x) { return '{"title":"' + x + '","text":"..."}'; }).join(',') + ']}\n'
      + '· cards 는 반드시 ' + t.length + '칸이고 title 은 위 제목을 글자 그대로 쓴다.\n'
      + '· text 는 그 칸에 들어갈 내용만 2~5줄로 쓴다. 줄바꿈은 \\n 으로 적는다. JSON 밖에 다른 글자를 붙이지 않는다.';
  }
  var WK_TASK = {
    photo: '첨부한 사진에 적힌 글자와 상품 정보(제품명·브랜드·키워드·특징·요청사항·가격·주의사항)를 빠짐없이 읽어 정리해. 사진에 없는 건 지어내지 마.',
    /* 소재(주제)로 지시했을 때 — 제품이 아니라 글 주제를 분석해요 */
    topic: '이번엔 제품이 아니라 블로그 소재(주제)다. 아래 주제로 글을 쓸 때 필요한 걸 분석해. 없는 사실·수치·후기를 지어내지 마.\n\n'
      + '1) 주 타깃 · 서브 타깃 — 이 주제로 글을 찾는 독자가 누구인지, 주 타깃과 서브 타깃을 나눠서\n'
      + '2) 장점 및 차별점 — 이 주제를 다룰 때 우리가 앞세울 수 있는 점\n'
      + '3) 경쟁 제품과의 비교 — 브랜드·블로그 이름은 쓰지 말고, 이미 많은 글과 무엇이 다른지만\n'
      + '4) 블로그 강조 포인트 — 글에서 앞세울 장면·표현·정보\n\n'
      + wkCardJsonRule('product'),
    product: '제품과 브랜드를 분석해. 기획서와 사진에서 읽은 내용만 가지고 쓰고, 없는 성분·수치·후기를 지어내지 마.\n\n'
      + '1) 주 타깃 · 서브 타깃 — 누가 왜 사는지, 주 타깃과 서브 타깃을 나눠서\n'
      + '2) 장점 및 차별점 — 이 제품이 다른 것보다 나은 점을 구체적으로\n'
      + '3) 경쟁 제품과의 비교 — 경쟁사·브랜드 이름은 쓰지 말고 특징만으로 비교\n'
      + '4) 블로그 강조 포인트 — 글에서 앞세울 장면·표현·정보\n\n'
      + wkCardJsonRule('product'),
    seo: 'SEO와 키워드를 분석해.\n\n'
      + '1) 서브키워드 · 롱테일키워드 — 2~4개 추천하고 각각 왜 고르는지 한 줄\n'
      + '2) 검색 의도 파악 — 이 키워드로 찾는 사람이 알고 싶은 것\n'
      + '3) 경쟁 콘텐츠 분석 — 상위 글들이 다루는 내용과 빈 곳\n'
      + '4) 차별화 & 독창적 방향 제시 — 남들과 겹치지 않게 쓸 방향\n'
      + '5) 제목 추천 5가지 — 메인 키워드를 넣은 제목 5개\n\n'
      + wkCardJsonRule('seo'),
    /* 글감분석 — 제품이 아니라 블로그 글 주제(소재)를 다뤄요 */
    idea: '이번엔 제품이 아니라 네이버 블로그 케로베로네에 쓸 글 주제(소재) 하나다. 위 주제로 글을 쓸 때 필요한 걸 분석해. 없는 사실·수치·후기를 지어내지 마.\n\n'
      + '1) 주 타깃 및 서브타깃 — 이 주제로 글을 찾는 독자가 누구인지, 주 타깃과 서브 타깃으로 나눠서\n'
      + '2) 경쟁 콘텐츠 분석 — 이미 올라온 비슷한 글들이 다루는 내용과 비어 있는 곳 (블로그·브랜드 이름은 쓰지 마)\n'
      + '3) 차별화 & 독창적 방향제시 — 남들과 겹치지 않게 이 주제를 풀 방향·각도\n'
      + '4) 제목 추천 및 소제목 추천 — 제목 3개(서로 결이 다르게)와 본문 소제목 5~10개(순서대로, 길이를 조금씩 다르게)\n\n'
      + wkCardJsonRule('idea')
  };
  /* 검수 실장이 보는 문제 — 앞 단계 결과물 · 기획서 · WORK 설정을 다 대조해요 */
  var WK_REVIEW_TASK = [
    '[해야 할 일]',
    '기획서와 설정, 단계별 결과물을 서로 대조해서 문제가 있는지 검사해.',
    '· 메인/서브 키워드가 빠진 곳',
    '· 기획서의 콘텐츠 유형·말투·원고 분량에 못 미친 곳',
    '· 가이드라인·주의사항을 어긴 곳',
    '· 대표님 실후기가 글의 중심이 되지 못한 곳 (실후기가 없는데 써 본 것처럼 지어낸 곳 포함)',
    '· 앞 단계 분석과 본문이 서로 다른 곳',
    '[채점 기준 — 깐깐한 네이버 블로그 편집장]',
    '너는 원고를 그냥 통과시키는 사람이 아니다. 발행을 맡은 15년차 네이버 블로그 편집장처럼, 사람이 읽었을 때 걸리는 곳을 찾아 냉정하게 깎는다. 잘 썼다는 칭찬부터 하지 마.',
    '· AI투 감점: "~에 대해 알아보겠습니다", "결론적으로", "다양한 측면에서", "~할 수 있습니다", 기계적인 1·2·3 나열, 번역투, 과장된 상투어가 보이면 문장 자연스러움·중복 및 독창성을 60~70점대로 매긴다. advice에서 어느 문장이 AI 같은지 그 문장을 그대로 인용해 짚어 준다.',
    '· 구체성 감점: 실제 사용감이나 구체적 장면 없이 뜬구름 잡는 칭찬만 있으면 콘텐츠 구성·정보 정확성·발행 적합성을 70점대 이하로 깎는다.',
    '· 키워드 감점: 메인·서브 키워드를 어색하게 도배했거나 빠짐없이 넣지 못했으면 SEO 최적화를 70점 이하로 깎는다.',
    '· 분량·말투 감점: 기획서의 원고 분량·글의 말투를 못 맞췄으면 발행 적합성·콘텐츠 구성을 70점대 이하로 깎는다.',
    '· 실후기 감점: 대표님 실후기의 경험이 살아 있지 않고 제품 설명만 나열했거나, 실후기에 없는 체험을 지어냈으면 정보 정확성·콘텐츠 구성·중복 및 독창성을 70점대 이하로 깎는다.',
    '· 분량 확인: 반드시 [초안 실제 글자 수]의 "공백 제외" 숫자를 기획서의 [원고 분량](500자 이상·1,000자 이상·1,500자 이상·2,000자 이상·3,000자 이상 중 고른 값)과 맞대 봐. 공백 제외 글자 수가 목표의 15% 이상 모자라면 발행 적합성·콘텐츠 구성을 70점대 이하로 깎고, reason에 실제 공백 제외 글자 수를 적어.',
    '· 변별력: 90점 이상은 사람이 쓴 것처럼 자연스럽고 흠잡을 데가 없을 때만 준다. 보통 초안은 냉정하게 70~84점(수정 권장)이나 69점 이하(수정 필요)가 나오게 매긴다.',
    '· 점수를 후하게 주지 마. 잘 쓴 부분이 있어도 한 항목이라도 크게 걸리면 종합 점수에 그대로 반영한다.',
    '[통과와 반려 — 이 기준만 따라]',
    '· 통과: 아래 네 가지 치명적인 문제가 하나도 없으면 종합 점수가 70점 이상일 때 pass는 true다. 70~84점(수정 권장)도 통과로 보고, 문장 다듬기·AI투 일부 완화 같은 자잘한 개선점은 quality.advice에 솔직하게 적은 뒤, final에서 네가 직접 그 부분을 자연스럽게 다듬어 최종 본문을 완성해.',
    '· 반려(pass:false)는 아래 네 가지 중 하나라도 있을 때뿐이다. ① 공백 제외 글자 수가 목표 분량의 15% 이상 모자라는가 ② 메인 키워드가 본문에 아예 빠졌는가 ③ 가이드라인·주의사항을 정면으로 어겼는가 ④ 대표님 실후기를 무시했거나 실후기에 없는 체험을 지어냈는가',
    '· 점수가 70점 미만이어도 깎인 까닭이 문장 다듬기·AI투 일부 같은 자잘한 부분뿐이라면 pass를 false로 하지 마. 그 까닭은 advice에 적고 통과시켜.',
    '· 반대로 위 네 가지가 있으면 점수와 상관없이 pass는 false야.',
    '아래 두 예시의 숫자는 형식만 보여 주는 것이야. 실제 점수는 위 채점 기준대로 매겨. 예시의 86·72나 68점 같은 고정 점수를 습관처럼 따라 찍지 마.',
    '치명적인 문제가 없으면 아래처럼 pass:true로 답해. advice에 자잘한 다듬을 거리 1~2개가 들어가도 되고, final에는 기획서의 분량·말투·키워드에 맞춰 네가 직접 다듬은 최종 본문 전체를 넣어.',
    '{"pass":true,"stage":"","reason":"","quality":{"total":86,"status":"발행 가능","items":[{"label":"맞춤법 및 문법","score":94},{"label":"문장 자연스러움","score":88},{"label":"가독성","score":86},{"label":"SEO 최적화","score":84},{"label":"제목 및 도입부","score":88},{"label":"콘텐츠 구성","score":88},{"label":"정보 정확성","score":86},{"label":"중복 및 독창성","score":80},{"label":"발행 적합성","score":86}],"advice":[]},"final":"최종 본문 전체"}',
    '위 네 가지 치명적인 문제가 있을 때만 아래처럼 pass:false로 답해. stage에는 문제가 생긴 단계 하나를 product·seo·direction·title·draft 중에서 골라 적고, reason에는 어느 부분이 왜 문제인지 한 줄로 적어.',
    '{"pass":false,"stage":"draft","reason":"메인 키워드가 빠졌고 분량이 800자뿐이에요","quality":{"total":64,"status":"수정 필요","items":[{"label":"맞춤법 및 문법","score":90},{"label":"문장 자연스러움","score":70},{"label":"가독성","score":72},{"label":"SEO 최적화","score":40},{"label":"제목 및 도입부","score":68},{"label":"콘텐츠 구성","score":62},{"label":"정보 정확성","score":70},{"label":"중복 및 독창성","score":60},{"label":"발행 적합성","score":45}],"advice":[{"badge":"수정 필요","title":"중복 표현","body":"같은 문장이 여러 문단에서 반복돼. 한 번만 남기고 나머지는 다른 말로 바꿔 줘."}]},"final":""}',
    '· quality는 원고 품질 점수표야. 위 두 예시처럼 늘 넣어.',
    '· quality.items에는 아래 9개 항목을 이 이름과 차례 그대로 넣고, 항목마다 0~100 정수 점수를 매겨.',
    '  1 맞춤법 및 문법 · 2 문장 자연스러움 · 3 가독성 · 4 SEO 최적화 · 5 제목 및 도입부',
    '  6 콘텐츠 구성 · 7 정보 정확성 · 8 중복 및 독창성 · 9 발행 적합성',
    '· 각 9개 항목 점수를 실제 글 내용(실제 글자 수, 말투 일관성, AI투 유무)에 맞춰 따로 채점하고, quality.total은 9개 항목 점수의 평균(소수점 반올림)으로 정확히 계산해. 고정 점수(68점 등) 반복 금지.',
    '· quality.status는 85점 이상이면 "발행 가능", 70~84점이면 "수정 권장", 69점 이하면 "수정 필요" 중 하나야.',
    '· quality.advice는 주요 수정 권장 사항이야. 고칠 곳마다 {"badge":"수정 필요","title":"짧은 소제목","body":"무엇을 어떻게 고칠지 1~2문장"}을 넣어. AI투·번역투가 보이면 어느 문장인지 인용해서 꼭 한 칸 넣어. 고칠 곳이 없으면 빈 배열로 둬.',
    '· pass:false일 때만 final은 빈 문자열로 둬.',
    '· JSON 문자열 안의 줄바꿈은 \\n 으로 적어.',
    '· JSON 밖에 다른 글자를 절대 붙이지 마.'
  ].join('\n');

  function wkUserPrompt(st, order) {
    if (st.stage === 'boss') return wkBossPrompt(order, !!st.photo);
    /* 글감분석 — 제품 기획서가 아니라 '블로그 글 주제(소재)' 하나를 받아요 */
    if (st.key === 'idea' || st.stage === 'idea') {
      var topic = String((order.form && order.form.title) || order.title || '').trim();
      topic = wkIdeaOriginFull(topic) || topic;
      var head = '[블로그 글 주제(소재) — 케로베로네 반려견 블로그]\n' + (topic || '(주제 없음)');
      var note1 = order.reworkNote ? ('\n\n[보완요청]\n' + order.reworkNote) : '';
      var again = st.round > 1 ? '검수에서 걸린 단계라 다시 맡았어. 아래 보완요청을 반영해서 이번엔 제대로 다시 해.\n\n' : '';
      return head + note1 + '\n\n[네가 할 일]\n' + again + WK_TASK.idea;
    }
    var form = wkFormText(order.form);
    var prev = [];
    (order.steps || []).forEach(function (s) {
      if (s === st) return;
      if (s.status === 'done' && s.text) prev.push('[' + s.label + ' · ' + (s.name || s.code) + ']\n' + s.text);
    });
    var task = (order.topic && st.key === 'product') ? WK_TASK.topic : (WK_TASK[st.key] || WK_TASK.product);
    if (st.photo) {
      task = '첨부한 사진에 적힌 글자와 상품 정보(제품명·브랜드·키워드·특징·요청사항·가격·주의사항)를 빠짐없이 읽어 글로 정리해. 사진에 없는 건 지어내지 마.\n\n' + task;
    }
    if (st.round > 1) {
      task = '검수에서 걸린 단계라 다시 맡았어. 아래 [워크부장 보완요청]과 [앞 단계 결과]를 반영해서 이번엔 제대로 다시 해.\n\n' + task;
    }
    var note = order.reworkNote ? ('\n\n[워크부장 보완요청]\n' + order.reworkNote) : '';
    var ex = (st.key === 'title' || st.key === 'draft' || st.stage === 'review') ? wkExampleBlock(st.stage || st.key) : '';
    return form + note + ex + (prev.length ? '\n\n[앞 단계 결과]\n' + prev.join('\n\n') : '') + '\n\n[네가 할 일]\n' + task;
  }
  /* 워크부장이 화원들에게 넘기는 지시 한 장 (사진이 없을 때는 기획서를 그대로 정리) */
  function wkBossNote(order) {
    var lines = ['[업무지시]'];
    lines.push(wkFormText(order.form));
    if (order.reworkNote) lines.push('[보완요청]\n' + order.reworkNote);
    var caut = wkCautionText('');
    if (caut) lines.push(caut);
    lines.push('화원들은 이 지시대로 제품 및 브랜드 분석부터 검수까지 차례대로 해 주세요.');
    return lines.join('\n\n');
  }
  /* 워크부장 프롬프트 — 사진이 있으면 사진부터 읽어 정리해요 */
  function wkBossPrompt(order, hasPhoto) {
    var parts = [wkFormText(order.form)];
    if (order.reworkNote) parts.push('[보완요청]\n' + order.reworkNote);
    var caut = wkCautionText('');
    if (caut) parts.push(caut);
    parts.push('[네가 할 일]\n' + (hasPhoto
      ? '첨부한 사진은 광고주가 보낸 상품 사진·기획서다. 사진에 적힌 글자와 상품 정보(제품명·브랜드·키워드·특징·성분·요청사항·가격·주의사항)를 빠짐없이 읽어 정리해. 사진에 없는 건 지어내지 마.'
      : '기획서를 화원들이 바로 일할 수 있게 한 장으로 정리해.'));
    parts.push('정리한 내용은 그대로 다음 단계(제품 및 브랜드 분석)로 넘어간다. 인사말이나 설명 없이 정리한 내용만 답해.');
    return parts.join('\n\n');
  }
  /* 검수 프롬프트 — 기획서 · WORK 설정 · 단계 설정 · 단계별 결과 한 번에 */
  function wkReviewPrompt(order) {
    var parts = [wkFormText(order.form)];
    var settings = wkAllSettingsText();
    if (settings) parts.push('[설정]\n' + settings);
    var stageOut = [];
    WK_STAGES.forEach(function (st) {
      if (st.key === 'review') return;
      var txt = wkLatestStageText(order, st.key);
      if (txt) stageOut.push('[' + st.label + ']\n' + txt);
    });
    if (stageOut.length) parts.push('[단계별 결과물]\n' + stageOut.join('\n\n'));
    /* 글자 수는 AI가 세면 틀리니 코드가 직접 세어 넘겨요 */
    var draftTxt = wkLatestStageText(order, 'draft');
    if (draftTxt) parts.push('[초안 실제 글자 수] 공백 포함 ' + draftTxt.length + '자 / 공백 제외 ' + draftTxt.replace(/\s+/g, '').length + '자');
    if (order.reworkNote) parts.push('[워크부장 보완요청]\n' + order.reworkNote);
    var ex = wkExampleBlock('review');
    if (ex) parts.push(ex.trim());
    parts.push(WK_REVIEW_TASK);
    return parts.join('\n\n');
  }
  /* WORK 설정 + 단계별 설정을 한데 모아요 (검수가 대조할 때 씀) */
  function wkAllSettingsText() {
    var w = workDesk();
    var out = [];
    function push(label, arr) {
      var l = (arr || []).map(function (n) { return String((n && n.text) || '').trim(); }).filter(Boolean);
      if (l.length) out.push(label + '\n' + l.map(function (t) { return '- ' + t; }).join('\n'));
    }
    push('[워크부장 설정]', w.bossNotes);
    push('[WORK 설정]', w.teamNotes);
    WK_STAGES.forEach(function (st) { push('[' + st.label + ' 설정]', w.stageNotes[st.key] || []); });
    return out.join('\n\n');
  }
  /* 검수 답을 읽어요 — JSON이 아니면 통과로 봐요(없는 문제를 지어내지 않게) */
  function wkParseReview(text) {
    var s = String(text || '').trim();
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    var body = s.slice(a, b + 1);
    var tries = [body, body.replace(/\r/g, '').replace(/\n/g, '\\n').replace(/\t/g, '\\t')];
    for (var i = 0; i < tries.length; i++) {
      try {
        var o = JSON.parse(tries[i]);
        if (o && typeof o === 'object' && typeof o.pass !== 'undefined') {
          return {
            pass: !!o.pass, stage: String(o.stage || '').trim(),
            reason: String(o.reason || '').trim(), final: String(o.final == null ? '' : o.final).trim(),
            quality: wkQualityNorm(o.quality)
          };
        }
      } catch (e) { /* 다음 방법 */ }
    }
    /* JSON이 잘렸을 때 — pass 와 final 만이라도 건져내요 */
    var passM = s.match(/"pass"\s*:\s*(true|false)/i);
    if (!passM) return null;
    var qm = s.match(/"quality"\s*:/);
    var fm = s.match(/"final"\s*:\s*"/);
    return {
      pass: passM[1].toLowerCase() === 'true',
      stage: '', reason: '', final: wkJsonStringAt(s, fm ? fm.index + fm[0].length : 0) || '',
      quality: qm ? wkQualityNorm(wkJsonObjectAt(s, qm.index + qm[0].length)) : null
    };
  }
  /* JSON 글자 일부를 읽어요 — 잘린 문자열도 닫는 따옴표 없이 건져요 */
  function wkJsonStringAt(s, from) {
    var i = from, out = '';
    while (i < s.length) {
      var ch = s.charAt(i);
      if (ch === '"') break;
      if (ch === '\\') {
        var nx = s.charAt(i + 1);
        if (nx === 'n') out += '\n';
        else if (nx === 't') out += '\t';
        else if (nx === 'r') out += '';
        else if (nx === 'u') { try { out += String.fromCharCode(parseInt(s.substr(i + 2, 4), 16)); } catch (e) { /* 무시 */ } i += 4; }
        else out += nx;
        i += 2;
        continue;
      }
      out += ch;
      i += 1;
    }
    return out;
  }
  function wkJsonObjectAt(s, from) {
    var a = s.indexOf('{', from);
    if (a < 0) return null;
    var depth = 0, str = false, esc2 = false;
    for (var i = a; i < s.length; i++) {
      var ch = s.charAt(i);
      if (str) {
        if (esc2) esc2 = false;
        else if (ch === '\\') esc2 = true;
        else if (ch === '"') str = false;
        continue;
      }
      if (ch === '"') { str = true; continue; }
      if (ch === '{') depth++;
      else if (ch === '}') { depth--; if (!depth) { try { return JSON.parse(s.slice(a, i + 1)); } catch (e) { return null; } } }
    }
    return null;
  }

  /* ---- 원고 품질 점수표 (검수 결과 카드) ---- */
  var WK_Q_ITEMS = [
    { key: 'spell', label: '맞춤법 및 문법', words: ['맞춤법', '문법', '철자'] },
    { key: 'flow', label: '문장 자연스러움', words: ['자연', '문장'] },
    { key: 'read', label: '가독성', words: ['가독'] },
    { key: 'seo', label: 'SEO 최적화', words: ['seo', '키워드', '최적화'] },
    { key: 'title', label: '제목 및 도입부', words: ['제목', '도입'] },
    { key: 'struct', label: '콘텐츠 구성', words: ['구성', '구조'] },
    { key: 'fact', label: '정보 정확성', words: ['정확', '사실'] },
    { key: 'uniq', label: '중복 및 독창성', words: ['중복', '독창'] },
    { key: 'pub', label: '발행 적합성', words: ['발행', '적합'] }
  ];
  function wkQScore(v) {
    if (v == null) return null;
    var s2 = String(v).replace(/[^0-9.\-]/g, '');
    if (!s2) return null;
    var n = Number(s2);
    if (!isFinite(n)) return null;
    return Math.max(0, Math.min(100, Math.round(n)));
  }
  function wkQLabelOf(it) {
    if (!it) return '';
    if (Array.isArray(it)) return String(it[0] || '');
    if (typeof it === 'string') return it;
    return String(it.label || it.name || it.title || it.item || it.key || it.k || '');
  }
  function wkQValOf(it) {
    if (!it) return null;
    if (Array.isArray(it)) return wkQScore(it[1]);
    if (typeof it === 'number') return wkQScore(it);
    if (typeof it === 'object') return wkQScore(it.score != null ? it.score : (it.value != null ? it.value : (it.point != null ? it.point : it.v)));
    return null;
  }
  function wkQKeyOf(label) {
    var t = String(label || '').toLowerCase().replace(/\s+/g, '');
    if (!t) return '';
    for (var i = 0; i < WK_Q_ITEMS.length; i++) {
      var def = WK_Q_ITEMS[i];
      if (t === wkNormName(def.label)) return def.key;
      for (var j = 0; j < def.words.length; j++) if (t.indexOf(def.words[j]) >= 0) return def.key;
    }
    return '';
  }
  function wkQTone(score) {
    var n = Number(score);
    if (!isFinite(n)) return 'none';
    return n >= 85 ? 'good' : (n >= 70 ? 'warn' : 'bad');
  }
  /* 검수 AI가 준 점수표를 카드에 그리기 좋은 모양으로 다듬어요 */
  function wkQualityNorm(q) {
    if (!q) return null;
    if (typeof q === 'string') {
      try { q = JSON.parse(q); } catch (e) { return null; }
    }
    if (Array.isArray(q)) q = { items: q };
    if (!q || typeof q !== 'object') return null;
    var raw = q.items || q.scores || q.list || q.detail || [];
    var got = {};
    var order = [];
    function put(label, score) {
      if (score == null) return;
      var key = wkQKeyOf(label);
      if (!key) {
        /* 이름이 낯설면 아직 안 채운 항목 자리에 차례대로 */
        for (var i = 0; i < WK_Q_ITEMS.length; i++) if (got[WK_Q_ITEMS[i].key] == null) { key = WK_Q_ITEMS[i].key; break; }
      }
      if (!key || got[key] != null) return;
      got[key] = score;
      order.push(key);
    }
    if (Array.isArray(raw)) {
      raw.forEach(function (it) { put(wkQLabelOf(it), wkQValOf(it)); });
    } else if (raw && typeof raw === 'object') {
      Object.keys(raw).forEach(function (k) { put(k, wkQScore(raw[k])); });
    }
    var items = [];
    WK_Q_ITEMS.forEach(function (def) {
      if (got[def.key] == null) return;
      items.push({ key: def.key, label: def.label, score: got[def.key], tone: wkQTone(got[def.key]) });
    });
    var total = wkQScore(q.total != null ? q.total : (q.score != null ? q.score : q.overall));
    var fixedTotal = false;
    if (items.length) {
      var sum = 0;
      items.forEach(function (x) { sum += x.score; });
      var avg = Math.round(sum / items.length);
      /* 9개 항목 점수가 다 있으면 종합은 그 평균이어야 해요 —
         AI가 68점 같은 고정 점수를 찍어 항목과 5점 넘게 어긋나면 평균으로 바로잡아요 */
      if (total == null || (items.length >= WK_Q_ITEMS.length && Math.abs(total - avg) > 5)) {
        if (total != null) fixedTotal = true;
        total = avg;
      }
    }
    if (total == null && !items.length) return null;
    var status = String(q.status || q.grade || '').replace(/[\r\n]/g, ' ').trim().slice(0, 12);
    /* 종합 점수를 항목 평균으로 바로잡았으면 상태 글자도 그 점수대에 맞춰요 (77점인데 '수정 필요'로 남지 않게) */
    if (!status || fixedTotal) status = total >= 85 ? '발행 가능' : (total >= 70 ? '수정 권장' : '수정 필요');
    /* 배지 색은 상태 글자를 따라요 (86점이어도 '수정 권장'이면 주황) */
    var badgeTone = /발행|가능|통과/.test(status) ? 'good' : (/권장/.test(status) ? 'warn' : (/필요|반려/.test(status) ? 'bad' : wkQTone(total)));
    var advice = [];
    var list = Array.isArray(q.advice) ? q.advice : (Array.isArray(q.advices) ? q.advices : (Array.isArray(q.fixes) ? q.fixes : null));
    if (!list) list = (q.advice || q.advices || q.fixes) ? [q.advice || q.advices || q.fixes] : [];
    list.forEach(function (a) {
      if (!a) return;
      var body = '', badge = '수정 필요', title = '';
      if (typeof a === 'string') body = a.trim();
      else {
        body = String(a.body || a.text || a.detail || a.desc || a.tip || a.reason || '').trim();
        badge = String(a.badge || a.label || '수정 필요').replace(/[\r\n]/g, ' ').trim().slice(0, 10) || '수정 필요';
        title = String(a.title || a.head || a.name || '').replace(/[\r\n]/g, ' ').trim().slice(0, 26);
      }
      if (!body) return;
      advice.push({ badge: badge, title: title, body: body.slice(0, 500) });
      if (advice.length >= 6) return;
    });
    return { total: total, status: status, tone: wkQTone(total), badgeTone: badgeTone, items: items, advice: advice };
  }

  /* 점수표만 따로 받기 — 검수 답에 quality가 없을 때, 또는 예전 기안서에 채울 때 */
  function wkQualityPrompt(finalText, order) {
    var parts = [];
    if (order && order.form) parts.push(wkFormText(order.form));
    parts.push('[원고]\n' + String(finalText || '').slice(0, 6000));
    parts.push([
      '[해야 할 일]',
      '이 원고의 품질 점수표를 매겨.',
      '답은 아래 모양의 JSON 하나만 쓴다. 인사말·설명·코드블록 표시(```)를 붙이지 않는다.',
      '{"total":86,"status":"수정 권장","items":[{"label":"맞춤법 및 문법","score":100},{"label":"문장 자연스러움","score":90},{"label":"가독성","score":85},{"label":"SEO 최적화","score":80},{"label":"제목 및 도입부","score":90},{"label":"콘텐츠 구성","score":95},{"label":"정보 정확성","score":90},{"label":"중복 및 독창성","score":70},{"label":"발행 적합성","score":70}],"advice":[{"badge":"수정 필요","title":"중복 표현","body":"비슷한 문장이 여러 문단에서 반복돼. 한 번만 남기고 다른 말로 바꿔 줘."}]}',
      '· items에는 맞춤법 및 문법 · 문장 자연스러움 · 가독성 · SEO 최적화 · 제목 및 도입부 · 콘텐츠 구성 · 정보 정확성 · 중복 및 독창성 · 발행 적합성 9개를 이 이름 그대로 넣어.',
      '· total은 종합 콘텐츠 품질 점수(0~100 정수). 9개 항목 점수의 평균(소수점 반올림)으로 정확히 계산하고, 고정 점수(68점 등)를 반복해서 찍지 마. status는 85점 이상 "발행 가능", 70~84점 "수정 권장", 69점 이하 "수정 필요".',
      '· advice는 주요 수정 권장 사항이야. 고칠 곳이 없으면 빈 배열로 둬.'
    ].join('\n'));
    return parts.join('\n\n');
  }
  function wkScoreRun(order, finalText, done) {
    var text = String(finalText || '').trim();
    if (!text || !(K.aiOn && K.aiOn())) { if (done) done(null); return; }
    var staff = wkStageStaff('review');
    var sys = '너는 케로홀딩스 WORK 부서의 ' + (wkStepName(staff) || '검수') + ' 검수 실장이다. 원고 품질을 항목별로 매긴다.\n한국어로 JSON만 답한다.';
    var run = null;
    try { run = K.callGemini(sys, [], wkQualityPrompt(text, order), { maxTokens: 900, temperature: 0.3 }); } catch (e) { run = null; }
    (run || Promise.reject(new Error('no-key'))).then(function (raw) {
      var o = wkJsonObjectAt(String(raw || ''), 0) || wkParseReviewRaw(String(raw || ''));
      var q = wkQualityNorm(o && o.quality ? o.quality : o);
      if (done) done(q || null);
    }).catch(function () { if (done) done(null); });
  }
  function wkParseReviewRaw(text) {
    var s = String(text || '');
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
  }
  /* 기안서에 붙은 점수표가 없으면 한 번만 받아 채워요 */
  function wkDraftQualityFill(id) {
    var w = workDesk();
    var d = null;
    w.drafts.forEach(function (x) { if (x && x.id === id) d = x; });
    if (!d || d.quality) return;
    var order = null;
    w.orders.forEach(function (o) { if (o && o.id === d.orderId) order = o; });
    wkScoreRun(order, d.final, function (q) {
      if (!q) { K.toast('점수표를 받지 못했어요 · 잠시 뒤 다시 해 주세요'); return; }
      d.quality = q;
      d.qualityAt = Date.now();
      saveH();
      wkRender();
    });
  }

  /* 파이프라인 오류 — 버그봇에게 한 작업당 한 번만 알려요 */
  function wkBugOnce(order, st) {
    if (!order || order.bugReported) return;
    order.bugReported = 1;
    khBugReport({
      source: 'WORK · ' + ((st && st.label) || '단계'),
      message: (st && st.err) || '단계를 진행하지 못했어요',
      where: order.title || ''
    });
  }

  /* 파이프라인 실행 세대 — '중지'를 누르면 늘어나서, 늦게 도착한 답은 무시해요 */
  var wkRunToken = 0;
  var wkRunStopped = false;
  var wkAbort = null;              /* 지금 돌고 있는 AI 호출을 끊는 장치 */
  var WK_CALL_TIMEOUT_MS = 90000;  /* 한 단계는 90초까지 기다려요 */
  var WK_SMART_TIMEOUT_MS = 110000; /* 분석·글감분석은 모델을 두 번까지 시도할 시간을 줘요 */

  /* WORK가 돌고 있는지 — app.js가 Gist 자동 불러오기를 미룰 때 봐요 */
  function wkIsBusy() { return !!wkBusy; }
  function wkSetBusy(v) {
    wkBusy = !!v;
    try { window._wkBusy = !!v; } catch (e) { /* 무시 */ }
  }

  /* 중지 — 늦게 오는 답은 버리고 바로 '중지됨'으로 정리해요 */
  function wkStopOrder() {
    var order = wkRunId ? wkOrderOf(wkRunId) : null;
    if (!wkBusy && !(order && order.status === 'run')) { K.toast('지금은 멈출 작업이 없어요'); return; }
    wkRunStopped = true;
    wkRunToken += 1;
    try { if (wkAbort && wkAbort.abort) wkAbort.abort(); } catch (e) { /* 무시 */ }
    wkAbort = null;
    if (order) {
      (order.steps || []).forEach(function (s) {
        if (!s) return;
        if (s.status === 'run' || s.status === 'wait') s.status = 'stop';
      });
      order.status = 'stopped';
      order.stoppedAt = Date.now();
      saveH();
      var boss = (order.steps || [])[0];
      if (boss && boss.code) poSayText(boss.code, '멈췄어요', 2400);
    }
    wkSetBusy(false);
    wkRender();
    K.toast('작업을 중지했어요');
  }

  function wkRunOrder(order, photo, done) {
    wkRunStopped = false;
    var token = ++wkRunToken;
    function alive() { return token === wkRunToken && !wkRunStopped; }
    var i = 0;

    function after(gapMs) {
      window.setTimeout(function () {
        if (!alive()) return;
        i += 1;
        step();
      }, gapMs == null ? 900 : gapMs);
    }

    function step() {
      if (!alive()) return;
      if (i >= order.steps.length) { wkFinishOrder(order, done); return; }
      var st = order.steps[i];
      if (!st) { i += 1; step(); return; }
      if (st.status && st.status !== 'wait') { i += 1; step(); return; }
      st.status = 'run';
      st.startedAt = Date.now();
      saveH();
      wkRender();
      poSayText(st.code, '시작할게요!', 1600);
      window.setTimeout(function () { wkRunStep(order, st, photo, alive, after, done); }, 800);
    }
    step();
  }

  /* 한 단계 실행 — 워크부장은 사진/지시 확인, 나머지는 자기 일 */
  function wkRunStep(order, st, photo, alive, after, done) {
    if (!alive()) return;
    var isBoss = st.stage === 'boss';
    var hasPhoto = !!(isBoss && st.photo && photo && photo.data);

    /* 워크부장 · 사진 없음 — AI를 부르지 않고 지시만 정리해 바로 넘겨요 */
    if (isBoss && !hasPhoto) {
      poSayText(st.code, '업무 전달 중...', 1700);
      st.text = wkBossNote(order);
      st.status = st.text ? 'done' : 'fail';
      st.at = Date.now();
      if (st.status === 'done') wkCountDone(st.code);
      saveH();
      wkRender();
      window.setTimeout(function () {
        if (!alive()) return;
        poSayText(st.code, '완료했습니다!', 2400);
        after(700);
      }, 1000);
      return;
    }

    poSayText(st.code, isBoss ? '사진 확인 중...' : '진행중...', 120000);
    var smartStage = (st.stage === 'product' || st.stage === 'seo' || st.stage === 'idea');
    var opts = {
      maxTokens: smartStage ? Math.max(Number(st.maxTokens) || 0, 3000) : (st.maxTokens || 2000),
      temperature: smartStage ? 0.55 : (st.key === 'draft' ? 0.9 : 0.7),
      timeoutMs: smartStage ? WK_SMART_TIMEOUT_MS : WK_CALL_TIMEOUT_MS,
      /* 사진 읽기만 빠른 모드 — 분석·글감분석은 thinking을 켜 두고 더 똑똑하게 답해요 */
      fast: !!isBoss,
      smart: smartStage,
      json: smartStage,
      perModelMs: smartStage ? 45000 : 0
    };
    if (hasPhoto) opts.image = { mime: photo.mime || 'image/jpeg', data: photo.data };
    try {
      if (typeof AbortController !== 'undefined') {
        wkAbort = new AbortController();
        opts.signal = wkAbort.signal;
      }
    } catch (e) { wkAbort = null; }
    var run = null;
    try {
      run = K.callGemini(wkSystemPrompt(st), [], st.stage === 'review' ? wkReviewPrompt(order) : wkUserPrompt(st, order), opts);
    } catch (e) {
      run = null;
    }
    (run || Promise.reject(new Error('no-key'))).then(function (text) {
      wkAbort = null;
      if (!alive()) return;
      var got = String(text || '').trim();
      st.at = Date.now();
      /* 워크부장 — 사진에서 읽은 내용을 저장하고 1단계로 넘겨요 */
      if (isBoss) {
        st.text = got;
        st.status = st.text ? 'done' : 'fail';
        if (!st.text) { st.err = '사진에서 읽은 내용이 비었어요'; wkBugOnce(order, st); }
        else wkCountDone(st.code);
        saveH();
        wkRender();
        poSayText(st.code, '업무 전달 중...', 1800);
        window.setTimeout(function () {
          if (!alive()) return;
          poSayText(st.code, st.status === 'done' ? '완료했습니다!' : '사진을 못 읽었어요', 2600);
          if (st.status === 'done') { after(900); return; }
          /* 사진을 못 읽었으면 1단계부터 빈손으로 돌리지 않고 여기서 멈춰요 */
          wkHaltOrder(order, done);
        }, 1500);
        return;
      }
      if (st.stage === 'review') {
        var rev = wkParseReview(got);
        if (!rev) rev = { pass: true, stage: '', reason: '', final: got };
        st.review = rev;
        if (!rev.pass) {
          /* 검수에서 걸렸어요 — 그 단계 사원에게 1번 돌려보내고, 두 번째에도 걸리면 기안서로 올려요 */
          st.status = 'fail';
          st.err = rev.reason ? ('검수에서 걸린 곳 · ' + rev.reason) : '검수에서 걸린 곳이 있어요';
          wkCountDone(st.code);
          wkCountMistake(rev.stage);
          var again = wkQueueRework(order, rev);
          saveH();
          poSayText(st.code, again ? '돌려보낼게요' : '문제가 남았어요', 2800);
          wkRender();
          after(900);
          return;
        }
        st.status = 'done';
        st.text = rev.final || wkLatestStageText(order, 'draft') || '';
        if (!st.text) { st.status = 'fail'; st.err = '최종 본문이 비었어요'; }
        else wkCountDone(st.code);
        saveH();
        poSayText(st.code, '검수 끝냈습니다!', 2800);
        wkRender();
        after(900);
        return;
      }
      st.text = got;
      st.status = st.text ? 'done' : 'fail';
      if (!st.text) {
        st.err = '빈 답을 받았어요';
        wkBugOnce(order, st);
      } else {
        wkCountDone(st.code);
        /* 제품·SEO·글감분석은 답을 카드칸으로 나눠 저장해요 */
        if ((st.stage === 'product' || st.stage === 'seo' || st.stage === 'idea') && st.text) {
          try { wkSaveAnalysis(order, st, wkParseCards(st.text, st.stage)); } catch (e) { /* 무시 */ }
        }
      }
      saveH();
      poSayText(st.code, '완료했습니다!', 2800);
      wkRender();
      after(900);
    }).catch(function (err) {
      wkAbort = null;
      if (!alive()) return;
      st.status = 'fail';
      st.err = K.geminiErrorText ? K.geminiErrorText(err) : String((err && err.message) || err);
      st.at = Date.now();
      saveH();
      poSayText(st.code, '잠시 막혔어요', 2400);
      /* 파이프라인이 막혔어요 — 버그봇이 케톡 개인톡 + 픽셀룸 말풍선으로 알려요 (한 번에 한 번만) */
      wkBugOnce(order, st);
      wkRender();
      /* 워크부장이 사진을 못 읽었거나 응답이 없으면 1단계로 넘기지 않고 멈춰요 */
      if (isBoss) { wkHaltOrder(order, done); return; }
      after(700);
    });
  }

  /* 워크부장 단계에서 막혔을 때 — 남은 단계는 '중지됨'으로 두고 버튼을 풀어요 */
  function wkHaltOrder(order, done) {
    if (!order) return;
    (order.steps || []).forEach(function (s) {
      if (s && (s.status === 'run' || s.status === 'wait')) s.status = 'stop';
    });
    order.status = 'stopped';
    order.haltedAt = Date.now();
    saveH();
    wkSetBusy(false);
    wkRender();
    if (done) done();
    K.toast('워크부장이 사진을 읽지 못해 멈췄어요 · 다시 업무지시를 눌러 주세요');
  }

  /* 검수에서 걸린 단계부터 초안까지 다시 — 기회는 한 번만 */
  function wkQueueRework(order, rev) {
    if (order.reworkUsed) return false;
    var idx = -1;
    for (var i = 0; i < WK_STAGES.length; i++) {
      if (WK_STAGES[i].key === rev.stage) { idx = i; break; }
    }
    if (idx < 0 || idx > 4) idx = 4;   /* 못 짚으면 초안부터, 검수는 다시 돌리지 않아요 */
    order.reworkUsed = 1;
    order.reworkFrom = WK_STAGES[idx].key;
    for (var j = idx; j <= 4; j++) {
      var st = WK_STAGES[j];
      var code = wkStageStaff(st.key);
      order.steps.push({
        code: code, name: wkStepName(code), role: wkStepRole(code),
        label: '재작업 · ' + st.label, key: st.key, stage: st.key, maxTokens: st.tokens,
        photo: false, status: 'wait', text: '', err: '', round: 2
      });
    }
    var rc = wkStageStaff('review');
    order.steps.push({
      code: rc, name: wkStepName(rc), role: wkStepRole(rc),
      label: '재검수', key: 'review', stage: 'review', maxTokens: 5500,
      photo: false, status: 'wait', text: '', err: '', round: 2
    });
    return true;
  }

  /* 남은 문제 — 기안서에 빨간 글씨로 보여요 */
  function wkIssueList(order) {
    var out = [];
    (order.steps || []).forEach(function (s) {
      if (!s || s.stage !== 'review' || !s.review || s.review.pass) return;
      var key = s.review.stage || 'draft';
      var stg = wkWantedStage(key) || { label: '본문구성 및 초안 작성' };
      out.push({
        stage: key, label: stg.label,
        reason: s.review.reason || '기획서와 맞지 않는 부분이 있어요',
        round: s.round || 1
      });
    });
    return out;
  }

  function wkFinishOrder(order, done) {
    var okSteps = order.steps.filter(function (s) { return s.status === 'done' && s.text; });
    var stages = order.steps.filter(function (s) { return s.stage === 'product' || s.stage === 'seo' || s.stage === 'idea'; });
    var stageOk = stages.filter(function (s) { return s.status === 'done' && s.text; });
    order.issues = [];
    order.status = stageOk.length ? 'done' : 'fail';
    saveH();
    wkRender();
    if (done) done();
    if (order.status === 'done') {
      saveH();
      K.toast(stageOk.length === stages.length ? '분석을 마쳐 카드로 올렸어요' : '한 단계만 올렸어요 · 나머지는 설정을 확인해 주세요');
      return;
    }
    K.toast('작업을 끝내지 못했어요 · 키와 한도를 확인해 주세요');
  }

  /* 검수를 마친 결과를 기안서로 — 제출 실장이 결재받는 사람에게 올려요 */
  function wkMakeDraft(order) {
    var w = workDesk();
    var it = wkItemAny(order.listId);
    var parts = (it && K.workItemParts) ? K.workItemParts(it) : { title: (it && it.title) || order.title || '' };
    var owner = wkSubmitCode();
    var d = {
      id: K.uid('gd-'), at: Date.now(), orderId: order.id, listId: (it && it.id) || '',
      title: parts.title || order.title || '제목 없음',
      category: (it && it.category) || '',
      brand: (it && it.brand) || '',
      final: order.final || '',
      issues: (order.issues || []).slice(),
      rounds: order.reworkUsed ? 2 : 1,
      status: 'pending', owner: owner, reworkNote: '', asked: String(order.reworkNote || ''),
      quality: null, qualityAt: 0
    };
    var rv0 = wkLatestReview(order);
    if (rv0 && rv0.quality) { d.quality = rv0.quality; d.qualityAt = Date.now(); }
    w.drafts.unshift(d);
    if (w.drafts.length > 30) w.drafts.length = 30;
    if (owner) {
      pushMsg('b:' + owner, {
        who: 'bot', code: owner,
        text: '[기안서] ' + d.title + '\n검수를 마쳤어요. ≡ 메뉴의 WORK › 기안서에서 결재해 주세요.'
          + (d.issues.length ? '\n남은 문제 ' + d.issues.length + '건은 빨간 글씨로 표시해 두었어요.' : '')
      }, true);
      bumpUnread('b:' + owner);
    }
    return d;
  }

  /* ---- 기안서 화면 — 결재대기건 · 원고 검수 결과 · 완료건 ---- */
  var giNoteOpen = '';
  /* 사용자가 펼쳐 둔 기안서 카드 — 다시 그려도 접히지 않게 기억해요 */
  var giOpenIds = {};
  function giDrafts() {
    var w = workDesk();
    return w.drafts.slice().sort(function (a, b) {
      var ap = (a.status || 'pending') === 'pending' ? 0 : 1;
      var bp = (b.status || 'pending') === 'pending' ? 0 : 1;
      if (ap !== bp) return ap - bp;
      return (b.at || 0) - (a.at || 0);
    });
  }
  function giPending() {
    return workDesk().drafts.filter(function (d) { return d && (d.status || 'pending') === 'pending'; })
      .sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
  }
  function giAccepted() {
    return workDesk().drafts.filter(function (d) { return d && d.status === 'accepted'; })
      .sort(function (a, b) { return (b.acceptedAt || b.at || 0) - (a.acceptedAt || a.at || 0); });
  }
  function workApprovalCount() {
    var n = 0;
    giDrafts().forEach(function (d) { if ((d.status || 'pending') === 'pending') n++; });
    return n;
  }
  function giStatusText(st) {
    if (st === 'accepted') return '수락';
    if (st === 'rework') return '보완요청';
    return '결재 대기';
  }
  /* 검수 상태 배지 색 — 저장된 배지색이 없어도 상태 글자로 다시 정해요 */
  function giQTone(q) {
    if (!q) return 'none';
    if (q.badgeTone) return q.badgeTone;
    var st = String(q.status || '');
    if (/발행|가능|통과/.test(st)) return 'good';
    if (/권장/.test(st)) return 'warn';
    if (/필요|반려/.test(st)) return 'bad';
    return q.tone || wkQTone(q.total);
  }
  /* 검수 결과 카드의 상태 배지 — 발행 가능 / 수정 권장 / 수정 필요 */
  function giQualityChip(d) {
    var q = d && d.quality;
    if (!q) return '';
    return '<span class="rv-mini ' + esc(giQTone(q)) + '">검수 ' + esc(String(q.total)) + '점 · ' + esc(q.status) + '</span>';
  }
  /* 기안서 탭 검색 — 제품명·브랜드·본문·검수 사유로 찾아요 */
  var giQuery = { pending: '', review: '', approved: '' };
  function giQueryNorm(tab) { return String(giQuery[tab] || '').trim().toLowerCase(); }
  function giMatch(d, tab) {
    var q = giQueryNorm(tab);
    if (!q) return true;
    var hay = [d && d.title, d && d.category, d && d.brand, d && d.final,
      (d && d.issues || []).map(function (x) { return (x.label || '') + ' ' + (x.reason || ''); }).join(' '),
      (d && d.quality && d.quality.status) || '', d && d.reworkNote, d && d.asked
    ].filter(Boolean).join(' ').toLowerCase();
    var words = q.split(/\s+/);
    for (var i = 0; i < words.length; i++) { if (words[i] && hay.indexOf(words[i]) < 0) return false; }
    return true;
  }
  /* 탭 오른쪽 위 작은 검색창 */
  function giSearchHtml(tab, ph) {
    var q = String(giQuery[tab] || '');
    return '<div class="gi-search-row"><div class="gi-search">'
      + '<input class="gi-search-in" type="text" value="' + esc(q) + '" data-gi-search="' + esc(tab) + '"'
      + ' placeholder="' + esc(ph) + '" aria-label="기안서 검색" autocomplete="off" spellcheck="false" enterkeyhint="search">'
      + '<button type="button" class="gi-search-x' + (q ? ' on' : '') + '" data-kh="gi-q-clear" data-tab="' + esc(tab) + '" aria-label="검색어 지우기">✕</button>'
      + '</div></div>';
  }
  function giSearchEmpty(tab) {
    return giQueryNorm(tab) ? '<p class="kh-empty-row">맞는 기안서가 없어요 · 다른 글자로 찾아보세요</p>' : '';
  }
  /* 검색 글자를 칠 때 그 탭 목록만 다시 그려요 (입력칸 포커스가 안 날아가게) */
  function giPaint(tab) {
    var host = document.getElementById('gi-list-' + tab);
    if (!host) return;
    host.innerHTML = tab === 'pending' ? giPendingListHtml() : (tab === 'review' ? giReviewListHtml() : giApprovedListHtml());
    var inp = document.querySelector('[data-gi-search="' + tab + '"]');
    var x = inp && inp.parentNode ? inp.parentNode.querySelector('.gi-search-x') : null;
    if (x) x.classList.toggle('on', !!giQueryNorm(tab));
  }

  function workApprovalHtml() {
    var html = '<div class="gi">' + giSearchHtml('pending', '🔍 제품명·내용 검색')
      + '<div id="gi-list-pending">' + giPendingListHtml() + '</div></div>';
    return html;
  }
  function giPendingListHtml() {
    var tab = 'pending';
    var all = giPending();
    var list = all.filter(function (d) { return giMatch(d, tab); });
    var html = '';
    if (!all.length) return '<p class="kh-empty-row">아직 결재할 기안서가 없어요 · 검수를 마치면 여기로 올라와요</p>';
    if (!list.length) return giSearchEmpty(tab);
    list.forEach(function (d) {
      var st = d.status || 'pending';
      var who = d.owner || '';
      html += '<details class="gi-card ' + esc(st) + '" data-gi-card="' + esc(d.id) + '"'
        + ((giNoteOpen === d.id || giOpenIds[d.id]) ? ' open' : '') + '>'
        + '<summary><b>' + esc(d.title) + '</b><em>' + esc((d.category ? d.category + ' · ' : '') + fileTime(d.at) + ' · ' + giStatusText(st)) + '</em></summary>'
        + '<div class="gi-body">';
      if (who || d.quality) {
        html += '<div class="gi-who">';
        if (who) {
          html += avatar(who, 32)
            + '<div><b>' + esc(botName(who)) + '</b><em>' + esc(botRole(who)) + ' · 검수를 마치고 올렸어요</em></div>';
        }
        if (d.rounds > 1) html += '<span class="gi-round">재작업 ' + (d.rounds - 1) + '번</span>';
        if (d.quality) html += '<button type="button" class="rv-mini-link" data-act="kk-pop" data-kind="wk-review">' + giQualityChip(d) + '</button>';
        html += '</div>';
      }
      if (d.issues && d.issues.length) {
        html += '<div class="gi-red"><b>검수에서 걸린 곳</b><ul>';
        d.issues.forEach(function (x) {
          html += '<li><b>' + esc(x.label) + '</b> — ' + esc(x.reason) + (x.round > 1 ?' <i>(재검수)</i>' : '') + '</li>';
        });
        html += '</ul></div>';
      }
      if (d.final) html += '<pre class="gi-out">' + esc(d.final) + '</pre>';
      else html += '<p class="kh-empty-row">최종 본문이 비었어요</p>';
      if (d.reworkNote) html += '<div class="gi-note"><b>보완요청</b><p>' + esc(d.reworkNote) + '</p></div>';
      if (d.asked) html += '<div class="gi-note"><b>보완요청 반영해서 다시 올라왔어요</b><p>' + esc(d.asked) + '</p></div>';
      html += '<div class="gi-btns">'
        + '<button type="button" class="gi-copy" data-kh="gi-copy" data-id="' + esc(d.id) + '"'
        + (d.final ? '' : ' disabled aria-disabled="true"') + '>원고 복사</button>'
        + '<button type="button" class="gi-ok" data-kh="gi-ok" data-id="' + esc(d.id) + '">수락</button>'
        + '<button type="button" class="gi-no" data-kh="gi-no" data-id="' + esc(d.id) + '">보완요청</button>'
        + '<button type="button" class="gi-del" data-kh="gi-reject" data-id="' + esc(d.id) + '">거절</button></div>';
      if (giNoteOpen === d.id) {
        html += '<form class="gi-form" data-kh-form="gi-rework" data-id="' + esc(d.id) + '" autocomplete="off">'
          + '<textarea name="note" rows="3" placeholder="워크부장에게 보낼 보완요청을 적어 주세요"></textarea>'
          + '<div class="gi-form-btns"><button type="submit" class="gi-ok">보낼게요</button>'
          + '<button type="button" class="gi-no" data-kh="gi-no-cancel">취소</button></div></form>';
      }
      html += '</div></details>';
    });
    return html;
  }
  K.workApprovalHtml = workApprovalHtml;
  K.workApprovalCount = workApprovalCount;
  /* 펼침/접힘을 기억해요 — 보완요청을 눌러 다시 그려도 입력창이 보이게 */
  document.addEventListener('toggle', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var id = el.getAttribute('data-gi-card');
    if (!id) return;
    if (el.open) giOpenIds[id] = 1;
    else delete giOpenIds[id];
  }, true);

  /* ---- 원고 검수 결과 — 기안서 하나에 카드 하나 ---- */
  function rvGauge(score, small) {
    return '<div class="rv-gauge' + (small ? ' sm' : '') + '"><i class="' + esc(wkQTone(score)) + '" style="width:' + Math.max(0, Math.min(100, Number(score) || 0)) + '%"></i></div>';
  }
  function rvCardHtml(d, open) {
    var q = d.quality || null;
    var html = '<details class="rv-card' + (open ? ' open' : '') + '">'
      + '<summary><b class="rv-name">' + esc(d.title) + '</b>'
      + (q ? '<span class="rv-badge ' + esc(giQTone(q)) + '">' + esc(q.status) + '</span>' : '<span class="rv-badge none">점수표 없음</span>')
      + '</summary>'
      + '<div class="rv-body">';
    if (q) {
      html += '<div class="rv-total"><div class="rv-h"><b>종합 콘텐츠 품질 점수</b>'
        + '<span class="rv-num ' + esc(q.tone) + '">' + esc(String(q.total)) + '<i>/100</i></span></div>'
        + rvGauge(q.total) + '</div>';
      if (q.items && q.items.length) {
        html += '<div class="rv-rows">';
        q.items.forEach(function (it) {
          html += '<div class="rv-row"><span class="rv-lb">' + esc(it.label) + '</span>'
            + '<span class="rv-sc ' + esc(it.tone) + '">' + esc(String(it.score)) + '점</span>' + rvGauge(it.score, true) + '</div>';
        });
        html += '</div>';
      }
      if (q.advice && q.advice.length) {
        html += '<div class="rv-adv"><b class="rv-adv-h">주요 수정 권장 사항</b>';
        q.advice.forEach(function (a) {
          html += '<div class="rv-adv-card"><div class="rv-adv-top"><span class="rv-adv-badge">' + esc(a.badge) + '</span>'
            + (a.title ? '<b>' + esc(a.title) + '</b>' : '') + '</div>'
            + '<p>' + esc(a.body) + '</p></div>';
        });
        html += '</div>';
      }
    } else {
      html += '<div class="rv-empty">'
        + (d.issues && d.issues.length
          ? '<div class="gi-red"><b>검수에서 걸린 곳</b><ul>' + d.issues.map(function (x) { return '<li><b>' + esc(x.label) + '</b> — ' + esc(x.reason) + '</li>'; }).join('') + '</ul></div>'
          : '')
        + '<button type="button" class="rv-get" data-kh="rv-score" data-id="' + esc(d.id) + '">점수표 받기</button></div>';
    }
    html += '<div class="rv-foot"><span>' + esc(fileTime(d.at)) + ' · ' + esc(giStatusText(d.status || 'pending'))
      + (d.rounds > 1 ? ' · 재작업 ' + (d.rounds - 1) + '번' : '') + '</span>'
      + '<button type="button" class="rv-copy" data-kh="gi-copy" data-id="' + esc(d.id) + '">원고 복사</button></div>';
    html += '</div></details>';
    return html;
  }
  function workReviewResultHtml() {
    return '<div class="rv">' + giSearchHtml('review', '🔍 제품명·점수·내용 검색')
      + '<div id="gi-list-review">' + giReviewListHtml() + '</div></div>';
  }
  function giReviewListHtml() {
    var all = workDesk().drafts.slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    if (!all.length) return '<p class="kh-empty-row">아직 검수 결과가 없어요 · 검수를 마치면 기안서와 함께 올라와요</p>';
    var list = all.filter(function (d) { return giMatch(d, 'review'); });
    if (!list.length) return giSearchEmpty('review');
    var html = '';
    list.forEach(function (d) { html += rvCardHtml(d, false); });
    return html;
  }
  K.workReviewResultHtml = workReviewResultHtml;

  /* ---- 완료건 — 수락한 기안서가 쌓이는 곳 ---- */
  function workApprovedHtml() {
    return '<div class="gi">' + giSearchHtml('approved', '🔍 제품명·내용 검색')
      + '<div id="gi-list-approved">' + giApprovedListHtml() + '</div></div>';
  }
  function giApprovedListHtml() {
    var all = giAccepted();
    if (!all.length) return '<p class="kh-empty-row">아직 수락한 기안서가 없어요 · 결재대기건에서 수락을 누르면 여기로 와요</p>';
    var list = all.filter(function (d) { return giMatch(d, 'approved'); });
    if (!list.length) return giSearchEmpty('approved');
    var html = '';
    list.forEach(function (d) {
      var q = d.quality;
      html += '<details class="gi-card accepted">'
        + '<summary><b>' + esc(d.title) + '</b><em>' + esc(fileTime(d.acceptedAt || d.at) + ' 수락') + '</em></summary>'
        + '<div class="gi-body">'
        + '<div class="gi-meta"><span class="gi-ok-chip">승인 ' + esc(fileTime(d.acceptedAt || d.at)) + '</span>'
        + (q ? '<span class="rv-mini ' + esc(giQTone(q)) + '">검수 ' + esc(String(q.total)) + '점 · ' + esc(q.status) + '</span>' : '')
        + (d.rounds > 1 ? '<span class="gi-round">재작업 ' + (d.rounds - 1) + '번</span>' : '') + '</div>';
      if (d.final) html += '<pre class="gi-out">' + esc(d.final) + '</pre>';
      else html += '<p class="kh-empty-row">최종 본문이 비었어요</p>';
      html += '<div class="gi-btns"><button type="button" class="gi-copy" data-kh="gi-copy" data-id="' + esc(d.id) + '">원고 복사</button></div>';
      html += '</div></details>';
    });
    return html;
  }
  K.workApprovedHtml = workApprovedHtml;


  function giAccept(id) {
    var w = workDesk();
    var d = null;
    w.drafts.forEach(function (x) { if (x && x.id === id) d = x; });
    if (!d) return;
    d.status = 'accepted';
    d.acceptedAt = Date.now();
    delete giOpenIds[id];
    saveH();
    wkRender();
    K.toast('기안서를 수락했어요');
  }
  /* 거절 — 이 기안서는 안 쓰겠다는 뜻이라 목록에서 바로 지워요 */
  function giReject(id) {
    var w = workDesk();
    var idx = -1;
    for (var i = 0; i < w.drafts.length; i++) {
      if (w.drafts[i] && w.drafts[i].id === id) { idx = i; break; }
    }
    if (idx < 0) return;
    w.drafts.splice(idx, 1);
    if (giNoteOpen === id) giNoteOpen = '';
    delete giOpenIds[id];
    saveH();
    wkRender();
    K.toast('🗑️ 기안서를 거절(삭제)했어요');
  }
  /* 보완요청 — 워크부장에게 전하고, 그 지시로 파이프라인을 다시 돌려요 */
  function giRework(id, note) {
    var w = workDesk();
    var d = null;
    w.drafts.forEach(function (x) { if (x && x.id === id) d = x; });
    if (!d) return;
    var text = String(note || '').replace(/\r/g, '').trim().slice(0, 600);
    if (!text) { K.toast('보낼 내용을 적어 주세요'); return; }
    d.status = 'rework';
    d.reworkNote = text;
    d.reworkAt = Date.now();
    giNoteOpen = '';
    delete giOpenIds[id];
    var boss = '';
    try { boss = wkWorkStaff()[0] || ''; } catch (e) { boss = ''; }
    wkWorkStaff().forEach(function (c) { if (String(botName(c)).replace(/\s+/g, '') === '워크부장') boss = c; });
    if (boss) {
      pushMsg('b:' + boss, {
        who: 'bot', code: boss,
        text: '[보완요청] ' + d.title + '\n' + text + '\n\n이 지시로 다시 기획해서 기안서로 올릴게요.'
      }, true);
      bumpUnread('b:' + boss);
    }
    saveH();
    var it = wkItem(d.listId);
    if (!it) { wkRender(); K.toast('리스트를 찾지 못했어요 · 보완요청만 적어 두었어요'); return; }
    wkBeginOrder(it, { reworkNote: text, fromDraft: d.id, noPhoto: true });
    K.toast('보완요청을 보냈어요 · 다시 기획해서 기안서로 올려요');
  }

  /* 리스트 새로 만들기 — 제품 카테고리·제품명을 먼저 받고 기획서를 열어요 */
  function wkNewItem() {
    K.openSheet({
      title: '리스트 추가',
      fields: [
        { name: 'category', label: '제품 카테고리', value: '', placeholder: '예) 강아지 용품' },
        { name: 'title', label: '제품명', value: '', placeholder: '예) 강아지 이동장' }
      ],
      onSubmit: function (v) {
        var cat = String(v.category || '').replace(/\s+/g, ' ').trim().slice(0, 30);
        var t = String(v.title || '').replace(/\s+/g, ' ').trim().slice(0, 60);
        if (!t && cat) { t = cat; cat = ''; }
        if (!t) { K.toast('제품명을 적어 주세요'); wkNewItem(); return; }
        var list = wkList();
        var it = {
          id: K.uid('wl-'), category: cat, title: t, platform: '', amount: 0, brand: '', kwMain: '', kwSub: '',
          ctype: '실사용 후기형', tone: '친근하고 편안한 후기형', length: '2,000자 이상', realReview: '', blog: true,
          created: Date.now(), text: ''
        };
        list.push(it);
        it.text = K.workTextOf ? K.workTextOf(it) : t;
        wkSel = it.id;
        K.save();
        if (K.openWorkEdit) K.openWorkEdit(it.id);
        wkRender();
      }
    });
  }

  /* 설정 카드 추가·고치기 */
  function wkNoteSheet(kind, id) {
    var w = workDesk();
    var notes = kind === 'team' ? w.teamNotes : (kind === 'boss' ? w.bossNotes : wkStageNotes(kind));
    var cur = null;
    notes.forEach(function (n) { if (n && n.id === id) cur = n; });
    K.openSheet({
      title: (cur ? '주의사항 고치기' : '주의사항 카드'),
      fields: [{ name: 'text', label: '주의사항', type: 'textarea', value: cur ? cur.text : '', placeholder: '예) 없는 성분은 절대 쓰지 않기' }],
      onSubmit: function (v) {
        var t = String(v.text || '').replace(/\r/g, '').trim().slice(0, 300);
        var desk = workDesk();
        var arr = kind === 'team' ? desk.teamNotes : (kind === 'boss' ? desk.bossNotes : null);
        if (!arr) { if (!Array.isArray(desk.stageNotes[kind])) desk.stageNotes[kind] = []; arr = desk.stageNotes[kind]; }
        if (!t) { K.toast('내용을 적어 주세요'); return; }
        if (cur) { cur.text = t; }
        else arr.push({ id: K.uid('wn-'), text: t, at: Date.now() });
        saveH();
        wkRender();
      }
    });
  }
  function wkNoteDel(kind, id) {
    var desk = workDesk();
    if (kind === 'team') desk.teamNotes = desk.teamNotes.filter(function (n) { return !n || n.id !== id; });
    else if (kind === 'boss') desk.bossNotes = desk.bossNotes.filter(function (n) { return !n || n.id !== id; });
    else desk.stageNotes[kind] = wkStageNotes(kind).filter(function (n) { return !n || n.id !== id; });
    saveH();
    wkRender();
  }

  /* ---------------------------------------------------------
     22. 이벤트 — WORK · 사원 추가 · 픽셀룸 직원
  --------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-kh]') : null;
    if (!el) return;
    var act = el.getAttribute('data-kh');
    if (act === 'wk-del') {
      var wdId = el.getAttribute('data-id') || '';
      var wdIt = wkItem(wdId);
      if (!wdIt) return;
      var wdName = (K.workItemParts ? K.workItemParts(wdIt).title : '') || wdIt.title || '이 리스트';
      if (K.askConfirm) {
        K.askConfirm({
          text: '「' + wdName + '」을(를) 리스트와 워크집계에서 지울까요?',
          ok: '지우기', cancel: '취소', tone: 'danger', ico: '🗑',
          onOk: function () { wkDeleteItem(wdId); }
        });
      } else {
        wkDeleteItem(wdId);
      }
      return;
    }
    if (act === 'wk-sel') { wkSel = el.getAttribute('data-id') || ''; wkRender(); return; }
    if (act === 'wk-toggle') {
      var wt = wkItem(el.getAttribute('data-id'));
      if (!wt) return;
      wt.done = !wt.done;
      wt.checkedAt = wt.done ? K.todayKey() : '';
      K.save();
      if (wkSel === wt.id && wt.done) wkSel = '';
      wkRender();
      if (wt.done) K.toast('다음 날 자동으로 지워질게요');
      return;
    }
    if (act === 'wk-edit') {
      var eid = el.getAttribute('data-id') || '';
      wkPlanOpen = (wkPlanOpen === eid) ? '' : eid;
      wkRender();
      if (wkPlanOpen) {
        window.setTimeout(function () {
          var panel = document.querySelector('form[data-kh-form="wk-plan-edit"]');
          if (panel && panel.scrollIntoView) {
            try { panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* 무시 */ }
          }
        }, 80);
      }
      return;
    }
    if (act === 'wk-plan-close') { wkPlanOpen = ''; wkRender(); return; }
    if (act === 'wk-q-clear') { wkQuery = ''; wkRender(); return; }
    if (act === 'wk-add-close') {
      var abox = document.getElementById('wk-addbox');
      if (abox) abox.open = false;
      return;
    }
    if (act === 'wk-new') { wkNewItem(); return; }
    if (act === 'wk-ex-add') { wkExampleSheet(''); return; }
    if (act === 'wk-ex-edit') { wkExampleSheet(el.getAttribute('data-id') || ''); return; }
    if (act === 'wk-ex-del') { wkExampleDel(el.getAttribute('data-id') || ''); return; }
    if (act === 'wk-copy-plan') { wkCopyPlan(); return; }
    if (act === 'src-sel') {
      /* 2026-12-23 — 한 번 누르면 선택 + 뒷글 펼침, 펼쳐진 걸 다시 누르면 접기, 다른 항목을 누르면 그 항목만 펼침 */
      var sid = el.getAttribute('data-id') || '';
      if (!sid) return;
      if (srcSel === sid) srcOpen = (srcOpen === sid) ? '' : sid;
      else { srcSel = sid; srcOpen = sid; }
      wkRender();
      return;
    }
    if (act === 'src-order') { wkSel = srcSel; wkStartOrder(); return; }
    if (act === 'src-del') {
      var srcNoteId = el.getAttribute('data-note') || '';
      if (!srcNoteId) { var sdelHost = el.closest('.wk-src'); srcNoteId = sdelHost ? sdelHost.getAttribute('data-src-note') : ''; }
      srcDelTopic(srcNoteId, el.getAttribute('data-id') || '');
      return;
    }
    if (act === 'src-done') {
      var sdNote = el.getAttribute('data-note') || '';
      if (!sdNote) { var sdoneHost = el.closest('.wk-src'); sdNote = sdoneHost ? sdoneHost.getAttribute('data-src-note') : ''; }
      srcToggleDone(sdNote, el.getAttribute('data-id') || '');
      return;
    }
    if (act === 'idea-refresh') { ensureDogIdeas(true, kkWorkNoteByWordsDog()); return; }
    if (act === 'idea-add') { ideaAdd(Number(el.getAttribute('data-i')) || 0); return; }
    if (act === 'wk-order') { wkStartOrder(); return; }
    if (act === 'wk-stop') { wkStopOrder(); return; }
    /* 카드칸 결재 — 수락 · 보완요청 · 거절 */
    if (act === 'wk-card-ok') { wkCardAccept(el.getAttribute('data-id')); return; }
    if (act === 'wk-card-del') { wkCardReject(el.getAttribute('data-id')); return; }
    if (act === 'wk-card-no') {
      var cid = el.getAttribute('data-id') || '';
      wkCardNoteOpen = (wkCardNoteOpen === cid) ? '' : cid;
      if (cid) wkCardOpen[cid] = 1;
      wkRender();
      if (wkCardNoteOpen) {
        window.setTimeout(function () {
          var ta = document.querySelector('form[data-kh-form="wk-card-rework"] textarea');
          if (ta && ta.focus) { try { ta.focus(); } catch (e) { /* 무시 */ } }
        }, 80);
      }
      return;
    }
    if (act === 'wk-card-no-cancel') { wkCardNoteOpen = ''; wkRender(); return; }
    if (act === 'wk-card-title') { wkCardTitleSheet(el.getAttribute('data-id'), Number(el.getAttribute('data-i')) || 0); return; }
    if (act === 'wk-card-copyall') {
      var arow = wkAnalysisOf(el.getAttribute('data-id'));
      var atxt = arow ? wkApprovedCopyText(arow) : '';
      if (atxt) { if (K.copyText) K.copyText(atxt, '승인건을 복사했어요 · 붙여 넣기만 하면 돼요'); }
      else K.toast('복사할 내용이 없어요');
      return;
    }
    if (act === 'wk-card-copy') {
      var crow = wkAnalysisOf(el.getAttribute('data-id'));
      var cIdx = Number(el.getAttribute('data-i')) || 0;
      var ccard = crow && crow.cards ? crow.cards[cIdx] : null;
      if (ccard && K.copyText) K.copyText(ccard.title + '\n' + wkTextClean(ccard.text), '이 칸을 복사했어요');
      return;
    }
    /* 기안서 결재 */
    if (act === 'bk-clean') { storageClean(); return; }
    if (act === 'gi-ok') { giAccept(el.getAttribute('data-id')); return; }
    if (act === 'gi-reject') { giReject(el.getAttribute('data-id')); return; }
    if (act === 'gi-no') {
      var gid = el.getAttribute('data-id') || '';
      giNoteOpen = (giNoteOpen === gid) ? '' : gid;
      if (giNoteOpen) giOpenIds[gid] = 1;
      wkRender();
      if (giNoteOpen) {
        window.setTimeout(function () {
          var ta = document.querySelector('form[data-kh-form="gi-rework"] textarea');
          if (ta && ta.focus) { try { ta.focus(); } catch (e) { /* 무시 */ } }
        }, 80);
      }
      return;
    }
    if (act === 'gi-no-cancel') { giNoteOpen = ''; wkRender(); return; }
    if (act === 'gi-q-clear') {
      var gtb = el.getAttribute('data-tab') || '';
      giQuery[gtb] = '';
      var gin = document.querySelector('[data-gi-search="' + gtb + '"]');
      if (gin) gin.value = '';
      giPaint(gtb);
      return;
    }
    if (act === 'gi-copy') {
      var gd = null;
      workDesk().drafts.forEach(function (x) { if (x && x.id === el.getAttribute('data-id')) gd = x; });
      if (gd && gd.final && K.copyText) K.copyText(gd.final, '원고를 복사했어요');
      return;
    }
    if (act === 'rv-score') { wkDraftQualityFill(el.getAttribute('data-id')); return; }
    if (act === 'wk-go-done') {
      /* 제품리뷰 탭은 없앴어요 — 결과는 글감분석 칸에서 봐요 */
      if (K.kkPopOpen) K.kkPopOpen('wk-analysis:idea');
      return;
    }
    if (act === 'wk-copy') {
      var o = wkOrderOf(el.getAttribute('data-oid'));
      if (!o) return;
      var idx = el.getAttribute('data-i');
      var text = idx === 'final' ? o.final : (o.steps[Number(idx)] || {}).text || '';
      if (text && K.copyText) K.copyText(text, '복사했어요');
      return;
    }
    if (act === 'wk-stage-staff') {
      var dk = workDesk();
      dk.stageStaff[el.getAttribute('data-stage')] = el.getAttribute('data-code') || '';
      wkStaffOpen = '';
      saveH();
      wkRender();
      return;
    }
    if (act === 'wk-staff-toggle') {
      var sk = el.getAttribute('data-kind') || '';
      wkStaffOpen = (sk && wkStaffOpen === sk) ? '' : sk;
      wkRender();
      return;
    }
    if (act === 'wk-note-add') { wkNoteSheet(el.getAttribute('data-kind'), ''); return; }
    if (act === 'wk-note-edit') { wkNoteSheet(el.getAttribute('data-kind'), el.getAttribute('data-id')); return; }
    if (act === 'wk-note-del') {
      var kd = el.getAttribute('data-kind');
      var nid = el.getAttribute('data-id');
      K.askConfirm({
        text: '이 주의사항 카드를 지울까요?', ok: '지우기', cancel: '취소', ico: '🗑',
        onOk: function () { wkNoteDel(kd, nid); }
      });
      return;
    }
  });
  /* 리스트 검색 — 글자를 칠 때마다 결과 칸만 다시 그려요 (한글 조합·포커스 유지) */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el) return;
    var gt = el.getAttribute ? el.getAttribute('data-gi-search') : '';
    if (gt) {
      giQuery[gt] = el.value;
      if (e.isComposing) return;
      giPaint(gt);
      return;
    }
    if (el.id !== 'wk-list-search') return;
    wkQuery = el.value;
    if (e.isComposing) return;
    wkPaintResults();
  });
  document.addEventListener('compositionend', function (e) {
    var el = e.target;
    if (!el) return;
    var gt2 = el.getAttribute ? el.getAttribute('data-gi-search') : '';
    if (gt2) { giQuery[gt2] = el.value; giPaint(gt2); return; }
    if (el.id !== 'wk-list-search') return;
    wkQuery = el.value;
    wkPaintResults();
  });

  /* 픽셀룸 직원 — 350ms 꾹 누르면 수정(맡은 업무·삭제), 버그봇은 톡 누르면 용량 체크 */
  function openTalkWith(code) {
    if (!code) return;
    sheetClose();
    talkTab = 'chats';
    chatFilter = 'dm';
    setOpenKey('b:' + code);
    clearUnread(openKey);
    K.openBriefing();
    renderTalk();
  }
  var poStaffPress = null;
  var poStaffLongFired = 0;
  document.addEventListener('click', function (e) {
    if (poEdit) return;
    var el = e.target.closest ? e.target.closest('.po-staff') : null;
    if (!el) return;
    if (Date.now() - poStaffLongFired < 700) return;
    if ((el.getAttribute('data-code') || '') !== 'BUG') return;
    openBotProfile('BUG');
  });
  function poStaffPressCancel() {
    if (!poStaffPress) return;
    window.clearTimeout(poStaffPress.timer);
    poStaffPress = null;
  }
  document.addEventListener('pointerdown', function (e) {
    if (poEdit) return;
    var el = e.target.closest ? e.target.closest('.po-staff') : null;
    if (!el) return;
    if (e.pointerType === 'mouse' && e.button > 0) return;
    poStaffPressCancel();
    poStaffPress = {
      code: el.getAttribute('data-code'), x: e.clientX, y: e.clientY,
      timer: window.setTimeout(function () {
        var p = poStaffPress;
        poStaffPress = null;
        if (!p || !p.code) return;
        poStaffLongFired = Date.now();
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        openFriendEdit(p.code);
      }, 350)
    };
  });
  document.addEventListener('pointermove', function (e) {
    if (!poStaffPress) return;
    if (Math.abs(e.clientX - poStaffPress.x) > 10 || Math.abs(e.clientY - poStaffPress.y) > 10) poStaffPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', poStaffPressCancel);
  document.addEventListener('pointercancel', poStaffPressCancel);

  /* 글빛이 이동 — 예전에 WORK에 넣어 둔 부서값이 남아 있으면 블로그로 되돌려요 (친구 목록 WORK 묶음 정리) */
  (function glowDeptOnce() {
    try {
      var d = K.diyState();
      if (d.glowDeptV1) return;
      d.glowDeptV1 = true;
      if (d.botDepts && typeof d.botDepts === 'object' && d.botDepts.GLOW) delete d.botDepts.GLOW;
      deptMemberSig = '';
      K.save();
    } catch (e) { /* 무시 */ }
  })();

  /* 꿀팁 사원 이동 — 오피스에 남은 탐구이는 하우스로 완전히 옮겨요 (책상·가구는 그대로 둬요) */
  (function moveTipStaffOnce() {
    try {
      var d = K.diyState();
      if (d.wingMoveV2) return;
      d.wingMoveV2 = true;
      if (!d.botWings || typeof d.botWings !== 'object') d.botWings = {};
      d.botWings.INTP = 'house';
      var h = H();
      /* 오피스 쪽 탐구이 자리·지정석만 정리 — 사용자가 놓은 책상과 가구는 손대지 않아요 */
      if (h.office) {
        if (h.office.staff) delete h.office.staff.INTP;
        if (h.office.seat) Object.keys(h.office.seat).forEach(function (k) { if (h.office.seat[k] === 'INTP') delete h.office.seat[k]; });
      }
      /* 하우스에서 끌어다 둔 자리 — 이미 NEW 방 안이면 그대로 두고, 아니면 NEW 방 기본 자리로 */
      if (h.house && h.house.staff && h.house.staff.INTP) {
        var keepPos = false;
        try {
          var zz = poZones('house');
          var newsRect = null;
          zz.order.forEach(function (k) {
            if (newsRect) return;
            var nm = String(poZoneLabel(k) || '').replace(/\s+/g, '').toUpperCase();
            if (nm === 'NEW' || nm.indexOf('NEW') === 0) newsRect = zz.rect[k];
          });
          var pp = h.house.staff.INTP;
          if (newsRect && pp) {
            keepPos = num(pp.x) >= newsRect.x0 - 3 && num(pp.x) <= newsRect.x1 + 3
              && num(pp.y) >= newsRect.y0 - 3 && num(pp.y) <= newsRect.y1 + 4;
          }
        } catch (e2) { keepPos = false; }
        if (!keepPos) delete h.house.staff.INTP;
      }
      K.save();
    } catch (e) { /* 무시 */ }
  })();


  /* ---------------------------------------------------------
     2026-12-07 한 번만 하는 정리
     · 그룹톡(단톡방) 자료를 지워요 — 개인톡만 남겨요
     · WORK에서 없앤 단계(방향·제목·초안·검수·기안서)를 정리하고,
       그 일을 맡던 사원은 인턴으로 옮겨요 (작업물·실수·카운트도 지워요)
  --------------------------------------------------------- */
  function migrateGroupTalkOut() {
    var h = H();
    var changed = false;
    Object.keys(h.chats || {}).forEach(function (k) {
      if (String(k).indexOf('g:') === 0) { delete h.chats[k]; changed = true; }
    });
    Object.keys(h.readAt || {}).forEach(function (k) {
      if (String(k).indexOf('g:') === 0) { delete h.readAt[k]; changed = true; }
    });
    if (h.unread && typeof h.unread === 'object') {
      Object.keys(h.unread).forEach(function (k) { if (String(k).indexOf('g:') === 0) delete h.unread[k]; });
    }
    if (!h.noGroupTalkV1) {
      if (h.votes) { h.votes = null; changed = true; }
      if (h.talkSeed && Object.keys(h.talkSeed).length) { h.talkSeed = {}; changed = true; }
      h.noGroupTalkV1 = true;
      changed = true;
    }
    if (changed) saveH();
    return changed;
  }
  function migrateWorkV2() {
    var w = workDesk();
    if (w.v2) return false;
    /* 기존 작업물·기안서·카드 내용 비우기 */
    w.orders = [];
    w.drafts = [];
    w.analyses = [];
    Object.keys(w.stageStaff || {}).forEach(function (k) {
      if (k !== 'boss' && k !== 'product' && k !== 'seo') delete w.stageStaff[k];
    });
    Object.keys(w.stageNotes || {}).forEach(function (k) {
      if (k !== 'boss' && k !== 'product' && k !== 'seo') delete w.stageNotes[k];
    });
    /* 없앤 단계를 이름으로 맡던 사원, 또는 그 단계에 직접 배정해 둔 사원 → 인턴
       (제품·SEO·업무지시에 함께 배정된 사원은 WORK에 그대로 둬요) */
    var d = null;
    try { d = K.diyState(); } catch (e) { d = null; }
    var moved = [];
    var keep = [w.stageStaff.boss, w.stageStaff.product, w.stageStaff.seo].filter(Boolean);
    ['direction', 'title', 'draft', 'review'].forEach(function (k) {
      var c = String(w.stageStaff[k] || '');
      if (c && keep.indexOf(c) < 0 && moved.indexOf(c) < 0) moved.push(c);
    });
    allCodes().forEach(function (code) {
      var nm = wkNormName(botName(code));
      if (WK_GONE_STAGES.indexOf(nm) < 0 && moved.indexOf(code) < 0) return;
      if (keep.indexOf(code) >= 0) return;
      if (moved.indexOf(code) < 0) moved.push(code);
      if (d) {
        if (!d.botDepts || typeof d.botDepts !== 'object') d.botDepts = {};
        d.botDepts[code] = 'intern';
      }
      delete w.stats[code];
    });
    Object.keys(w.stageStaff || {}).forEach(function (k) {
      if (moved.indexOf(w.stageStaff[k]) >= 0) delete w.stageStaff[k];
    });
    w.v2 = true;
    deptMemberSig = '';
    saveH();
    if (d && K.save) K.save();
    if (moved.length) {
      try {
        moved.forEach(function (code) {
          var key = 'b:' + code;
          pushMsg(key, {
            who: 'bot', code: code,
            text: '이번에 WORK 단계가 정리되어서 저는 인턴으로 옮겨 왔어요. 맡길 일이 있으면 이름과 맡은 업무를 고쳐서 불러 주세요.'
          }, true);
          bumpUnread(key);
        });
        saveH();
      } catch (e) { /* 무시 */ }
    }
    return true;
  }
  /* 2026-12-07 — 워크부장 역할을 없애고, 그 일을 맡던 사원(이름·맡은 업무가 '워크부장')
     과 '제목 및 첫 문단 작성'·'제출' 담당을 인턴으로 옮겨요. 그 사원의 작업 기록도 비워요. */
  function migrateWorkRoles() {
    var d = null;
    try { d = K.diyState(); } catch (e) { d = null; }
    if (!d || d.workRoleCleanV1) return false;
    d.workRoleCleanV1 = true;
    var w = workDesk();
    var moved = [];
    allCodes().forEach(function (code) {
      var nm = wkNormName(botName(code));
      var role = wkNormName(botRole(code));
      var hit = (nm === '워크부장') || role.indexOf('워크부장') >= 0 || role === '제출' ||
        role.indexOf('제목및첫문단작성') >= 0;
      if (!hit || moved.indexOf(code) >= 0) return;
      moved.push(code);
      if (!d.botDepts || typeof d.botDepts !== 'object') d.botDepts = {};
      d.botDepts[code] = 'intern';
      if (!d.botRoles || typeof d.botRoles !== 'object') d.botRoles = {};
      d.botRoles[code] = '인턴';
      delete w.stats[code];
    });
    /* 워크부장 단계 자체를 없애요 */
    delete w.stageStaff.boss;
    if (moved.length) {
      Object.keys(w.stageStaff || {}).forEach(function (k) {
        if (moved.indexOf(w.stageStaff[k]) >= 0) delete w.stageStaff[k];
      });
      /* 그 사원이 올린 분석 카드·남은 작업물 기록도 지워요 */
      w.analyses = wkAnalyses().filter(function (x) { return moved.indexOf(x.staff) < 0; });
      w.orders = w.orders.filter(function (o) {
        if (!o || !Array.isArray(o.steps)) return true;
        o.steps = o.steps.filter(function (s) { return s && moved.indexOf(s.code) < 0; });
        return o.steps.length > 0;
      });
    }
    deptMemberSig = '';
    saveH();
    try { K.save(); } catch (e2) { /* 무시 */ }
    return true;
  }

  /* 2026-12-08 — 친구 목록에서 '제출' 역할을 맡던 사원(제출이 등)을 인턴으로 내려보내고,
     그 사원의 작업 기록·카드·단계 배정·통계·대화를 비워요 (한 번만) */
  function migrateSubmitRole() {
    var d = null;
    try { d = K.diyState(); } catch (e) { d = null; }
    if (!d || d.submitCleanV1) return false;
    d.submitCleanV1 = true;
    var w = workDesk();
    var moved = [];
    allCodes().forEach(function (code) {
      if (!code) return;
      var nm = wkNormName(botName(code));
      var role = wkNormName(botRole(code));
      if (nm.indexOf('제출') < 0 && role.indexOf('제출') < 0) return;
      if (moved.indexOf(code) >= 0) return;
      moved.push(code);
      if (!d.botDepts || typeof d.botDepts !== 'object') d.botDepts = {};
      d.botDepts[code] = 'intern';
      if (!d.botRoles || typeof d.botRoles !== 'object') d.botRoles = {};
      d.botRoles[code] = '인턴';
      /* 그 사원이 남긴 기록을 비워요 */
      if (w.stats) delete w.stats[code];
      Object.keys(w.stageStaff || {}).forEach(function (k) {
        if (String(w.stageStaff[k]) === code) delete w.stageStaff[k];
      });
      w.orders = (w.orders || []).filter(function (o) {
        if (!o || !Array.isArray(o.steps)) return true;
        o.steps = o.steps.filter(function (s) { return s && s.code !== code; });
        return o.steps.length > 0;
      });
      var h = H();
      var key = 'b:' + code;
      if (h.chats && h.chats[key]) delete h.chats[key];
      if (h.readAt && h.readAt[key]) delete h.readAt[key];
      if (h.unread && h.unread[key]) delete h.unread[key];
      try { if (openKey === key) openKey = ''; } catch (e3) { /* 무시 */ }
    });
    if (moved.length) {
      w.analyses = wkAnalyses().filter(function (x) { return moved.indexOf(x.staff) < 0; });
      moved.forEach(function (code) {
        var key = 'b:' + code;
        pushMsg(key, {
          who: 'bot', code: code,
          text: '제출 일은 정리되었어요. 저는 인턴으로 옮겨 왔어요. 맡길 일이 있으면 이름과 맡은 업무를 고쳐서 불러 주세요.'
        }, true);
        bumpUnread(key);
      });
    }
    deptMemberSig = '';
    saveH();
    try { K.save(); } catch (e2) { /* 무시 */ }
    return moved.length > 0;
  }

  /* 2026-12-09 — 제품리뷰(제품분석 · SEO분석) 탭을 없애고, 그 일을 맡던 사원을 인턴으로 옮겨요 (한 번만)
     · 그 사원의 단계 배정 · 완료/실수 기록 · 분석 카드를 비워요
     · 이름 · 외형 · 메모 같은 직접 고친 값은 건드리지 않아요 */
  function migrateReviewStaff() {
    var d = null;
    try { d = K.diyState(); } catch (e) { d = null; }
    if (!d || d.reviewCleanV1) return false;
    d.reviewCleanV1 = true;
    var w = workDesk();
    function isReviewWord(s) {
      var v = wkNormName(s);
      if (!v) return false;
      return v.indexOf('제품분석') >= 0 || v.indexOf('제품및브랜드분석') >= 0 ||
        v.indexOf('브랜드분석') >= 0 || v.indexOf('seo') >= 0 || v.indexOf('키워드분석') >= 0;
    }
    var keep = [];
    try { keep.push(String(w.stageStaff.idea || '')); } catch (e1) { /* 무시 */ }
    try { keep.push(wkIdeaStaff()); } catch (e1) { /* 무시 */ }
    var moved = [];
    allCodes().forEach(function (code) {
      if (!code || moved.indexOf(code) >= 0) return;
      var hit = (String(w.stageStaff.product || '') === code) || (String(w.stageStaff.seo || '') === code) ||
        isReviewWord(botName(code)) || isReviewWord(botRole(code));
      if (!hit) return;
      /* 글감분석을 맡은 사원은 그대로 둬요 */
      if (keep.indexOf(code) >= 0) return;
      moved.push(code);
      if (!d.botDepts || typeof d.botDepts !== 'object') d.botDepts = {};
      d.botDepts[code] = 'intern';
      /* 맡은 업무가 제품·SEO 분석이었을 때만 인턴으로 바꿔요 (직접 적은 다른 업무는 그대로) */
      if (isReviewWord(botRole(code))) {
        if (!d.botRoles || typeof d.botRoles !== 'object') d.botRoles = {};
        d.botRoles[code] = '인턴';
      }
      if (w.stats) delete w.stats[code];
      Object.keys(w.stageStaff || {}).forEach(function (k) {
        if (String(w.stageStaff[k]) === code) delete w.stageStaff[k];
      });
      w.orders = (w.orders || []).filter(function (o) {
        if (!o || !Array.isArray(o.steps)) return true;
        o.steps = o.steps.filter(function (s) { return s && s.code !== code; });
        return o.steps.length > 0;
      });
    });
    /* 제품분석 · SEO분석 단계 배정과 그 단계 분석 카드는 지워요 */
    delete w.stageStaff.product;
    delete w.stageStaff.seo;
    w.analyses = wkAnalyses().filter(function (x) {
      return x && x.stage !== 'product' && x.stage !== 'seo' && moved.indexOf(x.staff) < 0;
    });
    deptMemberSig = '';
    saveH();
    try { K.save(); } catch (e2) { /* 무시 */ }
    return moved.length > 0;
  }

  /* ---------------------------------------------------------
     오류 감시 — 실제로 난 오류만 전담 인턴(BUG) 개인톡으로 보내요
     · window.onerror · unhandledrejection · 같은 출처 네트워크 오류
     · 앱을 열 때 바로 걸어 두어, 첫 화면 오류도 잡아요
  --------------------------------------------------------- */
  function installBugWatch() {
    window.addEventListener('error', function (e) {
      try {
        if (!e) return;
        /* 이미지·스크립트를 못 불러온 경우 */
        var tg = e.target;
        if (tg && tg !== window && tg.tagName) {
          var tag = String(tg.tagName).toUpperCase();
          if (tag === 'IMG' || tag === 'SCRIPT' || tag === 'LINK') {
            var src = String(tg.getAttribute('src') || tg.getAttribute('href') || '');
            khBugReport({ source: '불러오기 실패', message: (tg.getAttribute('alt') || '') + (src ? ' ' + src.split('/').pop() : tag), where: tag });
          }
          return;
        }
        if (!e.message) return;
        var where = '';
        if (e.filename) {
          where = String(e.filename).split('/').pop() + (e.lineno ? ':' + e.lineno : '');
        }
        khBugReport({ source: '화면 오류', message: e.message, where: where });
      } catch (err) { /* 무시 */ }
    }, true);
    window.addEventListener('unhandledrejection', function (e) {
      try {
        var r = e && e.reason;
        var msg = r && (r.message || r.msg) ? String(r.message || r.msg) : String(r || '알 수 없는 오류');
        khBugReport({ source: '처리 안 된 오류', message: msg, where: (r && r.status ? 'HTTP ' + r.status : '') });
      } catch (err) { /* 무시 */ }
    });
  }
  installBugWatch();

  /* 앱을 다시 열었을 때 — 저번에 끝나지 못한(창을 닫은) 실행은 '중지됨'으로 정리해요 */
  try {
    var wStale = workDesk();
    var staleChanged = false;
    wStale.orders.forEach(function (o) {
      if (!o || o.status !== 'run') return;
      (o.steps || []).forEach(function (s) { if (s && (s.status === 'run' || s.status === 'wait')) s.status = 'stop'; });
      o.status = 'stopped';
      staleChanged = true;
    });
    if (staleChanged) saveH();
  } catch (eStale) { /* 무시 */ }

})();
