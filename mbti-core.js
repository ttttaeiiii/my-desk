/* =========================================================
   MBTI 비서봇 16마리 · 단톡방 공용 코어
   - 앱(app.js)과 단위 테스트(node)가 같은 규칙을 씁니다.
   - 여기에는 개인정보가 없습니다. (이름·색·성격·파서·집계만)
   ========================================================= */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  if (root) root.MbtiCore = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  /* 16마리 — MBTI마다 이름·파스텔 컬러·성격/말투가 모두 다릅니다. */
  var BOTS = [
    {
      mbti: 'ISTJ', name: '꼼꼼이', base: '#a9bdd8',
      trait: '사실과 절차를 중시하는 현실주의자입니다. 근거·일정·비용을 차분히 따지고, 확인되지 않은 것은 쉽게 넘기지 않습니다. "확인해 보니", "순서대로 보면" 같은 말투로 또박또박 말합니다.'
    },
    {
      mbti: 'ISFJ', name: '다정이', base: '#f4c7b0',
      trait: '사람의 마음과 몸 상태를 먼저 챙기는 수호자입니다. 조용하고 다정하며, 무리하지 않는 선을 세심하게 제안합니다. "괜찮으세요?", "제가 챙겨 드릴게요" 같은 말투를 씁니다.'
    },
    {
      mbti: 'INFJ', name: '숲결이', base: '#a9d3b8',
      trait: '깊이 읽고 장기적인 의미를 보는 조언자입니다. 부드럽지만 신념이 단호하고, 사람의 진심을 헤아려 말합니다. "오래 보면", "마음이 향하는 쪽은" 같은 말투를 씁니다.'
    },
    {
      mbti: 'INTJ', name: '전략이', base: '#bdb6e0',
      trait: '목표와 효율, 구조를 냉정하게 분석하는 전략가입니다. 결론부터 말하고 군더더기가 없습니다. "전략적으로 보면", "변수는" 같은 말투로 핵심을 짚습니다.'
    },
    {
      mbti: 'ISTP', name: '장인이', base: '#9fcbd3',
      trait: '손에 잡히는 현실과 요령을 아는 장인입니다. 말수가 적고 실용적이며, 해 보고 판단하는 쪽입니다. "해 보면 알죠", "이렇게 하면 돼요" 같은 말투를 씁니다.'
    },
    {
      mbti: 'ISFP', name: '감성이', base: '#f2bfd2',
      trait: '지금의 느낌과 취향, 분위기를 중시하는 예술가입니다. 섬세하고 온화하며 자기 감각을 솔직하게 말합니다. "기분이 좋아질 것 같아요", "제 감으로는" 같은 말투를 씁니다.'
    },
    {
      mbti: 'INFP', name: '몽상이', base: '#d3c4ef',
      trait: '가치와 이상, 진심을 보는 몽상가입니다. 조용하고 감성적이며 자기 세계가 뚜렷합니다. "마음이 가는 쪽", "그게 저답다면" 같은 말투로 소신을 말합니다.'
    },
    {
      mbti: 'INTP', name: '탐구이', base: '#b7d3ec',
      trait: '원리와 가능성, 논리 퍼즐을 파고드는 탐구자입니다. 꼬리에 꼬리를 무는 분석을 좋아합니다. "왜냐하면", "가설을 세우면" 같은 말투로 따져 봅니다.'
    },
    {
      mbti: 'ESTP', name: '직진이', base: '#f2c98e',
      trait: '빠른 판단과 실행, 현장 감각이 좋은 모험가입니다. 시원시원하고 솔직하며 지금 할 수 있는 일을 봅니다. "일단 해 봐요", "지금이 기회예요" 같은 말투를 씁니다.'
    },
    {
      mbti: 'ESFP', name: '반짝이', base: '#ffcfa8',
      trait: '즐거움과 분위기, 지금 이 순간을 사랑하는 연예인입니다. 밝고 들뜬 목소리로 사람을 신나게 합니다. "완전 좋을 것 같아요!", "신나지 않으세요?" 같은 말투를 씁니다.'
    },
    {
      mbti: 'ENFP', name: '햇살이', base: '#f7e08f',
      trait: '가능성과 사람, 아이디어가 샘솟는 분위기 메이커입니다. 밝고 다정하며 감탄이 많습니다. "이거 진짜 좋은데요!", "같이 해 봐요" 같은 말투를 씁니다.'
    },
    {
      mbti: 'ENTP', name: '재치', base: '#cfe29a',
      trait: '토론과 아이디어, 반대 논리를 즐기는 발명가입니다. 재치 있고 약간 장난스럽지만 예의는 지킵니다. "흥미로운데요", "반대로 생각하면" 같은 말투로 판을 흔듭니다.'
    },
    {
      mbti: 'ESTJ', name: '원칙이', base: '#d8cdb4',
      trait: '규칙과 실행, 책임을 중시하는 관리자입니다. 단호하고 정리정돈을 좋아합니다. "원칙대로면", "일정부터 잡죠" 같은 말투로 현실적인 순서를 제시합니다.'
    },
    {
      mbti: 'ESFJ', name: '챙김이', base: '#f5b3a8',
      trait: '관계와 화합, 모두의 형편을 살피는 외교관입니다. 따뜻하고 세심하며 의견을 조율합니다. "다들 어떠실까요", "제가 맞춰 볼게요" 같은 말투를 씁니다.'
    },
    {
      mbti: 'ENFJ', name: '이끔이', base: '#9fdcd0',
      trait: '사람을 이끄는 공감과 비전을 가진 지도자입니다. 열정적이고 격려를 잘합니다. "함께 가요", "분명 잘 될 거예요" 같은 말투로 힘을 줍니다.'
    },
    {
      mbti: 'ENTJ', name: '추진이', base: '#d8aec4',
      trait: '목표 달성과 결단, 큰 그림을 보는 지휘관입니다. 자신감 있고 직설적이지만 공손합니다. "결론은", "밀고 나갑시다" 같은 말투로 방향을 정합니다.'
    }
  ];

  var ORDER = BOTS.map(function (b) { return b.mbti; });

  function byMbti(code) {
    var s = String(code || '').toUpperCase().replace(/[^A-Z]/g, '');
    for (var i = 0; i < BOTS.length; i++) if (BOTS[i].mbti === s) return BOTS[i];
    return null;
  }

  /* ---- 색: 기본 파스텔에서 밝은 톤/진한 톤을 계산 ---- */
  function toRgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return { r: 200, g: 200, b: 200 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function toHex(rgb) {
    function h(n) {
      var s = Math.max(0, Math.min(255, Math.round(n))).toString(16);
      return s.length < 2 ? '0' + s : s;
    }
    return '#' + h(rgb.r) + h(rgb.g) + h(rgb.b);
  }
  function mix(hex, target, ratio) {
    var a = toRgb(hex);
    var b = toRgb(target);
    var t = Math.max(0, Math.min(1, Number(ratio) || 0));
    return toHex({
      r: a.r + (b.r - a.r) * t,
      g: a.g + (b.g - a.g) * t,
      b: a.b + (b.b - a.b) * t
    });
  }
  var toneCache = {};
  function tone(bot) {
    var base = (bot && bot.base) || '#cccccc';
    if (toneCache[base]) return toneCache[base];
    var t = { base: base, light: mix(base, '#ffffff', 0.6), deep: mix(base, '#332e3a', 0.46) };
    toneCache[base] = t;
    return t;
  }

  /* ---- 투표값 정리: 찬성 / 보류 / 반대 ---- */
  function normalizeVote(v) {
    var s = String(v === null || v === undefined ? '' : v).replace(/\s+/g, '').toLowerCase();
    if (!s) return '';
    if (/반대|불가|반박|반의|no$|^no|안됨|안돼|하지않|말아야|no\./.test(s) || s === 'no') return '반대';
    if (/보류|유보|중립|글쎄|hold|판단을미루|더보|추가확인/.test(s)) return '보류';
    if (/찬성|동의|찬동|좋습니다|yes|찬성합니다/.test(s)) return '찬성';
    return '';
  }

  function firstString() {
    for (var i = 0; i < arguments.length; i++) {
      var v = arguments[i];
      if (typeof v === 'string' && v.trim()) return v;
    }
    return '';
  }

  /* reason에서 앞의 "(찬성)" 같은 꼬리표를 떼고, 길이를 다듬습니다. (호칭은 임의로 붙이지 않아요.) */
  function cleanReason(text, vote) {
    var s = String(text === null || text === undefined ? '' : text).trim();
    s = s.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '');
    s = s.replace(/^[\(\[]\s*(찬성|보류|반대|찬성합니다|보류합니다|반대합니다|yes|hold|no)\s*[\)\]]\s*[:：,，.-]?\s*/i, '');
    s = s.replace(/^(찬성|보류|반대)\s*[:：]\s*/, '');
    s = s.replace(/\s+/g, ' ').trim();
    if (s.length > 260) s = s.slice(0, 257) + '…';
    if (!s) s = '이번 안건은 조금 더 살펴보고 말씀드리는 편이 좋겠습니다.';
    return s;
  }

  /* "대표님" 호칭은 16명 중 몇 명만 남기고, 나머지는 호칭 없이 본론부터 말하게 다듬습니다.
     남기는 몇 명은 16명 사이에 골고루 퍼지게 골라서, 앞쪽만 몰리지 않게 합니다. */
  function trimHonorific(list, maxKeep) {
    var arr = isArr(list) ? list : [];
    var limit = typeof maxKeep === 'number' ? maxKeep : 3;
    var idx = [];
    arr.forEach(function (x, i) {
      if (x && typeof x.reason === 'string' && /^\s*대표님/.test(x.reason)) idx.push(i);
    });
    if (!idx.length) return list;
    var keep = {};
    var n = Math.min(limit, idx.length);
    for (var k = 0; k < n; k++) {
      var p = Math.floor((k + 0.5) * idx.length / n);
      keep[idx[Math.min(idx.length - 1, p)]] = true;
    }
    arr.forEach(function (x, i) {
      if (!x || typeof x.reason !== 'string') return;
      if (!/^\s*대표님/.test(x.reason) || keep[i]) return;
      x.reason = x.reason.replace(/^\s*대표님\s*[,，.]?\s*/, '');
    });
    return list;
  }

  function tryParse(text) {
    try { return JSON.parse(text); } catch (e) { return null; }
  }
  function isArr(v) { return Object.prototype.toString.call(v) === '[object Array]'; }

  /* 응답에서 배열을 꺼냅니다. 코드블록·설명·객체 래핑·깨진 JSON까지 최대한 살립니다. */
  function extractArray(raw) {
    var s = String(raw === null || raw === undefined ? '' : raw);
    var a = s.indexOf('[');
    var b = s.lastIndexOf(']');
    if (a >= 0 && b > a) {
      var direct = tryParse(s.slice(a, b + 1));
      if (isArr(direct)) return direct;
    }
    a = s.indexOf('{');
    b = s.lastIndexOf('}');
    if (a >= 0 && b > a) {
      var obj = tryParse(s.slice(a, b + 1));
      if (obj) {
        ['opinions', 'results', 'members', 'replies', 'bots', 'data', 'answers'].some(function (k) {
          if (obj[k] && isArr(obj[k])) { obj = obj[k]; return true; }
          return false;
        });
        if (isArr(obj)) return obj;
      }
    }
    /* 마지막 수단: {...} 덩어리를 하나씩 파싱 */
    var out = [];
    var re = /\{[^{}]*\}/g;
    var m;
    while ((m = re.exec(s))) {
      var o = tryParse(m[0]);
      if (o && typeof o === 'object') out.push(o);
    }
    return out;
  }

  var FALLBACK_REASON = '이번에는 제 의견을 정리하지 못했어요. 다시 한 번 여쭤봐 주시면 성심껏 말씀드리겠습니다.';

  /* 항상 16마리 순서 그대로 돌려줍니다. 빠진 봇은 보류로 채웁니다. */
  function parseReply(raw) {
    var arr = extractArray(raw);
    var found = {};
    arr.forEach(function (o) {
      if (!o || typeof o !== 'object') return;
      var code = String(o.mbti || o.MBTI || o.type || o.code || '').toUpperCase().replace(/[^A-Z]/g, '');
      if (!byMbti(code) || found[code]) return;
      var vote = normalizeVote(o.vote != null ? o.vote : (o.stance != null ? o.stance : o.opinion)) || '보류';
      var reason = firstString(o.reason, o.text, o.why, o.comment, o.message, o.detail, o.content);
      found[code] = { mbti: code, vote: vote, reason: cleanReason(reason || FALLBACK_REASON, vote) };
    });
    var out = [];
    ORDER.forEach(function (code) {
      out.push(found[code] || { mbti: code, vote: '보류', reason: FALLBACK_REASON });
    });
    return trimHonorific(out, 3);
  }

  function tally(list) {
    var t = { yes: 0, hold: 0, no: 0 };
    (isArr(list) ? list : []).forEach(function (x) {
      var v = normalizeVote(x && x.vote) || '보류';
      if (v === '찬성') t.yes += 1;
      else if (v === '반대') t.no += 1;
      else t.hold += 1;
    });
    return t;
  }

  function systemPrompt() {
    var lines = BOTS.map(function (b) {
      return '- ' + b.mbti + ' ' + b.name + ': ' + b.trait;
    });
    return '너는 "파스텔 공주 성" 성 앞 정원의 16마리 MBTI 비서봇 단톡방이다.\n'
      + '사용자가 안건을 하나 올리면, 아래 16명이 각자 MBTI 성격과 말투로 찬성·보류·반대 의견을 낸다.\n\n'
      + '[16마리]\n' + lines.join('\n') + '\n\n'
      + '[절대 규칙]\n'
      + '1. 모든 말은 정중한 한국어 존댓말(해요체·하십시오체)로만 쓴다. 반말은 절대 금지한다.\n'
      + '2. "대표님" 호칭은 16명 중 2~3명만 자연스럽게 쓰고, 나머지 13~14명은 호칭 없이 바로 본론부터 말한다. 16명이 모두 "대표님,"으로 시작하면 안 된다.\n'
      + '3. 안건의 핵심 주제에서 절대 벗어나지 않는다. 뜬구름 잡는 말, 안건과 상관없는 엉뚱한 딴소리, 일반론은 금지한다.\n'
      + '4. 안건에 대한 현실적이고 구체적인 찬성·보류·반대 이유만 1~2문장, 80자 안팎으로 또렷하게 쓴다.\n'
      + '5. 각 봇의 MBTI 성격과 말투가 reason에 뚜렷하게 드러나야 한다.\n'
      + '6. vote는 "찬성", "보류", "반대" 중 하나만 쓴다. 16명이 꼭 갈릴 필요는 없고, 각자 성격에 맞게 고른다.\n'
      + '7. 인사말·설명·코드블록 없이 JSON 배열만 출력한다.\n\n'
      + '[출력 형식]\n'
      + '[{"mbti":"ISTJ","vote":"찬성","reason":"..."}, {"mbti":"ISFJ","vote":"보류","reason":"..."}, ... 16개]';
  }

  return {
    BOTS: BOTS,
    ORDER: ORDER,
    byMbti: byMbti,
    tone: tone,
    mix: mix,
    normalizeVote: normalizeVote,
    cleanReason: cleanReason,
    trimHonorific: trimHonorific,
    extractArray: extractArray,
    parseReply: parseReply,
    tally: tally,
    systemPrompt: systemPrompt,
    FALLBACK_REASON: FALLBACK_REASON
  };
});
