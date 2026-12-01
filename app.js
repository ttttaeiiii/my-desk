/* =========================================================
   파스텔 하우스 비서실  ·  app.js
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     0. 상수와 기본값
  --------------------------------------------------------- */
  var KEY = 'pastel-desk-v1';
  var FORTUNE_CACHE = 'pastel-desk-fortune-v1';
  var DAY_WORDS = ['일', '월', '화', '수', '목', '금', '토'];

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
      title: '12월 무료 국가건강검진 챙기기',
      start: '2026-12-01',
      end: '2026-12-31',
      note: '국민건강보험공단 홈페이지에서 대상자 조회 후 가까운 검진기관 예약'
    }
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
      version: 1,
      tasks: DEFAULT_TASKS.map(function (t, i) { return { id: 't' + (i + 1), text: t[0], note: t[1] }; }),
      routines: DEFAULT_ROUTINES.map(function (r, i) {
        return { id: 'r' + (i + 1), weekday: r.weekday, title: r.title, note: r.note, everyOtherWeek: r.everyOtherWeek };
      }),
      specials: DEFAULT_SPECIALS.map(function (s, i) {
        return { id: 's' + (i + 1), title: s.title, start: s.start, end: s.end, note: s.note, done: false };
      }),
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
      aha: [],
      anchor: '2026-12-05',
      quoteIndex: -1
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

    ['tasks', 'routines', 'specials', 'products', 'days', 'aha'].forEach(function (k) {
      if (saved[k] !== undefined) base[k] = saved[k];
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
    if (!base.aha) base.aha = [];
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
    state.aha = (state.aha || []).filter(function (k) { return k >= cutoff; });
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 저장 공간 부족 */ }
  }

  function day(k) {
    var key = k || currentDay;
    if (!state.days[key]) state.days[key] = { tasks: {}, routines: {}, cream: '' };
    var d = state.days[key];
    if (!d.tasks) d.tasks = {};
    if (!d.routines) d.routines = {};
    if (typeof d.cream !== 'string') d.cream = '';
    return d;
  }

  /* ---------------------------------------------------------
     3. 날짜 계산 (격주 · D-day)
  --------------------------------------------------------- */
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
  function dday(sp) {
    var t = todayKey();
    if (sp.end && t > sp.end) return '지난 일정';
    if (sp.start && t < sp.start) return 'D-' + diffDays(t, sp.start);
    if (sp.start && t === sp.start) return '오늘';
    return '진행 중';
  }

  /* ---------------------------------------------------------
     4. 입구 화면
  --------------------------------------------------------- */
  function renderHome() {
    /* 입구는 성 그림 하나뿐이라 다시 그릴 것이 없어요. */
  }

  /* ---------------------------------------------------------
     5. 1번 방 — 할일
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
    var html = '';

    /* 진행 카드 */
    html += '<div class="progress-card">';
    html += '<div class="pc-top"><span class="pc-date">' + todayLabel() + '</span>';
    html += '<span class="pc-count">' + done + ' <small>/ ' + total + '</small></span></div>';
    html += '<div class="bar"><span style="width:' + pct + '%"></span></div>';
    html += '<p class="pc-note">' + (total > 0 && done === total ? '오늘 할 일을 다 끝냈어요. 이대로만!' : '밤 12시가 지나면 오늘 체크가 새로 시작돼요') + '</p>';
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
    var otherOn = isOtherWeekOn(now);
    routines.forEach(function (r) {
      var isToday = Number(r.weekday) === dow;
      var off = !!(isToday && r.everyOtherWeek && !otherOn);
      var on = !!d.routines[r.id];
      var cls = 'row';
      if (isToday) cls += ' today';
      if (on) cls += ' done';
      if (!isToday && !on) cls += ' dim';
      if (off) cls += ' dim';

      html += '<li class="' + cls + '">';
      if (isToday && !off) {
        html += '<button class="tick" data-act="toggle-routine" data-id="' + r.id + '" aria-pressed="' + on + '" aria-label="' + esc(r.title) + ' 완료">✓</button>';
      } else {
        html += '<span class="day-chip">' + DAY_WORDS[Number(r.weekday) % 7] + '</span>';
      }
      html += '<div class="row-main"><span class="row-text">' + esc(r.title) + '</span>';
      var note = r.note || '';
      if (r.everyOtherWeek) note = (otherOn ? '이번 주는 하는 주' : '이번 주는 쉬는 주') + (note ? ' · ' + note : '');
      if (note) html += '<span class="row-note">' + esc(note) + '</span>';
      html += '</div>';
      if (isToday) html += '<span class="badge ' + (off ? 'off' : 'hot') + '">' + (off ? '쉬는 주' : '오늘') + '</span>';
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
      html += '<li class="row' + (on ? ' done' : '') + '">';
      html += '<button class="tick" data-act="toggle-special" data-id="' + s.id + '" aria-pressed="' + on + '" aria-label="' + esc(s.title) + ' 완료">✓</button>';
      html += '<div class="row-main"><span class="row-text">' + esc(s.title) + '</span>';
      var period = '';
      if (s.start && s.end) period = shortDate(s.start) + ' ~ ' + shortDate(s.end);
      else if (s.start) period = shortDate(s.start);
      if (period) html += '<span class="row-note">' + esc(period) + (s.note ? ' · ' + esc(s.note) : '') + '</span>';
      else if (s.note) html += '<span class="row-note">' + esc(s.note) + '</span>';
      html += '</div>';
      html += '<span class="badge ' + badgeCls + '">' + dd + '</span>';
      html += '<button class="icon-btn" data-act="edit-special" data-id="' + s.id + '" aria-label="' + esc(s.title) + ' 수정">✎</button>';
      html += '</li>';
    });
    html += '</ul>';
    html += '<p class="data-note">체크한 내용과 루틴은 이 기기에 저장되고, 할 일 체크는 매일 밤 12시에 새로 시작해요.</p>';

    body.innerHTML = html;
  }

  /* ---------------------------------------------------------
     6. 5번 방 — 뉴스 & 날씨 & 운세 & 명언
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

  /* --- 5번 방: 뉴스 · 부산 · 날씨 --- */
  function renderNews(data) {
    var news = data && data.news;
    if (!news) return '';
    var html = '';

    html += '<div class="new-hero">';
    html += '<div class="nh-date">' + todayLabel() + '</div>';
    html += '<div class="nh-title">오늘 챙겨 볼 소식</div>';
    html += '<p class="nh-sub">' + esc(news.greeting || '지금 대한민국과 부산에서 일어난 일을 다섯 개, 세 개로 줄여 담았어요.') + '</p>';
    html += '</div>';

    if (news.national && news.national.length) {
      html += '<h2 class="sec-title">오늘의 빅뉴스 Top 5</h2>';
      html += '<div class="news-card">';
      news.national.forEach(function (n, i) {
        html += '<a class="news-item" href="' + esc(n.link || '#') + '" target="_blank" rel="noopener">';
        html += '<span class="news-rank">' + (i + 1) + '</span>';
        html += '<span class="news-main"><span class="news-title">' + esc(n.title) + '</span>';
        if (n.summary) html += '<span class="news-body">' + esc(n.summary) + '</span>';
        html += '<span class="news-meta">';
        if (n.keyword) html += '<span class="news-tag">#' + esc(n.keyword) + '</span>';
        if (n.source) html += '<span class="news-src">' + esc(n.source) + '</span>';
        html += '</span></span></a>';
      });
      html += '</div>';
    }

    if (news.busan && news.busan.length) {
      html += '<h2 class="sec-title">부산 주요소식 Top 3</h2>';
      html += '<div class="news-card">';
      news.busan.forEach(function (n, i) {
        html += '<a class="busan-item" href="' + esc(n.link || '#') + '" target="_blank" rel="noopener">';
        html += '<span class="busan-mark">' + (i + 1) + '</span>';
        html += '<span class="news-main"><span class="news-title">' + esc(n.title) + '</span>';
        if (n.summary) html += '<span class="news-body">' + esc(n.summary) + '</span>';
        html += '<span class="news-meta">';
        if (n.keyword) html += '<span class="news-tag">#' + esc(n.keyword) + '</span>';
        if (n.source) html += '<span class="news-src">' + esc(n.source) + '</span>';
        html += '</span></span></a>';
      });
      html += '</div>';
    }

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
    html += '<p class="attrib"><a href="https://developer.apple.com/weatherkit/data-source-attribution/" target="_blank" rel="noopener">&#xF8FF; Weather</a> · 대기질 <a href="https://www.airkorea.or.kr/" target="_blank" rel="noopener">AirKorea · 한국환경공단</a> (연산동 측정소 04시 기준)</p>';
    html += '</div>';
    return html;
  }

  function renderNew() {
    var body = $('#room-5-body');
    if (!body) return;
    var data = fortuneData;
    var f = fortuneFor(data);
    var q = quoteFor(data);
    var html = '';

    html += renderNews(data);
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
    html += '<button class="small-btn" data-act="reload-fortune">운세 새로고침</button>';
    html += '</div>';
    html += '<p class="data-note">' + (fortuneState === 'fail' ? '지금은 저장해 둔 내용을 보여 드리고 있어요.' : 'data.json에서 오늘의 운세를 읽어 와요.') + '</p>';

    body.innerHTML = html;
  }

  function loadFortune(force) {
    fortuneState = 'loading';
    var url = 'data.json' + (force ? '?t=' + Date.now() : '');
    var opts = force ? { cache: 'reload' } : {};
    function done() { renderNew(); }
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
     7. 2번 방 — 뷰티
  --------------------------------------------------------- */
  function weekStartKey() {
    var now = new Date();
    var mondayOffset = (now.getDay() + 6) % 7;
    return dayKey(addDays(now, -mondayOffset));
  }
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
      }      html += stepRow(step, i, beautyTab, cls, tag);
    });
    html += '</ul>';

    if (beautyTab === 'night') {
      /* 크림 1종 선택 */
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

      /* 아바파하 토글 */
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

    /* 보유 화장품 */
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
     8. 화면 이동
  --------------------------------------------------------- */
  function go(target, push) {
    var viewId = target === 'home' ? 'home' : 'room-' + target;
    var view = document.getElementById(viewId);
    if (!view) return;
    $all('.view').forEach(function (v) { v.classList.remove('active'); });
    view.classList.add('active');
    document.body.setAttribute('data-view', String(target));
    currentRoom = String(target);
    window.scrollTo(0, 0);
    if (push !== false) {
      var h = target === 'home' ? '#/' : '#/room/' + target;
      try {
        if (window.location.hash !== h) window.history.pushState(null, '', h);
      } catch (e) { /* file:// 등 */ }
    }
  }

  function routeFromHash() {
    var h = window.location.hash || '';
    var m = h.match(/^#\/room\/([1-5])$/);
    if (m) go(m[1], false);
    else go('home', false);
  }

  /* ---------------------------------------------------------
     9. 편집 시트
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
    } else if (f.type === 'date') {
      inner = '<input type="date" name="' + f.name + '" value="' + esc(f.value) + '">';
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
    if (opts.onDelete) buttons += '<button type="button" class="btn danger" data-act="sheet-delete">삭제</button>';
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
     10. 이벤트
  --------------------------------------------------------- */
  function rerender() {
    renderHome();
    renderRoom1();
    renderBeauty();
    if (currentRoom === '5') renderNew();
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
        if (d.routines[id]) delete d.routines[id];
        else d.routines[id] = true;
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
      case 'add-special': {
        openSheet({
          title: '특별한 일정 추가',
          fields: [
            { name: 'title', label: '일정 이름', type: 'text', value: '', placeholder: '예) 12월 무료 국가건강검진 챙기기' },
            { name: 'start', label: '시작일', type: 'date', value: currentDay },
            { name: 'end', label: '끝나는 날 (선택)', type: 'date', value: '' },
            { name: 'note', label: '메모 (선택)', type: 'textarea', value: '' }
          ],
          onSubmit: function (v) {
            if (!v.title.trim()) return;
            state.specials.push({
              id: uid('s-'), title: v.title.trim(), start: v.start, end: v.end || v.start,
              note: v.note.trim(), done: false
            });
            save(); rerender();
          }
        });
        break;
      }
      case 'edit-special': {
        var s = findById(state.specials, id);
        if (!s) break;
        openSheet({
          title: '특별한 일정 수정',
          fields: [
            { name: 'title', label: '일정 이름', type: 'text', value: s.title },
            { name: 'start', label: '시작일', type: 'date', value: s.start || '' },
            { name: 'end', label: '끝나는 날 (선택)', type: 'date', value: s.end || '' },
            { name: 'note', label: '메모 (선택)', type: 'textarea', value: s.note || '' }
          ],
          onSubmit: function (v) {
            if (!v.title.trim()) return;
            s.title = v.title.trim();
            s.start = v.start;
            s.end = v.end || v.start;
            s.note = v.note.trim();
            save(); rerender();
          },
          onDelete: function () {
            state.specials = state.specials.filter(function (x) { return x.id !== s.id; });
            save(); rerender();
          }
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
        save(); renderNew();
        break;
      }
      case 'reload-fortune':
        loadFortune(true);
        break;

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
     11. 자정 리셋 · 날짜 감시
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
     12. PWA (설치 배너 없이, 브라우저 메뉴의 '홈 화면에 추가'로만 설치)
  --------------------------------------------------------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* 오프라인 캐시 없이 동작 */ });
    });
  }

  /* ---------------------------------------------------------
     13. 시작
  --------------------------------------------------------- */
  function init() {
    day();
    renderHome();
    renderRoom1();
    renderBeauty();
    loadFortune(false);
    scheduleMidnight();
    routeFromHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
