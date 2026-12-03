/* =========================================================
   케로홀딩스 · 베로톡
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
  var DEPT_ORDER = ['finance', 'beauty', 'daily', 'dog', 'intern'];

  var DEPTS = {
    finance: { name: '재무실', zone: '재무실', color: '#f3d6b6', deep: '#c99a6a', floor: '#fdf0e1' },
    beauty: { name: '뷰티실', zone: '뷰티실', color: '#f5cad9', deep: '#c98ba2', floor: '#fff2f7' },
    daily: { name: '데일리실', zone: '데일리실', color: '#cfe4d2', deep: '#8fb595', floor: '#f2faf3' },
    dog: { name: '댕댕이수첩', zone: '댕댕이수첩', color: '#ecd9b7', deep: '#bf9c68', floor: '#fff9ee' },
    intern: { name: '인턴', zone: '탕비실', color: '#dad3ec', deep: '#9c8fc0', floor: '#f8f5ff' }
  };

  var BOT_META = {
    ISTJ: { dept: 'finance', role: '상태 요약 팀장' },
    ENTJ: { dept: 'finance', role: '절약·소비 분석 사원' },
    ISFJ: { dept: 'finance', role: '고정지출·구독 관리 사원' },
    ESTJ: { dept: 'finance', role: '소모품·쇼핑 우선순위 사원' },
    ESFJ: { dept: 'finance', role: '구매 후 만족도 사원' },
    ENFJ: { dept: 'beauty', role: '건강체크 관리 팀장' },
    ESTP: { dept: 'beauty', role: '맨몸 운동 PT 사원' },
    ISFP: { dept: 'beauty', role: '식단 관리 사원' },
    ENFP: { dept: 'daily', role: '전체 관리 팀장' },
    INFP: { dept: 'daily', role: '일기 적는 사원' },
    INTP: { dept: 'daily', role: '아이디어·꿀팁 사원' },
    INTJ: { dept: 'daily', role: '스터디 사원' },
    INFJ: { dept: 'dog', role: '케로베로 관리인' },
    ISTP: { dept: 'intern', role: '인턴 1' },
    ESFP: { dept: 'intern', role: '인턴 2' },
    ENTP: { dept: 'intern', role: '인턴 3' }
  };

  var DEPT_MEMBERS = {
    finance: ['ISTJ', 'ENTJ', 'ISFJ', 'ESTJ', 'ESFJ'],
    beauty: ['ENFJ', 'ESTP', 'ISFP'],
    daily: ['ENFP', 'INFP', 'INTP', 'INTJ'],
    dog: ['INFJ'],
    intern: ['ISTP', 'ESFP', 'ENTP']
  };

  /* 아이소메트릭 도면 — 격자 좌표(칸)로 방을 잡고 2:1 비율로 비스듬히 그려요 */
  var ROOMS = {
    finance: { x: 0, y: 0, w: 3, h: 2 },
    beauty: { x: 3, y: 0, w: 2, h: 2 },
    daily: { x: 0, y: 2, w: 2, h: 2 },
    dog: { x: 2, y: 2, w: 1.6, h: 2 },
    intern: { x: 3.6, y: 2, w: 1.4, h: 2 }
  };
  var KX = 86, KY = 46, CX = 500, CY = 120, WALL_H = 90;
  var VBW = 1000, VBH = 540;

  var GROUP_KEYS = { company: 'g:company', daily: 'g:daily', monthly: 'g:monthly', vote: 'g:vote' };
  var GROUPS = [
    { key: 'g:company', name: '회사 단톡방', icon: '🏢' },
    { key: 'g:daily', name: '일간 보고서방', icon: '📋' },
    { key: 'g:monthly', name: '월간 보고서방', icon: '📊' },
    { key: 'g:vote', name: '실시간 투표집계', icon: '🗳' }
  ];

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

  /* ---------------------------------------------------------
     1. 저장 모양
  --------------------------------------------------------- */
  function defHolding() {
    return {
      v: 1,
      depts: {
        finance: { name: '재무실' }, beauty: { name: '뷰티실' }, daily: { name: '데일리실' },
        dog: { name: '댕댕이수첩' }, intern: { name: '인턴' }
      },
      reports: {},
      shop: { want: [], bought: [] },
      shopTab: 'want',
      inbody: [], meals: [], diary: [], study: [], workouts: {},
      dog: { checks: [], weights: [] },
      chats: {}, unread: {},
      lastProactive: '', monthlyAt: '', votes: null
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
    });
    if (!h.reports || typeof h.reports !== 'object') h.reports = {};
    if (!h.shop || typeof h.shop !== 'object') h.shop = { want: [], bought: [] };
    if (!Array.isArray(h.shop.want)) h.shop.want = [];
    if (!Array.isArray(h.shop.bought)) h.shop.bought = [];
    if (h.shopTab !== 'bought') h.shopTab = 'want';
    ['inbody', 'meals', 'diary', 'study'].forEach(function (k) {
      if (!Array.isArray(h[k])) h[k] = [];
    });
    if (!h.workouts || typeof h.workouts !== 'object') h.workouts = {};
    if (!h.dog || typeof h.dog !== 'object') h.dog = { checks: [], weights: [] };
    if (!Array.isArray(h.dog.checks)) h.dog.checks = [];
    if (!Array.isArray(h.dog.weights)) h.dog.weights = [];
    if (!h.chats || typeof h.chats !== 'object') h.chats = {};
    if (!h.unread || typeof h.unread !== 'object') h.unread = {};
    if (typeof h.lastProactive !== 'string') h.lastProactive = '';
    if (typeof h.monthlyAt !== 'string') h.monthlyAt = '';
    purgeDiary(h);
    return h;
  }

  /* 일기는 작성일 기준 30일이 지나면 조용히 지워요 */
  function purgeDiary(h) {
    var cut = K.dayKey(K.addDays(new Date(), -30));
    h.diary = h.diary.filter(function (d) { return d && d.date && d.date >= cut; });
  }

  function deptName(key) { return H().depts[key].name; }
  function botName(code) { return K.botName(code); }
  function botRole(code) { return (BOT_META[code] && BOT_META[code].role) || ''; }
  function botDept(code) { return (BOT_META[code] && BOT_META[code].dept) || 'intern'; }
  function botKeys(dept) { return DEPT_MEMBERS[dept] || []; }
  function allCodes() { return Object.keys(BOT_META); }

  function saveH() { K.save(); }

  /* ---------------------------------------------------------
     2. 아바타 · 공통 조각
  --------------------------------------------------------- */
  function avatar(code, size) {
    var bot = K.mbtiBot(code);
    var t = K.tone(bot);
    var s = size || 30;
    return '<span class="kh-av" style="width:' + s + 'px;height:' + s + 'px;background:' + t.light + '">'
      + '<span class="kh-av-face" style="background:' + bot.base + '"><i></i><i></i><b></b></span></span>';
  }

  function deptOfName(key) { return H().depts[key].name; }

  /* ---------------------------------------------------------
     3. 일간 보고서
  --------------------------------------------------------- */
  var REPORT_DEPTS = ['finance', 'beauty', 'daily', 'dog'];

  function ddayText(k) {
    if (!k) return '일정 없음';
    var n = K.diffDays(K.todayKey(), k);
    if (n === 0) return '오늘';
    if (n > 0) return 'D-' + n;
    return 'D+' + (-n);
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

  function buildReport(dept, version) {
    var t = K.todayKey();
    var lines = [];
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
          if (budget) lines.push('예산 ' + won(budget) + ' 중 ' + won(Math.max(0, budget - sum.expense)) + ' 남았어요');
        } else {
          lines.push('이번 달 가계부 기록이 아직 없어요');
        }
        var want = H().shop.want;
        var high = want.filter(function (w) { return w.prio === 'high'; }).length;
        lines.push('살 것 ' + want.length + '개' + (high ? ' · 먼저 살 것 ' + high + '개' : ''));
        var bought = H().shop.bought;
        if (bought.length) {
          var avg = bought.reduce(function (a, b) { return a + num(b.stars, 3); }, 0) / bought.length;
          lines.push('산 것 ' + bought.length + '개 · 평균 만족도 ' + f1(avg) + '점');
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
        var meals = H().meals.filter(function (m) { return m.date === t; });
        var kcal = meals.reduce(function (a, m) { return a + num(m.kcal); }, 0);
        lines.push(meals.length ? '오늘 식단 ' + meals.length + '끼 · 약 ' + Math.round(kcal) + 'kcal' : '오늘 식단 기록이 아직 없어요');
        var wk = todayWorkout();
        lines.push('오늘의 맨몸운동: ' + wk.title);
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
        var st = H().study.filter(function (x) { return x.date; }).sort(function (a, b) { return a.date.localeCompare(b.date); })[0];
        if (st) lines.push('스터디 ' + st.name + ' ' + ddayText(st.date) + ' (' + K.md(st.date) + ')');
      } else if (dept === 'dog') {
        var dw = K.dewormNextKey();
        var hw = K.heartNextKey();
        lines.push('구충제 ' + ddayText(dw) + (dw ? ' · ' + K.shortDate(dw) : ' · 일정을 적어 두면 챙길게요'));
        lines.push('심장사상충 ' + ddayText(hw) + (hw ? ' · ' + K.shortDate(hw) : ''));
        var ws = H().dog.weights.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
        if (ws.length) {
          var lastW = ws[ws.length - 1];
          var prevW = ws.length > 1 ? ws[ws.length - 2] : null;
          lines.push('이번 주 체중 ' + f1(lastW.kg) + 'kg' + (prevW ? ' (' + (lastW.kg - prevW.kg > 0 ? '+' : '') + f1(lastW.kg - prevW.kg) + 'kg)' : ''));
        } else {
          lines.push('체중 기록이 아직 없어요');
        }
        var chk = H().dog.checks.filter(function (c) { return c.date === t; })[0];
        lines.push(chk ? '오늘 건강 체크: ' + chk.state : '오늘 건강 체크는 아직 안 했어요');
      }
    } catch (e) {
      lines = ['보고서를 정리하지 못했어요'];
    }
    if (version > 1) lines.unshift('지난 보고에서 지적된 부분을 다시 확인해 보완했습니다');
    return { v: version || 1, at: nowMs(), lines: lines, status: 'pending' };
  }

  function teamLead(dept) {
    return DEPT_MEMBERS[dept][0];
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
    if (!h.reports[t] || typeof h.reports[t] !== 'object') h.reports[t] = {};
    var made = false;
    REPORT_DEPTS.forEach(function (dept) {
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
  }

  function pushDailyGroup(dept, rep) {
    var key = GROUP_KEYS.daily;
    var mark = 'r:' + K.todayKey() + ':' + dept;
    var chat = chatOf(key, true);
    var has = chat.some(function (m) { return m.mark === mark; });
    if (has) return;
    pushMsg(key, {
      who: 'bot', code: teamLead(dept), mark: mark,
      text: '[' + deptName(dept) + ' 일간 보고]\n' + rep.lines.map(function (l) { return '· ' + l; }).join('\n')
    }, true);
    bumpUnread(key);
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

  function mealReply(est, text) {
    return '식단에 기록했어요 · 약 ' + est.kcal + 'kcal'
      + '\n탄수화물 ' + est.carb + 'g · 단백질 ' + est.protein + 'g · 지방 ' + est.fat + 'g'
      + (est.note ? '\n' + est.note : '');
  }

  var MEAL_SYSTEM = '너는 케로홀딩스 뷰티실의 식단 관리 사원이다. 사용자가 먹은 음식을 한국어로 적으면 칼로리와 영양소를 추정한다.\n'
    + '아래 JSON 하나만 출력한다. 설명·인사·코드블록은 쓰지 않는다.\n'
    + '{"kcal":520,"carb":60,"protein":25,"fat":15,"items":["김치찌개 1인분","밥 1공기"]}\n'
    + '실제 양이 적혀 있으면 반영하고, 모르면 1인분 기준으로 현실적으로 어림한다.';

  function askGeminiMeal(text, fallback, msgId, key) {
    K.callGemini(MEAL_SYSTEM, [], '먹은 것: ' + text, { maxTokens: 400, temperature: 0.2 })
      .then(function (raw) {
        var m = String(raw || '').match(/\{[\s\S]*\}/);
        var o = m ? JSON.parse(m[0]) : null;
        if (!o || !isFinite(Number(o.kcal))) throw new Error('parse');
        var est = {
          kcal: Math.round(Number(o.kcal)), carb: Math.round(num(o.carb)), protein: Math.round(num(o.protein)),
          fat: Math.round(num(o.fat)), items: Array.isArray(o.items) ? o.items.slice(0, 6) : fallback.items, note: ''
        };
        saveMeal(text, est);
        var chat = chatOf(key, true);
        for (var i = 0; i < chat.length; i++) {
          if (chat[i].id === msgId) { chat[i].text = mealReply(est, text); break; }
        }
        saveH(); renderTalk();
      })
      .catch(function () {
        saveMeal(text, fallback);
        var chat = chatOf(key, true);
        for (var i = 0; i < chat.length; i++) {
          if (chat[i].id === msgId) { chat[i].text = mealReply(fallback, text); break; }
        }
        saveH(); renderTalk();
      });
  }

  function saveMeal(text, est) {
    var h = H();
    h.meals.push({
      id: K.uid('ml-'), date: K.todayKey(), at: nowMs(), text: String(text).slice(0, 80),
      kcal: est.kcal, carb: est.carb, protein: est.protein, fat: est.fat
    });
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

  /* ---------------------------------------------------------
     8. 톡 저장 · 읽음
  --------------------------------------------------------- */
  function chatOf(key, create) {
    var h = H();
    if (!Array.isArray(h.chats[key])) {
      if (!create) return [];
      h.chats[key] = [];
    }
    return h.chats[key];
  }

  function pushMsg(key, msg, quiet) {
    var chat = chatOf(key, true);
    if (!msg.id) msg.id = K.uid('km-');
    if (!msg.at) msg.at = nowMs();
    chat.push(msg);
    if (chat.length > 100) chat.splice(0, chat.length - 100);
    if (!quiet) saveH();
    return msg;
  }

  function bumpUnread(key) {
    var h = H();
    h.unread[key] = num(h.unread[key]) + 1;
    paintVeroBadge();
  }
  function clearUnread(key) {
    var h = H();
    if (h.unread[key]) { delete h.unread[key]; saveH(); paintVeroBadge(); }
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

  function unreadOf(key) { return num(H().unread[key]); }
  function unreadTotal() {
    var h = H();
    return Object.keys(h.unread).reduce(function (a, k) { return a + num(h.unread[k]); }, 0);
  }
  function lastMsgOf(key) {
    var chat = chatOf(key, false);
    return chat.length ? chat[chat.length - 1] : null;
  }
  function preview(text) {
    return String(text || '').replace(/\s+/g, ' ').trim().slice(0, 34);
  }

  function chatName(key) {
    if (key.indexOf('b:') === 0) return botName(key.slice(2));
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].key === key) return GROUPS[i].name;
    return '톡';
  }
  function chatRole(key) {
    if (key.indexOf('b:') === 0) {
      var code = key.slice(2);
      return deptName(botDept(code)) + ' · ' + botRole(code);
    }
    if (key === GROUP_KEYS.vote) return '16마리 투표';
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
    '세탁 전 주머니를 한 번 뒤지는 습관만으로도 옷이 오래 가요.'
  ];

  function replyFor(code, text) {
    var t = K.todayKey();
    var low = String(text || '').toLowerCase();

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

    /* 식단 관리 사원 */
    if (code === 'ISFP') {
      var est = estimateMeal(text);
      saveMeal(text, est);
      return mealReply(est, text);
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

    /* 소모품·쇼핑 우선순위 사원 */
    if (code === 'ESTJ') {
      var item = String(text).replace(/살 것|사야|필요|부족|주문|추가|해줘|해 줘|:|\s+/g, ' ').trim().slice(0, 30);
      if (!item) return '살 것이 있으면 이름을 적어 주세요.';
      var prio = /급|먼저|빨리/.test(text) ? 'high' : 'mid';
      addWant(item, prio);
      return "살 것 목록에 '" + item + "' 올렸어요. " + (prio === 'high' ? '먼저 살 것' : '보통') + '으로 두었습니다.';
    }

    /* 구매 후 만족도 사원 */
    if (code === 'ESFJ') {
      var stars = String(text).match(/([1-5])\s*(?:점|개|별|\/5)/);
      var nm = String(text).replace(/([1-5])\s*(?:점|개|별|\/5)/g, '').replace(/샀|구매|샀어|샀어요|별점|:|\s+/g, ' ').trim().slice(0, 30);
      if (!nm) return '산 물건 이름과 별점을 같이 적어 주세요. (예: 배변패드 5점)';
      addBought(nm, stars ? Number(stars[1]) : 3);
      return "'" + nm + "' 산 것에 넣고 만족도 " + (stars ? stars[1] : '3') + '점으로 기록했어요.';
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
      var kg = String(text).match(/(\d{1,2}(?:\.\d+)?)\s*kg/i);
      if (kg) {
        var h = H();
        h.dog.weights = h.dog.weights.filter(function (w) { return w.date !== t; });
        h.dog.weights.push({ date: t, kg: parseFloat(kg[1]) });
        saveH();
        var prev = dogNextWeight();
        return '케로베로 체중 ' + f1(kg[1]) + 'kg 기록했어요.' + (prev ? ' 지난 기록은 ' + f1(prev.kg) + 'kg이에요.' : '');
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
      return '케로베로 체중이나 오늘 건강 상태(좋음·보통·나쁨)를 적어 주시면 수첩에 남길게요.';
    }

    if (code === 'ISTJ') return budgetLine() + '\n' + (H().shop.want.length ? '살 것 목록은 ' + H().shop.want.length + '개예요.' : '살 것 목록은 비어 있어요.');
    if (code === 'ENTJ') {
      var items = K.ledgerTopExpenses(K.todayKey().slice(0, 7), 1);
      return items.length ? '이번 달 가장 큰 지출은 ' + items[0].text + ' ' + won(items[0].amount) + '이에요. 이 항목부터 줄여 보죠.' : '지출 기록이 쌓이면 줄일 곳을 짚어 드릴게요.';
    }
    if (code === 'ISFJ') {
      var fixed = K.ledgerFixedList();
      var next = fixed.filter(function (f) { return Number(f.day) >= new Date().getDate(); })[0] || fixed[0];
      return next ? '다음 고정지출은 ' + next.name + ' ' + won(next.amount) + ' · ' + next.day + '일이에요.' : '등록된 고정지출이 없어요.';
    }
    if (code === 'ESFJ') {
      var b = H().shop.bought;
      if (!b.length) return '산 것 기록이 아직 없어요.';
      var avg = b.reduce(function (a, x) { return a + num(x.stars, 3); }, 0) / b.length;
      return '산 것 ' + b.length + '개 · 평균 만족도 ' + f1(avg) + '점이에요.';
    }
    if (code === 'ENFP') {
      var dd = (K.state().days || {})[t] || {};
      var done = (K.state().tasks || []).filter(function (x) { return dd.tasks && dd.tasks[x.id]; }).length;
      return '오늘 할 일 ' + done + '/' + (K.state().tasks || []).length + ' 했어요. ' + (done >= (K.state().tasks || []).length ? '전부 끝냈어요!' : '남은 것부터 하나씩 가요.');
    }
    if (code === 'INTP') {
      return TIPS[hashStr('tip-' + t + text) % TIPS.length];
    }
    return '맡은 일은 ' + botRole(code) + '이에요. 필요한 걸 적어 주시면 그대로 처리할게요.';
  }

  /* 쇼핑 목록 */
  function addWant(text, prio) {
    var h = H();
    var body = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!body) return null;
    var cur = h.shop.want.filter(function (w) { return w.text === body; })[0];
    if (cur) { cur.prio = prio || cur.prio; saveH(); return cur; }
    var it = { id: K.uid('sw-'), text: body, prio: prio || 'mid', at: nowMs() };
    h.shop.want.push(it);
    saveH();
    refreshPendingReports(['finance']);
    return it;
  }
  function addBought(text, stars) {
    var h = H();
    var body = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!body) return null;
    var it = { id: K.uid('sb-'), text: body, stars: Math.max(1, Math.min(5, Number(stars) || 3)), noRebuy: false, at: nowMs() };
    h.shop.bought.unshift(it);
    saveH();
    refreshPendingReports(['finance']);
    return it;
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
  function companyReply(text) {
    var out = [];
    var low = String(text || '');
    if (/샴푸|사료|패드|물티슈|소모품|부족|떨어|약|영양제/.test(low)) {
      var known = ['약용샴푸', '샴푸', '사료', '배변패드', '물티슈', '영양제', '구충제', '심장사상충약'];
      var item = known.filter(function (k) { return low.indexOf(k) >= 0; })[0] || low.replace(/[^\w가-힣 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 20);
      if (item) addWant(item, 'high');
      out.push({ code: 'ESTJ', text: "'" + item + "' 살 것 목록에 먼저 살 것으로 올렸습니다." });
      out.push({ code: 'ISTJ', text: '이번 달 소모품 지출에 반영해 두겠습니다.' });
    } else if (/지출|예산|돈|절약|저금/.test(low)) {
      out.push({ code: 'ISTJ', text: budgetLine() });
      out.push({ code: 'ENTJ', text: '이번 주에는 배달·간식부터 20% 줄이는 걸 제안합니다.' });
    } else if (/체중|운동|식단|다이어트/.test(low)) {
      out.push({ code: 'ENFJ', text: latestInbody() ? '최근 체중 ' + f1(latestInbody().weight) + 'kg·체지방률 ' + f1(latestInbody().bodyFat) + '%로 기록돼 있어요.' : '인바디 표를 붙여 주시면 기록해 둘게요.' });
      out.push({ code: 'ESTP', text: '오늘은 「' + todayWorkout().title + '」 20분 어때요?' });
    } else if (/일기|할일|할 일|스터디|공부/.test(low)) {
      out.push({ code: 'ENFP', text: '오늘 할 일 ' + (function () {
        var d = (K.state().days || {})[K.todayKey()] || {};
        var n = (K.state().tasks || []).filter(function (x) { return d.tasks && d.tasks[x.id]; }).length;
        return n + '/' + (K.state().tasks || []).length;
      })() + ' 진행 중이에요.' });
      out.push({ code: 'INFP', text: '오늘 있었던 일도 한 줄 남겨 두면 밤에 정리해 둘게요.' });
    } else {
      out.push({ code: 'INTP', text: TIPS[hashStr('g-' + K.todayKey() + low) % TIPS.length] });
      out.push({ code: 'ESFP', text: '확인했어요. 다음 일정에 맞춰 볼게요!' });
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
    if (meals.length) lines.push('식단 기록 ' + meals.length + '끼 · 하루 평균 ' + Math.round(meals.reduce(function (a, m) { return a + num(m.kcal); }, 0) / Math.max(1, new Set( meals.map(function (m) { return m.date; }) ).size)) + 'kcal');
    return lines;
  }

  function ensureMonthly(force) {
    var h = H();
    var ym = K.todayKey().slice(0, 7);
    if (!force && h.monthlyAt === ym) return;
    var lines = monthlyLines();
    pushMsg(GROUP_KEYS.monthly, {
      who: 'bot', code: 'ISTJ', mark: 'm:' + ym,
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
    try {
      var dw = K.dewormNextKey();
      if (dw) {
        var nd = K.diffDays(t, dw);
        if (nd >= 0 && nd <= 5) list.push({ code: 'INFJ', text: '구충제 ' + ddayText(dw) + '이에요. ' + K.shortDate(dw) + '에 챙길게요.' });
      }
      var hw = K.heartNextKey();
      if (hw) {
        var nh = K.diffDays(t, hw);
        if (nh >= 0 && nh <= 5) list.push({ code: 'INFJ', text: '심장사상충 ' + ddayText(hw) + ' · ' + K.shortDate(hw) + ' 잊지 않게 챙겨요.' });
      }
      var ym = t.slice(0, 7);
      var sum = K.ledgerSum(ym);
      var budget = K.ledgerBudgetOf() || sum.income;
      if (budget && sum.expense / budget >= 0.8) {
        list.push({ code: 'ISTJ', text: '이번 달 예산의 ' + Math.round(sum.expense / budget * 100) + '%를 썼어요. 남은 ' + won(Math.max(0, budget - sum.expense)) + '으로 마무리해요.' });
      }
      var d = (K.state().days || {})[t] || {};
      var tasks = K.state().tasks || [];
      var done = tasks.filter(function (x) { return d.tasks && d.tasks[x.id]; }).length;
      if (tasks.length && done < tasks.length && new Date().getHours() >= 17) {
        list.push({ code: 'ENFP', text: '오늘 할 일이 ' + (tasks.length - done) + '개 남았어요. 하나만 더 해 볼까요?' });
      }
      var lastIb = latestInbody();
      if (lastIb && lastIb.verdicts && lastIb.verdicts.bodyFat) {
        list.push({ code: 'ENFJ', text: '최근 체지방률 ' + f1(lastIb.bodyFat) + '%예요. 오늘 물은 충분히 마셨나요?' });
      }
      if (!H().diary.filter(function (e) { return e.date === t; }).length && new Date().getHours() >= 20) {
        list.push({ code: 'INFP', text: '오늘 있었던 일, 한 줄만 적어 두실래요? 밤 브리핑으로 정리해 둘게요.' });
      }
    } catch (e) { /* 무시 */ }
    /* 하루에 세 통까지만 */
    if (!list.length) {
      list.push({ code: 'ENFP', text: '오늘도 회사 열었어요. 챙길 일이 있으면 불러 주세요.' });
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
     12. 3D 아이소메트릭 회사 도면
  --------------------------------------------------------- */
  function proj(u, v) { return [CX + (u - v) * KX, CY + (u + v) * KY]; }
  function pt(p, dy) { return (p[0]).toFixed(1) + ',' + ((p[1]) - (dy || 0)).toFixed(1); }
  function polyStr(list, dy, close) {
    return list.map(function (p) { return pt(p, dy); }).join(' ') + (close ? '' : '');
  }

  function roomSvg(key) {
    var r = ROOMS[key];
    var d = DEPTS[key];
    var A = proj(r.x, r.y), B = proj(r.x + r.w, r.y), C = proj(r.x + r.w, r.y + r.h), D = proj(r.x, r.y + r.h);
    var out = '';
    /* 바닥 */
    out += '<polygon points="' + polyStr([A, B, C, D]) + '" fill="url(#khFloor-' + key + ')" stroke="rgba(255,255,255,.9)" stroke-width="1.6"/>';
    /* 뒤쪽 두 벽 */
    out += '<polygon points="' + polyStr([A, B]) + ' ' + pt(B, -WALL_H) + ' ' + pt(A, -WALL_H) + '" fill="' + d.deep + '" opacity=".40"/>';
    out += '<polygon points="' + polyStr([A, D]) + ' ' + pt(D, -WALL_H) + ' ' + pt(A, -WALL_H) + '" fill="' + d.deep + '" opacity=".29"/>';
    /* 벽 위 테두리 */
    out += '<polyline points="' + pt(A, -WALL_H) + ' ' + pt(B, -WALL_H) + ' ' + pt(C) + ' ' + pt(D) + ' ' + pt(D, -WALL_H) + ' ' + pt(A, -WALL_H) + '" fill="none" stroke="rgba(255,255,255,.72)" stroke-width="2.2" stroke-linejoin="round"/>';
    /* 책상 두 개 */
    function desk(u, v, w, h) {
      var p1 = proj(u, v), p2 = proj(u + w, v), p3 = proj(u + w, v + h), p4 = proj(u, v + h);
      return '<polygon points="' + polyStr([p1, p2, p3, p4]) + '" fill="#fffdfa" stroke="' + d.deep + '" stroke-opacity=".35" stroke-width="1.2"/>'
        + '<polygon points="' + polyStr([p4, p3]) + ' ' + pt(p3, -7) + ' ' + pt(p4, -7) + '" fill="' + d.deep + '" opacity=".28"/>';
    }
    var uw = r.w, uh = r.h;
    out += desk(r.x + uw * 0.18, r.y + uh * 0.2, Math.min(0.62, uw * 0.3), Math.min(0.3, uh * 0.22));
    if (uw >= 1.8) out += desk(r.x + uw * 0.56, r.y + uh * 0.42, Math.min(0.55, uw * 0.28), Math.min(0.28, uh * 0.2));
    if (uw >= 2.6) out += desk(r.x + uw * 0.3, r.y + uh * 0.66, Math.min(0.55, uw * 0.25), Math.min(0.26, uh * 0.18));
    /* 화분 */
    var pl = proj(r.x + uw * 0.86, r.y + uh * 0.18);
    out += '<ellipse cx="' + pl[0].toFixed(1) + '" cy="' + (pl[1] - 4).toFixed(1) + '" rx="7" ry="4" fill="rgba(120,150,110,.25)"/>'
      + '<circle cx="' + pl[0].toFixed(1) + '" cy="' + (pl[1] - 12).toFixed(1) + '" r="7" fill="#b9d9b0"/>'
      + '<circle cx="' + (pl[0] - 4).toFixed(1) + '" cy="' + (pl[1] - 15).toFixed(1) + '" r="4.6" fill="#cfe7c6"/>';
    return out;
  }

  function floorSvg() {
    var defs = '<defs>';
    DEPT_ORDER.forEach(function (key) {
      var d = DEPTS[key];
      defs += '<linearGradient id="khFloor-' + key + '" x1="0" y1="0" x2="0.7" y2="1">'
        + '<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="' + d.floor + '"/></linearGradient>';
    });
    defs += '</defs>';
    /* 뒤에서 앞으로 그려요 */
    var order = DEPT_ORDER.slice().sort(function (a, b) {
      return (ROOMS[a].x + ROOMS[a].y) - (ROOMS[b].x + ROOMS[b].y);
    });
    var body = '';
    order.forEach(function (key) {
      body += '<g class="kh-room" id="kh-room-' + key + '">' + roomSvg(key) + '</g>';
    });
    return '<svg class="kh-iso" viewBox="0 0 ' + VBW + ' ' + VBH + '" aria-hidden="true" focusable="false">' + defs
      + '<ellipse cx="500" cy="512" rx="360" ry="30" fill="rgba(150,130,150,.10)"/>'
      + body + '</svg>';
  }

  function deptLabelsHtml() {
    return DEPT_ORDER.map(function (key) {
      var r = ROOMS[key];
      var p = proj(r.x + r.w / 2, r.y + r.h / 2);
      var label = key === 'intern' ? DEPTS.intern.zone : deptName(key);
      return '<span class="kh-dept-label" style="left:' + (p[0] / VBW * 100).toFixed(2) + '%;top:' + ((p[1] - 16) / VBH * 100).toFixed(2) + '%">' + esc(label) + '</span>';
    }).join('');
  }

  function hitStyle(key) {
    var r = ROOMS[key];
    var A = proj(r.x, r.y), B = proj(r.x + r.w, r.y), C = proj(r.x + r.w, r.y + r.h), D = proj(r.x, r.y + r.h);
    var pts = [
      [A[0], A[1] - WALL_H], [B[0], B[1] - WALL_H], [C[0], C[1]], [D[0], D[1]], [D[0], D[1] - WALL_H]
    ].map(function (p) {
      return (p[0] / VBW * 100).toFixed(2) + '% ' + (p[1] / VBH * 100).toFixed(2) + '%';
    });
    return 'clip-path:polygon(' + pts.join(',') + ')';
  }

  function floorHitHtml() {
    return DEPT_ORDER.map(function (key) {
      return '<div class="kh-hit" data-dept-hit="' + key + '" style="' + hitStyle(key) + '" role="button" tabindex="0"'
        + ' aria-label="' + esc(deptName(key)) + ' 직원 보기"></div>';
    }).join('');
  }

  /* ---- 직원 자리 · 이동 ---- */
  var pos = {};
  var nextMove = {};
  var bubbleTimer = null;
  var floorTimer = null;

  function seedPos(key) {
    var r = ROOMS[key];
    return {
      u: r.x + 0.25 + ((hashStr(key + 'u') % 1000) / 1000) * (r.w - 0.5),
      v: r.y + 0.25 + ((hashStr(key + 'v') % 1000) / 1000) * (r.h - 0.5)
    };
  }

  function initPositions() {
    allCodes().forEach(function (code) {
      if (!pos[code]) pos[code] = seedPos(botDept(code));
    });
  }

  function pctOfPoint(u, v) {
    var p = proj(u, v);
    return { x: p[0] / VBW * 100, y: p[1] / VBH * 100 };
  }

  function botHtml(code) {
    var p = pctOfPoint(pos[code].u, pos[code].v);
    var bot = K.mbtiBot(code);
    var t = K.tone(bot);
    return '<button type="button" class="kh-bot" data-bot="' + code + '"'
      + ' style="left:' + p.x.toFixed(2) + '%;top:' + p.y.toFixed(2) + '%;--b:' + bot.base + ';--bd:' + t.deep + '"'
      + ' title="' + esc(botName(code) + ' · ' + botRole(code)) + '" aria-label="' + esc(botName(code) + ' · ' + botRole(code)) + '">'
      + '<span class="kh-bub" aria-hidden="true"></span>'
      + '<span class="kh-bot-shadow"></span>'
      + '<span class="kh-bot-body"><i class="kh-eye e1"></i><i class="kh-eye e2"></i><i class="kh-mouth"></i></span>'
+ '</button>';
  }

  var BUBBLES = {
    finance: ['예산 82% 썼어요', '고정지출 정리 끝', '살 것 5개', '커피값 줄여요', '저금 10만원'],
    beauty: ['체지방률 기록했어요', '오늘 홈트 20분', '단백질 챙겨요', '물 한 잔!', '체중 -0.3kg'],
    daily: ['보고서 썼어요', '일기 한 줄', '할 일 3개 남음', '스터디 D-20', '오늘도 화이팅'],
    dog: ['구충 D-5', '체중 6.2kg', '산책 갈까요', '심장사상충 챙겨요', '발바닥 확인!'],
    intern: ['커피 타 왔어요', '서류 정리 중', '택배 왔어요', '회의실 비웠어요', '점심 뭐 먹죠']
  };

  function bubbleLine(code) {
    var dept = botDept(code);
    var pool = BUBBLES[dept] || BUBBLES.intern;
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
    var own = ROOMS[botDept(code)];
    var target;
    var roll = hashStr(code + String(Math.floor(nowMs() / 1000))) % 100;
    if (roll < 26) {
      var r = ROOMS.intern;
      target = { u: r.x + 0.2 + (roll / 100) * (r.w - 0.4), v: r.y + 0.3 + ((roll * 7) % 60) / 100 * (r.h - 0.6) };
    } else {
      var hash = hashStr(code + String(Math.floor(nowMs() / 1700)) + 'p');
      var u = own.x + 0.22 + ((hash % 1000) / 1000) * (own.w - 0.44);
      var v = own.y + 0.22 + ((Math.floor(hash / 1000) % 1000) / 1000) * (own.h - 0.44);
      target = { u: u, v: v };
    }
    pos[code] = target;
    var el = document.querySelector('.kh-bot[data-bot="' + code + '"]');
    if (!el) return;
    var p = pctOfPoint(target.u, target.v);
    el.style.left = p.x.toFixed(2) + '%';
    el.style.top = p.y.toFixed(2) + '%';
  }

  function floorTick() {
    var root = document.getElementById('holding-root');
    if (!root) { if (floorTimer) { clearInterval(floorTimer); floorTimer = null; } return; }
    var codes = allCodes();
    codes.forEach(function (code) {
      nextMove[code] = nextMove[code] || 0;
      if (nowMs() >= nextMove[code]) {
        moveBot(code);
        nextMove[code] = nowMs() + 3500 + (hashStr(code + nowMs()) % 5200);
      }
    });
    /* 가끔 말풍선 — 서로 주고받는 것처럼 두 마리 */
    if (!document.getElementById('holding-root')) return;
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
    var html = '<div class="kh-sec-head"><b>일간 보고서</b><span>' + K.md(t) + ' ' + weekdayOf(t) + '</span></div>';
    REPORT_DEPTS.forEach(function (dept) {
      var rep = day[dept];
      if (!rep) return;
      var status = rep.status || 'pending';
      var badge = status === 'ok' ? '승인 완료' : (rep.v > 1 ? '재보고 v' + rep.v : '결재 대기');
      html += '<article class="kh-rep ' + status + '" data-rep="' + dept + '">';
      html += '<header><b style="color:' + DEPTS[dept].deep + '">' + esc(deptName(dept)) + '</b>'
        + '<span class="kh-rep-who">' + esc(botName(teamLead(dept))) + ' 팀장</span>'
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

  function paintReports() {
    var el = document.getElementById('kh-reports');
    if (el) el.innerHTML = reportsHtml();
  }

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
      K.toast(deptName(dept) + ' 반려 · 팀장이 다시 정리했어요');
    }
    saveH();
    paintReports();
  }

  /* ---------------------------------------------------------
     14. 부서별 자료 서랍
  --------------------------------------------------------- */
  var drawerTab = 'finance';

  var PRIO = { high: '상', mid: '중', low: '하' };

  function financeDrawer() {
    var h = H();
    var tab = h.shopTab === 'bought' ? 'bought' : 'want';
    var html = '<div class="kh-seg">'
      + '<button type="button" data-kh="shop-tab" data-tab="want" class="' + (tab === 'want' ? 'on' : '') + '">살 것 <b>' + h.shop.want.length + '</b></button>'
      + '<button type="button" data-kh="shop-tab" data-tab="bought" class="' + (tab === 'bought' ? 'on' : '') + '">산 것 <b>' + h.shop.bought.length + '</b></button>'
+ '</div>';
    if (tab === 'want') {
      html += '<ul class="kh-rows">';
      if (!h.shop.want.length) html += '<li class="kh-empty-row">살 것이 없어요</li>';
      h.shop.want.slice().sort(function (a, b) {
        var rank = { high: 0, mid: 1, low: 2 };
        return (rank[a.prio] || 1) - (rank[b.prio] || 1);
      }).forEach(function (w) {
        html += '<li class="kh-row" data-want="' + esc(w.id) + '">'
          + '<button type="button" class="kh-prio p-' + esc(w.prio || 'mid') + '" data-kh="want-prio" data-id="' + esc(w.id) + '">' + (PRIO[w.prio] || '중') + '</button>'
          + '<span class="kh-row-t">' + esc(w.text) + '</span>'
          + '<button type="button" class="kh-mini" data-kh="want-bought" data-id="' + esc(w.id) + '">샀어요</button>'
          + '<button type="button" class="kh-x" data-kh="want-del" data-id="' + esc(w.id) + '" aria-label="지우기">✕</button>'
+ '</li>';
      });
      html += '</ul>';
      html += '<form class="kh-add" data-kh-form="want"><input type="text" name="text" maxlength="40" placeholder="살 것" aria-label="살 것">'
        + '<select name="prio" aria-label="우선순위"><option value="high">상</option><option value="mid" selected>중</option><option value="low">하</option></select>'
        + '<button type="submit">＋</button></form>';
    } else {
      html += '<ul class="kh-rows">';
      if (!h.shop.bought.length) html += '<li class="kh-empty-row">산 것이 없어요</li>';
      h.shop.bought.forEach(function (b) {
        html += '<li class="kh-row bought">'
          + '<span class="kh-row-t">' + esc(b.text) + '</span>'
          + '<span class="kh-stars" role="group" aria-label="만족도">';
        for (var i = 1; i <= 5; i++) {
          html += '<button type="button" class="' + (i <= num(b.stars, 3) ? 'on' : '') + '" data-kh="buy-star" data-id="' + esc(b.id) + '" data-n="' + i + '" aria-label="별 ' + i + '개">★</button>';
        }
        html += '</span>'
          + '<button type="button" class="kh-nore ' + (b.noRebuy ? 'on' : '') + '" data-kh="buy-nore" data-id="' + esc(b.id) + '" aria-label="재구매 금지">✕ 재구매</button>'
          + '<button type="button" class="kh-x" data-kh="buy-del" data-id="' + esc(b.id) + '" aria-label="지우기">✕</button>'
+ '</li>';
      });
      html += '</ul>';
      html += '<form class="kh-add" data-kh-form="bought"><input type="text" name="text" maxlength="40" placeholder="산 것" aria-label="산 것">'
        + '<select name="stars" aria-label="만족도"><option value="5">★★★★★</option><option value="4">★★★★</option><option value="3" selected>★★★</option><option value="2">★★</option><option value="1">★</option></select>'
        + '<button type="submit">＋</button></form>';
    }
    return html;
  }

  function beautyDrawer() {
    var h = H();
    var t = K.todayKey();
    var ib = latestInbody();
    var vd = (ib && ib.verdicts) || {};
    var html = '';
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

    var meals = h.meals.filter(function (m) { return m.date === t; }).sort(function (a, b) { return num(a.at) - num(b.at); });
    var kcal = meals.reduce(function (a, m) { return a + num(m.kcal); }, 0);
    html += '<div class="kh-card"><div class="kh-card-h"><b>오늘 식단</b><span>' + (meals.length ? Math.round(kcal) + 'kcal' : '기록 없음') + '</span></div><ul class="kh-rows">';
    meals.forEach(function (m) {
      html += '<li class="kh-row"><span class="kh-sub">' + hm(m.at) + '</span><span class="kh-row-t">' + esc(m.text) + '</span>'
        + '<b class="kh-num">' + Math.round(m.kcal) + '</b><button type="button" class="kh-x" data-kh="meal-del" data-id="' + esc(m.id) + '" aria-label="지우기">✕</button></li>';
    });
    if (!meals.length) html += '<li class="kh-empty-row">아직 기록이 없어요</li>';
    html += '</ul>';
    html += '<form class="kh-add" data-kh-form="meal"><input type="text" name="text" maxlength="60" placeholder="먹은 것 (예: 김치찌개 1인분)" aria-label="먹은 것"><button type="submit">＋</button></form>';
    html += '</div>';

    var w = todayWorkout();
    html += '<div class="kh-card kh-work"><div class="kh-card-h"><b>오늘의 맨몸운동</b><span>' + esc(w.note) + '</span></div>'
      + '<a href="' + esc(w.url) + '" target="_blank" rel="noopener noreferrer" class="kh-work-link">'
      + '<span class="kh-work-play">▶</span><span>' + esc(w.title) + '</span></a></div>';
    return html;
  }

  function dailyDrawer() {
    var h = H();
    var t = K.todayKey();
    var today = h.diary.filter(function (d) { return d.date === t; })[0];
    var html = '';
    html += '<div class="kh-card"><div class="kh-card-h"><b>일기</b><span>' + K.md(t) + ' ' + weekdayOf(t) + '</span></div>';
    html += '<form data-kh-form="diary"><textarea name="text" rows="4" maxlength="1000" placeholder="오늘 있었던 일" aria-label="오늘 일기">' + esc(today ? today.text : '') + '</textarea>'
      + '<div class="kh-form-foot"><button type="submit" class="kh-save">저장</button></div></form>';
    var past = h.diary.filter(function (d) { return d.date !== t; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 30);
    if (past.length) {
      html += '<ul class="kh-rows kh-diary-list">';
      past.forEach(function (d) {
        html += '<li class="kh-row"><span class="kh-sub">' + K.shortDate(d.date) + '</span><span class="kh-row-t">' + esc(d.text.replace(/\s+/g, ' ').slice(0, 60)) + '</span></li>';
      });
      html += '</ul>';
    }
    html += '</div>';

    html += '<div class="kh-card"><div class="kh-card-h"><b>스터디 일정</b></div><ul class="kh-rows">';
    var st = h.study.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    if (!st.length) html += '<li class="kh-empty-row">일정이 없어요</li>';
    st.forEach(function (s) {
      html += '<li class="kh-row"><span class="kh-row-t">' + esc(s.name) + '<em class="kh-tag">' + esc(s.type) + '</em></span>'
        + '<span class="kh-sub">' + K.md(s.date) + '</span>'
        + '<b class="kh-dday">' + ddayText(s.date) + '</b>'
        + '<button type="button" class="kh-x" data-kh="study-del" data-id="' + esc(s.id) + '" aria-label="지우기">✕</button></li>';
    });
    html += '</ul>';
    html += '<form class="kh-add kh-add3" data-kh-form="study"><input type="text" name="name" maxlength="30" placeholder="이름" aria-label="스터디 이름">'
      + '<select name="type" aria-label="종류"><option>시험일</option><option>응시일</option><option>입학</option><option>졸업</option></select>'
      + '<input type="date" name="date" aria-label="날짜"><button type="submit">＋</button></form>';
    html += '</div>';
    return html;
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

    var ws = weekWeights();
    var vals = ws.filter(function (w) { return w.kg; }).map(function (w) { return w.kg; });
    var max = vals.length ? Math.max.apply(null, vals) : 0;
    var min = vals.length ? Math.min.apply(null, vals) : 0;
    html += '<div class="kh-card"><div class="kh-card-h"><b>주간 체중</b><span>' + (vals.length ? f1(vals[vals.length - 1]) + 'kg' : '기록 없음') + '</span></div>';
    html += '<div class="kh-bars" aria-label="주간 체중 변화">';
    ws.forEach(function (w) {
      var hgt = w.kg && max > min ? 22 + (w.kg - min) / (max - min) * 38 : 26;
      html += '<div class="kh-bar"><span style="height:' + hgt + 'px" class="' + (w.kg ? 'on' : '') + '"></span>'
        + '<em>' + ['일', '월', '화', '수', '목', '금', '토'][parseDay(w.date).getDay()] + '</em></div>';
    });
    html += '</div>';
    html += '<form class="kh-add" data-kh-form="dogw"><input type="text" name="kg" inputmode="decimal" maxlength="5" placeholder="오늘 체중 kg" aria-label="케로베로 체중"><button type="submit">＋</button></form></div>';

    var chk = h.dog.checks.filter(function (c) { return c.date === t; })[0];
    html += '<div class="kh-card"><div class="kh-card-h"><b>오늘 건강 체크</b></div>'
      + '<div class="kh-chips">'
      + ['좋음', '보통', '나쁨'].map(function (s) {
        return '<button type="button" class="' + (chk && chk.state === s ? 'on ' + (s === '좋음' ? 'good' : s === '나쁨' ? 'bad' : '') : '') + '" data-kh="dog-check" data-v="' + s + '">' + s + '</button>';
      }).join('')
+ '</div></div>';
    return html;
  }

  function drawerHtml() {
    if (drawerTab === 'beauty') return beautyDrawer();
    if (drawerTab === 'daily') return dailyDrawer();
    if (drawerTab === 'dog') return dogDrawer();
    return financeDrawer();
  }

  var DRAWER_DEPTS = ['finance', 'beauty', 'daily', 'dog'];

  function drawerHtmlAll() {
    var html = '<div class="kh-drawer">';
    html += '<div class="kh-drawer-tabs">';
    DRAWER_DEPTS.forEach(function (k) {
      html += '<button type="button" data-kh="dtab" data-tab="' + k + '" class="' + (drawerTab === k ? 'on' : '') + '">' + esc(deptName(k)) + '</button>';
    });
    html += '</div><div class="kh-drawer-body" id="kh-drawer-body">' + drawerHtml() + '</div></div>';
    return html;
  }

  function paintDrawer() {
    var body = document.getElementById('kh-drawer-body');
    if (body) body.innerHTML = drawerHtml();
    var tabs = document.querySelectorAll('.kh-drawer-tabs [data-kh="dtab"]');
    Array.prototype.forEach.call(tabs, function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === drawerTab);
    });
  }

  /* ---------------------------------------------------------
     15. 케로홀딩스 화면 그리기
  --------------------------------------------------------- */
  function holdingHtml() {
    initPositions();
    var t = K.todayKey();
    var html = '<div id="holding-root" class="kh-root">';
    html += '<div class="kh-sec-head kh-top-date"><b>오늘의 회사</b><span>' + K.md(t) + ' ' + weekdayOf(t) + '</span></div>';
    html += '<div class="kh-floor" id="kh-floor">' + floorSvg()
      + '<div class="kh-hits">' + floorHitHtml() + '</div>'
      + allCodes().map(botHtml).join('')
      + deptLabelsHtml()
+ '</div>';
    html += '<div id="kh-reports" class="kh-reports">' + reportsHtml() + '</div>';
    html += drawerHtmlAll();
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
    body.innerHTML = holdingHtml();
    ensureFloorTimer();
  }

  function rerenderHolding() {
    var id = K.currentRoom();
    var d = K.diyState();
    var room = null;
    d.customRooms.forEach(function (r) { if (r.id === id) room = r; });
    if (room && K.isHoldingName(room.name)) renderHoldingRoom(room);
  }

  /* ---------------------------------------------------------
     16. 베로톡 — 친구 · 채팅
  --------------------------------------------------------- */
  var talkTab = 'chats';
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
    var html = '<div class="kh-talk-head"><b>친구</b><span>' + allCodes().length + '</span></div>';
    html += '<div class="kh-friends">';
    DEPT_ORDER.forEach(function (dept) {
      html += '<div class="kh-fdept"><b>' + esc(deptName(dept)) + '</b></div>';
      botKeys(dept).forEach(function (code) {
        var un = unreadOf('b:' + code);
        html += '<button type="button" class="kh-frow" data-kh="profile" data-bot="' + code + '">'
          + avatar(code, 38)
          + '<span class="kh-frow-body"><b>' + esc(botName(code)) + '</b><em>' + esc(botRole(code)) + '</em></span>'
          + (un ? '<span class="kh-unread">' + un + '</span>' : '')
+ '</button>';
      });
    });
    html += '</div>';
    return html;
  }

  function chatRowsHtml() {
    var rows = [];
    if (chatFilter === 'group') {
      GROUPS.forEach(function (g) {
        var last = lastMsgOf(g.key);
        rows.push({ key: g.key, name: g.name, icon: g.icon, last: last, role: '그룹톡' });
      });
    } else {
      dmKeys().forEach(function (key) {
        var code = key.slice(2);
        rows.push({ key: key, name: botName(code), code: code, last: lastMsgOf(key), role: deptName(botDept(code)) + ' · ' + botRole(code) });
      });
      rows.sort(function (a, b) {
        var ta = a.last ? num(a.last.at) : 0;
        var tb = b.last ? num(b.last.at) : 0;
        return tb - ta;
      });
    }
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
    html += '<div class="kh-filter">'
      + '<button type="button" data-kh="filter" data-v="dm" class="' + (chatFilter === 'dm' ? 'on' : '') + '">개인톡</button>'
      + '<button type="button" data-kh="filter" data-v="group" class="' + (chatFilter === 'group' ? 'on' : '') + '">그룹톡</button>'
+ '</div>';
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
    var isGroup = key.indexOf('g:') === 0;
    var code = isGroup ? '' : key.slice(2);
    var name = chatName(key);
    var html = '<div class="kh-chat-screen">';
    html += '<div class="kh-chat-top">'
      + '<button type="button" class="kh-back" data-kh="talk-back" aria-label="뒤로">‹</button>';
    if (code) html += avatar(code, 32);
    html += '<div class="kh-chat-top-body"><b>' + esc(name) + '</b><em>' + esc(chatRole(key)) + '</em></div></div>';
    html += '<div class="kh-msgs" id="kh-msgs">';
    if (isGroup && key === GROUP_KEYS.vote) html += '<div id="kh-vote" class="kh-vote">' + voteHtml() + '</div>';
    var chat = chatOf(key, false);
    if (!chat.length) html += '<div class="kh-msgs-empty">' + (isGroup && key === GROUP_KEYS.vote ? '' : '아직 대화가 없어요') + '</div>';
    chat.forEach(function (m) { html += msgHtml(m, key); });
    html += '</div>';
    html += '<form class="kh-send" data-kh-form="talk" data-key="' + esc(key) + '">'
      + '<textarea name="text" rows="1" maxlength="1200" data-kh-draft="' + esc(key) + '" placeholder="' + (key === GROUP_KEYS.vote ? '안건' : '메시지') + '" aria-label="메시지">' + esc(drafts[key] || '') + '</textarea>'
      + '<button type="submit">전송</button></form>';
    html += '</div>';
    return html;
  }

  function msgHtml(m, key) {
    if (!m) return '';
    if (m.who === 'me') {
      return '<div class="kh-m me"><div class="kh-mb me">' + linkify(m.text) + '</div></div>';
    }
    if (m.who === 'sys') {
      return '<div class="kh-m sys"><span>' + esc(m.text) + '</span></div>';
    }
    var isGroup = key.indexOf('g:') === 0;
    return '<div class="kh-m bot">' + avatar(m.code, 28)
      + '<div class="kh-m-side">' + (isGroup ? '<em class="kh-m-name">' + esc(botName(m.code)) + '</em>' : '')
      + '<div class="kh-mb bot">' + linkify(m.text) + '</div></div></div>';
  }

  function talkHtml() {
    if (openKey) return chatScreenHtml(openKey);
    var html = talkTab === 'friends' ? friendsHtml() : chatsHtml();
    var un = unreadTotal();
    html += '<nav class="kh-tabbar">'
      + '<button type="button" data-kh="tab" data-tab="friends" class="' + (talkTab === 'friends' ? 'on' : '') + '"><span>👥</span>친구</button>'
      + '<button type="button" data-kh="tab" data-tab="chats" class="' + (talkTab === 'chats' ? 'on' : '') + '"><span>💬</span>채팅' + (un ? '<i class="kh-unread dot">' + un + '</i>' : '') + '</button>'
+ '</nav>';
    return html;
  }

  function scrollMsgs() {
    var el = document.getElementById('kh-msgs');
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }

  function renderTalk() {
    var body = document.getElementById('briefing-body');
    if (!body) return;
    var title = document.getElementById('briefing-title');
    if (title) title.textContent = '베로톡';
    var kicker = document.querySelector('#briefing .briefing-kicker');
    if (kicker) kicker.textContent = 'VERO TALK';
    ensureReports();
    ensureProactive();
    ensureMonthly();
    var t = K.todayKey();
    var reps = H().reports[t] || {};
    REPORT_DEPTS.forEach(function (d) { if (reps[d]) pushDailyGroup(d, reps[d]); });
    body.innerHTML = '<div class="kh-talk-root">'
      + (K.gardenPanelsHtml ? '<div class="kh-talk-panel">' + K.gardenPanelsHtml() + '</div>' : '')
      + talkHtml() + '</div>';
    scrollMsgs();
  }

  function openChat(key) {
    openKey = key;
    clearUnread(key);
    renderTalk();
    var inp = document.querySelector('.kh-send textarea');
    if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) { /* 무시 */ } }
  }

  function groupReply(key, text) {
    if (key === GROUP_KEYS.vote) {
      startVote(text);
      return [];
    }
    if (key === GROUP_KEYS.company) return companyReply(text);
    if (key === GROUP_KEYS.monthly) {
      return [{ code: 'ISTJ', text: '[이번 달 다시 계산]\n' + monthlyLines().map(function (l) { return '· ' + l; }).join('\n') }];
    }
    return [{ code: 'ENFP', text: '오늘 일간 보고는 위에 정리해 두었어요. ' + nightBrief() }];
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
      if (code === 'ISFP' && K.aiOn()) {
        var est = estimateMeal(text);
        var botMsg = pushMsg(key, { who: 'bot', code: code, text: '기록하고 있어요…' });
        saveH();
        renderTalk();
        askGeminiMeal(text, est, botMsg.id, key);
        return;
      }
      var reply = replyFor(code, text);
      pushMsg(key, { who: 'bot', code: code, text: reply });
      saveH();
    } else {
      var replies = groupReply(key, text);
      replies.forEach(function (r) {
        pushMsg(key, { who: 'bot', code: r.code, text: r.text });
      });
      if (key !== GROUP_KEYS.vote) saveH();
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
    var zone = DEPTS[key].zone;
    var headName = h.depts[key].name;
    var html = '<div class="kh-pop-head"><b>' + esc(headName) + '</b>'
      + (key === 'intern' && zone !== headName ? '<span>' + esc(zone) + '</span>' : '')
      + '<em>' + botKeys(key).length + '명</em></div>';
    html += '<ul class="kh-pop-list">';
    botKeys(key).forEach(function (code) {
      html += '<li>' + avatar(code, 34)
        + '<div><b>' + esc(botName(code)) + '</b><span>' + esc(botRole(code)) + '</span></div>'
        + '<button type="button" class="kh-mini" data-kh="profile" data-bot="' + code + '">톡</button></li>';
    });
    html += '</ul>';
    html += '<div class="kh-pop-btns"><button type="button" class="kh-pop-edit" data-kh="dept-edit" data-dept="' + key + '">수정</button>'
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

  function openBotProfile(code) {
    var html = '<div class="kh-profile">'
      + '<div class="kh-profile-av">' + avatar(code, 76) + '</div>'
      + '<b class="kh-profile-name">' + esc(botName(code)) + '</b>'
      + '<span class="kh-profile-role">' + esc(deptName(botDept(code))) + ' · ' + esc(botRole(code)) + '</span>'
      + '<div class="kh-pop-btns"><button type="button" class="kh-pop-edit" data-kh="bot-chat" data-bot="' + code + '">1:1 채팅</button>'
      + '<button type="button" class="kh-pop-close" data-kh="sheet-close">닫기</button></div></div>';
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
      case 'tab': talkTab = el.getAttribute('data-tab') === 'friends' ? 'friends' : 'chats'; openKey = ''; renderTalk(); break;
      case 'filter': chatFilter = el.getAttribute('data-v') === 'group' ? 'group' : 'dm'; renderTalk(); break;
      case 'open-chat': openChat(el.getAttribute('data-key')); break;
      case 'talk-back': openKey = ''; renderTalk(); break;
      case 'profile': openBotProfile(el.getAttribute('data-bot')); break;
      case 'bot-chat': {
        var code = el.getAttribute('data-bot');
        sheetClose();
        talkTab = 'chats'; chatFilter = 'dm'; openKey = 'b:' + code;
        clearUnread(openKey);
        K.openBriefing();
        renderTalk();
        break;
      }
      case 'dept-edit': openDeptEdit(el.getAttribute('data-dept')); break;

      case 'dtab': drawerTab = el.getAttribute('data-tab'); paintDrawer(); break;
      case 'shop-tab': H().shopTab = el.getAttribute('data-tab'); saveH(); paintDrawer(); break;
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
          addBought(it.text, 3);
        }
        paintDrawer(); break;
      }
      case 'want-del': {
        var h3 = H();
        h3.shop.want = h3.shop.want.filter(function (w) { return w.id !== el.getAttribute('data-id'); });
        saveH(); paintDrawer(); break;
      }
      case 'buy-star': {
        var h4 = H();
        h4.shop.bought.forEach(function (b) { if (b.id === el.getAttribute('data-id')) b.stars = num(el.getAttribute('data-n'), 3); });
        saveH(); paintDrawer(); break;
      }
      case 'buy-nore': {
        var h5 = H();
        h5.shop.bought.forEach(function (b) { if (b.id === el.getAttribute('data-id')) b.noRebuy = !b.noRebuy; });
        saveH(); paintDrawer(); break;
      }
      case 'buy-del': {
        var h6 = H();
        h6.shop.bought = h6.shop.bought.filter(function (b) { return b.id !== el.getAttribute('data-id'); });
        saveH(); paintDrawer(); break;
      }
      case 'meal-del': {
        var h7 = H();
        h7.meals = h7.meals.filter(function (m) { return m.id !== el.getAttribute('data-id'); });
        saveH(); paintDrawer(); break;
      }
      case 'study-del': {
        var h8 = H();
        h8.study = h8.study.filter(function (s) { return s.id !== el.getAttribute('data-id'); });
        saveH(); paintDrawer(); break;
      }
      case 'dog-check': {
        setDogCheck(el.getAttribute('data-v'), '');
        paintDrawer(); break;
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
    if (kind === 'want') {
      addWant(String(fd.get('text') || ''), String(fd.get('prio') || 'mid'));
      paintDrawer(); return;
    }
    if (kind === 'bought') {
      addBought(String(fd.get('text') || ''), Number(fd.get('stars')) || 3);
      paintDrawer(); return;
    }
    if (kind === 'meal') {
      var text = String(fd.get('text') || '').replace(/\s+/g, ' ').trim();
      if (!text) return;
      saveMeal(text, estimateMeal(text));
      paintDrawer(); return;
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
      var kg = parseFloat(String(fd.get('kg') || '').replace(/[^\d.]/g, ''));
      if (!kg) { K.toast('체중을 숫자로 적어 주세요'); return; }
      var h = H();
      h.dog.weights = h.dog.weights.filter(function (w) { return w.date !== K.todayKey(); });
      h.dog.weights.push({ date: K.todayKey(), kg: kg });
      if (h.dog.weights.length > 200) h.dog.weights = h.dog.weights.slice(-200);
      saveH(); paintDrawer(); return;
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
      sheetClose();
      rerenderHolding();
      K.toast('부서와 직원 이름을 저장했어요');
      return;
    }
  });

  document.addEventListener('input', function (e) {
    var k = e.target && e.target.getAttribute ? e.target.getAttribute('data-kh-draft') : '';
    if (k) drafts[k] = e.target.value;
    if (e.target && e.target.matches && e.target.matches('.kh-send textarea')) {
      e.target.style.height = 'auto';
      e.target.style.height = Math.min(96, e.target.scrollHeight) + 'px';
    }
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
    var g = document.getElementById('kh-room-' + deptPress.key);
    if (g) g.classList.remove('lit');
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
        var g = document.getElementById('kh-room-' + p.key);
        if (g) g.classList.remove('lit');
        try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* 무시 */ }
        openDeptPop(p.key);
      }, 350)
    };
    hit.classList.add('pressing');
    var grp = document.getElementById('kh-room-' + key);
    if (grp) grp.classList.add('lit');
  });
  document.addEventListener('pointermove', function (e) {
    if (!deptPress) return;
    if (Math.abs(e.clientX - deptPress.x) > 10 || Math.abs(e.clientY - deptPress.y) > 10) deptPressCancel();
  }, { passive: true });
  document.addEventListener('pointerup', deptPressCancel);
  document.addEventListener('pointercancel', deptPressCancel);
  document.addEventListener('contextmenu', function (e) {
    if (e.target.closest && e.target.closest('[data-dept-hit], .kh-bot')) e.preventDefault();
  });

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
  K.renderHoldingRoom = renderHoldingRoom;
  K.isHoldingName = function (name) {
    var t = String(name || '').replace(/\s+/g, '').toLowerCase();
    return t.indexOf('홀딩스') >= 0 || t.indexOf('holding') >= 0;
  };
  K.holdUnread = unreadTotal;

  window.setTimeout(function () {
    try {
      ensureProactive();
      paintVeroBadge();
      var id = K.currentRoom();
      if (id && id.indexOf('rc-') === 0) rerenderHolding();
      if (document.getElementById('briefing') && !document.getElementById('briefing').hidden) renderTalk();
    } catch (e) { /* 무시 */ }
  }, 500);

})();
