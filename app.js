(function () {
  'use strict';
  var NAV_H = 48;
  var HERE_H = 36; /* 手紙を読んでいる間、ナビの下に出る「いまここ」バーの高さ */
  var READ_Y = NAV_H + HERE_H + 8;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function store(op, k, v) {
    try {
      if (op === 'get') return window.localStorage.getItem(k);
      if (op === 'set') window.localStorage.setItem(k, v);
      if (op === 'del') window.localStorage.removeItem(k);
    } catch (e) {}
    return null;
  }
  /* ---------- 言語(日本語 / 香港繁體中文) ---------- */
  var LANG_KEY = 'bobo.lang.v1';
  var STR = {
    ja: {
      pageTitle: 'ボボへのメッセージ', navAria: 'ページ内移動', navTimeline: 'タイムライン', navLetter: '手紙', navDm: 'DM',
      hereAria: 'いま読んでいるところ(タップで目次へ)', heroTitle: 'ボボ', heroLead: 'たくさんの思い出を、ありがとう', heroNext: 'タイムラインへ',
      tlLeadBase: '出会いから、いままで。', tlLeadAuto: '画面の真ん中まで来ると、自動で開きます。', tlLeadTap: 'タップすると詳しく読めます。',
      autoLabel: '自動で開く', dmLead: '二人のやり取りを見返せるページです。', footer: '翔より',
      vpnTitle: '開く前に確認です', vpnBody: 'このページはVPNに接続した端末でのみ開けます。VPNに接続していますか?',
      vpnSub: '未接続のまま開くと表示されません。VPNに接続してから、もう一度ボタンを押してください。',
      cancel: 'キャンセル', vpnOpen: '接続済み・開く',
      photoDummy: '写真(ダミー)', video: function (a) { return a + 'の動画'; }, zoom: function (a) { return a + 'を拡大'; },
      viewerAria: '写真・動画の拡大表示', close: '閉じる', prev: '前へ', next: '次へ',
      chatPicpet: 'PICPETでの会話', chatInstagram: 'Instagram DMでの会話', srMe: 'ボボ:', srYou: '翔:', photo: '写真',
      more: function (n) { return 'つづきを読む(あと' + n + '件)'; },
      yearsAria: '年', nextYear: function (y) { return y + '年へ'; },
      tocAria: '手紙の目次', toc: '目次', letter: '手紙',
      langBtn: '中文', langAria: '中文(香港)で表示',
      lockTitle: 'ふたりだけの話', lockLead: '合言葉を入れると読めます', lockBtn: '合言葉を入れる',
      passTitle: '合言葉を入れてください', passHint: 'ヒント：初めて代々木餃子を食べた日＋豚の名前ローマ字4文字（例：20240109abcd）',
      passLabel: '合言葉', passOpen: '開く', passWrong: '合言葉が違います',
      passNoCrypto: 'このブラウザでは開けません。https のアドレスで開いてください。'
    },
    'zh-HK': {
      pageTitle: '給 Bonnie 的訊息', navAria: '頁內導覽', navTimeline: '時間線', navLetter: '信', navDm: 'DM',
      hereAria: '目前閱讀的位置（輕按返回目錄）', heroTitle: 'Bonnie', heroLead: '謝謝妳給了我這麼多回憶', heroNext: '前往時間線',
      tlLeadBase: '從相遇到現在。', tlLeadAuto: '捲動到畫面中間時會自動展開。', tlLeadTap: '輕按即可查看詳情。',
      autoLabel: '自動展開', dmLead: '在這裏可以重溫我們之間的對話。', footer: '翔',
      vpnTitle: '開啟前請先確認', vpnBody: '這個頁面只能在已連接 VPN 的裝置上開啟。妳已經連接 VPN 了嗎？',
      vpnSub: '未連接的話，頁面將無法顯示。請先連接 VPN，再按一次按鈕。',
      cancel: '取消', vpnOpen: '已連接，開啟',
      photoDummy: '相片（示意）', video: function (a) { return '影片：' + a; }, zoom: function (a) { return '放大：' + a; },
      viewerAria: '放大檢視相片及影片', close: '關閉', prev: '上一張', next: '下一張',
      chatPicpet: '在 PICPET 的對話', chatInstagram: '在 Instagram DM 的對話', srMe: 'Bonnie：', srYou: '翔：', photo: '相片',
      more: function (n) { return '繼續閱讀（還有 ' + n + ' 則）'; },
      yearsAria: '年份', nextYear: function (y) { return '前往 ' + y + ' 年'; },
      tocAria: '信的目錄', toc: '目錄', letter: '信',
      langBtn: '日本語', langAria: '日本語で表示',
      lockTitle: '只屬於我們的話', lockLead: '輸入暗號就可以閱讀', lockBtn: '輸入暗號',
      passTitle: '請輸入暗號', passHint: '提示：第一次吃代々木餃子的日子＋豬的名字4個羅馬字母（例：20240109abcd）',
      passLabel: '暗號', passOpen: '開啟', passWrong: '暗號不正確',
      passNoCrypto: '此瀏覽器無法開啟，請用 https 的網址開啟。'
    }
  };
  function pickLang() {
    var q = /[?&]lang=([^&#]+)/.exec(window.location.search);
    if (q) {
      var v = decodeURIComponent(q[1]).toLowerCase();
      if (v.indexOf('zh') === 0) return 'zh-HK';
      if (v === 'ja') return 'ja';
    }
    var saved = store('get', LANG_KEY);
    if (STR[saved]) return saved;
    var navs = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < navs.length; i++) {
      var n = String(navs[i]).toLowerCase();
      if (n.indexOf('ja') === 0) return 'ja';
      if (n.indexOf('zh') === 0) return 'zh-HK';
    }
    return 'ja';
  }
  var LANG = pickLang();
  function T(k) { var v = STR[LANG][k]; return v != null ? v : STR.ja[k]; }
  function pickText(v) { return v && typeof v === 'object' ? (v[LANG] || v.ja) : v; }

  /* 言語で変わる表示はすべて登録しておき、切り替え時にその場で書き換える(再読み込みしない) */
  var I18N = [];
  function i18n(fn) { fn(); I18N.push(fn); }

  /* 中文版のデータがあれば差し替える(会話の中身はそのまま) */
  var BASE_TL = window.TIMELINE, BASE_LETTER = window.LETTER;
  function localizeData() {
    window.TIMELINE = BASE_TL;
    window.LETTER = BASE_LETTER;
    if (LANG === 'ja') return;
    var zt = window.TIMELINE_ZH || {};
    if (window.TIMELINE) {
      window.TIMELINE = window.TIMELINE.map(function (it) {
        var z = zt[it.id];
        if (!z) return it;
        var o = {}; for (var k in it) o[k] = it[k];
        var d = {}; for (var j in (it.detail || {})) d[j] = it.detail[j];
        if (z.title != null) o.title = z.title;
        if (z.summary != null) o.summary = z.summary;
        if (z.body) d.body = z.body;
        if (z.note != null) d.note = z.note;
        if (z.photo) d.photo = z.photo;
        o.detail = d;
        return o;
      });
    }
    if (window.LETTER_ZH) window.LETTER = window.LETTER_ZH;
  }
  function applyStatic() {
    document.documentElement.lang = LANG === 'ja' ? 'ja' : 'zh-Hant-HK';
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (n) {
      n.textContent = T(n.getAttribute('data-i18n'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria]'), function (n) {
      n.setAttribute('aria-label', T(n.getAttribute('data-i18n-aria')));
    });
    var b = document.getElementById('langToggle');
    if (b) {
      b.textContent = T('langBtn');
      b.setAttribute('aria-label', T('langAria'));
      b.lang = LANG === 'ja' ? 'zh-Hant-HK' : 'ja';
    }
  }

  /* 切り替え前に読んでいた位置(画面上部の文章とその中のどのあたりか)を覚え、差し替え後に同じ位置へ戻す */
  var ANCHOR_SEL = 'h1,h2,h3,h4,p,li,.secret-lock,.acc-head,.dm-btn,.media,.photo,.chat-more,.tl-next';
  function takeAnchor() {
    var y = READ_Y + 4, vw = window.innerWidth;
    var best = null, bh = Infinity, below = null, bt = Infinity;
    Array.prototype.forEach.call(document.querySelectorAll(ANCHOR_SEL), function (n) {
      var r = n.getBoundingClientRect();
      if (!r.height || r.right <= 0 || r.left >= vw) return;
      var pan = n.closest('.acc-panel');
      if (pan && !pan.classList.contains('open')) return;
      if (n.closest('.nav, .progress, dialog')) return;
      if (r.top <= y && r.bottom > y) { if (r.height < bh) { best = n; bh = r.height; } }
      else if (r.top > y && r.top < bt) { below = n; bt = r.top; }
    });
    var n = best || below;
    if (!n) return null;
    var r = n.getBoundingClientRect();
    return { key: n.getAttribute('data-k'), node: n, y: y, ratio: best ? (y - r.top) / r.height : null, off: r.top - y };
  }
  function restoreAnchor(a) {
    if (!a) return;
    var n = a.key ? document.querySelector('[data-k="' + a.key + '"]') : a.node;
    if (!n || !n.isConnected) return;
    var r = n.getBoundingClientRect();
    var want = a.ratio != null ? a.y - a.ratio * r.height : a.y + a.off;
    var dy = r.top - want;
    if (Math.abs(dy) > 0.5) jumpBy(dy);
  }

  var swapping = false;
  function applyLang(next) {
    var a = takeAnchor();
    LANG = next;
    track('lang', next);
    store('set', LANG_KEY, LANG);
    if (/[?&]lang=/.test(window.location.search) && window.history.replaceState) {
      var u = window.location.href.replace(/([?&])lang=[^&#]*&?/, '$1').replace(/[?&](#|$)/, '$1');
      window.history.replaceState(window.history.state, '', u);
    }
    localizeData();
    I18N.forEach(function (f) { f(); });
    fitTrack();
    restoreAnchor(a);
    revealSeen();
    if (refreshProgress) refreshProgress();
  }
  function setupLang() {
    var b = document.getElementById('langToggle');
    if (!b) return;
    b.addEventListener('click', function () {
      switchLang(LANG === 'ja' ? 'zh-HK' : 'ja');
    });
  }
  function switchLang(next) {
    if (swapping || next === LANG) return;
    if (reduced()) { applyLang(next); return; }
    /* 文字だけをぼかして消し、差し替えてから、ぼかしを解きながら浮かび上がらせる */
    var de = document.documentElement;
    swapping = true;
    de.classList.add('lang-out');
    setTimeout(function () {
      applyLang(next);
      de.classList.remove('lang-out');
      de.classList.add('lang-in');
      setTimeout(function () { de.classList.remove('lang-in'); swapping = false; }, 380);
    }, 170);
  }

  /* 手紙は中文で読むのがおすすめ。日本語で開いた人にだけ、第一章が画面の真ん中に来たとき切り替えを勧める(開くたびに一度) */
  function setupLangHint() {
    var dlg = document.getElementById('langDialog');
    if (!dlg || LANG !== 'ja') return;
    var ticking = false, done = false;
    function close() {
      if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
    }
    function check() {
      ticking = false;
      if (done) return;
      if (LANG !== 'ja') { stop(); return; } /* 自分で切り替えた人には出さない */
      var ch = document.getElementById('ch2'); /* 第1章(ch1 は「はじめに」) */
      if (!ch || ch.getBoundingClientRect().top > window.innerHeight / 2) return;
      stop();
      track('lang-hint', 'shown');
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      document.getElementById('langHintYes').focus();
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(check); } }
    function stop() { done = true; window.removeEventListener('scroll', onScroll); }
    window.addEventListener('scroll', onScroll, { passive: true });
    document.getElementById('langHintNo').addEventListener('click', function () { track('lang-hint', 'no'); close(); });
    document.getElementById('langHintYes').addEventListener('click', function () {
      track('lang-hint', 'yes');
      close();
      switchLang('zh-HK');
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  }

  function reduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ---------- timeline ---------- */
  function photoBox(caption) {
    var box = el('div', 'photo');
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    var r = document.createElementNS(ns, 'rect');
    r.setAttribute('x', '3'); r.setAttribute('y', '5'); r.setAttribute('width', '18'); r.setAttribute('height', '14'); r.setAttribute('rx', '2');
    var c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', '9'); c.setAttribute('cy', '11'); c.setAttribute('r', '2');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', 'M3 17l5-4 4 3 3-2 6 4');
    svg.appendChild(r); svg.appendChild(c); svg.appendChild(p);
    box.appendChild(svg);
    box.appendChild(el('span', null, caption || T('photoDummy')));
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', caption || T('photoDummy'));
    return box;
  }

  /* 写真・動画。小さく並べ、押すと拡大。動画は見えている間だけ自動再生(ミュート・ループ) */
  var videoObs = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting && !reduced()) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: 0.5 }) : null;
  function mediaNode(m, alt, big) {
    var node;
    if (m.type === 'video') {
      node = document.createElement('video');
      node.src = m.src + (big || m.blob ? '' : '#t=0.1'); /* iOSでも最初のコマを表示 */
      node.loop = true; node.playsInline = true;
      node.setAttribute('playsinline', '');
      if (big) {
        node.controls = true;
        node.autoplay = true;
      } else {
        node.muted = true; node.defaultMuted = true;
        node.setAttribute('muted', '');
        node.preload = 'metadata';
        if (videoObs) videoObs.observe(node); else node.autoplay = true;
      }
      node.setAttribute('aria-label', T('video')(alt));
    } else {
      node = document.createElement('img');
      node.src = m.src;
      node.alt = alt;
      if (!big) node.loading = 'lazy';
      node.decoding = 'async';
    }
    return node;
  }
  function mediaAlt(title, items, i) {
    return title + (items.length > 1 ? '(' + (i + 1) + '/' + items.length + ')' : '');
  }
  function mediaBox(items, titleOf) {
    var box = el('div', 'media');
    items.forEach(function (m, i) {
      var btn = el('button', 'media-thumb' + (m.type === 'video' ? ' is-video' : ''));
      btn.type = 'button';
      var node = mediaNode(m, mediaAlt(titleOf(), items, i), false);
      node.className = 'media-item';
      i18n(function () {
        var alt = mediaAlt(titleOf(), items, i);
        btn.setAttribute('aria-label', T('zoom')(alt));
        if (m.type === 'video') node.setAttribute('aria-label', T('video')(alt)); else node.alt = alt;
      });
      btn.appendChild(node);
      btn.addEventListener('click', function () { openViewer(items, i, titleOf()); });
      box.appendChild(btn);
    });
    return box;
  }

  /* 拡大表示 */
  var viewer = null, unlockTimer = null;
  function openViewer(items, index, title) {
    if (!viewer) {
      var dlg = el('dialog', 'viewer');
      var stage = el('div', 'viewer-stage');
      var close = el('button', 'viewer-close', '×');
      close.type = 'button';
      var prev = el('button', 'viewer-nav viewer-prev', '‹');
      prev.type = 'button';
      var next = el('button', 'viewer-nav viewer-next', '›');
      next.type = 'button';
      i18n(function () {
        dlg.setAttribute('aria-label', T('viewerAria'));
        close.setAttribute('aria-label', T('close'));
        prev.setAttribute('aria-label', T('prev'));
        next.setAttribute('aria-label', T('next'));
      });
      var count = el('p', 'viewer-count');
      dlg.appendChild(stage); dlg.appendChild(close); dlg.appendChild(prev); dlg.appendChild(next); dlg.appendChild(count);
      document.body.appendChild(dlg);
      viewer = { dlg: dlg, stage: stage, prev: prev, next: next, count: count };
      close.addEventListener('click', function () { dlg.close(); });
      prev.addEventListener('click', function () { viewer.go(-1); });
      next.addEventListener('click', function () { viewer.go(1); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target === stage) dlg.close(); });
      dlg.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') viewer.go(-1);
        if (e.key === 'ArrowRight') viewer.go(1);
      });
      /* 横スワイプで前後、縦スワイプ(上下どちらでも)で閉じる */
      var sx = null, sy = null, st = 0, axis = null, dy = 0;
      function item() { return stage.firstChild; }
      function drag(y) {
        var it = item(); if (!it) return;
        it.style.transition = 'none';
        it.style.transform = 'translateY(' + y + 'px)';
        dlg.style.setProperty('--fade', String(Math.max(0, 1 - Math.abs(y) / 400)));
      }
      function settle(back) {
        var it = item();
        if (it) { it.style.transition = ''; it.style.transform = back ? '' : it.style.transform; }
        dlg.style.removeProperty('--fade');
      }
      function dismiss(dir) {
        var it = item();
        if (!it || reduced()) { dlg.close(); return; }
        it.style.transition = 'transform .2s ease-in, opacity .2s ease-in';
        it.style.transform = 'translateY(' + (dir * window.innerHeight) + 'px)';
        it.style.opacity = '0';
        dlg.classList.add('closing');
        setTimeout(function () { dlg.close(); }, 200);
      }
      stage.addEventListener('touchstart', function (e) {
        if (e.touches.length > 1) { sx = null; return; }
        sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); axis = null; dy = 0;
      }, { passive: true });
      dlg.addEventListener('touchmove', function (e) {
        // 背面のページを動かさない(動画のシークバー操作とピンチは邪魔しない)
        if (e.touches.length === 1 && !(e.target.closest && e.target.closest('video'))) e.preventDefault();
        if (sx == null || e.touches.length > 1) return;
        var mx = e.touches[0].clientX - sx, my = e.touches[0].clientY - sy;
        if (!axis && (Math.abs(mx) > 10 || Math.abs(my) > 10)) axis = Math.abs(my) > Math.abs(mx) ? 'y' : 'x';
        if (axis === 'y') { dy = my; drag(dy); }
      }, { passive: false });
      stage.addEventListener('touchend', function (e) {
        if (sx == null) return;
        var dx = e.changedTouches[0].clientX - sx; sx = null;
        if (axis === 'y') {
          var fast = Math.abs(dy) / Math.max(1, Date.now() - st) > 0.5;
          if (Math.abs(dy) > 90 || (fast && Math.abs(dy) > 30)) dismiss(dy < 0 ? -1 : 1);
          else settle(true);
        } else if (Math.abs(dx) > 50) viewer.go(dx < 0 ? 1 : -1);
        axis = null;
      });
      stage.addEventListener('touchcancel', function () { sx = null; axis = null; settle(true); });
      /* マウス/トラックパッドの縦スクロールでも閉じる */
      var wheelSum = 0, wheelTimer = null;
      dlg.addEventListener('wheel', function (e) {
        e.preventDefault();
        if (dlg.classList.contains('closing')) return;
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        wheelSum += e.deltaY;
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(function () { wheelSum = 0; }, 200);
        if (Math.abs(wheelSum) > 60) { wheelSum = 0; dismiss(e.deltaY < 0 ? -1 : 1); }
      }, { passive: false });
      dlg.addEventListener('close', function () {
        stage.textContent = '';
        dlg.classList.remove('closing');
        dlg.style.removeProperty('--fade');
        // トラックパッドの慣性スクロールが閉じた直後のページに流れないよう、少し遅らせて解除
        unlockTimer = setTimeout(function () { document.documentElement.classList.remove('viewer-open'); }, 350);
      });
      viewer.go = function (d) {
        var n = viewer.index + d;
        if (n < 0 || n >= viewer.items.length) return;
        viewer.show(n);
      };
      viewer.show = function (n) {
        viewer.index = n;
        var its = viewer.items;
        stage.textContent = '';
        var node = mediaNode(its[n], mediaAlt(viewer.title, its, n), true);
        node.className = 'viewer-item';
        stage.appendChild(node);
        var multi = its.length > 1;
        prev.hidden = !multi || n === 0;
        next.hidden = !multi || n === its.length - 1;
        count.textContent = multi ? (n + 1) + ' / ' + its.length : '';
      };
    }
    viewer.items = items; viewer.title = title;
    track('photo', title + ' #' + (index + 1));
    viewer.show(index);
    clearTimeout(unlockTimer);
    document.documentElement.classList.add('viewer-open');
    viewer.dlg.showModal();
  }

  var CHAT_FIRST = 8;
  function chatBox(chat) {
    var box = el('div', 'chat');
    if (chat.lock) { box.appendChild(lockCard()); return box; }
    var labelEl = el('p', 'chat-label');
    box.appendChild(labelEl);
    var ol = el('ol', 'chat-list');
    var rows = [], srs = [], pics = [], more = null, rest = 0;
    chat.messages.forEach(function (m, i) {
      var li;
      if (m.day) {
        li = el('li', 'msg-day', m.day);
        if (i >= CHAT_FIRST) li.hidden = true;
        rows.push(li);
        ol.appendChild(li);
        return;
      }
      if (m.secret) {
        li = el('li', 'msg-secret');
        li.appendChild(lockCard());
        if (i >= CHAT_FIRST) li.hidden = true;
        rows.push(li);
        ol.appendChild(li);
        return;
      }
      var who = m.w === 'me' ? 'me' : 'you';
      var prev = chat.messages[i - 1];
      li = el('li', 'msg ' + who + (prev && prev.w === m.w ? ' cont' : ''));
      var sr = el('span', 'sr');
      sr.setAttribute('data-who', who);
      srs.push(sr);
      li.appendChild(sr);
      if (m.photo) {
        for (var k = 0; k < m.photo; k++) pics.push(li.appendChild(el('span', 'bubble photo-bubble')));
      }
      if (m.c) li.appendChild(el('span', 'bubble', m.c));
      if (m.r) li.appendChild(el('span', 'react', m.r));
      if (i >= CHAT_FIRST) li.hidden = true;
      rows.push(li);
      ol.appendChild(li);
    });
    box.appendChild(ol);
    if (rows.length > CHAT_FIRST) {
      rest = rows.slice(CHAT_FIRST).filter(function (r) { return r.className !== 'msg-day'; }).length;
      more = el('button', 'chat-more');
      more.type = 'button';
      more.addEventListener('click', function () {
        rows.forEach(function (r) { r.hidden = false; });
        more.remove();
        track('chat-more', chat.src || 'instagram');
      });
      box.appendChild(more);
    }
    i18n(function () {
      labelEl.textContent = chat.src === 'picpet' ? T('chatPicpet') : T('chatInstagram');
      srs.forEach(function (s) { s.textContent = s.getAttribute('data-who') === 'me' ? T('srMe') : T('srYou'); });
      pics.forEach(function (s) { s.textContent = T('photo'); });
      if (more) more.textContent = T('more')(rest);
    });
    return box;
  }

  /* 画面中央に来たイベントを自動で開き、ほかは閉じる */
  var tlItems = [];
  var manualClosed = null;
  var autoLock = false, lockTimer = null;

  function isOpen(it) { return it.head.getAttribute('aria-expanded') === 'true'; }
  function setOpen(it, open, instant) {
    if (instant) it.panel.classList.add('instant');
    it.head.setAttribute('aria-expanded', open ? 'true' : 'false');
    it.panel.classList.toggle('open', open);
    it.panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    it.panel.inert = !open;
    if (open && it.onOpen) it.onOpen();
    if (open && !it.seen) {
      it.seen = true;
      var tc = window.TIMELINE[it.tl] || {};
      track('tl', tc.date + ' ' + (tc.lock ? '(locked)' : tc.title));
    }
    it.acc.parentNode.classList.toggle('is-open', open);
    if (instant) { void it.panel.offsetHeight; it.panel.classList.remove('instant'); }
  }
  function jumpBy(dy) {
    var de = document.documentElement;
    var prev = de.style.scrollBehavior;
    de.style.scrollBehavior = 'auto';
    window.scrollBy(0, dy);
    de.style.scrollBehavior = prev;
  }
  var current = null;      // いま読んでいる(最後に開いた)イベント
  var touching = false, idleTimer = null;

  // 画面に見えている部分の高さは変えない。ほかのイベントは画面外に出てから閉じる。
  function openOnly(target) {
    current = target;
    setOpen(target, true);
    sweep(false);
  }
  function sweep(idle) {
    var vh = window.innerHeight;
    var above = [];
    tlItems.forEach(function (o) {
      if (o === current || !isOpen(o) || o.year !== activeYear) return;
      var r = o.acc.getBoundingClientRect();
      if (r.top >= vh) setOpen(o, false);          // 画面より下: 閉じても見える位置は動かない
      else if (r.bottom <= 0) above.push(o);       // 画面より上: 止まってから閉じる
    });
    if (!above.length || !idle || touching) return;
    // スクロールが止まっているときに一度だけ閉じ、ずれた分を戻す(画面上の見た目は変わらない)
    var ref = current || above[above.length - 1];
    var before = ref.acc.getBoundingClientRect().top;
    above.forEach(function (o) { setOpen(o, false, true); });
    var dy = ref.acc.getBoundingClientRect().top - before;
    if (Math.abs(dy) > 0.5) jumpBy(dy);
  }
  function scheduleIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { if (!autoLock) sweep(true); }, 250);
  }
  var AUTO_KEY = 'bobo.tl.auto.v1';
  var autoOn = store('get', AUTO_KEY) !== '0';
  /* タイムラインの縦線を、画面の真ん中(いま読んでいるところ)までローズ色にする */
  function updLine() {
    var Y = tlYears[activeYear];
    if (!Y) return;
    var list = Y.page.querySelector('.tl');
    var r = list.getBoundingClientRect();
    var v = Math.max(0, Math.min(r.height, window.innerHeight / 2 - r.top));
    list.style.setProperty('--prog', Math.round(v) + 'px');
  }
  function autoCheck() {
    updLine();
    if (!autoOn) { sweep(false); return; }
    if (autoLock || !tlItems.length) return;
    var root = document.getElementById('timelineRoot').getBoundingClientRect();
    var cy = window.innerHeight / 2;
    if (root.top > cy || root.bottom < cy) { manualClosed = null; sweep(false); return; }
    var hit = null;
    for (var i = 0; i < tlItems.length; i++) {
      if (tlItems[i].year !== activeYear) continue;
      var r = tlItems[i].acc.getBoundingClientRect();
      if (r.top > cy) break;
      if (r.bottom >= cy) { hit = tlItems[i]; break; }
    }
    if (hit !== manualClosed) manualClosed = null;
    if (!hit || hit === manualClosed || isOpen(hit)) { sweep(false); return; }
    openOnly(hit);
  }
  function setupAutoOpen() {
    var ticking = false;
    function onScroll() {
      scheduleIdle();
      if (autoLock) {
        // ページ内リンクで移動中は止め、スクロールが止まってから再開する
        clearTimeout(lockTimer);
        lockTimer = setTimeout(function () { autoLock = false; autoCheck(); }, 200);
        return;
      }
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; autoCheck(); });
    }
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a[href^="#"]')) {
        autoLock = true;
        clearTimeout(lockTimer);
        lockTimer = setTimeout(function () { autoLock = false; autoCheck(); }, 400);
      }
    }, true);
    window.addEventListener('touchstart', function () { touching = true; clearTimeout(idleTimer); }, { passive: true });
    window.addEventListener('touchend', function () { touching = false; scheduleIdle(); }, { passive: true });
    window.addEventListener('touchcancel', function () { touching = false; scheduleIdle(); }, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    var sw = document.getElementById('autoToggle');
    var lead = document.getElementById('tlLead');
    function applyAuto() {
      sw.setAttribute('aria-checked', autoOn ? 'true' : 'false');
      lead.textContent = T('tlLeadBase') + (autoOn ? T('tlLeadAuto') : T('tlLeadTap'));
    }
    if (sw) {
      i18n(applyAuto);
      sw.addEventListener('click', function () {
        autoOn = !autoOn;
        track('auto', autoOn ? 'on' : 'off');
        store('set', AUTO_KEY, autoOn ? '1' : '0');
        manualClosed = null;
        applyAuto();
        autoCheck();
      });
    }
    autoCheck();
  }

  /* 出来事が少ない年は隣の年とまとめて1つのタブにする */
  var YEAR_GROUP = { '2021': '2021–22', '2022': '2021–22' };

  function renderTimeline() {
    var root = document.getElementById('timelineRoot');
    var data = window.TIMELINE || [];
    var chats = window.CHATS || {};
    var photos = window.PHOTOS || {};
    var seen = {};
    var list = null, year = null;
    var tabs = el('div', 'tl-tabs');
    tabs.setAttribute('role', 'tablist');
    i18n(function () { tabs.setAttribute('aria-label', T('yearsAria')); });
    var track = el('div', 'tl-track');
    track.id = 'tlTrack';
    root.appendChild(tabs);
    root.appendChild(track);
    data.forEach(function (it, i) {
      seen[it.date] = (seen[it.date] || 0) + 1;
      var chatKey = seen[it.date] > 1 ? it.date + '#' + seen[it.date] : it.date;
      var chat = chats[chatKey];
      var y = String(it.date).slice(0, 4);
      if (YEAR_GROUP[y]) y = YEAR_GROUP[y];
      if (y !== year) {
        year = y;
        var yi = tlYears.length;
        var tab = el('button', 'tl-tab', y);
        tab.type = 'button';
        tab.setAttribute('role', 'tab');
        tab.id = 'tl-tab-' + y;
        tab.setAttribute('aria-controls', 'tl-year-' + y);
        tab.addEventListener('click', function () { goYear(yi); });
        tabs.appendChild(tab);
        var page = el('div', 'tl-page');
        page.id = 'tl-year-' + y;
        page.setAttribute('role', 'tabpanel');
        page.setAttribute('aria-labelledby', tab.id);
        list = el('ul', 'tl');
        page.appendChild(list);
        track.appendChild(page);
        tlYears.push({ year: y, tab: tab, page: page });
      }
      var li = el('li');
      var acc = el('div', 'acc');
      var pid = 'tl-panel-' + i;
      var d0 = it.detail || {};
      var media = photos[it.id];
      /* 暗号化した写真は、合言葉で開いたあと、項目を開いたときに読み込む */
      var encMedia = !!(media && media.some(function (m) { return m.enc; }));
      if (encMedia) media = media.filter(function (m) { return !m.enc; });
      if (media && !media.length) media = null;
      var chatLocked = !!(chat && (chat.lock || chat.messages.some(function (m) { return m.secret; })));
      var hasDetail = (d0.body && d0.body.length) || d0.photo || d0.note || chat || media || it.lock || encMedia;
      function cur() { return window.TIMELINE[i]; }
      function fillHead(h) {
        var c = cur();
        h.textContent = '';
        h.appendChild(el('span', 'acc-date', c.date));
        if (c.lock) {
          var lt = h.appendChild(el('span', 'acc-title is-locked'));
          lt.appendChild(lockIcon('lk-mini'));
          lt.appendChild(document.createTextNode(T('lockTitle')));
          return;
        }
        h.appendChild(el('span', 'acc-title', c.title));
        if (c.summary) h.appendChild(el('span', 'acc-sum', c.summary));
      }
      if (!hasDetail) {
        var stat = el('div', 'acc-head acc-static');
        i18n(function () { fillHead(stat); });
        acc.appendChild(stat);
        li.appendChild(acc);
        list.appendChild(li);
        return;
      }
      var head = el('button', 'acc-head');
      head.type = 'button';
      head.setAttribute('aria-expanded', 'false');
      head.setAttribute('aria-controls', pid);
      i18n(function () { fillHead(head); });

      var panel = el('div', 'acc-panel');
      panel.id = pid;
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-hidden', 'true');
      panel.inert = true;
      var inner = el('div', 'acc-inner');
      var content = el('div', 'acc-content');
      /* 写真・会話は言語で変わらないので作り直さず、前後の文章だけ差し替える */
      var mediaEl = media ? mediaBox(media, function () { return cur().title; }) : null;
      var chatEl = chat ? chatBox(chat) : null;
      if (mediaEl) content.appendChild(mediaEl);
      if (chatEl) content.appendChild(chatEl);
      function fillBody() {
        var c = cur(), d = c.detail || {};
        panel.setAttribute('aria-label', c.lock ? T('lockTitle') : c.title);
        Array.prototype.slice.call(content.children).forEach(function (n) {
          if (n !== mediaEl && n !== chatEl) content.removeChild(n);
        });
        var first = content.firstChild;
        if (c.lock) content.insertBefore(lockCard(), first);
        (d.body || []).forEach(function (t, j) {
          if (t && typeof t === 'object') { content.insertBefore(lockCard(), first); return; }
          var p = el('p', null, t);
          p.setAttribute('data-k', 'tl' + i + 'b' + j);
          content.insertBefore(p, first);
        });
        if (!mediaEl && d.photo) {
          var pb = photoBox(d.photo.caption);
          pb.setAttribute('data-k', 'tl' + i + 'ph');
          content.insertBefore(pb, chatEl);
        }
        if (d.note) {
          var nt = el('p', 'note', d.note);
          nt.setAttribute('data-k', 'tl' + i + 'n');
          content.insertBefore(nt, chatEl);
        }
      }
      i18n(fillBody);
      inner.appendChild(content);
      panel.appendChild(inner);

      var item = { acc: acc, head: head, panel: panel, idx: tlItems.length, year: tlYears.length - 1, tl: i };
      tlItems.push(item);
      if (chatLocked || encMedia) UNLOCK_HOOKS.push(function () {
        if (chatLocked) {
          var nc = chatBox(window.CHATS[chatKey]);
          content.replaceChild(nc, chatEl);
          chatEl = nc;
        }
        if (!encMedia) return;
        var loading = false;
        item.onOpen = function () {
          if (loading) return;
          loading = true;
          Promise.all(photos[it.id].map(decryptMedia)).then(function (list) {
            item.onOpen = null;
            var box = mediaBox(list, function () { return cur().title; });
            if (mediaEl) content.replaceChild(box, mediaEl); else content.insertBefore(box, content.firstChild);
            mediaEl = box;
            fillBody();
            fitTrack();
          }, function () { loading = false; });
        };
        if (isOpen(item)) item.onOpen();
      });
      head.addEventListener('click', function () {
        if (isOpen(item)) { setOpen(item, false); manualClosed = item; if (current === item) current = null; }
        else { manualClosed = null; openOnly(item); }
      });
      acc.appendChild(head);
      acc.appendChild(panel);
      li.appendChild(acc);
      list.appendChild(li);
    });
    tlYears.forEach(function (Y, i) {
      var next = tlYears[i + 1];
      if (!next) return;
      var btn = el('button', 'tl-next');
      btn.type = 'button';
      i18n(function () { btn.textContent = T('nextYear')(next.year); });
      btn.addEventListener('click', function () { goYear(i + 1); });
      Y.page.appendChild(btn);
    });
  }

  /* 年ごとのページ: 左右スクロール(スワイプ)とタブで切り替える */
  var tlYears = [];
  var activeYear = -1;
  function fitTrack() {
    var Y = tlYears[activeYear];
    if (Y) document.getElementById('tlTrack').style.height = Y.page.offsetHeight + 'px';
  }
  function setYear(i) {
    if (i === activeYear || !tlYears[i]) return;
    activeYear = i;
    tlYears.forEach(function (Y, k) {
      var on = k === i;
      Y.tab.setAttribute('aria-selected', on ? 'true' : 'false');
      Y.tab.tabIndex = on ? 0 : -1;
      Y.page.inert = !on;
    });
    // タブの列だけを横に動かす(scrollIntoView だとページごと縦に動いてしまう)
    var tb = tlYears[i].tab, bar = tb.parentNode;
    bar.scrollTo({ left: tb.offsetLeft - (bar.clientWidth - tb.offsetWidth) / 2, behavior: reduced() ? 'auto' : 'smooth' });
    // 見えない年のイベントは閉じておく
    tlItems.forEach(function (o) { if (o.year !== i && isOpen(o)) setOpen(o, false, true); });
    current = null; manualClosed = null;
    fitTrack();
    // 前の年の途中まで読んでいたら、新しい年の先頭に戻す
    var tabs = document.querySelector('.tl-tabs');
    var top = tabs.getBoundingClientRect().top;
    var stuck = top <= NAV_H + 1;
    if (stuck && tlYears[i].page.getBoundingClientRect().top < NAV_H + tabs.offsetHeight) {
      jumpBy(tlYears[i].page.getBoundingClientRect().top - NAV_H - tabs.offsetHeight - 8);
    }
    autoCheck();
  }
  function goYear(i) {
    var track = document.getElementById('tlTrack');
    track.scrollTo({ left: i * track.clientWidth, behavior: reduced() ? 'auto' : 'smooth' });
    setYear(i);
  }
  function setupYears() {
    var track = document.getElementById('tlTrack');
    if (!track || !tlYears.length) return;
    var t = null;
    track.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        setYear(Math.round(track.scrollLeft / track.clientWidth));
      }, 120);
    }, { passive: true });
    var tabs = document.querySelector('.tl-tabs');
    tabs.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = Math.max(0, Math.min(tlYears.length - 1, activeYear + d));
      goYear(n);
      tlYears[n].tab.focus();
    });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(fitTrack);
      tlYears.forEach(function (Y) { ro.observe(Y.page); });
    }
    window.addEventListener('resize', function () {
      fitTrack();
      track.scrollLeft = activeYear * track.clientWidth;
    });
    setYear(0);
  }

  /* ---------- letter ---------- */
  var chapterEls = [];
  /* 言語を切り替えると作り直す。読んでいた位置を戻せるよう、各ブロックに言語共通の data-k を付ける */
  function renderLetter() {
    var L = window.LETTER;
    var root = document.getElementById('letterRoot');
    if (!L) return;
    root.textContent = '';
    chapterEls = [];
    function k(n, key) { n.setAttribute('data-k', 'lt-' + key); return n; }

    var toc = el('nav', 'toc');
    toc.setAttribute('aria-label', T('tocAria'));
    toc.appendChild(el('b', null, T('toc')));
    var ol = el('ol');
    L.chapters.forEach(function (ch) {
      var li = k(el('li'), 'toc-' + ch.id);
      var a = el('a');
      a.href = '#' + ch.id;
      fillChTitle(a, ch.title);
      li.appendChild(a);
      ol.appendChild(li);
    });
    toc.appendChild(ol);
    root.appendChild(toc);

    var body = el('div', 'letter-body');
    body.id = 'letterBody';
    function addBlocks(sec, blocks, pre) {
      blocks.forEach(function (b, j) {
        var bk = pre + '-' + j;
        if (typeof b === 'string') { sec.appendChild(rv(k(el('p', null, b), bk))); return; }
        if (b.t === 'h') sec.appendChild(rv(k(el('h4', null, b.text), bk)));
        else if (b.t === 'label') sec.appendChild(rv(k(el('p', 'label', b.text), bk)));
        else if (b.t === 'ul') {
          var ul = rv(el('ul'));
          b.items.forEach(function (t, m) { ul.appendChild(k(el('li', null, t), bk + '-' + m)); });
          sec.appendChild(ul);
        }
        /* 合言葉で開くまでは鍵のカード。開いたあとは本文(group)になる */
        else if (b.t === 'secret') sec.appendChild(rv(k(lockCard(), bk)));
        else if (b.t === 'group') addBlocks(sec.appendChild(el('div', 'secret-open')), b.blocks || [], bk + 's');
      });
    }
    L.chapters.forEach(function (ch) {
      var sec = el('section', 'chapter');
      sec.id = ch.id;
      sec.appendChild(rv(k(fillChTitle(el('h3'), ch.title), ch.id)));
      addBlocks(sec, ch.blocks || ch.paragraphs || [], ch.id);
      body.appendChild(sec);
      chapterEls.push(sec);
    });
    /* 結び: 1行ずつ浮かび上がり、最後の「ありがとう」は1文字ずつ */
    var closing = el('div', 'closing');
    if (L.closing) {
      var ct = k(el('p', 'closing-text rv-seq'), 'closing');
      var lines = String(L.closing).split('\n');
      lines.forEach(function (line, i) {
        var last = i === lines.length - 1;
        var sp = el('span', last ? 'cl-line cl-thanks' : 'cl-line', last ? null : line);
        sp.style.setProperty('--i', i);
        if (last) {
          Array.from(line).forEach(function (c, j) {
            var cs = el('span', 'cl-ch', c);
            cs.style.setProperty('--j', j);
            sp.appendChild(cs);
          });
        }
        ct.appendChild(sp);
      });
      closing.style.setProperty('--n', lines.length);
      closing.appendChild(ct);
    }
    closing.appendChild(k(el('p', 'sign', L.signature), 'sign'));
    body.appendChild(closing);
    root.appendChild(body);
    revealObserve();
  }
  /* ---------- ふたりだけの話(合言葉で暗号化した部分) ----------
     encrypt_secret.mjs が手紙・タイムライン・会話・写真の一部を data/secret.js に暗号化し、
     データには目印だけを残している。合言葉で開くと、目印の場所に元のデータを戻して表示し直す */
  var UNLOCK_HOOKS = [];
  var photoKey = null;
  function lockIcon(cls) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', cls);
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', 'M7 10V7a5 5 0 0 1 10 0v3M5.5 10h13a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z');
    svg.appendChild(p);
    return svg;
  }
  function lockCard() {
    var c = el('div', 'secret-lock');
    c.appendChild(lockIcon('lk-ic'));
    c.appendChild(el('p', 'lk-t', T('lockTitle')));
    c.appendChild(el('p', 'lk-s', T('lockLead')));
    var b = el('button', 'btn btn-main lk-btn', T('lockBtn'));
    b.type = 'button';
    b.addEventListener('click', function () { openPass(b); });
    c.appendChild(b);
    return c;
  }
  /* 入力の揺れ(全角・大文字・空白)を吸収する。encrypt_secret.mjs の normPass と同じ */
  function normPass(s) {
    s = String(s);
    if (s.normalize) s = s.normalize('NFKC');
    return s.toLowerCase().replace(/\s+/g, '');
  }
  function unb64(s) {
    var b = atob(s), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u;
  }
  function decryptSecret(pass) {
    var S = window.SECRET_LETTER, sub = window.crypto && window.crypto.subtle;
    if (!S) return Promise.reject(new Error('nodata'));
    if (!sub || !window.TextEncoder) return Promise.reject(new Error('nocrypto'));
    return sub.importKey('raw', new TextEncoder().encode(normPass(pass)), 'PBKDF2', false, ['deriveKey'])
      .then(function (km) {
        return sub.deriveKey({ name: 'PBKDF2', salt: unb64(S.salt), iterations: S.iter, hash: 'SHA-256' },
          km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      })
      .then(function (key) { return sub.decrypt({ name: 'AES-GCM', iv: unb64(S.iv) }, key, unb64(S.ct)); })
      .then(function (pt) {
        var P = JSON.parse(new TextDecoder().decode(pt));
        if (!P.v) P = { letter: P };
        if (!P.photoKey) return P;
        return sub.importKey('raw', unb64(P.photoKey), 'AES-GCM', false, ['decrypt'])
          .then(function (k) { photoKey = k; return P; });
      });
  }
  /* 暗号化した写真・動画を取ってきて復号し、ページ内だけで使える URL にする */
  function decryptMedia(m) {
    if (!m.enc) return Promise.resolve(m);
    return fetch(m.enc)
      .then(function (r) { if (!r.ok) throw new Error('fetch'); return r.arrayBuffer(); })
      .then(function (buf) {
        return window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, photoKey, new Uint8Array(buf, 12));
      })
      .then(function (pt) {
        var blob = new Blob([pt], { type: m.type === 'video' ? 'video/mp4' : 'image/jpeg' });
        return { type: m.type, src: URL.createObjectURL(blob), blob: true };
      });
  }
  /* 目印 { t: 'secret', id } を元の行に戻す */
  function spliceSecret(arr, id, rep) {
    if (!arr || !rep) return;
    for (var i = 0; i < arr.length; i++) {
      var b = arr[i];
      if (b && typeof b === 'object' && b.t === 'secret' && b.id === id) {
        arr.splice.apply(arr, [i, 1].concat(rep));
        return;
      }
    }
  }
  function restoreSecrets(P) {
    var L = P.letter || {};
    [[BASE_LETTER, 'ja'], [window.LETTER_ZH, 'zh-HK']].forEach(function (x) {
      if (!x[0]) return;
      x[0].chapters.forEach(function (ch) {
        ch.blocks = ch.blocks.map(function (b) {
          var s = b && b.t === 'secret' && L[b.id];
          return s ? { t: 'group', blocks: s[x[1]] || s.ja || [] } : b;
        });
      });
    });
    var zt = window.TIMELINE_ZH = window.TIMELINE_ZH || {};
    (BASE_TL || []).forEach(function (it) {
      var w = P.tl && P.tl[it.id];
      if (it.lock && w) {
        delete it.lock;
        for (var k in w.ja) it[k] = w.ja[k];
        if (w['zh-HK']) zt[it.id] = w['zh-HK'];
      }
      var ln = P.tlLines && P.tlLines[it.id];
      if (ln) {
        spliceSecret(it.detail && it.detail.body, it.id, ln.ja);
        if (zt[it.id]) spliceSecret(zt[it.id].body, it.id, ln['zh-HK'] || ln.ja);
      }
    });
    var C = window.CHATS || {};
    Object.keys(C).forEach(function (key) {
      var c = C[key];
      if (c.lock && P.chat && P.chat[key]) { C[key] = P.chat[key]; return; }
      var part = P.chatParts && P.chatParts[key];
      if (!part) return;
      for (var i = 0; i < c.messages.length; i++) {
        if (c.messages[i].secret === key) { c.messages.splice.apply(c.messages, [i, 1].concat(part)); break; }
      }
    });
  }
  var passTrigger = null;
  function openPass(trigger) {
    var dlg = document.getElementById('passDialog');
    passTrigger = trigger;
    document.getElementById('passErr').textContent = '';
    document.getElementById('passInput').value = '';
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.getElementById('passInput').focus();
  }
  function setupSecret() {
    var dlg = document.getElementById('passDialog');
    if (!dlg) return;
    var form = document.getElementById('passForm');
    var input = document.getElementById('passInput');
    var err = document.getElementById('passErr');
    var ok = document.getElementById('passOpen');
    var busy = false;
    function close() {
      if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
    }
    document.getElementById('passCancel').addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener('close', function () {
      if (passTrigger && passTrigger.isConnected) passTrigger.focus();
      passTrigger = null;
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy || !normPass(input.value)) { input.focus(); return; }
      busy = true;
      ok.disabled = true;
      err.textContent = '';
      decryptSecret(input.value).then(function (P) {
        track('secret', 'ok');
        passTrigger = null;
        close();
        /* 鍵のカードがあった場所に本文が浮かび上がる。ほかの読んだところはそのまま */
        var a = takeAnchor();
        restoreSecrets(P);
        localizeData();
        I18N.forEach(function (f) { f(); });
        var hooks = UNLOCK_HOOKS; UNLOCK_HOOKS = [];
        hooks.forEach(function (f) { f(); });
        fitTrack();
        restoreAnchor(a);
        revealSeen('.secret-open');
        if (refreshProgress) refreshProgress();
        Array.prototype.forEach.call(document.querySelectorAll('.secret-lock'), function (n) { n.remove(); });
      }, function (x) {
        track('secret', x && x.message === 'nocrypto' ? 'nocrypto' : 'wrong');
        err.textContent = T(x && x.message === 'nocrypto' ? 'passNoCrypto' : 'passWrong');
        input.select();
      }).then(function () { busy = false; ok.disabled = false; });
    });
  }

  /* 「第1章 ボボと…」を番号と題に分ける */
  function fillChTitle(n, title) {
    var m = /^(\S+)\s+(.+)$/.exec(title);
    if (!m) { n.textContent = title; return n; }
    n.appendChild(el('span', 'ch-no', m[1]));
    n.appendChild(el('span', 'ch-name', m[2]));
    return n;
  }

  /* 手紙の文章は、画面に入ったときに一度だけ浮かび上がる */
  var MOTION = !reduced() && 'IntersectionObserver' in window;
  if (MOTION) document.documentElement.classList.add('motion');
  var revealObs = MOTION ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      revealObs.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  /* 結びは全体がほぼ見えてから、順に出す */
  var seqObs = MOTION ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      seqObs.unobserve(e.target);
    });
  }, { threshold: 0.6 }) : null;
  function rv(n) { n.classList.add('rv'); return n; }
  function revealObserve() {
    if (!revealObs) return;
    Array.prototype.forEach.call(document.querySelectorAll('.rv:not(.in)'), function (n) { revealObs.observe(n); });
    Array.prototype.forEach.call(document.querySelectorAll('.rv-seq:not(.in)'), function (n) { seqObs.observe(n); });
  }
  /* 言語を切り替えて作り直したとき、すでに読んだところ・見えているところはすぐに表示する */
  function revealSeen(skip) {
    var vh = window.innerHeight;
    Array.prototype.forEach.call(document.querySelectorAll('.rv:not(.in), .rv-seq:not(.in)'), function (n) {
      if (skip && n.closest(skip)) return;
      if (n.getBoundingClientRect().top < vh) {
        n.classList.add('in', 'now');
        if (revealObs) { revealObs.unobserve(n); seqObs.unobserve(n); }
      }
    });
  }

  /* 表紙: 期間と、下へ進む矢印 */
  function setupHero() {
    var data = BASE_TL || [];
    var hero = document.getElementById('top');
    if (!hero) return;
    if (data.length) {
      var ym = function (d) { return String(d).split('〜')[0].slice(0, 7); };
      /* 始まりだけを書き、終わりは書かない(終わった話に見せない) */
      var period = el('p', 'hero-period', ym(data[0].date) + ' 〜');
      hero.appendChild(period);
    }
    var next = el('a', 'hero-next');
    next.href = '#timeline';
    next.appendChild(el('span', null));
    i18n(function () { next.setAttribute('aria-label', T('heroNext')); });
    hero.appendChild(next);
  }

  function absTop(e) { return e.getBoundingClientRect().top + window.pageYOffset; }

  function setupProgress() {
    var wrap = document.getElementById('progress');
    var bar = document.getElementById('progressBar');
    var hereCh = document.getElementById('hereCh');
    var hereSub = document.getElementById('hereSub');
    if (!document.getElementById('letterBody')) return;
    var ticking = false, chSeen = {};
    function upd() {
      ticking = false;
      var body = document.getElementById('letterBody');
      var r = body.getBoundingClientRect();
      var total = r.height - window.innerHeight * 0.6;
      var done = NAV_H - r.top;
      if (done < 0 || r.bottom < READ_Y) { wrap.hidden = true; return; }
      wrap.hidden = false;
      bar.style.width = Math.min(100, Math.max(0, done / total * 100)) + '%';
      var th = READ_Y + 12;
      var ci = -1;
      for (var i = 0; i < chapterEls.length; i++) {
        if (chapterEls[i].getBoundingClientRect().top <= th) ci = i;
      }
      if (ci >= 0 && !chSeen[ci]) { chSeen[ci] = true; track('chapter', window.LETTER.chapters[ci].id); }
      var chText = ci < 0 ? T('letter') : window.LETTER.chapters[ci].title;
      var subText = '';
      if (ci >= 0) {
        Array.prototype.forEach.call(chapterEls[ci].querySelectorAll('h4'), function (h) {
          if (h.getBoundingClientRect().top <= th) subText = h.textContent;
        });
      }
      if (hereCh.textContent !== chText) hereCh.textContent = chText;
      if (hereSub.textContent !== subText) hereSub.textContent = subText;
      wrap.classList.toggle('has-sub', !!subText);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(upd); }
    }, { passive: true });
    window.addEventListener('resize', upd);
    refreshProgress = upd;
    upd();
  }
  var refreshProgress = null;

  /* ---------- nav highlight ---------- */
  function setupNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
    var secs = links.map(function (a) { return document.getElementById(a.getAttribute('data-sec')); });
    var ticking = false, secSeen = {};
    function upd() {
      ticking = false;
      var y = window.pageYOffset + NAV_H + window.innerHeight * 0.3;
      var cur = -1;
      secs.forEach(function (s, i) { if (s && absTop(s) <= y) cur = i; });
      if (cur >= 0 && !secSeen[cur]) { secSeen[cur] = true; track('section', links[cur].getAttribute('data-sec')); }
      links.forEach(function (a, i) {
        if (i === cur) a.classList.add('on'); else a.classList.remove('on');
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(upd); }
    }, { passive: true });
    upd();
  }

  /* ---------- アクセス記録 ---------- */
  var track = (function () {
    var url = window.CONFIG && window.CONFIG.trackUrl;
    if (!url) return function () {};
    function rid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
    var vid;
    try { vid = localStorage.getItem('vid') || rid(); localStorage.setItem('vid', vid); } catch (_) { vid = 'nols'; }
    var base = {
      sid: rid(), vid: vid,
      screen: screen.width + 'x' + screen.height + '@' + (window.devicePixelRatio || 1),
      lang: navigator.language,
      tz: (window.Intl && Intl.DateTimeFormat().resolvedOptions().timeZone) || '',
      ref: document.referrer, path: location.pathname + location.search
    };
    var uad = navigator.userAgentData;
    var ready = uad && uad.getHighEntropyValues
      ? uad.getHighEntropyValues(['model', 'platformVersion']).then(function (h) {
          base.model = h.model || ''; base.platform = (h.platform || '') + ' ' + (h.platformVersion || '');
        }, function () {})
      : null;
    function send(event, detail) {
      var o = { event: event, detail: detail == null ? '' : String(detail), ui: LANG };
      for (var k in base) o[k] = base[k];
      var body = JSON.stringify(o);
      try {
        if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }))) return;
      } catch (_) {}
      try { fetch(url, { method: 'POST', body: body, keepalive: true, mode: 'cors' }); } catch (_) {}
    }
    var t0 = Date.now(), left = false, maxPct = 0;
    window.addEventListener('scroll', function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var pct = h > 0 ? Math.round(window.pageYOffset / h * 100) : 100;
      if (pct > maxPct) maxPct = pct;
    }, { passive: true });
    if (ready) ready.then(function () { send('view'); }); else send('view');
    function leave() {
      if (left) return; left = true;
      send('leave', Math.round((Date.now() - t0) / 1000) + 's, max ' + maxPct + '%');
    }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') leave();
      else { left = false; t0 = Date.now(); send('back'); }
    });
    window.addEventListener('pagehide', leave);
    return send;
  })();

  /* ---------- DM + modal ---------- */
  function setupDM() {
    var root = document.getElementById('dmRoot');
    var dlg = document.getElementById('vpnDialog');
    var openBtn = document.getElementById('vpnOpen');
    var cancel = document.getElementById('vpnCancel');
    var sites = (window.CONFIG && window.CONFIG.dmSites) || [];
    var pendingUrl = null, trigger = null;

    sites.forEach(function (s) {
      var b = el('button', 'dm-btn');
      b.type = 'button';
      var bl = b.appendChild(el('b')), bd = b.appendChild(el('span'));
      i18n(function () { bl.textContent = pickText(s.label); bd.textContent = pickText(s.desc); });
      b.addEventListener('click', function () {
        pendingUrl = s.url;
        track('dm', s.id);
        trigger = b;
        if (typeof dlg.showModal === 'function') {
          dlg.showModal();
          cancel.focus();
        } else {
          dlg.setAttribute('open', '');
        }
      });
      root.appendChild(b);
    });

    function close() {
      if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
    }
    cancel.addEventListener('click', close);
    openBtn.addEventListener('click', function () {
      var u = pendingUrl;
      close();
      if (u) { track('dm-open', u); window.open(u, '_blank', 'noopener'); }
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener('close', function () {
      pendingUrl = null;
      if (trigger) trigger.focus();
    });
  }

  /* 開いたときは必ず表紙から。アドレスに #timeline などが残っていても、前回の位置を覚えていても飛ばない */
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  if (window.location.hash && window.history.replaceState) {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }
  window.scrollTo(0, 0);
  /* ページ内リンクはアドレスに # を付けずにスクロールだけする(再読み込みで飛ばないように) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
  });

  localizeData();
  i18n(applyStatic);
  setupLang();
  setupLangHint();
  renderTimeline();
  setupYears();
  setupHero();
  i18n(renderLetter);
  setupSecret();
  setupProgress();
  setupNav();
  setupDM();
  setupAutoOpen();
})();
