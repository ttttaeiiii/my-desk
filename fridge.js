/* =========================================================
   냉장고 — 재료 · 레시피
   · 화면(fridge.css) + 저장(IndexedDB kk_fridge_db) + 분할 Gist 동기화를
     이 파일 하나에 담았어요. 이 파일만 떼어 내도 그대로 도는 구조입니다.
   · 레시피는 localStorage(5MB)에 넣지 않아요 — 수만 개도 담기게 IndexedDB만 씁니다.
   · Gist: kerokingdom-fridge-meta.json + kerokingdom-fridge-chunk-000.json ...
     (레시피 1,000개씩 · 바뀐 청크와 meta만 PATCH)
   ========================================================= */
(function () {
  'use strict';

  var DB_NAME = 'kk_fridge_db', DB_VER = 1;
  var CHUNK_SIZE = 1000;
  var META_FILE = 'kerokingdom-fridge-meta.json';
  var CHUNK_PREFIX = 'kerokingdom-fridge-chunk-';
  var GIST_TOKEN_KEY = 'kk-gist-token-v1';
  var GIST_ID_KEY = 'kk-gist-id-v1';
  var GIST_API = 'https://api.github.com';

  var ZONES = [
    { id: 'fridge', label: '냉장' },
    { id: 'freezer', label: '냉동' },
    { id: 'veggie', label: '야채칸' },
    { id: 'kimchi', label: '김치냉장고' },
    { id: 'pantry', label: '실온' }
  ];
  /* 재료 추가 창의 보관함 — 냉동은 1·2·3칸까지 한 번에 고르게 */
  var ZONE_PICKS = [
    { z: 'fridge', sub: 1, t: '냉장' },
    { z: 'freezer', sub: 1, t: '냉동 1칸' },
    { z: 'freezer', sub: 2, t: '냉동 2칸' },
    { z: 'freezer', sub: 3, t: '냉동 3칸' },
    { z: 'veggie', sub: 1, t: '야채칸' },
    { z: 'kimchi', sub: 1, t: '김치냉장고' },
    { z: 'pantry', sub: 1, t: '실온' }
  ];
  var METHODS = ['전자레인지', '에프', '팬', '냄비', '샐러드'];
  var PAGE = 60;

  var st = {
    tab: 'items',          /* items | recipes */
    zone: 'all',           /* all | soon | exp */
    rfilter: 'all',
    query: '',
    open: {},
    cards: {},            /* 보관함 접이 — 기본은 모두 접힘 */
    limit: PAGE,
    loaded: false,
    items: [],
    recipes: [],
    meta: { seq: 0, chunkCount: 0, updatedAt: '', chunkDirty: [] },
    dirty: {},
    pulling: false
  };

  /* ---------------- 잡동사니 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid(p) {
    return (p || 'f') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function todayKey(d) {
    var x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }
  function diffDays(exp) {
    if (!exp) return null;
    var p = String(exp).split('-').map(Number);
    if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
    var now = new Date();
    var a = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var b = new Date(p[0], p[1] - 1, p[2]);
    return Math.round((b - a) / 86400000);
  }
  function ddayText(d) {
    if (d === null) return '';
    if (d < 0) return '만료 D+' + Math.abs(d);
    if (d === 0) return '오늘까지';
    return 'D-' + d;
  }
  function zoneLabel(z) {
    for (var i = 0; i < ZONES.length; i++) if (ZONES[i].id === z) return ZONES[i].label;
    return '냉장';
  }
  function zonePickOf(z, sub) {
    var hit = ZONE_PICKS[0];
    ZONE_PICKS.forEach(function (p) {
      if (p.z === z && (z !== 'freezer' || Number(p.sub) === Number(sub || 1))) hit = p;
    });
    return hit;
  }
  function normName(s) {
    return String(s || '').toLowerCase().replace(/\s+/g, '');
  }
  /* '메밀면 80g' → '메밀면' */
  function ingName(s) {
    var t = String(s || '');
    var m = t.match(/^[^\d]*/);
    var head = (m ? m[0] : t).replace(/[\s·,]+$/, '').trim();
    return head || t.trim();
  }

  /* ---------------- IndexedDB (안 되면 메모리) ---------------- */
  var mem = { items: {}, recipes: {}, kv: {} };
  var useMem = false;
  var dbP = null;

  function openDb() {
    if (dbP) return dbP;
    dbP = new Promise(function (res, rej) {
      if (!window.indexedDB) { useMem = true; res(null); return; }
      var req;
      try { req = window.indexedDB.open(DB_NAME, DB_VER); }
      catch (e) { useMem = true; res(null); return; }
      req.onupgradeneeded = function () {
        var d = req.result;
        if (!d.objectStoreNames.contains('items')) d.createObjectStore('items', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('recipes')) d.createObjectStore('recipes', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv', { keyPath: 'k' });
      };
      req.onsuccess = function () { res(req.result); };
      req.onerror = function () { useMem = true; res(null); };
      req.onblocked = function () { useMem = true; res(null); };
    });
    return dbP;
  }

  /* IndexedDB가 막힌 브라우저(사생활 보호 모드 등)면 메모리 저장으로 그대로 씁니다 */
  function tx(d, store, mode, fn) {
    return new Promise(function (res, rej) {
      var t = d.transaction(store, mode);
      var s = t.objectStore(store);
      var out = null;
      try { out = fn(s); } catch (e) { rej(e); return; }
      t.oncomplete = function () { res(out && out.result !== undefined ? out.result : out); };
      t.onerror = function () { rej(t.error); };
      t.onabort = function () { rej(t.error); };
    });
  }
  function dbAll(store) {
    return openDb().then(function (d) {
      if (!d || useMem) return Object.keys(mem[store]).map(function (k) { return mem[store][k]; });
      return tx(d, store, 'readonly', function (s) { return s.getAll(); }).then(function (r) { return r || []; });
    }).catch(function () {
      useMem = true;
      return Object.keys(mem[store]).map(function (k) { return mem[store][k]; });
    });
  }
  function dbPut(store, obj) {
    return openDb().then(function (d) {
      if (!d || useMem) { mem[store][obj.id] = obj; return null; }
      return tx(d, store, 'readwrite', function (s) { s.put(obj); });
    });
  }
  function dbPutMany(store, list) {
    if (!list || !list.length) return Promise.resolve();
    return openDb().then(function (d) {
      if (!d || useMem) { list.forEach(function (o) { mem[store][o.id] = o; }); return null; }
      return tx(d, store, 'readwrite', function (s) { list.forEach(function (o) { s.put(o); }); });
    });
  }
  function dbDel(store, id) {
    return openDb().then(function (d) {
      if (!d || useMem) { delete mem[store][id]; return null; }
      return tx(d, store, 'readwrite', function (s) { s.delete(id); });
    });
  }
  function dbClear(store) {
    return openDb().then(function (d) {
      if (!d || useMem) { mem[store] = {}; return null; }
      return tx(d, store, 'readwrite', function (s) { s.clear(); });
    });
  }
  function kvGet() {
    return openDb().then(function (d) {
      if (!d || useMem) return mem.kv.meta || null;
      return tx(d, 'kv', 'readonly', function (s) { return s.get('meta'); }).then(function (r) { return r || null; });
    }).catch(function () { useMem = true; return mem.kv.meta || null; });
  }
  function kvPut(obj) {
    return openDb().then(function (d) {
      if (!d || useMem) { mem.kv.meta = obj; return null; }
      return tx(d, 'kv', 'readwrite', function (s) { s.put(obj); });
    });
  }

  /* ---------------- 불러오기 · 저장 ---------------- */
  function load() {
    return Promise.all([dbAll('items'), dbAll('recipes'), kvGet()]).then(function (r) {
      st.items = (r[0] || []).filter(function (x) { return x && x.id && x.name; });
      st.recipes = (r[1] || []).filter(function (x) { return x && x.id && x.title; });
      var m = r[2] || {};
      st.meta = {
        seq: Number(m.seq) || 0,
        chunkCount: Number(m.chunkCount) || 0,
        updatedAt: String(m.updatedAt || ''),
        chunkDirty: Array.isArray(m.chunkDirty) ? m.chunkDirty.slice() : []
      };
      st.dirty = {};
      st.meta.chunkDirty.forEach(function (i) { st.dirty[i] = 1; });
      st.loaded = true;
      return true;
    }).then(function () {
      /* 저장본을 열 때 한 번 — 중복 레시피를 정리하고 빈 조리도구를 채워요 */
      return migrate();
    });
  }
  function saveMeta() {
    var dirtyList = Object.keys(st.dirty).map(Number).sort(function (a, b) { return a - b; });
    return kvPut({
      k: 'meta', seq: st.meta.seq, chunkCount: st.meta.chunkCount,
      updatedAt: st.meta.updatedAt, chunkDirty: dirtyList
    });
  }
  function chunkOf(recipe) {
    var ord = Number(recipe && recipe.ord);
    if (!ord || ord < 1) ord = 1;
    return Math.floor((ord - 1) / CHUNK_SIZE);
  }
  function markDirty(idx) {
    if (idx < 0) return;
    st.dirty[idx] = 1;
    var n = idx + 1;
    if (n > st.meta.chunkCount) st.meta.chunkCount = n;
  }

  /* ---------------- 계산 ---------------- */
  function itemCount() { return st.items.length; }
  function urgentCount(mode) {
    var n = 0;
    st.items.forEach(function (it) {
      var d = diffDays(it.expiry);
      if (d === null) return;
      if (mode === 'exp' && d < 0) n++;
      if (mode === 'soon' && d >= 0 && d <= 3) n++;
    });
    return n;
  }
  function hasIngredient(name) {
    var target = normName(name);
    if (!target) return false;
    for (var i = 0; i < st.items.length; i++) {
      var n = normName(st.items[i].name);
      if (!n) continue;
      if (n.indexOf(target) >= 0 || target.indexOf(n) >= 0) return true;
    }
    return false;
  }
  function recipeMains(r) {
    return Array.isArray(r.main) ? r.main.filter(Boolean) : [];
  }
  function recipeReady(r) {
    var mains = recipeMains(r);
    if (!mains.length) return false;
    for (var i = 0; i < mains.length; i++) {
      if (!hasIngredient(ingName(mains[i]))) return false;
    }
    return true;
  }
  function isDessert(r) { return !!r.dessert || String(r.method || '') === '디저트'; }
  function methodLabel(r) {
    if (isDessert(r)) return '디저트';
    return String(r.method || '');
  }
  function methodMatch(r, f) {
    if (f === 'dessert') return isDessert(r);
    if (METHODS.indexOf(f) >= 0) return String(r.method || '') === f && !isDessert(r);
    return true;
  }
  function readyCount() {
    var n = 0;
    st.recipes.forEach(function (r) { if (recipeReady(r)) n++; });
    return n;
  }

  /* ---------------- 화면 ---------------- */
  function root() { return document.getElementById('fridge-view'); }

  function paint(force) {
    var el = root();
    if (!el) return;
    el.hidden = false;
    if (!st.loaded) {
      el.innerHTML = '<div class="fr-inner"><div class="fr-head"><h1 class="fr-title">냉장고</h1></div>'
        + '<div class="fr-body"><div class="fr-empty">불러오는 중</div></div></div>';
      load().then(function () { paint(true); }).catch(function () { paint(true); });
      return;
    }
    var body = el.querySelector('#fr-body');
    if (body && !force) {
      /* 탭만 다시 칠하고 스크롤은 그대로 */
      body.innerHTML = st.tab === 'items' ? itemsBodyHtml() : recipesBodyHtml();
      if (st.tab === 'items') renderItems(); else renderRecipes();
      paintFab();
      return;
    }
    el.innerHTML = '<div class="fr-inner">'
      + '<div class="fr-head"><h1 class="fr-title">냉장고</h1></div>'
      + '<div class="fr-seg" role="tablist">'
      + '<button type="button" role="tab" data-fr="tab" data-tab="items" class="' + (st.tab === 'items' ? 'on' : '') + '" aria-selected="' + (st.tab === 'items') + '">재료</button>'
      + '<button type="button" role="tab" data-fr="tab" data-tab="recipes" class="' + (st.tab === 'recipes' ? 'on' : '') + '" aria-selected="' + (st.tab === 'recipes') + '">레시피</button>'
      + '</div>'
      + '<div class="fr-body" id="fr-body">' + (st.tab === 'items' ? itemsBodyHtml() : recipesBodyHtml()) + '</div>'
      + '</div>'
      + '<button type="button" class="fr-fab" data-fr="' + (st.tab === 'items' ? 'add-item' : 'add-recipe') + '">'
      + (st.tab === 'items' ? '＋ 재료 추가' : '＋ 추가') + '</button>';
    if (st.tab === 'items') renderItems(); else renderRecipes();
  }

  function paintFab() {
    var el = root();
    if (!el) return;
    var fab = el.querySelector('.fr-fab');
    if (!fab) {
      fab = document.createElement('button');
      fab.type = 'button';
      fab.className = 'fr-fab';
      el.appendChild(fab);
    }
    fab.setAttribute('data-fr', st.tab === 'items' ? 'add-item' : 'add-recipe');
    fab.textContent = st.tab === 'items' ? '＋ 재료 추가' : '＋ 추가';
  }

  function itemsBodyHtml() {
    return '<div class="fr-chips" id="fr-chips">' + itemsChipsHtml() + '</div>'
      + '<div class="fr-cards" id="fr-cards"></div>';
  }
  function itemsChipsHtml() {
    return '<button type="button" class="fr-chip' + (st.zone === 'all' ? ' on' : '') + '" data-fr="zone" data-zone="all">전체 ' + itemCount() + '</button>'
      + '<button type="button" class="fr-chip warn' + (st.zone === 'soon' ? ' on' : '') + '" data-fr="zone" data-zone="soon">임박 ' + urgentCount('soon') + '</button>'
      + '<button type="button" class="fr-chip dang' + (st.zone === 'exp' ? ' on' : '') + '" data-fr="zone" data-zone="exp">만료 ' + urgentCount('exp') + '</button>';
  }

  function itemRowHtml(it) {
    var d = diffDays(it.expiry);
    var cls = d === null ? '' : (d < 0 ? ' dang' : (d <= 3 ? ' warn' : ''));
    var badge = d === null ? '' : '<i class="fr-dday' + cls + '">' + esc(ddayText(d)) + '</i>';
    return '<button type="button" class="fr-row" data-fr="edit-item" data-id="' + esc(it.id) + '">'
      + '<span class="fr-row-name">' + esc(it.name) + '</span>'
      + (it.qty ? '<span class="fr-row-qty">' + esc(it.qty) + '</span>' : '')
      + badge
      + '</button>';
  }
  function zoneItems(zone, sub) {
    return st.items.filter(function (it) {
      if (String(it.zone) !== zone) return false;
      if (zone === 'freezer' && sub && Number(it.sub || 1) !== sub) return false;
      var d = diffDays(it.expiry);
      if (st.zone === 'soon' && (d === null || d < 0 || d > 3)) return false;
      if (st.zone === 'exp' && (d === null || d >= 0)) return false;
      return true;
    }).sort(function (a, b) {
      var da = diffDays(a.expiry), db2 = diffDays(b.expiry);
      if (da === null && db2 === null) return (b.updatedAt || 0) - (a.updatedAt || 0);
      if (da === null) return 1;
      if (db2 === null) return -1;
      return da - db2;
    });
  }
  function cardHtml(zone) {
    var list = zoneItems(zone);
    var open = !!st.cards[zone];
    var html = '<section class="fr-card' + (open ? ' open' : '') + '">'
      + '<button type="button" class="fr-card-h" data-fr="card" data-zone="' + esc(zone) + '" aria-expanded="' + open + '">'
      + '<b>' + zoneLabel(zone) + '</b><i class="fr-cnt">' + list.length + '</i>'
      + '<i class="fr-carw" aria-hidden="true">▾</i></button>'
      + '<div class="fr-card-b"' + (open ? '' : ' hidden') + '>';
    if (zone === 'freezer') {
      [1, 2, 3].forEach(function (n) {
        var sub = list.filter(function (it) { return Number(it.sub || 1) === n; });
        html += '<div class="fr-sub-box"><div class="fr-sub-h">' + n + '칸</div>';
        html += sub.length ? sub.map(itemRowHtml).join('') : '<div class="fr-none">없음</div>';
        html += '</div>';
      });
    } else {
      html += list.length ? list.map(itemRowHtml).join('') : '<div class="fr-none">없음</div>';
    }
    html += '</div></section>';
    return html;
  }
  function renderItems() {
    var chips = document.getElementById('fr-chips');
    if (chips) chips.innerHTML = itemsChipsHtml();
    var host = document.getElementById('fr-cards');
    if (!host) return;
    host.innerHTML = ZONES.map(function (z) { return cardHtml(z.id); }).join('');
  }

  function recipesBodyHtml() {
    return '<div class="fr-search"><input type="search" id="fr-q" placeholder="요리명 · 재료" aria-label="요리명 · 재료 검색" '
      + 'autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" value="' + esc(st.query) + '">'
      + '<button type="button" class="fr-bulk-btn" data-fr="bulk" aria-label="일괄 등록" title="일괄 등록">일괄</button></div>'
      + '<div class="fr-filter" id="fr-filter">' + recipeChipsHtml() + '</div>'
      + '<button type="button" class="fr-dessert' + (st.rfilter === 'dessert' ? ' on' : '') + '" data-fr="rfilter" data-v="dessert">디저트</button>'
      + '<div class="fr-recs" id="fr-recs"></div>';
  }
  function recipeChipsHtml() {
    var ready = readyCount();
    var list = [{ v: 'all', t: '전체' }, { v: 'ready', t: '가능 ' + ready }];
    METHODS.forEach(function (m) { list.push({ v: m, t: m }); });
    return list.map(function (c) {
      return '<button type="button" class="fr-chip' + (st.rfilter === c.v ? ' on' : '') + '" data-fr="rfilter" data-v="' + esc(c.v) + '">' + esc(c.t) + '</button>';
    }).join('');
  }
  function filteredRecipes() {
    var terms = String(st.query || '').toLowerCase().split(/[\s,]+/).filter(Boolean);
    var out = st.recipes.filter(function (r) {
      if (st.rfilter === 'ready' && !recipeReady(r)) return false;
      if (st.rfilter !== 'all' && st.rfilter !== 'ready' && !methodMatch(r, st.rfilter)) return false;
      if (terms.length) {
        var hay = [r.title].concat(recipeMains(r)).concat(r.seasoning || []).join(' ').toLowerCase();
        for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) < 0) return false;
      }
      return true;
    });
    out.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    return out;
  }
  function recipeCardHtml(r) {
    var open = !!st.open[r.id];
    var ml = methodLabel(r);
    var tags = ml ? '<i class="fr-tag' + (ml === '디저트' ? ' des' : '') + '">' + esc(ml) + '</i>' : '';
    var kcal = Number(r.kcal) > 0 ? '<i class="fr-kcal">약 ' + Number(r.kcal) + 'kcal</i>' : '';
    var sum = recipeMains(r).join(' · ');
    var mains = recipeMains(r);
    var seas = Array.isArray(r.seasoning) ? r.seasoning.filter(Boolean) : [];
    var steps = Array.isArray(r.steps) ? r.steps.filter(Boolean) : [];
    var html = '<article class="fr-rec' + (open ? ' open' : '') + '" data-id="' + esc(r.id) + '">'
      + '<button type="button" class="fr-rec-h" data-fr="toggle" data-id="' + esc(r.id) + '">'
      + '<span class="fr-rec-t">' + esc(r.title) + '</span>' + tags + kcal
      + '<i class="fr-arw" aria-hidden="true">▾</i></button>'
      + '<button type="button" class="fr-sum" data-fr="toggle" data-id="' + esc(r.id) + '">' + esc(sum || r.title) + '</button>';
    if (open) {
      html += '<div class="fr-rec-b">';
      if (mains.length) html += '<div class="fr-sec"><span class="fr-sec-t">주재료</span><ul>' + mains.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>';
      if (seas.length) html += '<div class="fr-sec"><span class="fr-sec-t">양념</span><ul>' + seas.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>';
      if (steps.length) html += '<div class="fr-sec"><span class="fr-sec-t">조리 순서</span><ol>' + steps.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ol></div>';
      html += '<div class="fr-btns">'
        + (r.source ? '<a class="fr-btn" href="' + esc(r.source) + '" target="_blank" rel="noopener">원본 게시물</a>' : '')
        + '<button type="button" class="fr-btn" data-fr="edit-recipe" data-id="' + esc(r.id) + '">수정</button>'
        + '<button type="button" class="fr-btn dang" data-fr="del-recipe" data-id="' + esc(r.id) + '">삭제</button>'
        + '</div>';
      if (r.memo) html += '<div class="fr-memo"><b>메모</b><span>' + esc(r.memo) + '</span></div>';
      html += '</div>';
    }
    html += '</article>';
    return html;
  }
  function renderRecipes() {
    var chips = document.getElementById('fr-filter');
    if (chips) chips.innerHTML = recipeChipsHtml();
    var dess = root() && root().querySelector('.fr-dessert');
    if (dess) dess.classList.toggle('on', st.rfilter === 'dessert');
    var host = document.getElementById('fr-recs');
    if (!host) return;
    var list = filteredRecipes();
    if (!list.length) {
      host.innerHTML = '<div class="fr-empty">' + (st.query || st.rfilter !== 'all' ? '조건에 맞는 레시피가 없어요' : '레시피가 없어요') + '</div>';
      return;
    }
    var show = list.slice(0, st.limit);
    host.innerHTML = show.map(recipeCardHtml).join('')
      + (list.length > show.length ? '<button type="button" class="fr-more" data-fr="more">＋ ' + (list.length - show.length) + '개 더</button>' : '');
  }

  /* ---------------- 모달 ---------------- */
  var form = { zone: 'fridge', sub: 1, method: '', dessert: false };

  function modalEl() { return document.getElementById('fr-modal'); }
  function modalOpen(html) {
    var el = modalEl();
    if (!el) {
      el = document.createElement('div');
      el.id = 'fr-modal';
      el.className = 'fr-modal';
      document.body.appendChild(el);
    }
    el.hidden = false;
    el.innerHTML = '<div class="fr-back" data-fr="m-close"></div><div class="fr-card-m">' + html + '</div>';
    document.body.style.overflow = 'hidden';
  }
  function modalClose() {
    var el = modalEl();
    if (el) { el.hidden = true; el.innerHTML = ''; }
    document.body.style.overflow = '';
  }

  function itemModal(id) {
    var it = null;
    if (id) st.items.forEach(function (x) { if (x.id === id) it = x; });
    form.zone = it ? (it.zone || 'fridge') : 'fridge';
    form.sub = it ? Number(it.sub || 1) : 1;
    var html = '<div class="fr-m-head"><b>' + (it ? '재료 수정' : '재료 추가') + '</b>'
      + '<button type="button" class="fr-m-x" data-fr="m-close" aria-label="닫기">✕</button></div>'
      + '<label class="fr-lab">재료 이름</label>'
      + '<input class="fr-in" id="fr-i-name" type="text" placeholder="예) 닭가슴살" maxlength="24" autocomplete="off" value="' + esc(it ? it.name : '') + '">'
      + '<label class="fr-lab">보관 칸</label><div class="fr-picks" id="fr-i-zones">' + zonePicksHtml() + '</div>'
      + '<label class="fr-lab">수량 / 남은 정도</label>'
      + '<div class="fr-picks">' + ['여유', '보통', '조금', '1개', '2개', '1팩'].map(function (q) {
        return '<button type="button" class="fr-pick" data-fr="pick-qty" data-v="' + esc(q) + '">' + esc(q) + '</button>';
      }).join('') + '</div>'
      + '<input class="fr-in" id="fr-i-qty" type="text" placeholder="예) 3개, 200g, 1팩" maxlength="16" autocomplete="off" value="' + esc(it ? it.qty : '여유') + '">'
      + '<label class="fr-lab">유통기한</label>'
      + '<div class="fr-picks">' + [{ t: '+3일', d: 3 }, { t: '+7일', d: 7 }, { t: '+14일', d: 14 }, { t: '+30일', d: 30 }, { t: '없음', d: 0 }].map(function (x) {
        return '<button type="button" class="fr-pick" data-fr="pick-exp" data-v="' + x.d + '">' + x.t + '</button>';
      }).join('') + '</div>'
      + '<input class="fr-in" id="fr-i-exp" type="date" value="' + esc(it ? (it.expiry || '') : '') + '">'
      + '<div class="fr-m-acts">'
      + (it ? '<button type="button" class="fr-btn dang" data-fr="del-item" data-id="' + esc(it.id) + '">삭제</button>' : '')
      + '<button type="button" class="fr-btn" data-fr="m-close">취소</button>'
      + '<button type="button" class="fr-btn pri" data-fr="save-item" data-id="' + esc(it ? it.id : '') + '">저장</button>'
      + '</div>';
    modalOpen(html);
    var nm = document.getElementById('fr-i-name');
    if (nm) window.setTimeout(function () { try { nm.focus(); } catch (e) { /* 무시 */ } }, 60);
  }
  function zonePicksHtml() {
    var cur = zonePickOf(form.zone, form.sub);
    return ZONE_PICKS.map(function (p) {
      var on = cur.z === p.z && (p.z !== 'freezer' || Number(cur.sub) === Number(p.sub));
      return '<button type="button" class="fr-pick' + (on ? ' on' : '') + '" data-fr="pick-zone" data-v="' + p.z + '" data-sub="' + p.sub + '">' + esc(p.t) + '</button>';
    }).join('');
  }

  function saveItem(id) {
    var nameEl = document.getElementById('fr-i-name');
    var qtyEl = document.getElementById('fr-i-qty');
    var expEl = document.getElementById('fr-i-exp');
    var name = String(nameEl ? nameEl.value : '').replace(/\s+/g, ' ').trim();
    if (!name) { if (nameEl) nameEl.focus(); return; }
    var qty = String(qtyEl ? qtyEl.value : '').replace(/\s+/g, ' ').trim() || '여유';
    var expiry = String(expEl ? expEl.value : '');
    var now = Date.now();
    var old = null;
    if (id) st.items.forEach(function (x) { if (x.id === id) old = x; });
    var obj = {
      id: id || uid('fi'),
      name: name, qty: qty, expiry: expiry,
      zone: form.zone,
      sub: form.zone === 'freezer' ? Number(form.sub || 1) : 1,
      at: old ? (old.at || now) : now,
      updatedAt: now
    };
    dbPut('items', obj).then(function () {
      var i = -1;
      st.items.forEach(function (x, k) { if (x.id === obj.id) i = k; });
      if (i >= 0) st.items[i] = obj; else st.items.push(obj);
      markFridgeDirty();
      modalClose();
      renderItems();
      scheduleSync();
    });
  }

  function recipeModal(id) {
    var r = null;
    if (id) st.recipes.forEach(function (x) { if (x.id === id) r = x; });
    form.method = r ? String(r.method || '') : '';
    form.dessert = r ? isDessert(r) : false;
    var html = '<div class="fr-m-head"><b>' + (r ? '레시피 수정' : '레시피 추가') + '</b>'
      + '<button type="button" class="fr-m-x" data-fr="m-close" aria-label="닫기">✕</button></div>'
      + '<label class="fr-lab">요리 이름</label>'
      + '<input class="fr-in" id="fr-r-title" type="text" placeholder="예) 우삼겹메밀면포케" maxlength="48" autocomplete="off" value="' + esc(r ? r.title : '') + '">'
      + '<label class="fr-lab">주재료 (쉼표로 구분)</label>'
      + '<input class="fr-in" id="fr-r-main" type="text" placeholder="예) 메밀면 80g, 우삼겹 100g" autocomplete="off" value="' + esc(r ? recipeMains(r).join(', ') : '') + '">'
      + '<label class="fr-lab">양념 (쉼표로 구분)</label>'
      + '<input class="fr-in" id="fr-r-sea" type="text" placeholder="예) 간장 2큰술, 들기름 1큰술" autocomplete="off" value="' + esc(r && Array.isArray(r.seasoning) ? r.seasoning.join(', ') : '') + '">'
      + '<label class="fr-lab">분류 · 조리도구</label><div class="fr-picks" id="fr-r-meta">' + methodPicksHtml() + '</div>'
      + '<label class="fr-lab">칼로리 (선택)</label>'
      + '<input class="fr-in" id="fr-r-kcal" type="text" inputmode="numeric" placeholder="예) 720" maxlength="6" autocomplete="off" value="' + esc(r && Number(r.kcal) > 0 ? String(r.kcal) : '') + '">'
      + '<label class="fr-lab">원본 링크 (선택)</label>'
      + '<input class="fr-in" id="fr-r-src" type="url" placeholder="https://" autocomplete="off" value="' + esc(r ? (r.source || '') : '') + '">'
      + '<label class="fr-lab">조리 순서 (줄바꿈으로 단계 구분)</label>'
      + '<textarea class="fr-ta" id="fr-r-steps" placeholder="1. 면을 3분 삶아 찬물에 헹군다">' + esc(r && Array.isArray(r.steps) ? r.steps.join('\n') : '') + '</textarea>'
      + '<label class="fr-lab">메모 (선택)</label>'
      + '<textarea class="fr-ta" id="fr-r-memo" placeholder="일부 분량은 추정으로 적음" style="min-height:64px">' + esc(r ? (r.memo || '') : '') + '</textarea>'
      + '<div class="fr-m-acts">'
      + (r ? '<button type="button" class="fr-btn dang" data-fr="del-recipe" data-id="' + esc(r.id) + '">삭제</button>' : '')
      + '<button type="button" class="fr-btn" data-fr="m-close">취소</button>'
      + '<button type="button" class="fr-btn pri" data-fr="save-recipe" data-id="' + esc(r ? r.id : '') + '">저장</button>'
      + '</div>';
    modalOpen(html);
  }
  function methodPicksHtml() {
    var out = ['전자레인지', '에프', '팬', '냄비', '샐러드'].map(function (m) {
      return '<button type="button" class="fr-pick' + (form.method === m && !form.dessert ? ' on' : '') + '" data-fr="pick-method" data-v="' + esc(m) + '">' + esc(m) + '</button>';
    }).join('');
    out += '<button type="button" class="fr-pick' + (form.dessert ? ' on' : '') + '" data-fr="pick-dessert">디저트</button>';
    return out;
  }
  function splitList(v) {
    return String(v || '').split(/[,、\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function saveRecipe(id) {
    var tEl = document.getElementById('fr-r-title');
    var title = String(tEl ? tEl.value : '').replace(/\s+/g, ' ').trim();
    if (!title) { if (tEl) tEl.focus(); return; }
    var kcal = Math.round(Number(String((document.getElementById('fr-r-kcal') || {}).value || '').replace(/[^0-9]/g, ''))) || 0;
    var steps = splitList(String((document.getElementById('fr-r-steps') || {}).value || ''));
    var now = Date.now();
    var old = null;
    if (id) st.recipes.forEach(function (x) { if (x.id === id) old = x; });
    var ord = old ? Number(old.ord || 0) : 0;
    if (!ord) { st.meta.seq = Number(st.meta.seq || 0) + 1; ord = st.meta.seq; }
    var obj = {
      id: id || uid('fr'),
      title: title,
      main: splitList((document.getElementById('fr-r-main') || {}).value),
      seasoning: splitList((document.getElementById('fr-r-sea') || {}).value),
      steps: steps,
      method: form.dessert ? '디저트' : String(form.method || ''),
      dessert: !!form.dessert,
      kcal: kcal,
      source: String((document.getElementById('fr-r-src') || {}).value || '').trim(),
      memo: String((document.getElementById('fr-r-memo') || {}).value || '').trim(),
      ord: ord,
      at: old ? (old.at || now) : now,
      updatedAt: now
    };
    dbPut('recipes', obj).then(function () {
      var i = -1;
      st.recipes.forEach(function (x, k) { if (x.id === obj.id) i = k; });
      if (i >= 0) st.recipes[i] = obj; else st.recipes.push(obj);
      markDirty(chunkOf(obj));
      st.meta.updatedAt = new Date().toISOString();
      saveMeta();
      modalClose();
      renderRecipes();
      scheduleSync();
    });
  }

  function delRecipe(id) {
    var r = null;
    st.recipes.forEach(function (x) { if (x.id === id) r = x; });
    if (!r) return;
    dbDel('recipes', id).then(function () {
      st.recipes = st.recipes.filter(function (x) { return x.id !== id; });
      markDirty(chunkOf(r));
      st.meta.updatedAt = new Date().toISOString();
      saveMeta();
      modalClose();
      renderRecipes();
      scheduleSync();
    });
  }
  function delItem(id) {
    dbDel('items', id).then(function () {
      st.items = st.items.filter(function (x) { return x.id !== id; });
      markFridgeDirty();
      modalClose();
      renderItems();
      scheduleSync();
    });
  }
  function markFridgeDirty() {
    st.meta.updatedAt = new Date().toISOString();
    saveMeta();
  }

  /* ---------------- 일괄 등록 ---------------- */
  function bulkModal() {
    modalOpen('<div class="fr-m-head"><b>레시피 일괄 등록</b>'
      + '<button type="button" class="fr-m-x" data-fr="m-close" aria-label="닫기">✕</button></div>'
      + '<div class="fr-picks" style="margin-top:4px">'
      + '<button type="button" class="fr-pick" data-fr="bulk-file">파일 불러오기 (.json · .txt)</button>'
      + '<button type="button" class="fr-pick" data-fr="bulk-export">파일로 저장</button>'
      + '<button type="button" class="fr-pick" data-fr="bulk-dedupe">중복 정리</button>'
      + '<span class="fr-file-name" id="fr-bulk-fn"></span></div>'
      + '<label class="fr-lab">JSON 또는 글 여러 개</label>'
      + '<textarea class="fr-ta" id="fr-bulk" style="min-height:220px" placeholder=\'[{"title":"...","main":["..."],"seasoning":["..."],"steps":["..."],"method":"팬"}]\'></textarea>'
      + '<div class="fr-m-acts"><button type="button" class="fr-btn" data-fr="m-close">취소</button>'
      + '<button type="button" class="fr-btn pri" data-fr="bulk-save">등록</button></div>');
  }

  /* 지금 냉장고 전체(재료·레시피)를 .json 한 장으로 내려받아요 — 다른 기기·뮤즈로 옮길 때 */
  function exportFridge() {
    var payload = {
      app: 'kerokingdom-fridge', v: 1, updatedAt: new Date().toISOString(),
      items: st.items,
      recipes: st.recipes.slice().sort(function (a, b) { return Number(a.ord || 0) - Number(b.ord || 0); })
    };
    var text = JSON.stringify(payload, null, 1);
    var name = 'kerokingdom-fridge-' + todayKey() + '.json';
    try {
      var blob = new Blob([text], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      window.setTimeout(function () {
        try { URL.revokeObjectURL(url); } catch (e0) { /* 무시 */ }
        try { a.parentNode && a.parentNode.removeChild(a); } catch (e1) { /* 무시 */ }
      }, 1500);
      try { window.KH && window.KH.toast && window.KH.toast('냉장고 ' + st.recipes.length + '개 레시피를 파일로 저장했어요'); } catch (e2) { /* 무시 */ }
    } catch (e3) {
      try { window.KH && window.KH.toast && window.KH.toast('파일로 저장하지 못했어요'); } catch (e4) { /* 무시 */ }
    }
  }

  /* .json · .txt 파일을 골라 그대로 붙여 넣어요 — 500~1,000개도 한 번에 */
  function pickBulkFile() {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json,.txt,application/json,text/plain';
    inp.style.display = 'none';
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var ta = document.getElementById('fr-bulk');
        if (ta) {
          ta.value = String(rd.result || '');
          try { ta.scrollTop = 0; } catch (e0) { /* 무시 */ }
        }
        var fn = document.getElementById('fr-bulk-fn');
        if (fn) fn.textContent = String(f.name || '').slice(0, 40) + ' · ' + Math.round(f.size / 1024) + 'KB';
        var list = parseBulk(String(rd.result || ''));
        if (list.length) {
          try { window.KH && window.KH.toast && window.KH.toast('레시피 ' + list.length + '개를 읽었어요'); } catch (e1) { /* 무시 */ }
        }
      };
      rd.onerror = function () { try { window.KH && window.KH.toast && window.KH.toast('파일을 읽지 못했어요'); } catch (e2) { /* 무시 */ } };
      rd.readAsText(f, 'utf-8');
      try { inp.parentNode && inp.parentNode.removeChild(inp); } catch (e3) { /* 무시 */ }
    });
    document.body.appendChild(inp);
    inp.click();
  }

  function cleanTitle(s) {
    return String(s || '').replace(/^[\s#*\-•·>]+/, '').replace(/\*\*/g, '')
      .replace(/^(?:제목|요리명|레시피|메뉴)\s*[:：]\s*/, '').trim().slice(0, 60);
  }
  function normRecipe(src, titleHint) {
    if (!src || typeof src !== 'object') return null;
    var title = cleanTitle(src.title || src.name || src.menu || titleHint || '');
    if (!title) return null;
    var main = src.main || src.mainIngredients || src.ingredients || src.materials || [];
    var sea = src.seasoning || src.seasonings || src.sauce || [];
    if (typeof main === 'string') main = splitList(main);
    if (typeof sea === 'string') sea = splitList(sea);
    var steps = src.steps || src.order || src.howto || [];
    if (typeof steps === 'string') steps = splitList(steps);
    var m = String(src.method || src.tool || '').replace(/\s+/g, '');
    var method = '';
    if (/전자레인지|전자렌지|microwave/i.test(m)) method = '전자레인지';
    else if (/에프|에어프라이|airfry/i.test(m)) method = '에프';
    else if (/냄비|pot/i.test(m)) method = '냄비';
    else if (/샐러드|salad/i.test(m)) method = '샐러드';
    else if (/팬|프라이팬|pan/i.test(m)) method = '팬';
    var dessert = !!src.isDessert || !!src.dessert || method === '디저트' || /디저트|dessert/i.test(String(src.method || '') + ' ' + String(src.category || ''));
    if (dessert) method = '디저트';
    /* 조리도구가 비어 있으면 제목·재료·순서를 보고 스스로 정해요 (2026-12-17) */
    if (!method) {
      method = inferMethod({ title: title, main: main, seasoning: sea, steps: steps, memo: String(src.memo || src.note || '') });
      if (method === '디저트') dessert = true;
    }
    var kcal = Math.round(Number(String(src.kcal || src.calories || 0).replace(/[^0-9]/g, ''))) || 0;
    var source = String(src.sourceUrl || src.source || src.link || src.url || '').trim();
    return {
      title: title,
      main: (main || []).map(function (x) { return String(x).trim(); }).filter(Boolean),
      seasoning: (sea || []).map(function (x) { return String(x).trim(); }).filter(Boolean),
      steps: (steps || []).map(function (x) { return String(x).replace(/^\s*\d+[).]\s*/, '').trim(); }).filter(Boolean),
      method: method || '',
      dessert: dessert,
      kcal: kcal,
      source: /^https?:\/\//.test(source) ? source : '',
      memo: String(src.memo || src.note || '').trim(),
      at: Date.now()
    };
  }
  function parseBulk(raw) {
    var text = String(raw || '').trim();
    if (!text) return [];
    if (/^[\[{]/.test(text)) {
      try {
        var j = JSON.parse(text);
        var arr = Array.isArray(j) ? j : (j && (j.recipes || j.data || j.items)) || [];
        if (arr && typeof arr === 'object' && !Array.isArray(arr)) arr = [arr];
        return (arr || []).map(function (x) { return normRecipe(x); }).filter(Boolean);
      } catch (e) { /* 글 형식으로 다시 */ }
    }
    var blocks = text.split(/\n\s*\n/).map(function (b) { return b.trim(); }).filter(Boolean);
    var out = [];
    blocks.forEach(function (block) {
      var lines = block.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      if (!lines.length) return;
      var r = { steps: [], main: [], seasoning: [], memo: '' };
      r.title = cleanTitle(lines[0]);
      var mode = '';
      for (var i = 1; i < lines.length; i++) {
        var ln = lines[i];
        var mt = ln.match(/^(주재료|재료|메인\s*재료|main)\s*[:：]\s*(.*)$/i);
        var ms = ln.match(/^(양념|양념장|시즈닝|소스|seasoning)\s*[:：]\s*(.*)$/i);
        var mc = ln.match(/^(칼로리|열량|kcal)\s*[:：]\s*(.*)$/i);
        var ml = ln.match(/^(링크|원본|출처|url|source)\s*[:：]\s*(.*)$/i);
        var mm = ln.match(/^(메모|노트|memo)\s*[:：]\s*(.*)$/i);
        var mp = ln.match(/^(조리\s*순서|조리|만드는\s*법|순서|레시피|steps?)\s*[:：]\s*(.*)$/i);
        if (mt) { r.main = splitList(mt[2]); mode = ''; continue; }
        if (ms) { r.seasoning = splitList(ms[2]); mode = ''; continue; }
        if (mc) { r.kcal = Math.round(Number(String(mc[2]).replace(/[^0-9]/g, ''))) || 0; mode = ''; continue; }
        if (ml) { r.source = String(ml[2]).trim(); mode = ''; continue; }
        if (mm) { r.memo = String(mm[2]).trim(); mode = 'memo'; continue; }
        if (mp) { mode = 'step'; if (mp[2]) r.steps.push(mp[2].replace(/^\d+[).]\s*/, '').trim()); continue; }
        if (/^\d+[).]/.test(ln)) { r.steps.push(ln.replace(/^\d+[).]\s*/, '').trim()); mode = 'step'; continue; }
        if (mode === 'memo') { r.memo += (r.memo ? '\n' : '') + ln; continue; }
        if (mode === 'step') { r.steps.push(ln); continue; }
        if (!r.main.length && ln.indexOf(',') >= 0) { r.main = splitList(ln); continue; }
        r.steps.push(ln);
      }
      if (r.title) out.push(r);
    });
    return out.map(function (x) { return normRecipe(x); }).filter(Boolean);
  }

  /* 조리도구 자동 분류 — 제목·재료·조리 순서·메모에 나온 말로 골라요 (2026-12-17)
     · 위에서부터 먼저 걸리는 쪽이 이겨요: 디저트 > 전자레인지 > 에프 > 샐러드 > 냄비 > 팬 */
  var RE_MICRO = /전자\s*레인지|전자렌지|microwave/i;
  var RE_AIRFRY = /에어\s*프라이(?:어|기)?|에어프라이|air\s*fry|오븐/i;
  var METHOD_RULES = [
    { m: '디저트', re: /디저트|티라미수|푸딩|브라우니|쿠키|와플|팬케이크|케이크|모찌|요거트\s*볼|요거트볼|스무디|초코|초콜릿|마카롱|스콘|머핀|도넛|타르트|수플레|무스|젤리|양갱|약과|식혜/i },
    { m: '전자레인지', re: /전자\s*레인지|전자렌지|microwave|레인지에|돌려\s*(?:주|줘|돌)/i },
    { m: '에프', re: /에어\s*프라이(?:어|기)?|에어프라이|에프에|에프로|air\s*fry|컨벡션|오븐/i },
    { m: '샐러드', re: /샐러드|포케|드레싱|무침|무쳐|무치|마리네이드/i },
    { m: '냄비', re: /끓|삶|데치|데친|데칩|찌개|국물|전골|조림|조려|조린|졸이|졸입|졸여|졸인|스프|카레|죽|탕|찜/i },
    { m: '팬', re: /프라이팬|후라이팬|팬에|팬을|팬으로|볶|굽|구우|구운|구워|부치|부친|부칩|부쳐|지져|지지|지진|달군|기름을 두르|식용유|노릇|약불|중불|센불/i }
  ];
  function inferMethod(r) {
    if (!r) return '';
    var title = String(r.title || '');
    var stepTxt = (r.steps || []).join(' @@ ');
    var ingTxt = (r.main || []).join(' ') + ' ' + (r.seasoning || []).join(' ');
    var memoTxt = String(r.memo || '');
    /* 이름에 기기가 또렷이 적혀 있으면 그 기기로 */
    if (METHOD_RULES[0].re.test(title)) return '디저트';
    if (RE_MICRO.test(title) || RE_MICRO.test(stepTxt)) return '전자레인지';
    if (RE_AIRFRY.test(title) || RE_AIRFRY.test(stepTxt)) return '에프';
    var best = '', bestScore = 0;
    METHOD_RULES.forEach(function (rule) {
      var score = 0;
      if (rule.re.test(title)) score += 5;
      var hits = (stepTxt.match(new RegExp(rule.re.source, 'gi')) || []).length;
      score += Math.min(hits, 3) * 2;
      if (new RegExp(rule.re.source, 'i').test(ingTxt)) score += 1;
      if (memoTxt && new RegExp(rule.re.source, 'i').test(memoTxt)) score += 1;
      if (score > bestScore) { bestScore = score; best = rule.m; }
    });
    return bestScore > 0 ? best : '';
  }


  /* 제목이 같은 레시피는 한 개만 남겨요 — 내용이 많은 쪽을 남기고 빈 칸은 그쪽에서 채워요 */
  function recipeWeight(r) {
    return (Array.isArray(r.main) ? r.main.length : 0) + (Array.isArray(r.seasoning) ? r.seasoning.length : 0)
      + (Array.isArray(r.steps) ? r.steps.length : 0) + (r.memo ? 1 : 0) + (r.source ? 1 : 0) + (Number(r.kcal) ? 1 : 0);
  }
  function mergeRecipe(keep, dup) {
    if (!(keep.main || []).length && (dup.main || []).length) keep.main = dup.main;
    if (!(keep.seasoning || []).length && (dup.seasoning || []).length) keep.seasoning = dup.seasoning;
    if (!(keep.steps || []).length && (dup.steps || []).length) keep.steps = dup.steps;
    if (!keep.memo && dup.memo) keep.memo = dup.memo;
    if (!keep.source && dup.source) keep.source = dup.source;
    if (!Number(keep.kcal) && Number(dup.kcal)) keep.kcal = dup.kcal;
    if (!keep.method && dup.method) keep.method = dup.method;
    return keep;
  }
  function dedupeNow() {
    var slots = {}, out = [], drops = [], merged = [];
    st.recipes.forEach(function (r) {
      var k = normName(r.title);
      if (!k) { out.push(r); return; }
      if (!(k in slots)) { slots[k] = out.length; out.push(r); return; }
      var i = slots[k], old = out[i];
      /* 조리 순서가 서로 다르면 다른 요리로 보고 그대로 둬요 (지워서 잃지 않게) */
      var os = (old.steps || []), rs = (r.steps || []);
      if (os.length && rs.length && os.join('|') !== rs.join('|')) { out.push(r); return; }
      var oldW = recipeWeight(old), newW = recipeWeight(r);
      var take = (newW > oldW) || (newW === oldW && Number(r.updatedAt || r.at || 0) > Number(old.updatedAt || old.at || 0));
      var keep = take ? r : old, dup = take ? old : r;
      mergeRecipe(keep, dup);
      keep.title = String(keep.title || '').trim();
      keep.updatedAt = Date.now();
      out[i] = keep;
      drops.push(dup);
      merged.push(keep);
    });
    if (!drops.length) return Promise.resolve(0);
    st.recipes = out;
    var work = drops.map(function (r) { markDirty(chunkOf(r)); return dbDel('recipes', r.id); });
    merged.forEach(function (r) { markDirty(chunkOf(r)); });
    st.meta.updatedAt = new Date().toISOString();
    return Promise.all(work).then(function () { return saveMeta(); })
      .then(function () { return merged.length ? dbPutMany('recipes', merged) : null; })
      .then(function () { return drops.length; });
  }

  /* 조리도구가 빈 레시피만 1회 채워요 — 직접 고른 값은 그대로 둬요 */
  function fillMethods() {
    var changed = [];
    st.recipes.forEach(function (r) {
      if (String(r.method || '')) return;
      var m = inferMethod(r);
      if (!m) return;
      r.method = m;
      r.updatedAt = Date.now();
      markDirty(chunkOf(r));
      changed.push(r);
    });
    if (!changed.length) return Promise.resolve(0);
    st.meta.updatedAt = new Date().toISOString();
    return dbPutMany('recipes', changed).then(function () { return saveMeta(); })
      .then(function () { return changed.length; });
  }

  /* 저장본을 열 때 한 번 — 중복을 정리하고 조리도구를 채워요 */
  function migrate() {
    return dedupeNow().then(function () { return fillMethods(); })
      .then(function () { return true; }).catch(function () { return true; });
  }

  /* 정형 레시피 글 — 제미나이 없이 바로 읽어요
     · 첫 줄이 제목이고 그 아래 '주재료/재료 · 양념 · 조리 순서' 처럼 이름표가 붙은 글,
       또는 레시피 JSON 만 로컬로 처리해요. 이름표가 없는 자유 글·질문은 그대로 AI로 넘겨요. */
  var TYPED_LABEL_SRC = '(?:메인\\s*재료|주재료|재료|양념장|양념|시즈닝|소스|조리\\s*순서|조리법|만드는\\s*법|조리|순서|칼로리|열량)';
  var TYPED_TAG = new RegExp('(?:^|\\n)[\\s#*>\\-]*(?:' + TYPED_LABEL_SRC + ')\\s*[:：]');
  var TYPED_INLINE = new RegExp('([^\\n])\\s*((?:' + TYPED_LABEL_SRC + ')|제목)\\s*[:：]', 'g');
  function typedRecipes(raw) {
    var text = String(raw || '').trim();
    if (!text) return [];
    var json = /^[\[{]/.test(text);
    if (!json) {
      /* 줄바꿈 없이 한 줄로 붙은 글만 이름표 자리에서 다시 끊어요 */
      if (text.indexOf('\n') < 0) text = text.replace(TYPED_INLINE, '$1\n$2: ');
      if (!TYPED_TAG.test(text)) return [];
    }
    var list = parseBulk(text);
    if (json && !list.length) {
      /* 레시피 하나만 담긴 JSON({title:...})도 받아요 */
      try {
        var solo = normRecipe(JSON.parse(text));
        if (solo) list = [solo];
      } catch (e) { /* 무시 */ }
    }
    return (list || []).filter(function (r) {
      if (!r || !r.title) return false;
      /* '내가 가진 재료:' 처럼 물음·이름표로 끝나는 줄은 요리 이름이 아니에요 */
      if (/[:：?？]\s*$/.test(r.title)) return false;
      return !!(r.main.length || r.seasoning.length || r.steps.length);
    });
  }

  /* 등록 결과 말풍선 — AI 등록과 로컬 등록이 같은 문장을 써요 */
  function regLines(res) {
    var lines = [];
    if (res.added.length) {
      lines.push(res.added.length === 1
        ? '냉장고에 ' + res.added[0] + ' 등록했어요'
        : '냉장고에 ' + res.added.length + '개 등록했어요 — ' + res.added.slice(0, 3).join(' · ') + (res.added.length > 3 ? ' 외' : ''));
    }
    if (res.updated.length) {
      lines.push(res.updated.length === 1
        ? '냉장고에 ' + res.updated[0] + ' 다시 정리했어요'
        : '냉장고에 ' + res.updated.length + '개 다시 정리했어요');
    }
    return lines;
  }

  /* 파일에서 들어온 재료 — 같은 이름은 값만 새로 */
  function upsertItems(list) {
    var out = [];
    var now = Date.now();
    (list || []).forEach(function (it) {
      if (!it || !it.name) return;
      var name = String(it.name).replace(/\s+/g, ' ').trim();
      if (!name) return;
      var old = null;
      st.items.forEach(function (x) { if (normName(x.name) === normName(name)) old = x; });
      var obj = {
        id: old ? old.id : uid('fi'),
        name: name,
        qty: it.qty || (old && old.qty) || '여유',
        expiry: String(it.expiry || (old && old.expiry) || ''),
        zone: it.zone || (old && old.zone) || 'fridge',
        sub: Number(it.sub || (old && old.sub) || 1),
        at: old ? (old.at || now) : now,
        updatedAt: now
      };
      st.items = st.items.filter(function (x) { return x.id !== obj.id; });
      st.items.push(obj);
      out.push(obj);
    });
    if (!out.length) return Promise.resolve();
    return dbPutMany('items', out).then(function () { markFridgeDirty(); scheduleSync(); });
  }

  function addRecipes(list) {
    var clean = (list || []).map(function (x) { return normRecipe(x); }).filter(Boolean);
    if (!clean.length) return Promise.resolve({ added: [], updated: [] });
    var added = [], updated = [];
    var work = [];
    clean.forEach(function (r) {
      var old = null;
      for (var i = 0; i < st.recipes.length; i++) {
        if (normName(st.recipes[i].title) === normName(r.title)) { old = st.recipes[i]; break; }
      }
      var now = Date.now();
      var obj;
      if (old) {
        obj = {
          id: old.id, title: r.title,
          main: r.main.length ? r.main : recipeMains(old),
          seasoning: r.seasoning.length ? r.seasoning : (old.seasoning || []),
          steps: r.steps.length ? r.steps : (old.steps || []),
          method: r.method || old.method || '',
          dessert: r.dessert || isDessert(old),
          kcal: r.kcal || Number(old.kcal) || 0,
          source: r.source || old.source || '',
          memo: r.memo || old.memo || '',
          ord: old.ord, at: old.at || now, updatedAt: now
        };
        updated.push(obj.title);
      } else {
        st.meta.seq = Number(st.meta.seq || 0) + 1;
        obj = {
          id: uid('fr'), title: r.title, main: r.main, seasoning: r.seasoning, steps: r.steps,
          method: r.method, dessert: r.dessert, kcal: r.kcal, source: r.source, memo: r.memo,
          ord: st.meta.seq, at: now, updatedAt: now
        };
        added.push(obj.title);
      }
      work.push(obj);
      st.recipes = st.recipes.filter(function (x) { return x.id !== obj.id; });
      st.recipes.push(obj);
      markDirty(chunkOf(obj));
    });
    st.meta.updatedAt = new Date().toISOString();
    return dbPutMany('recipes', work).then(function () { return saveMeta(); }).then(function () {
      try { renderRecipes(); } catch (e) { /* 무시 */ }
      scheduleSync();
      return { added: added, updated: updated };
    });
  }

  /* ---------------- 분할 Gist 동기화 ---------------- */
  function gistCfg() {
    try {
      return {
        token: window.localStorage.getItem(GIST_TOKEN_KEY) || '',
        id: window.localStorage.getItem(GIST_ID_KEY) || ''
      };
    } catch (e) { return { token: '', id: '' }; }
  }
  function gistOn() { var c = gistCfg(); return !!(c.token && c.id); }
  function pad3(n) { return String(Math.max(0, Number(n) || 0)).padStart(3, '0'); }
  function chunkName(i) { return CHUNK_PREFIX + pad3(i) + '.json'; }

  function hasUnpushed() { return Object.keys(st.dirty).length > 0; }

  function chunkJson(i) {
    var list = st.recipes.filter(function (r) { return chunkOf(r) === i; });
    list.sort(function (a, b) { return Number(a.ord || 0) - Number(b.ord || 0); });
    return JSON.stringify({ v: 1, idx: i, recipes: list });
  }
  function metaJson() {
    return JSON.stringify({
      v: 1, updatedAt: st.meta.updatedAt || new Date().toISOString(),
      seq: Number(st.meta.seq) || 0,
      chunkCount: Math.max(Number(st.meta.chunkCount) || 0, maxChunk() + 1),
      total: st.recipes.length,
      items: st.items
    });
  }
  function maxChunk() {
    var m = -1;
    st.recipes.forEach(function (r) { var i = chunkOf(r); if (i > m) m = i; });
    return m;
  }

  /* 올릴 파일 묶음 — 바뀐 청크 + meta (없으면 null) */
  function gistFiles() {
    if (!st.loaded) return Promise.resolve(null);
    var files = {};
    var dirty = Object.keys(st.dirty).map(Number);
    var meta = metaJson();
    if (!dirty.length && st.meta.dirtyMeta !== true) {
      /* 렌더용으로 만들었을 뿐 올릴 게 없어요 */
    }
    files[META_FILE] = { content: meta };
    dirty.forEach(function (i) { files[chunkName(i)] = { content: chunkJson(i) }; });
    return Promise.resolve(files);
  }

  function gistApi(path, opts) {
    opts = opts || {};
    var c = gistCfg();
    var headers = { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + c.token, 'X-GitHub-Api-Version': '2022-11-28' };
    if (opts.body) headers['Content-Type'] = 'application/json';
    return fetch(GIST_API + path, {
      method: opts.method || 'GET', headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined, cache: 'no-store'
    }).then(function (res) {
      if (res.ok) return res.json();
      return res.text().then(function (raw) {
        var msg = '';
        try { msg = JSON.parse(raw || '{}').message || ''; } catch (e) { msg = ''; }
        var err = new Error(msg || ('Gist ' + res.status));
        err.status = res.status;
        throw err;
      });
    });
  }

  var pushing = false, pushAgain = false;
  /* 2026-12-17 — 냉장고도 저절로 Gist에 올리지 않아요.
     바뀐 것은 이 기기에만 표시해 두고, 상단 ↑ 저장을 눌렀을 때 함께 올라가요. */
  function scheduleSync() { }
  function pushGist(silent) {
    if (!gistOn()) return Promise.resolve(false);
    if (!st.loaded || !hasUnpushed()) return Promise.resolve(false);
    if (pushing) { pushAgain = true; return Promise.resolve(false); }
    pushing = true;
    var dirty = Object.keys(st.dirty).map(Number).sort(function (a, b) { return a - b; });
    var meta = metaJson();
    var batches = [];
    var cur = {};
    cur[META_FILE] = { content: meta };
    dirty.forEach(function (i) {
      cur[chunkName(i)] = { content: chunkJson(i) };
      if (Object.keys(cur).length >= 4) { batches.push(cur); cur = {}; }
    });
    if (Object.keys(cur).length) batches.push(cur);
    var chain = Promise.resolve(true);
    batches.forEach(function (files) {
      chain = chain.then(function () {
        return gistApi('/gists/' + gistCfg().id, { method: 'PATCH', body: { files: files } });
      });
    });
    return chain.then(function () {
      pushing = false;
      st.dirty = {};
      st.meta.chunkDirty = [];
      saveMeta();
      if (!silent) { try { window.KH && window.KH.toast && window.KH.toast('냉장고를 Gist에 올렸어요'); } catch (e) { /* 무시 */ } }
      if (pushAgain) { pushAgain = false; pushGist(true); }
      return true;
    }).catch(function (err) {
      pushing = false;
      /* 연결이 잠깐 끊긴 것이면 다음 저장에서 다시 */
      if (!err || !err.status || err.status >= 500) { scheduleSync(); }
      return false;
    });
  }

  function fileText(f) {
    if (!f) return Promise.resolve('');
    if (typeof f.content === 'string' && !f.truncated) return Promise.resolve(f.content);
    if (!f.raw_url) return Promise.resolve('');
    return fetch(f.raw_url + (f.raw_url.indexOf('?') < 0 ? '?' : '&') + '_=' + Date.now(), { cache: 'no-store' })
      .then(function (res) { return res.ok ? res.text() : ''; })
      .catch(function () { return ''; });
  }

  /* 앱이 받아 온 Gist 파일 목록(gistFetchMeta)에서 냉장고 파일만 골라 앉혀요 */
  function applyGistFiles(files) {
    if (!files || !files[META_FILE]) return Promise.resolve(false);
    if (st.pulling) return Promise.resolve(false);
    st.pulling = true;
    /* 아직 이 기기 내용을 안 읽었으면 먼저 읽어요 — 빈 목록에 원격만 앉히면 이 기기 것이 빠져요 */
    var ready = st.loaded ? Promise.resolve() : load();
    return ready.then(function () { return fileText(files[META_FILE]); }).then(function (raw) {
      var meta = null;
      try { meta = JSON.parse(raw || 'null'); } catch (e) { meta = null; }
      if (!meta || typeof meta !== 'object') return false;
      var remoteAt = String(meta.updatedAt || '');
      if (!remoteAt) return false;
      if (st.meta.updatedAt && remoteAt <= st.meta.updatedAt) return false;
      var count = Math.max(0, Number(meta.chunkCount) || 0);
      var jobs = [];
      for (var i = 0; i < count; i++) {
        var f = files[chunkName(i)];
        jobs.push(fileText(f).then(function (txt) {
          if (!txt) return [];
          try { var j = JSON.parse(txt); return Array.isArray(j && j.recipes) ? j.recipes : []; }
          catch (e) { return []; }
        }));
      }
      return Promise.all(jobs).then(function (lists) {
        var incoming = [];
        lists.forEach(function (l) { l.forEach(function (r) { if (r && r.id && r.title) incoming.push(r); }); });
        var byId = {};
        st.recipes.forEach(function (r) { byId[r.id] = r; });
        var changed = [];
        incoming.forEach(function (r) {
          var old = byId[r.id];
          if (!old || Number(r.updatedAt || 0) > Number(old.updatedAt || 0)) {
            byId[r.id] = r;
            changed.push(r);
          }
        });
        var itemsMap = {};
        (st.items || []).forEach(function (it) { itemsMap[it.id] = it; });
        var itChanged = [];
        (Array.isArray(meta.items) ? meta.items : []).forEach(function (it) {
          if (!it || !it.id || !it.name) return;
          var old = itemsMap[it.id];
          if (!old || Number(it.updatedAt || 0) > Number(old.updatedAt || 0)) {
            itemsMap[it.id] = it;
            itChanged.push(it);
          }
        });
        var recipeList = Object.keys(byId).map(function (k) { return byId[k]; });
        var itemList = Object.keys(itemsMap).map(function (k) { return itemsMap[k]; });
        return Promise.all([
          changed.length ? dbPutMany('recipes', changed) : Promise.resolve(),
          itChanged.length ? dbPutMany('items', itChanged) : Promise.resolve()
        ]).then(function () {
          st.recipes = recipeList;
          st.items = itemList;
          st.meta.seq = Math.max(Number(st.meta.seq) || 0, Number(meta.seq) || 0);
          st.meta.chunkCount = Math.max(Number(st.meta.chunkCount) || 0, count);
          st.meta.updatedAt = remoteAt;
          st.dirty = {};
          st.meta.chunkDirty = [];
          return saveMeta();
        }).then(function () {
          try { paint(true); } catch (e) { /* 무시 */ }
          return true;
        });
      });
    }).catch(function () { return false; }).then(function (r) {
      st.pulling = false;
      return r;
    });
  }

  /* 상단 ↓ 내려받기 · 냉장고 안 동기화 — 지금 Gist의 냉장고 파일을 직접 읽어요 */
  function pullNow() {
    if (!gistOn()) return Promise.resolve(false);
    return gistApi('/gists/' + gistCfg().id + '?_=' + Date.now()).then(function (g) {
      var files = (g && g.files) || {};
      return applyGistFiles(files);
    });
  }

  /* ---------------- 케톡 냉장고봇 ---------------- */
  function botSystem() {
    return '너는 케로왕국의 냉장고 담당 사원 "냉장고봇"이다.\n'
      + '사장님이 보낸 글·캡처에서 레시피를 찾아 냉장고에 등록한다.\n'
      + '답은 반드시 JSON 하나로만 한다:\n'
      + '{"reply":"사장님께 할 짧은 한국어 반말 한두 줄","recipes":[{"title":"요리 이름","main":["메밀면 80g"],'
      + '"seasoning":["간장 2큰술"],"steps":["1. ..."],"method":"전자레인지|에프|팬|냄비|샐러드|디저트",'
      + '"kcal":720,"source":"https://...","memo":""}]}\n'
      + '- 레시피가 아니거나 그냥 대화면 recipes 는 빈 배열 [] 로 두고 reply 에 다정하게 답한다.\n'
      + '- 주재료(main)와 양념(seasoning)은 계량까지 원문 그대로 적는다. 없는 건 지어내지 않는다.\n'
      + '- 단계(steps)는 번호 없이 문장만 적는다.\n'
      + '- method 는 하나만 고르고, 디저트면 "디저트"로 적는다.\n'
      + '- kcal 은 알 때만 숫자로 적고 모르면 넣지 않는다.\n'
      + '- reply 는 2줄을 넘기지 않고 인사말 없이 바로 답한다.';
  }
  function botReply(text, image) {
    var K = window.KH || {};
    var user = String(text || '').trim() || '이 사진 속 레시피를 냉장고에 등록해 줘.';
    /* 정형 레시피 글은 AI를 기다리지 않고 바로 담아요 (사진이 붙은 건 AI가 읽어요) */
    var typed = (image && image.data) ? [] : typedRecipes(user);
    if (typed.length) {
      return addRecipes(typed).then(function (res) {
        return { text: regLines(res).join('\n') || '냉장고에 등록했어요', added: res.added, updated: res.updated };
      });
    }
    if (!K.callGemini) return Promise.reject(new Error('no-ai'));
    var opts = { maxTokens: 3200, temperature: 0.25, json: true, timeoutMs: 90000 };
    if (image && image.data) opts.image = { mime: image.mime || 'image/jpeg', data: image.data };
    return K.callGemini(botSystem(), [], user, opts).then(function (raw) {
      var out = null;
      var body = String(raw || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
      try { out = JSON.parse(body); } catch (e) {
        var i = body.indexOf('{'), j = body.lastIndexOf('}');
        if (i >= 0 && j > i) { try { out = JSON.parse(body.slice(i, j + 1)); } catch (e2) { out = null; } }
      }
      if (!out || typeof out !== 'object') {
        /* JSON이 잘려 왔으면 원문을 그대로 말풍선에 붓지 않아요 */
        var txt = /^\s*[\[{]/.test(body) ? '레시피를 다 못 읽었어요 · 사진을 나눠 다시 보내 주세요' : body.slice(0, 400);
        return { text: txt || '답을 못 했어요', added: [], updated: [] };
      }
      var list = Array.isArray(out.recipes) ? out.recipes : [];
      var reply = String(out.reply || '').trim();
      if (!list.length) return { text: reply || '등록할 레시피를 못 찾았어요', added: [], updated: [] };
      return addRecipes(list).then(function (res) {
        var lines = [];
        if (reply) lines.push(reply);
        var regs = regLines(res);
        if (regs.length) lines = lines.concat(regs);
        return { text: lines.join('\n'), added: res.added, updated: res.updated };
      });
    });
  }

  /* ---------------- 이벤트 ---------------- */
  function openItemQuick(name) {
    var now = Date.now();
    var obj = { id: uid('fi'), name: name, qty: '여유', expiry: '', zone: 'fridge', sub: 1, at: now, updatedAt: now };
    st.items.push(obj);
    dbPut('items', obj).then(function () { markFridgeDirty(); renderItems(); scheduleSync(); });
  }

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-fr]') : null;
    if (!el) return;
    var act = el.getAttribute('data-fr');
    var rEl = root();

    if (act === 'm-close') { modalClose(); return; }

    /* 모달 안 */
    if (act === 'pick-zone') {
      form.zone = el.getAttribute('data-v') || 'fridge';
      form.sub = Number(el.getAttribute('data-sub')) || 1;
      var box = document.getElementById('fr-i-zones');
      if (box) box.innerHTML = zonePicksHtml();
      return;
    }
    if (act === 'pick-qty') {
      var q = document.getElementById('fr-i-qty');
      if (q) q.value = el.getAttribute('data-v') || '';
      return;
    }
    if (act === 'pick-exp') {
      var d = Number(el.getAttribute('data-v')) || 0;
      var ex = document.getElementById('fr-i-exp');
      if (ex) {
        if (!d) ex.value = '';
        else {
          var dd = new Date(); dd.setDate(dd.getDate() + d);
          ex.value = todayKey(dd);
        }
      }
      return;
    }
    if (act === 'pick-method') {
      var mv = el.getAttribute('data-v') || '';
      form.method = (form.method === mv && !form.dessert) ? '' : mv;
      form.dessert = false;
      var meta = document.getElementById('fr-r-meta');
      if (meta) meta.innerHTML = methodPicksHtml();
      return;
    }
    if (act === 'pick-dessert') {
      form.dessert = !form.dessert;
      if (form.dessert) form.method = '';
      var meta2 = document.getElementById('fr-r-meta');
      if (meta2) meta2.innerHTML = methodPicksHtml();
      return;
    }
    if (act === 'save-item') { saveItem(el.getAttribute('data-id') || ''); return; }
    if (act === 'save-recipe') { saveRecipe(el.getAttribute('data-id') || ''); return; }
    if (act === 'del-item') { delItem(el.getAttribute('data-id') || ''); return; }
    if (act === 'del-recipe') { delRecipe(el.getAttribute('data-id') || ''); return; }
    if (act === 'bulk-file') { pickBulkFile(); return; }
    if (act === 'bulk-export') { exportFridge(); return; }
    if (act === 'bulk-dedupe') {
      dedupeNow().then(function (n) {
        try { window.KH && window.KH.toast && window.KH.toast(n ? '중복 레시피 ' + n + '개 정리했어요' : '중복 레시피가 없어요'); } catch (e0) { /* 무시 */ }
        try { renderRecipes(); } catch (e1) { /* 무시 */ }
      });
      return;
    }
    if (act === 'bulk-save') {
      var ta = document.getElementById('fr-bulk');
      var raw = ta ? ta.value : '';
      /* 백업 파일을 그대로 넣으면 재료까지 함께 살아나요 */
      try {
        var jj = JSON.parse(raw);
        if (jj && Array.isArray(jj.items) && jj.items.length) upsertItems(jj.items).then(function () { try { renderItems(); } catch (e) { /* 무시 */ } });
      } catch (e0) { /* 글 형식 */ }
      var list = parseBulk(raw);
      if (!list.length) { if (ta) ta.focus(); return; }
      addRecipes(list).then(function (res) {
        modalClose();
        var n = res.added.length + res.updated.length;
        try { window.KH && window.KH.toast && window.KH.toast('레시피 ' + n + '개 등록했어요'); } catch (e2) { /* 무시 */ }
      });
      return;
    }

    /* 냉장고 화면 */
    if (!rEl || !rEl.contains(el)) return;
    if (act === 'tab') {
      st.tab = el.getAttribute('data-tab') === 'recipes' ? 'recipes' : 'items';
      st.limit = PAGE;
      paint(true);
      try { rEl.scrollTop = 0; } catch (e3) { /* 무시 */ }
      return;
    }
    if (act === 'zone') {
      var z = el.getAttribute('data-zone') || 'all';
      st.zone = (st.zone === z && z !== 'all') ? 'all' : z;
      renderItems();
      return;
    }
    if (act === 'card') {
      var cz = el.getAttribute('data-zone') || '';
      if (!cz) return;
      if (st.cards[cz]) delete st.cards[cz]; else st.cards[cz] = 1;
      renderItems();
      return;
    }
    if (act === 'rfilter') {
      var v = el.getAttribute('data-v') || 'all';
      st.rfilter = (st.rfilter === v && v !== 'all') ? 'all' : v;
      st.limit = PAGE;
      renderRecipes();
      return;
    }
    if (act === 'more') { st.limit += PAGE; renderRecipes(); return; }
    if (act === 'toggle') {
      var id = el.getAttribute('data-id') || '';
      if (st.open[id]) delete st.open[id]; else st.open[id] = 1;
      renderRecipes();
      return;
    }
    if (act === 'edit-item') { itemModal(el.getAttribute('data-id') || ''); return; }
    if (act === 'edit-recipe') { recipeModal(el.getAttribute('data-id') || ''); return; }
    if (act === 'add-item') { itemModal(''); return; }
    if (act === 'add-recipe') { recipeModal(''); return; }
    if (act === 'bulk') { bulkModal(); return; }
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.id !== 'fr-q') return;
    st.query = el.value;
    if (e.isComposing) return;
    st.limit = PAGE;
    renderRecipes();
  });
  document.addEventListener('compositionend', function (e) {
    var el = e.target;
    if (!el || el.id !== 'fr-q') return;
    st.query = el.value;
    renderRecipes();
  });

  /* 앱이 냉장고 탭으로 넘어올 때 — 이 기기 내용만 그려요 (Gist는 ↓ 내려받기에서만) */
  function open() {
    var el = root();
    if (!el) return;
    el.hidden = false;
    if (!st.loaded) {
      load().then(function () { paint(true); });
    } else {
      paint(true);
    }
  }

  window.kkFridge = {
    open: open,
    paint: paint,
    addRecipes: addRecipes,
    botReply: botReply,
    parseBulk: parseBulk,
    typedRecipes: typedRecipes,
    inferMethod: inferMethod,
    dedupeNow: dedupeNow,
    fillMethods: fillMethods,
    hasUnpushed: function () { return st.loaded && hasUnpushed(); },
    gistFiles: gistFiles,
    applyGistFiles: applyGistFiles,
    pushGist: pushGist,
    pullNow: pullNow,
    openItemQuick: openItemQuick,
    /* 시험용 */
    _state: function () { return st; },
    _load: load,
    _ui: { item: itemModal, recipe: recipeModal, bulk: bulkModal, parse: parseBulk }
  };
})();
