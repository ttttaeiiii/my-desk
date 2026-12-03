<!DOCTYPE html>
<html lang="ko" class="kk-locked">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>케로왕국</title>
<meta name="description" content="파스텔 별 방과 16마리 MBTI 비서봇이 있는 케로왕국">
<meta name="theme-color" content="#eaf7ff">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon.png">
<link rel="apple-touch-icon" href="icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="케로왕국">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<script>
  /* 첫 입장 잠금 — 비밀번호 원문 대신 salt를 붙인 SHA-256 값만 비교해요 */
  (function () {
    var H = '392758b8949d1677f5dbc8381a8493e2d895d8590d6c9c2c3d8a646c44d2c46e';
    var ok = false;
    try { ok = window.localStorage.getItem('kk-lock-v1') === H; } catch (e) { ok = false; }
    document.documentElement.className = ok ? 'kk-unlocked' : 'kk-locked';
  })();
</script>
<link rel="stylesheet" href="app.css?v=78">
</head>
<body data-view="home">

<!-- ============ 첫 입장 잠금 화면 ============ -->
<div class="kk-lock" id="kk-lock">
  <div class="kk-lock-card" id="kk-lock-card">
    <div class="kk-lock-badge" aria-hidden="true">🔒</div>
    <h1 class="kk-lock-title">케로왕국</h1>
    <p class="kk-lock-sub">처음 방문하신 기기예요 · 비밀번호를 입력해 주세요</p>
    <form class="kk-lock-form" id="kk-lock-form" autocomplete="off">
      <input class="kk-lock-input" id="kk-lock-input" type="password" inputmode="numeric"
             pattern="[0-9]*" maxlength="8" placeholder="비밀번호" aria-label="비밀번호"
             autocomplete="off" autocapitalize="off" spellcheck="false">
      <button class="kk-lock-btn" id="kk-lock-btn" type="submit">입장하기</button>
    </form>
    <p class="kk-lock-msg" id="kk-lock-msg" role="status" aria-live="polite"></p>
  </div>
</div>

<div class="app">

  <!-- ============ 입구: 연보라 하늘 · 초승달 · 아래 뭉게구름 ============ -->
  <section id="home" class="view home active">
    <div class="sky-art" aria-hidden="true">
      <div class="sky-grain"></div>
      <svg class="sky-moon" viewBox="0 0 120 120" focusable="false">
        <path d="M82.7 18.3A44 44 0 1 0 82.7 93.7A40 40 0 1 1 82.7 18.3Z"
              transform="rotate(-16 60 56)" fill="#fdf3d4" stroke="#4c4356"
              stroke-width="2.1" stroke-linejoin="round"/>
      </svg>
      <div class="sky-stars">
        <span class="sky-star st-1"></span>
        <span class="sky-star st-2"></span>
        <span class="sky-star st-3"></span>
        <span class="sky-star st-4"></span>
        <span class="sky-star st-5"></span>
        <span class="sky-star st-6"></span>
        <span class="sky-star st-7"></span>
        <span class="sky-star st-8"></span>
        <span class="sky-star st-9"></span>
        <span class="sky-star st-10"></span>
        <span class="sky-star st-11"></span>
        <span class="sky-star st-12"></span>
      </div>
      <svg class="sky-clouds" viewBox="0 0 1000 400" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id="skyCloudFill" x1="0" y1="80" x2="0" y2="400" gradientUnits="userSpaceOnUse">
            <stop offset="0" stop-color="#fffaf3"/>
            <stop offset=".46" stop-color="#fffcf8"/>
            <stop offset="1" stop-color="#ffffff"/>
          </linearGradient>
        </defs>
        <g fill="#4c4356" stroke="#4c4356" stroke-width="1.8" stroke-linejoin="round" opacity=".78"
           vector-effect="non-scaling-stroke">
          <circle cx="70" cy="250" r="95"/><circle cx="200" cy="238" r="88"/><circle cx="330" cy="262" r="86"/>
          <circle cx="430" cy="300" r="78"/><circle cx="520" cy="236" r="104"/><circle cx="650" cy="196" r="118"/>
          <circle cx="780" cy="222" r="104"/><circle cx="890" cy="262" r="90"/><circle cx="975" cy="300" r="80"/>
          <circle cx="160" cy="330" r="70"/>
          <rect x="-60" y="282" width="1120" height="160"/>
        </g>
        <g fill="url(#skyCloudFill)">
          <circle cx="70" cy="250" r="95"/><circle cx="200" cy="238" r="88"/><circle cx="330" cy="262" r="86"/>
          <circle cx="430" cy="300" r="78"/><circle cx="520" cy="236" r="104"/><circle cx="650" cy="196" r="118"/>
          <circle cx="780" cy="222" r="104"/><circle cx="890" cy="262" r="90"/><circle cx="975" cy="300" r="80"/>
          <circle cx="160" cy="330" r="70"/>
          <rect x="-60" y="282" width="1120" height="160"/>
        </g>
      </svg>
    </div>
    <div class="sky">
      <div class="sky-stage">
        <div class="world" id="world" role="group" aria-label="방 고르기">
          <div class="world-items" id="world-items"></div>
        <!-- 하늘을 둥둥 나는 케로 — 통통한 손그림 별 캐릭터 · 14가지 표정 · 말풍선 -->
        <div class="kero-stage sky-kero" id="kero-stage" data-mood="idle" role="button" tabindex="0"
             aria-label="케로 — 누르면 표정과 한 마디가 바뀌어요">
          <div class="kero-bubble" id="kero-bubble"><span id="kero-line">케로가 기다리고 있어요 🐾</span></div>
          <span class="kero-prop" aria-hidden="true"></span>
          <span class="kero-prop2" aria-hidden="true"></span>
          <svg class="kero" viewBox="0 0 120 132" role="img" aria-label="별 모양 강아지 케로">
            <defs>
              <linearGradient id="kStar" x1=".28" y1="0" x2=".72" y2="1">
                <stop offset="0" stop-color="#ffeacb"/>
                <stop offset=".44" stop-color="#f9d5a2"/>
                <stop offset="1" stop-color="#eab779"/>
              </linearGradient>
              <radialGradient id="kStarS" cx="50%" cy="88%" r="60%">
                <stop offset="0" stop-color="#b8895a" stop-opacity=".26"/>
                <stop offset="1" stop-color="#b8895a" stop-opacity="0"/>
              </radialGradient>
            </defs>

            <ellipse class="k-shadow" cx="60" cy="124" rx="30" ry="4.4" fill="#7a5a70" opacity="0"/>

            <g class="k-body">
              <path class="k-tail" d="M92 96c11-1 16-9 13-18" fill="none" stroke="#eab779" stroke-width="8.4" stroke-linecap="round"/>

              <g class="k-ears">
                <path class="k-ear k-ear-l" d="M41 43C34 36.5 28 27 31.4 21.2C35.6 14.2 43.4 20.6 47.6 30.8C49.1 34.6 47.4 39.2 44.2 41.4Z" fill="#f2c78d" stroke="#8f6a44" stroke-width="2.2" stroke-linejoin="round"/>
                <path class="k-ear k-ear-l k-ear-in" d="M42.6 39.4C37.4 34 33 27 35.4 22.8C38.4 17.6 43.9 22.6 46.9 31.2C47.9 34.2 46.6 37.6 44.2 39.4Z" fill="#f6c9bd"/>
                <path class="k-ear k-ear-r" d="M79 43C86 36.5 92 27 88.6 21.2C84.4 14.2 76.6 20.6 72.4 30.8C70.9 34.6 72.6 39.2 75.8 41.4Z" fill="#f2c78d" stroke="#8f6a44" stroke-width="2.2" stroke-linejoin="round"/>
                <path class="k-ear k-ear-r k-ear-in" d="M77.4 39.4C82.6 34 87 27 84.6 22.8C81.6 17.6 76.1 22.6 73.1 31.2C72.1 34.2 73.4 37.6 75.8 39.4Z" fill="#f6c9bd"/>
              </g>

              <g transform="translate(2 12) scale(0.96) rotate(-4 60 61)">
                <path d="M67.3 20.3L77.8 36.6C78.4 37.5 79.9 38.8 81.0 39.3L98.1 46.8C101.7 48.4 102.7 52.6 100.3 55.6L88.7 70.3C88.0 71.2 87.3 73.1 87.2 74.2L85.7 93.8C85.4 97.6 81.8 99.9 78.2 98.5L60.0 91.2C58.9 90.8 56.9 90.6 55.8 90.9L37.7 94.7C33.9 95.5 30.6 92.7 30.7 88.8L31.3 70.3C31.3 69.2 30.8 67.2 30.2 66.3L20.1 49.6C18.1 46.4 19.7 42.4 23.4 41.5L42.2 36.5C43.3 36.2 45.1 35.2 45.8 34.3L58.4 19.7C61.0 16.8 65.2 17.1 67.3 20.3Z" fill="url(#kStar)"/>
                <path d="M67.3 20.3L77.8 36.6C78.4 37.5 79.9 38.8 81.0 39.3L98.1 46.8C101.7 48.4 102.7 52.6 100.3 55.6L88.7 70.3C88.0 71.2 87.3 73.1 87.2 74.2L85.7 93.8C85.4 97.6 81.8 99.9 78.2 98.5L60.0 91.2C58.9 90.8 56.9 90.6 55.8 90.9L37.7 94.7C33.9 95.5 30.6 92.7 30.7 88.8L31.3 70.3C31.3 69.2 30.8 67.2 30.2 66.3L20.1 49.6C18.1 46.4 19.7 42.4 23.4 41.5L42.2 36.5C43.3 36.2 45.1 35.2 45.8 34.3L58.4 19.7C61.0 16.8 65.2 17.1 67.3 20.3Z" fill="url(#kStarS)"/>
                <path d="M67.3 20.3L77.8 36.6C78.4 37.5 79.9 38.8 81.0 39.3L98.1 46.8C101.7 48.4 102.7 52.6 100.3 55.6L88.7 70.3C88.0 71.2 87.3 73.1 87.2 74.2L85.7 93.8C85.4 97.6 81.8 99.9 78.2 98.5L60.0 91.2C58.9 90.8 56.9 90.6 55.8 90.9L37.7 94.7C33.9 95.5 30.6 92.7 30.7 88.8L31.3 70.3C31.3 69.2 30.8 67.2 30.2 66.3L20.1 49.6C18.1 46.4 19.7 42.4 23.4 41.5L42.2 36.5C43.3 36.2 45.1 35.2 45.8 34.3L58.4 19.7C61.0 16.8 65.2 17.1 67.3 20.3Z" fill="none" stroke="#8f6a44" stroke-width="2.6" stroke-linejoin="round"/>
                <path d="M49.8 41.9L59.3 27.6L60.2 26.9L61.1 26.5L62.1 26.3L63.1 26.4L64.0 26.8L64.9 27.5L65.6 28.4L72.7 43.5" fill="none" stroke="#fff7e6" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" opacity=".62"/>
              </g>

              <ellipse class="k-paw k-paw-l" cx="42" cy="103" rx="6.2" ry="4.2" fill="#fdeed6" stroke="#c79b62" stroke-width="1.3"/>
              <ellipse class="k-paw k-paw-r" cx="78" cy="103" rx="6.2" ry="4.2" fill="#fdeed6" stroke="#c79b62" stroke-width="1.3"/>

              <g class="k-head">
                <ellipse class="k-blush" cx="34" cy="73" rx="6.4" ry="4" fill="#ffb3c0" opacity=".5"/>
                <ellipse class="k-blush" cx="86" cy="73" rx="6.4" ry="4" fill="#ffb3c0" opacity=".5"/>
                <ellipse class="k-muzzle" cx="60" cy="82" rx="14.4" ry="9.6" fill="#fff6e8"/>

                <path class="k-brow brow-l" d="M41 56.5c3.4-2.6 7-3 10.6-1.4" fill="none" stroke="#a9793f" stroke-width="2" stroke-linecap="round"/>
                <path class="k-brow brow-r" d="M79 56.5c-3.4-2.6-7-3-10.6-1.4" fill="none" stroke="#a9793f" stroke-width="2" stroke-linecap="round"/>

                <g class="k-eyes">
                  <g class="k-eye k-eye-l">
                    <circle class="e-open" cx="47" cy="65" r="5.4" fill="#3b2f2b"/>
                    <circle class="e-shine" cx="45.3" cy="63.2" r="1.7" fill="#fff"/>
                    <path class="e-shut" d="M41.6 66Q47 61.4 52.4 66" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <path class="e-happy" d="M41.6 67.5Q47 60.4 52.4 67.5" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <circle class="e-wide" cx="47" cy="65" r="7" fill="#fff" stroke="#3b2f2b" stroke-width="2.1"/>
                    <circle class="e-pupil" cx="47" cy="65.4" r="2.8" fill="#3b2f2b"/>
                  </g>
                  <g class="k-eye k-eye-r">
                    <circle class="e-open" cx="73" cy="65" r="5.4" fill="#3b2f2b"/>
                    <circle class="e-shine" cx="71.3" cy="63.2" r="1.7" fill="#fff"/>
                    <path class="e-shut" d="M67.6 66Q73 61.4 78.4 66" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <path class="e-happy" d="M67.6 67.5Q73 60.4 78.4 67.5" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <circle class="e-wide" cx="73" cy="65" r="7" fill="#fff" stroke="#3b2f2b" stroke-width="2.1"/>
                    <circle class="e-pupil" cx="73" cy="65.4" r="2.8" fill="#3b2f2b"/>
                  </g>
                </g>

                <ellipse class="k-nose" cx="60" cy="78.4" rx="5.4" ry="4.1" fill="#4a3a33"/>
                <ellipse class="k-nose-shine" cx="58.3" cy="77" rx="1.6" ry="1.2" fill="#fff" opacity=".8"/>

                <g class="k-mouths">
                  <path class="m-smile" d="M52 86Q60 93 68 86" fill="none" stroke="#8a5c4a" stroke-width="2.4" stroke-linecap="round"/>
                  <path class="m-flat" d="M53.5 88.8h13" fill="none" stroke="#8a5c4a" stroke-width="2.4" stroke-linecap="round"/>
                  <path class="m-frown" d="M52 91Q60 84.8 68 91" fill="none" stroke="#8a5c4a" stroke-width="2.4" stroke-linecap="round"/>
                  <path class="m-wavy" d="M52.5 88.8q3.8-3.2 7.5 0t7.5 0" fill="none" stroke="#8a5c4a" stroke-width="2.2" stroke-linecap="round"/>
                  <g class="m-open">
                    <ellipse cx="60" cy="89" rx="6.4" ry="5.1" fill="#8c4a48"/>
                    <ellipse cx="60" cy="91.7" rx="3.3" ry="2" fill="#ff9fb0"/>
                  </g>
                </g>

                <path class="k-tear" d="M38 69c2.2 3.4 3.4 5.4 0 7.4-3.4-2-2.2-4 0-7.4z" fill="#8fd0f0" opacity="0"/>
              </g>
            </g>
          </svg>
        </div>

        <!-- 케로의 동생 베로 — 하얀 별 캐릭터, 누르면 오늘의 브리핑 -->
        <div class="kero-stage vero-stage sky-vero" id="vero-stage" data-mood="idle" role="button" tabindex="0"
             aria-label="베로 — 누르면 베로의 비서실이 열려요">
          <span class="kero-prop" aria-hidden="true"></span>
          <span class="kero-prop2" aria-hidden="true"></span>
          <svg class="kero vero" viewBox="0 0 120 132" role="img" aria-label="별 모양 말티즈 베로">
            <defs>
              <linearGradient id="vStar" x1=".28" y1="0" x2=".72" y2="1">
                <stop offset="0" stop-color="#ffffff"/>
                <stop offset=".46" stop-color="#fdfbff"/>
                <stop offset="1" stop-color="#eee8f6"/>
              </linearGradient>
              <radialGradient id="vStarS" cx="50%" cy="88%" r="60%">
                <stop offset="0" stop-color="#a99fb8" stop-opacity=".22"/>
                <stop offset="1" stop-color="#a99fb8" stop-opacity="0"/>
              </radialGradient>
            </defs>

            <ellipse class="k-shadow" cx="60" cy="124" rx="30" ry="4.4" fill="#7a5a70" opacity="0"/>

            <g class="k-body">
              <path class="k-tail" d="M92 96c11-1 16-9 13-18" fill="none" stroke="#f1ecf6" stroke-width="8.4" stroke-linecap="round"/>

              <g class="k-ears">
                <path class="k-ear k-ear-l" d="M31 46C20 47 10 57 8 69C6.6 79 11 87 17 84C23 81 21 73 22 65C23 57 26 50 31 47Z" fill="#ffffff" stroke="#998db0" stroke-width="2.1" stroke-linejoin="round"/>
                <path class="k-ear k-ear-l k-ear-in" d="M29 55C22 58 16 65 15 73C14 79 17 83 20 80C22 78 20 72 21 66C22 60 25 56 29 54Z" fill="#f9d7de" opacity=".92"/>
                <path class="k-ear k-ear-r" d="M89 46C100 47 110 57 112 69C113.4 79 109 87 103 84C97 81 99 73 98 65C97 57 94 50 89 47Z" fill="#ffffff" stroke="#998db0" stroke-width="2.1" stroke-linejoin="round"/>
                <path class="k-ear k-ear-r k-ear-in" d="M91 55C98 58 104 65 105 73C106 79 103 83 100 80C98 78 100 72 99 66C98 60 95 56 91 54Z" fill="#f9d7de" opacity=".92"/>
              </g>

              <g transform="translate(2 12) scale(0.96) rotate(-4 60 61)">
                <path d="M67.3 20.3L77.8 36.6C78.4 37.5 79.9 38.8 81.0 39.3L98.1 46.8C101.7 48.4 102.7 52.6 100.3 55.6L88.7 70.3C88.0 71.2 87.3 73.1 87.2 74.2L85.7 93.8C85.4 97.6 81.8 99.9 78.2 98.5L60.0 91.2C58.9 90.8 56.9 90.6 55.8 90.9L37.7 94.7C33.9 95.5 30.6 92.7 30.7 88.8L31.3 70.3C31.3 69.2 30.8 67.2 30.2 66.3L20.1 49.6C18.1 46.4 19.7 42.4 23.4 41.5L42.2 36.5C43.3 36.2 45.1 35.2 45.8 34.3L58.4 19.7C61.0 16.8 65.2 17.1 67.3 20.3Z" fill="url(#vStar)"/>
                <path d="M67.3 20.3L77.8 36.6C78.4 37.5 79.9 38.8 81.0 39.3L98.1 46.8C101.7 48.4 102.7 52.6 100.3 55.6L88.7 70.3C88.0 71.2 87.3 73.1 87.2 74.2L85.7 93.8C85.4 97.6 81.8 99.9 78.2 98.5L60.0 91.2C58.9 90.8 56.9 90.6 55.8 90.9L37.7 94.7C33.9 95.5 30.6 92.7 30.7 88.8L31.3 70.3C31.3 69.2 30.8 67.2 30.2 66.3L20.1 49.6C18.1 46.4 19.7 42.4 23.4 41.5L42.2 36.5C43.3 36.2 45.1 35.2 45.8 34.3L58.4 19.7C61.0 16.8 65.2 17.1 67.3 20.3Z" fill="url(#vStarS)"/>
                <path d="M67.3 20.3L77.8 36.6C78.4 37.5 79.9 38.8 81.0 39.3L98.1 46.8C101.7 48.4 102.7 52.6 100.3 55.6L88.7 70.3C88.0 71.2 87.3 73.1 87.2 74.2L85.7 93.8C85.4 97.6 81.8 99.9 78.2 98.5L60.0 91.2C58.9 90.8 56.9 90.6 55.8 90.9L37.7 94.7C33.9 95.5 30.6 92.7 30.7 88.8L31.3 70.3C31.3 69.2 30.8 67.2 30.2 66.3L20.1 49.6C18.1 46.4 19.7 42.4 23.4 41.5L42.2 36.5C43.3 36.2 45.1 35.2 45.8 34.3L58.4 19.7C61.0 16.8 65.2 17.1 67.3 20.3Z" fill="none" stroke="#998db0" stroke-width="2.6" stroke-linejoin="round"/>
                <path d="M49.8 41.9L59.3 27.6L60.2 26.9L61.1 26.5L62.1 26.3L63.1 26.4L64.0 26.8L64.9 27.5L65.6 28.4L72.7 43.5" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>
              </g>

              <!-- 베로는 말티즈 — 양옆으로 자연스럽게 접혀 내려온 귀 + 볼 옆까지 풍성한 단발머리 털 -->
              <g class="k-hair">
                <path d="M60 31C39 31 25 45 25 66C25 78 26 88 29 94C31 99 38 99 37 92C35 84 34 76 34 68C34 55 45 46 60 46C75 46 86 55 86 68C86 76 85 84 83 92C82 99 89 99 91 94C94 88 95 78 95 66C95 45 81 31 60 31Z" fill="#ffffff" stroke="#dcd2e8" stroke-width="1.7" stroke-linejoin="round"/>
                <path d="M28 80C25.5 85 26 90 29 94" fill="none" stroke="#cfc4d9" stroke-width="1.3" stroke-linecap="round"/>
                <path d="M92 80C94.5 85 94 90 91 94" fill="none" stroke="#cfc4d9" stroke-width="1.3" stroke-linecap="round"/>
                <path d="M26 62C24 56 26 48 32 42" fill="none" stroke="#efe9f5" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M94 62C96 56 94 48 88 42" fill="none" stroke="#efe9f5" stroke-width="2.2" stroke-linecap="round"/>
              </g>

              <ellipse class="k-paw k-paw-l" cx="42" cy="103" rx="6.2" ry="4.2" fill="#ffffff" stroke="#b3a9c2" stroke-width="1.3"/>
              <ellipse class="k-paw k-paw-r" cx="78" cy="103" rx="6.2" ry="4.2" fill="#ffffff" stroke="#b3a9c2" stroke-width="1.3"/>

              <g class="k-head">
                <ellipse class="k-blush" cx="34" cy="73" rx="6.2" ry="3.9" fill="#ffb3c0" opacity=".55"/>
                <ellipse class="k-blush" cx="86" cy="73" rx="6.2" ry="3.9" fill="#ffb3c0" opacity=".55"/>
                <ellipse class="k-muzzle" cx="60" cy="82" rx="14" ry="9.4" fill="#ffffff"/>

                <path class="k-brow brow-l" d="M41 56.5c3.4-2.6 7-3 10.6-1.4" fill="none" stroke="#c9bcc8" stroke-width="2" stroke-linecap="round"/>
                <path class="k-brow brow-r" d="M79 56.5c-3.4-2.6-7-3-10.6-1.4" fill="none" stroke="#c9bcc8" stroke-width="2" stroke-linecap="round"/>

                <g class="k-eyes">
                  <g class="k-eye k-eye-l">
                    <circle class="e-open" cx="47" cy="65" r="5.4" fill="#3b2f2b"/>
                    <circle class="e-shine" cx="45.3" cy="63.2" r="1.7" fill="#fff"/>
                    <path class="e-shut" d="M41.6 66Q47 61.4 52.4 66" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <path class="e-happy" d="M41.6 67.5Q47 60.4 52.4 67.5" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <circle class="e-wide" cx="47" cy="65" r="7" fill="#fff" stroke="#3b2f2b" stroke-width="2.1"/>
                    <circle class="e-pupil" cx="47" cy="65.4" r="2.8" fill="#3b2f2b"/>
                  </g>
                  <g class="k-eye k-eye-r">
                    <circle class="e-open" cx="73" cy="65" r="5.4" fill="#3b2f2b"/>
                    <circle class="e-shine" cx="71.3" cy="63.2" r="1.7" fill="#fff"/>
                    <path class="e-shut" d="M67.6 66Q73 61.4 78.4 66" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <path class="e-happy" d="M67.6 67.5Q73 60.4 78.4 67.5" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <circle class="e-wide" cx="73" cy="65" r="7" fill="#fff" stroke="#3b2f2b" stroke-width="2.1"/>
                    <circle class="e-pupil" cx="73" cy="65.4" r="2.8" fill="#3b2f2b"/>
                  </g>
                </g>

                <ellipse class="k-nose" cx="60" cy="78.2" rx="5.2" ry="4" fill="#4a3a33"/>
                <ellipse class="k-nose-shine" cx="58.4" cy="76.8" rx="1.5" ry="1.1" fill="#fff" opacity=".85"/>

                <g class="k-mouths">
                  <path class="m-smile" d="M52 86Q60 93 68 86" fill="none" stroke="#8a5c4a" stroke-width="2.4" stroke-linecap="round"/>
                  <path class="m-flat" d="M53.5 88.8h13" fill="none" stroke="#8a5c4a" stroke-width="2.4" stroke-linecap="round"/>
                  <path class="m-frown" d="M52 91Q60 84.8 68 91" fill="none" stroke="#8a5c4a" stroke-width="2.4" stroke-linecap="round"/>
                  <path class="m-wavy" d="M52.5 88.8q3.8-3.2 7.5 0t7.5 0" fill="none" stroke="#8a5c4a" stroke-width="2.2" stroke-linecap="round"/>
                  <g class="m-open">
                    <ellipse cx="60" cy="89" rx="6.2" ry="5" fill="#8c4a48"/>
                    <ellipse cx="60" cy="91.6" rx="3.2" ry="1.9" fill="#ff9fb0"/>
                  </g>
                </g>

                <path class="k-tear" d="M38 69c2.2 3.4 3.4 5.4 0 7.4-3.4-2-2.2-4 0-7.4z" fill="#8fd0f0" opacity="0"/>

                <g class="k-bow" transform="translate(57 25) rotate(-10)">
                  <path d="M0 0c-5.4-5.2-12.6-6.2-13.6-.9s8.2 6.2 13.6.9z" fill="#ffb3c9" stroke="#c97e99" stroke-width="1.6" stroke-linejoin="round"/>
                  <path d="M0 0c5.4-5.2 12.6-6.2 13.6-.9s-8.2 6.2-13.6.9z" fill="#ffb3c9" stroke="#c97e99" stroke-width="1.6" stroke-linejoin="round"/>
                  <circle r="2.6" fill="#ff8fb0" stroke="#c97e99" stroke-width="1.4"/>
                </g>
              </g>
            </g>
          </svg>
        </div>

        <!-- 땅콩 — 옅은 크림베지 단모 치와와 별. 무지개다리를 건넌 아이, 누르면 댕댕이수첩 -->
        <div class="kero-stage peanut-stage sky-peanut" id="peanut-stage" role="button" tabindex="0"
             aria-label="땅콩 — 누르면 댕댕이수첩이 열려요">
          <svg class="kero peanut" viewBox="0 0 120 132" role="img" aria-label="별 모양 단모 치와와 땅콩">
            <defs>
              <linearGradient id="pStar" x1=".28" y1="0" x2=".72" y2="1">
                <stop offset="0" stop-color="#fffaf0"/>
                <stop offset=".46" stop-color="#f7e9d2"/>
                <stop offset="1" stop-color="#e9d5b4"/>
              </linearGradient>
              <radialGradient id="pStarS" cx="50%" cy="88%" r="60%">
                <stop offset="0" stop-color="#c0a077" stop-opacity=".24"/>
                <stop offset="1" stop-color="#c0a077" stop-opacity="0"/>
              </radialGradient>
            </defs>

            <ellipse class="k-shadow" cx="60" cy="124" rx="30" ry="4.4" fill="#7a5a70" opacity="0"/>

            <g class="k-body">
              <path class="k-tail" d="M92 96c11-1 16-9 13-18" fill="none" stroke="#efddc2" stroke-width="8.4" stroke-linecap="round"/>

              <g class="k-ears">
                <path class="k-ear k-ear-l" d="M49 54C40 42 28 18 23.6 5.6C22.4 2.2 27.4 -0.6 30.4 2.2C39.6 11 51.6 32 55 44.4C56.4 50.6 52.6 55.6 49 54Z" fill="#f9edda" stroke="#c39f6e" stroke-width="2.2" stroke-linejoin="round"/>
                <path class="k-ear k-ear-l k-ear-in" d="M47.6 47.6C40.6 37 32 20.6 29.4 11.4C28.8 9.2 31.4 8 33.4 10.4C39.6 17.8 47.6 34.2 50.4 43.4C51.4 47.2 49.8 49.6 47.6 47.6Z" fill="#f5bfb2" opacity=".95"/>
                <path class="k-ear k-ear-r" d="M71 54C80 42 92 18 96.4 5.6C97.6 2.2 92.6 -0.6 89.6 2.2C80.4 11 68.4 32 65 44.4C63.6 50.6 67.4 55.6 71 54Z" fill="#f9edda" stroke="#c39f6e" stroke-width="2.2" stroke-linejoin="round"/>
                <path class="k-ear k-ear-r k-ear-in" d="M72.4 47.6C79.4 37 88 20.6 90.6 11.4C91.2 9.2 88.6 8 86.6 10.4C80.4 17.8 72.4 34.2 69.6 43.4C68.6 47.2 70.2 49.6 72.4 47.6Z" fill="#f5bfb2" opacity=".95"/>
              </g>

              <g transform="translate(2 12) scale(0.96) rotate(-4 60 61)">
                <path d="M67.3 20.3L77.8 36.6C78.4 37.5 79.9 38.8 81.0 39.3L98.1 46.8C101.7 48.4 102.7 52.6 100.3 55.6L88.7 70.3C88.0 71.2 87.3 73.1 87.2 74.2L85.7 93.8C85.4 97.6 81.8 99.9 78.2 98.5L60.0 91.2C58.9 90.8 56.9 90.6 55.8 90.9L37.7 94.7C33.9 95.5 30.6 92.7 30.7 88.8L31.3 70.3C31.3 69.2 30.8 67.2 30.2 66.3L20.1 49.6C18.1 46.4 19.7 42.4 23.4 41.5L42.2 36.5C43.3 36.2 45.1 35.2 45.8 34.3L58.4 19.7C61.0 16.8 65.2 17.1 67.3 20.3Z" fill="url(#pStar)"/>
                <path d="M67.3 20.3L77.8 36.6C78.4 37.5 79.9 38.8 81.0 39.3L98.1 46.8C101.7 48.4 102.7 52.6 100.3 55.6L88.7 70.3C88.0 71.2 87.3 73.1 87.2 74.2L85.7 93.8C85.4 97.6 81.8 99.9 78.2 98.5L60.0 91.2C58.9 90.8 56.9 90.6 55.8 90.9L37.7 94.7C33.9 95.5 30.6 92.7 30.7 88.8L31.3 70.3C31.3 69.2 30.8 67.2 30.2 66.3L20.1 49.6C18.1 46.4 19.7 42.4 23.4 41.5L42.2 36.5C43.3 36.2 45.1 35.2 45.8 34.3L58.4 19.7C61.0 16.8 65.2 17.1 67.3 20.3Z" fill="url(#pStarS)"/>
                <path d="M67.3 20.3L77.8 36.6C78.4 37.5 79.9 38.8 81.0 39.3L98.1 46.8C101.7 48.4 102.7 52.6 100.3 55.6L88.7 70.3C88.0 71.2 87.3 73.1 87.2 74.2L85.7 93.8C85.4 97.6 81.8 99.9 78.2 98.5L60.0 91.2C58.9 90.8 56.9 90.6 55.8 90.9L37.7 94.7C33.9 95.5 30.6 92.7 30.7 88.8L31.3 70.3C31.3 69.2 30.8 67.2 30.2 66.3L20.1 49.6C18.1 46.4 19.7 42.4 23.4 41.5L42.2 36.5C43.3 36.2 45.1 35.2 45.8 34.3L58.4 19.7C61.0 16.8 65.2 17.1 67.3 20.3Z" fill="none" stroke="#c9a878" stroke-width="2.6" stroke-linejoin="round"/>
                <path d="M49.8 41.9L59.3 27.6L60.2 26.9L61.1 26.5L62.1 26.3L63.1 26.4L64.0 26.8L64.9 27.5L65.6 28.4L72.7 43.5" fill="none" stroke="#fffdf7" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" opacity=".7"/>
              </g>

              <ellipse class="k-paw k-paw-l" cx="42" cy="103" rx="6.2" ry="4.2" fill="#fdf6e9" stroke="#d7bb92" stroke-width="1.3"/>
              <ellipse class="k-paw k-paw-r" cx="78" cy="103" rx="6.2" ry="4.2" fill="#fdf6e9" stroke="#d7bb92" stroke-width="1.3"/>

              <g class="k-head">
                <ellipse class="k-blush" cx="35" cy="74" rx="6.6" ry="4.1" fill="#ffb3c0" opacity=".48"/>
                <ellipse class="k-blush" cx="85" cy="74" rx="6.6" ry="4.1" fill="#ffb3c0" opacity=".48"/>
                <ellipse class="k-muzzle" cx="60" cy="83" rx="12.4" ry="8.6" fill="#fffaf0"/>

                <path class="k-brow brow-l" d="M42 57.5c3.2-2.4 6.6-2.8 10-1.3" fill="none" stroke="#c2a274" stroke-width="1.9" stroke-linecap="round"/>
                <path class="k-brow brow-r" d="M78 57.5c-3.2-2.4-6.6-2.8-10-1.3" fill="none" stroke="#c2a274" stroke-width="1.9" stroke-linecap="round"/>

                <g class="k-eyes">
                  <g class="k-eye k-eye-l">
                    <circle class="e-open" cx="47" cy="66" r="7.6" fill="#3b2f2b"/>
                    <circle class="e-shine" cx="44.6" cy="63.2" r="2.4" fill="#fff"/>
                    <path class="e-shut" d="M41 67Q47 62.2 53 67" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <path class="e-happy" d="M41 68.5Q47 61.4 53 68.5" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <circle class="e-wide" cx="47" cy="66" r="9" fill="#fff" stroke="#3b2f2b" stroke-width="2.3"/>
                    <circle class="e-pupil" cx="47" cy="66.4" r="3.7" fill="#3b2f2b"/>
                  </g>
                  <g class="k-eye k-eye-r">
                    <circle class="e-open" cx="73" cy="66" r="7.6" fill="#3b2f2b"/>
                    <circle class="e-shine" cx="70.6" cy="63.2" r="2.4" fill="#fff"/>
                    <path class="e-shut" d="M67 67Q73 62.2 79 67" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <path class="e-happy" d="M67 68.5Q73 61.4 79 68.5" fill="none" stroke="#3b2f2b" stroke-width="2.8" stroke-linecap="round"/>
                    <circle class="e-wide" cx="73" cy="66" r="9" fill="#fff" stroke="#3b2f2b" stroke-width="2.3"/>
                    <circle class="e-pupil" cx="73" cy="66.4" r="3.7" fill="#3b2f2b"/>
                  </g>
                </g>

                <ellipse class="k-nose" cx="60" cy="80" rx="4.8" ry="3.6" fill="#4a3a33"/>
                <ellipse class="k-nose-shine" cx="58.6" cy="78.8" rx="1.4" ry="1.1" fill="#fff" opacity=".85"/>

                <g class="k-mouths">
                  <path class="m-smile" d="M53 87Q60 93.6 67 87" fill="none" stroke="#8a5c4a" stroke-width="2.4" stroke-linecap="round"/>
                  <path class="m-flat" d="M54 89.6h12" fill="none" stroke="#8a5c4a" stroke-width="2.4" stroke-linecap="round"/>
                  <path class="m-frown" d="M53 91Q60 85.6 67 91" fill="none" stroke="#8a5c4a" stroke-width="2.4" stroke-linecap="round"/>
                  <path class="m-wavy" d="M53 89.4q3.5-3 7 0t7 0" fill="none" stroke="#8a5c4a" stroke-width="2.2" stroke-linecap="round"/>
                  <g class="m-open">
                    <ellipse cx="60" cy="89.6" rx="5.8" ry="4.6" fill="#8c4a48"/>
                    <ellipse cx="60" cy="91.9" rx="3" ry="1.8" fill="#ff9fb0"/>
                  </g>
                </g>

                <path class="k-tear" d="M38 69c2.2 3.4 3.4 5.4 0 7.4-3.4-2-2.2-4 0-7.4z" fill="#8fd0f0" opacity="0"/>
              </g>
            </g>
          </svg>
        </div>

        <div class="diy-home-bar" id="diy-home-bar" hidden>
          <button type="button" class="diy-fab" data-act="diy-add-room">＋ 방</button>
          <button type="button" class="diy-fab" id="diy-restore-rooms" data-act="diy-hidden-rooms" style="display:none">되살리기</button>
          <button type="button" class="diy-fab diy-save" data-act="diy-save-main">저장</button>
          <button type="button" class="diy-fab" data-act="diy-reset-main">리셋</button>
          <button type="button" class="diy-fab diy-done" data-act="diy-done-main">완료</button>
        </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ============ 1번 방: 분홍 DAILY ============ -->
  <section id="room-1" class="view room" data-theme="pink">
    <header class="room-head">
      <button class="back" data-act="nav" data-to="home" aria-label="하늘 입구로 돌아가기">&#8592;</button>
      <div class="rh-text">
        <h1>DAILY</h1>
      </div>
      <span class="rh-tools" data-room-tools="1"></span>
    </header>
    <div class="room-body">
      <div id="room-1-body"></div>
    </div>
  </section>

  <!-- ============ 2번 방: 노란 BEAUTY ============ -->
  <section id="room-2" class="view room" data-theme="yellow">
    <header class="room-head">
      <button class="back" data-act="nav" data-to="home" aria-label="하늘 입구로 돌아가기">&#8592;</button>
      <div class="rh-text">
        <h1>BEAUTY</h1>
      </div>
      <span class="rh-tools" data-room-tools="2"></span>
    </header>
    <div class="room-body">
      <div id="room-2-body"></div>
    </div>
  </section>

  <!-- ============ 3번 방: 연두 WORK ============ -->
  <section id="room-3" class="view room" data-theme="green">
    <header class="room-head">
      <button class="back" data-act="nav" data-to="home" aria-label="하늘 입구로 돌아가기">&#8592;</button>
      <div class="rh-text">
        <h1>WORK</h1>
      </div>
      <span class="rh-tools" data-room-tools="3"></span>
    </header>
    <div class="room-body">
      <div id="room-3-body"></div>
    </div>
  </section>

  <!-- ============ 4번 방: 하늘 WOW ============ -->
  <section id="room-4" class="view room" data-theme="sky">
    <header class="room-head">
      <button class="back" data-act="nav" data-to="home" aria-label="하늘 입구로 돌아가기">&#8592;</button>
      <div class="rh-text">
        <h1>WOW</h1>
      </div>
      <span class="rh-tools" data-room-tools="4"></span>
    </header>
    <div class="room-body">
      <div id="room-4-body"></div>
    </div>
  </section>

  <!-- ============ 5번 방: 보라 NEW ============ -->
  <section id="room-5" class="view room" data-theme="purple">
    <header class="room-head">
      <button class="back" data-act="nav" data-to="home" aria-label="하늘 입구로 돌아가기">&#8592;</button>
      <div class="rh-text">
        <h1>NEW</h1>
      </div>
      <span class="rh-tools" data-room-tools="5"></span>
    </header>
    <div class="room-body">
      <div id="room-5-body"></div>
    </div>
  </section>

  <!-- ============ 7번 방: 빈 방 ============ -->
  <section id="room-7" class="view room" data-theme="green">
    <header class="room-head">
      <button class="back" data-act="nav" data-to="home" aria-label="하늘 입구로 돌아가기">&#8592;</button>
      <div class="rh-text">
        <h1>빈 방</h1>
      </div>
      <span class="rh-tools" data-room-tools="7"></span>
    </header>
    <div class="room-body">
      <div id="room-7-body"></div>
    </div>
  </section>

  <!-- ============ 8번 방: 가계부 ============ -->
  <section id="room-8" class="view room" data-theme="orange">
    <header class="room-head">
      <button class="back" data-act="nav" data-to="home" aria-label="하늘 입구로 돌아가기">&#8592;</button>
      <div class="rh-text">
        <h1>가계부</h1>
      </div>
      <span class="rh-tools" data-room-tools="8"></span>
    </header>
    <div class="room-body">
      <div id="room-8-body"></div>
    </div>
  </section>

  <!-- ============ 내가 만든 방 (커스텀) ============ -->
  <section id="room-custom" class="view room" data-theme="purple">
    <header class="room-head">
      <button class="back" data-act="nav" data-to="home" aria-label="하늘 입구로 돌아가기">&#8592;</button>
      <div class="rh-text">
        <h1 id="room-custom-title">새 방</h1>
      </div>
      <span class="rh-tools" data-room-tools="custom"></span>
    </header>
    <div class="room-body">
      <div id="room-custom-body"></div>
    </div>
  </section>

</div>

<!-- ============ 달력 날짜 창모드 ============ -->
<div id="day-sheet" class="sheet-wrap" hidden>
  <div class="sheet-backdrop" data-act="day-close"></div>
  <div class="sheet day-modal" role="dialog" aria-modal="true" aria-labelledby="day-modal-title">
    <div class="sheet-grab" aria-hidden="true"></div>
    <div class="day-modal-head">
      <div class="day-modal-title-wrap">
        <h2 id="day-modal-title">날짜</h2>
        <div id="day-modal-badges" class="day-badges"></div>
      </div>
      <button type="button" class="day-close" data-act="day-close" aria-label="닫기">✕</button>
    </div>
    <div id="day-modal-body"></div>
  </div>
</div>

<!-- ============ 댕댕이수첩 (여권형) 창모드 ============ -->
<div id="passport" class="sheet-wrap passport-wrap" hidden>
  <div class="sheet-backdrop" data-act="close-passport"></div>
  <div class="passport-sheet" role="dialog" aria-modal="true" aria-labelledby="passport-title">
    <div class="sheet-grab" aria-hidden="true"></div>
    <div class="passport-head">
      <div class="passport-head-text">
        <h2 id="passport-title">댕댕이수첩</h2>
      </div>
      <button type="button" class="day-close" data-act="close-passport" aria-label="닫기">✕</button>
    </div>
    <div id="passport-body" class="passport-body"></div>
  </div>
</div>

<!-- ============ 베로 · 비서실 창모드 (예전 정원) ============ -->
<div id="briefing" class="sheet-wrap vero-wrap" hidden>
  <div class="sheet-backdrop" data-act="close-briefing"></div>
  <div class="sheet briefing-sheet vero-sheet" role="dialog" aria-modal="true" aria-labelledby="briefing-title">
    <div class="sheet-grab" aria-hidden="true"></div>
    <div class="briefing-head">
      <div class="briefing-head-text">
        <span class="briefing-kicker">VERO</span>
        <h2 id="briefing-title">베로의 비서실</h2>
      </div>
      <div class="vero-tools" role="group" aria-label="베로 비서실 도구">
        <button type="button" class="rh-key" id="garden-bot-toggle" data-act="toggle-bots" aria-expanded="false" aria-controls="garden-bots" aria-label="비서봇"><span aria-hidden="true">🐾</span></button>
        <button type="button" class="rh-key" id="garden-sync-toggle" data-act="toggle-sync" aria-expanded="false" aria-controls="gist-panel-host" aria-label="기기 동기화"><span aria-hidden="true">☁️</span></button>
        <button type="button" class="rh-key" id="garden-key-toggle" data-act="toggle-key" aria-expanded="false" aria-controls="vero-body" aria-label="제미나이 키 연결"><span aria-hidden="true">🔑</span></button>
        <button type="button" class="rh-key" id="vero-backup" data-act="open-backup" aria-label="백업하기"><span aria-hidden="true">📋</span></button>
      </div>
      <button type="button" class="day-close" data-act="close-briefing" aria-label="닫기">✕</button>
    </div>
    <div id="briefing-body" class="briefing-body vero-body"></div>
  </div>
</div>

<!-- ============ 1번 방 · 가계부 수첩 창모드 ============ -->
<div id="ledger" class="sheet-wrap" hidden>
  <div class="sheet-backdrop" data-act="close-ledger"></div>
  <div class="sheet ledger-sheet" role="dialog" aria-modal="true" aria-labelledby="ledger-title">
    <div class="sheet-grab" aria-hidden="true"></div>
    <div class="ledger-head">
      <div class="ledger-head-text">
        <span class="ledger-kicker">HOUSEHOLD</span>
        <h2 id="ledger-title">가계부</h2>
      </div>
      <button type="button" class="day-close" data-act="close-ledger" aria-label="닫기">✕</button>
    </div>
    <div id="ledger-body" class="ledger-body"></div>
  </div>
</div>

<!-- ============ 메인 당겨서 새로고침 표시 ============ -->
<div id="ptr" class="ptr" aria-hidden="true"><span class="ptr-ic">↻</span><b class="ptr-tx">당겨서 새로고침</b></div>

<!-- ============ 3번 방 N · 실시간 검색 창모드 ============ -->
<div id="trend-pop" class="trend-pop" hidden>
  <div class="trend-back" data-act="trend-close"></div>
  <div class="trend-card" role="dialog" aria-modal="true" aria-labelledby="trend-title">
    <div class="trend-head">
      <div class="trend-head-text">
        <span class="trend-kicker">N · SEARCH</span>
        <h2 id="trend-title">실시간 검색</h2>
      </div>
      <div class="trend-tools">
        <button type="button" class="trend-refresh" data-act="trend-refresh" aria-label="새로고침"><span aria-hidden="true">↻</span></button>
        <button type="button" class="day-close" data-act="trend-close" aria-label="닫기">✕</button>
      </div>
    </div>
    <div class="trend-stack" id="trend-track"></div>
    <div class="trend-pager">
      <button type="button" data-act="trend-prev" aria-label="이전 카드">‹ 이전</button>
      <span id="trend-page">1 / 2</span>
      <button type="button" data-act="trend-next" aria-label="다음 카드">다음 ›</button>
    </div>
    <p class="trend-note" id="trend-note"></p>
  </div>
</div>

<!-- ============ 앱 안 확인 모달 ============ -->
<div id="kk-confirm" class="kk-confirm" hidden>
  <div class="kcc-backdrop" data-act="ask-cancel"></div>
  <div class="kcc-card" role="dialog" aria-modal="true" aria-live="polite">
    <div class="kcc-ico" aria-hidden="true">⏳</div>
    <p class="kcc-text" id="kk-confirm-text">계속할까요?</p>
    <div class="kcc-btns">
      <button type="button" class="kcc-cancel" id="kk-confirm-cancel" data-act="ask-cancel">취소</button>
      <button type="button" class="kcc-ok" id="kk-confirm-ok" data-act="ask-ok">확인</button>
    </div>
  </div>
</div>

<!-- ============ 편집 시트 ============ -->
<div id="sheet" class="sheet-wrap" hidden>
  <div class="sheet-backdrop" data-act="close-sheet"></div>
  <form class="sheet" id="sheet-form" autocomplete="off">
    <div class="sheet-grab" aria-hidden="true"></div>
    <h2 class="sheet-title" id="sheet-title">수정</h2>
    <div class="sheet-body" id="sheet-body"></div>
    <div class="sheet-actions" id="sheet-actions">
      <button type="button" class="btn ghost" data-act="close-sheet">취소</button>
      <button type="submit" class="btn primary">저장</button>
    </div>
  </form>
</div>

<div id="toast" class="toast" role="status" aria-live="polite" hidden></div>

<!-- ============ 챌린지 · 하루 상태 고르기 ============ -->
<div id="ch-pop" class="ch-pop" hidden>
  <div class="ch-pop-back" data-act="ch-pop-close"></div>
  <div class="ch-pop-card" role="dialog" aria-modal="true" aria-labelledby="ch-pop-title">
    <button type="button" class="ch-pop-x" data-act="ch-pop-close" aria-label="닫기">✕</button>
    <h3 id="ch-pop-title" class="ch-pop-title">오늘</h3>
    <p id="ch-pop-sub" class="ch-pop-sub"></p>
    <div class="ch-pop-btns">
      <button type="button" class="ch-pick ok" data-act="ch-set" data-state="ok"><b>✓</b>성공</button>
      <button type="button" class="ch-pick half" data-act="ch-set" data-state="half"><b>✓</b>반 성공</button>
      <button type="button" class="ch-pick fail" data-act="ch-set" data-state="fail"><b>✓</b>실패</button>
    </div>
    <button type="button" class="ch-pop-clear" data-act="ch-set" data-state="">기록 지우기</button>
  </div>
</div>

<script src="mbti-core.js?v=4"></script>
<script src="app.js?v=97"></script>
<script src="holding.js?v=4"></script>
</body>
</html>
