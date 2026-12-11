/* =========================================================
   江名琱 · 剪辑作品集  —  交互脚本
   ========================================================= */
(function () {
  'use strict';

  var D = window.PORTFOLIO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var isTouchDevice = window.matchMedia('(hover: none)').matches ||
                      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  // 手机 / 窄屏用体积更小的视频，避免首次加载卡住
  var compact = isTouchDevice || window.innerWidth <= 820;
  var byId = {};
  D.projects.forEach(function (p) { byId[p.id] = p; });

  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------------------------------------------------
     全局：同一时间只允许一个视频播放
     --------------------------------------------------- */
  function pauseOthers(except) {
    $$('video').forEach(function (v) {
      if (v !== except && !v.paused) { try { v.pause(); } catch (e) {} }
    });
    if (reelVideo !== except && !reelVideo.paused) { try { reelVideo.pause(); } catch (e) {} }
  }

  /* ===================================================
     1. 文本注入
     =================================================== */
  function paintProfile() {
    var p = D.profile;
    $$('.hero__title').forEach(function (n) { n.textContent = p.name; });
    var bn = $('.brand__name'); if (bn) bn.textContent = p.name;
    var bm = $('.brand__mark'); if (bm) bm.textContent = p.name.slice(0, 1);
    var hr = $('.hero__role');
    if (hr) {
      hr.innerHTML = p.role.split('/').map(function (t) {
        return t.trim();
      }).join(' <span class="slash">/</span> ');
    }
    var hs = $('.hero__sub'); if (hs) hs.textContent = p.ledeSub;
    var hm = $('.hero__meta');
    if (hm) {
      hm.innerHTML = '<b>0' + D.projects.length + '</b> 支精选作品<i aria-hidden="true"></i>' +
        p.crafts.join(' · ');
    }
    var y = $('#year'); if (y) y.textContent = p.year;
    document.title = p.name + ' · 短视频剪辑作品集';
  }

  function paintCrafts() {
    var wrap = $('#heroCrafts');
    if (!wrap) return;
    wrap.innerHTML = '';
    D.profile.crafts.forEach(function (c) { wrap.appendChild(h('li', null, c)); });
  }

  /* ===================================================
     2. 首屏混剪播放器
     =================================================== */
  var reel = $('#reel');
  var reelVideo = $('#reelVideo');
  var reelProg = $('#reelProg');
  var reelStarted = false;

  var reelPosterHidden = false;
  function hideReelPoster() {
    if (reelPosterHidden) return;
    reelPosterHidden = true;
    var bg = document.getElementById('reelPoster');
    if (bg) bg.style.opacity = '0';
  }

  function markReel(state) {
    var playing = state === 'playing';
    reel.classList.toggle('is-playing', playing);
    reel.classList.toggle('is-paused', !playing);
    var huge = document.getElementById('reelPlay');
    if (huge) {
      huge.style.opacity = playing ? '0' : '1';
      huge.style.pointerEvents = playing ? 'none' : 'auto';
      huge.setAttribute('aria-hidden', playing ? 'true' : 'false');
    }
  }

  function reelPlay() {
    reelVideo.muted = true;
    reel.classList.remove('is-unmuted');
    var p = reelVideo.play();
    if (p && p.catch) p.catch(function () { markReel('paused'); });
  }

  function reelToggle() {
    if (reelVideo.paused) reelPlay(); else reelVideo.pause();
  }

  function initReel() {
    if (!reel || !reelVideo) return;

    reelVideo.preload = compact ? 'none' : 'metadata';
    reelVideo.src = compact ? 'assets/video/reel-m.mp4' : 'assets/video/reel.mp4';
    reelVideo.muted = true;
    markReel('paused');

    reelVideo.addEventListener('playing', function () { markReel('playing'); hideReelPoster(); });
    reelVideo.addEventListener('pause', function () { markReel('paused'); });

    var saveData = navigator.connection && navigator.connection.saveData;
    var slow = navigator.connection && /2g/.test(navigator.connection.effectiveType || '');

    // 桌面端才自动静音播放；手机端保持封面，点一下再加载，省流量也不卡
    if (!compact && !reduceMotion && !saveData && !slow && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && !reelStarted) { reelStarted = true; reelPlay(); }
        });
      }, { threshold: 0.35 });
      io.observe(reel);
    } else {
      markReel('paused');
    }

    reelVideo.addEventListener('timeupdate', function () {
      if (reelVideo.currentTime > 0.05) hideReelPoster();
      var d = reelVideo.duration || 1;
      var pct = (reelVideo.currentTime / d) * 100;
      reelProg.querySelector('i').style.width = pct + '%';
      reelProg.setAttribute('aria-valuenow', Math.round(pct));
    });

    // 点击进度条跳转
    var seeking = false;
    function seekFromEvent(e) {
      var r = reelProg.getBoundingClientRect();
      var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      var pct = Math.min(1, Math.max(0, x / r.width));
      if (reelVideo.duration) reelVideo.currentTime = pct * reelVideo.duration;
    }
    reelProg.addEventListener('pointerdown', function (e) {
      seeking = true; seekFromEvent(e);
      try { reelProg.setPointerCapture(e.pointerId); } catch (err) {}
    });
    reelProg.addEventListener('pointermove', function (e) { if (seeking) seekFromEvent(e); });
    reelProg.addEventListener('pointerup', function () { seeking = false; });
    reelProg.addEventListener('pointercancel', function () { seeking = false; });

    $$('[data-reel]', reel).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-reel');
        if (act === 'toggle') { reelToggle(); }
        if (act === 'mute') {
          reelVideo.muted = !reelVideo.muted;
          reel.classList.toggle('is-unmuted', !reelVideo.muted);
          btn.setAttribute('aria-label', reelVideo.muted ? '开启声音' : '静音');
          if (!reelVideo.muted && reelVideo.paused) reelPlay();
        }
        if (act === 'full') { goFullscreen(reel.querySelector('.reel__frame'), reelVideo); }
      });
    });

    var huge = $('#reelPlay');
    if (huge) huge.addEventListener('click', function () { pauseOthers(reelVideo); reelPlay(); });

    if (canHover) {
      reel.addEventListener('mouseenter', function () {
        if (!reelStarted) { reelStarted = true; reelPlay(); }
      });
    }
  }

  function goFullscreen(node, video) {
    var req = node.requestFullscreen || node.webkitRequestFullscreen || node.msRequestFullscreen;
    if (req) {
      req.call(node).catch(function () {
        if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      });
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();      // iOS Safari
    } else if (video.requestFullscreen) {
      video.requestFullscreen();
    }
  }

  /* ===================================================
     3. 精选项目
     =================================================== */
  function buildCards() {
    var grid = $('#projectGrid');
    if (!grid) return;
    grid.innerHTML = '';

    D.projects.forEach(function (p, i) {
      var card = h('article', 'card ' + (p.vertical ? 'card--v' : 'card--h card--wide'));
      card.setAttribute('data-id', p.id);

      var media = h('div', 'card__media');
      media.setAttribute('role', 'button');
      media.setAttribute('tabindex', '0');
      media.setAttribute('aria-label', '查看项目：' + p.title);

      var img = h('img');
      img.src = p.poster;
      img.alt = p.title + ' 封面';
      img.loading = i < 2 ? 'eager' : 'lazy';
      img.decoding = 'async';
      media.appendChild(img);

      if (canHover) {
        var pv = document.createElement('video');
        pv.muted = true; pv.loop = true; pv.playsInline = true;
        pv.setAttribute('playsinline', ''); pv.setAttribute('webkit-playsinline', '');
        pv.preload = 'none';
        pv.dataset.src = p.video;
        pv.setAttribute('aria-hidden', 'true');
        media.appendChild(pv);
      }

      media.appendChild(h('div', 'card__veil'));
      media.appendChild(h('span', 'card__idx', '0' + (i + 1)));
      media.appendChild(h('span', 'card__dur', p.duration));
      var play = h('span', 'card__play');
      play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
      media.appendChild(play);

      var open = function () { openProject(p.id); };
      media.addEventListener('click', open);
      media.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });

      if (canHover) attachPreview(media, card);

      var body = h('div', 'card__body');
      body.appendChild(h('p', 'card__type', p.type));
      var t = h('h3', 'card__title', p.title);
      body.appendChild(t);
      body.appendChild(h('p', 'card__desc', p.summary));
      var role = h('p', 'card__role');
      role.appendChild(h('span', null, '职责'));
      role.appendChild(document.createTextNode(p.role));
      body.appendChild(role);

      card.appendChild(media);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function attachPreview(media, card) {
    var v = $('video', media);
    if (!v) return;
    var timer = null;
    media.addEventListener('mouseenter', function () {
      timer = setTimeout(function () {
        if (!v.src) v.src = v.dataset.src;
        pauseOthers(v);
        var pr = v.play();
        if (pr && pr.catch) pr.catch(function () {});
        media.classList.add('is-peeking');
      }, 220);
    });
    media.addEventListener('mouseleave', function () {
      clearTimeout(timer);
      media.classList.remove('is-peeking');
      try { v.pause(); v.currentTime = 0; } catch (e) {}
    });
  }

  /* ===================================================
     4. 项目详情浮层
     =================================================== */
  var sheet = $('#sheet');
  var sheetVideo = $('#sheetVideo');
  var sheetOrder = D.projects.map(function (p) { return p.id; });
  var currentId = null;
  var lastFocus = null;

  function openProject(id) {
    var p = byId[id];
    if (!p || !sheet) return;
    currentId = id;
    lastFocus = document.activeElement;

    $('#sheetType').textContent = p.type;
    $('#sheetTitle').textContent = p.title;
    $('#sheetSummary').textContent = p.summary;
    $('#sheetDuration').textContent = p.duration;
    $('#sheetRole').textContent = p.role;
    $('#sheetYear').textContent = p.year;

    var ul = $('#sheetPoints');
    ul.innerHTML = '';
    (p.detail || []).forEach(function (line) { ul.appendChild(h('li', null, line)); });

    var tags = $('#sheetTags');
    tags.innerHTML = '';
    (p.tags || []).forEach(function (tag) { tags.appendChild(h('li', null, tag)); });

    var media = $('#sheetMedia');
    media.classList.remove('is-ready');
    media.style.backgroundImage = 'url("' + p.poster + '")';

    sheetVideo.poster = p.poster;
    sheetVideo.src = compact ? p.video.replace(/\.mp4$/, '-m.mp4') : p.video;
    sheetVideo.currentTime = 0;

    showOverlay(sheet);
    pauseOthers(sheetVideo);

    var pr = sheetVideo.play();
    if (pr && pr.catch) {
      pr.catch(function () {
        // 无用户手势时静音起播
        sheetVideo.muted = true;
        sheetVideo.play().catch(function () {});
      });
    }

    // 焦点移入浮层容器（不放在按钮上，避免出现焦点环）
    setTimeout(function () {
      var panel = $('.sheet__panel', sheet);
      if (panel) panel.focus({ preventScroll: true });
    }, 60);

    var i = sheetOrder.indexOf(id);
    $('#sheetPrev').disabled = false;
    $('#sheetNext').disabled = false;
    $('#sheetPrev').setAttribute('data-target', sheetOrder[(i - 1 + sheetOrder.length) % sheetOrder.length]);
    $('#sheetNext').setAttribute('data-target', sheetOrder[(i + 1) % sheetOrder.length]);
  }

  function closeSheet() {
    if (!sheet || sheet.hidden) return;
    try { sheetVideo.pause(); } catch (e) {}
    sheetVideo.removeAttribute('src');
    sheetVideo.load();
    hideOverlay(sheet);
    currentId = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* ===================================================
     5. 混剪大屏
     =================================================== */
  var theater = $('#theater');
  var theaterVideo = $('#theaterVideo');

  function openTheater() {
    if (!theater) return;
    theaterVideo.src = 'assets/video/reel.mp4';
    showOverlay(theater);
    pauseOthers(theaterVideo);
    var pr = theaterVideo.play();
    if (pr && pr.catch) pr.catch(function () {});
  }

  function closeTheater() {
    if (!theater || theater.hidden) return;
    try { theaterVideo.pause(); } catch (e) {}
    theaterVideo.removeAttribute('src');
    theaterVideo.load();
    hideOverlay(theater);
  }

  /* ---------------------------------------------------
     浮层通用
     --------------------------------------------------- */
  var openCount = 0;
  function showOverlay(node) {
    node.hidden = false;
    openCount++;
    document.body.classList.add('is-locked');
    var f = node.querySelector('[role="dialog"], .theater__stage') || node;
    if (f && f.focus) f.focus({ preventScroll: true });
  }
  function hideOverlay(node) {
    node.hidden = true;
    openCount = Math.max(0, openCount - 1);
    if (!openCount) document.body.classList.remove('is-locked');
  }

  /* ===================================================
     6. 关于我
     =================================================== */
  function paintAbout() {
    var a = D.about;
    var lead = $('.about__lead');
    if (lead) lead.innerHTML = a.lead.replace('我不出镜', '<em>我不出镜</em>');
    var body = $('#aboutBody');
    if (body) { body.innerHTML = ''; a.body.forEach(function (t) { body.appendChild(h('p', null, t)); }); }
    var q = $('#aboutQuote'); if (q) q.textContent = a.quote;
    var facts = $('#aboutFacts');
    if (facts) {
      facts.innerHTML = '';
      a.facts.forEach(function (f) {
        var row = document.createElement('div');
        row.appendChild(h('dt', null, f.k));
        row.appendChild(h('dd', null, f.v));
        facts.appendChild(row);
      });
    }
  }

  /* ===================================================
     7. 工作经历
     =================================================== */
  function paintExperience() {
    var box = $('#expTimeline');
    if (!box) return;
    box.innerHTML = '';

    var edu = D.education || [];
    var exp = D.experience || [];

    if (edu.length) {
      box.appendChild(h('p', 'tl__group-title', '教育背景'));
      box.appendChild(buildTimeline(edu));
    }
    if (exp.length) {
      box.appendChild(h('p', 'tl__group-title', '培训经历'));
      box.appendChild(buildTimeline(exp));
    }
    if (!edu.length && !exp.length) {
      box.appendChild(placeholderBlock('教育与培训', [
        ['学校 / 机构'], ['专业 / 方向'], ['起止时间']
      ], '这一段由本人补充，未提供的信息不会出现在这里。'));
    }
  }

  function buildTimeline(list) {
    var tl = h('div', 'tl');
    list.forEach(function (e) {
      var item = h('div', 'tl__item');
      item.appendChild(h('p', 'tl__period', e.period || ''));
      item.appendChild(h('h3', 'tl__org', e.org || ''));
      if (e.title) item.appendChild(h('p', 'tl__title', e.title));
      if (e.desc) item.appendChild(h('p', 'tl__desc', e.desc));
      tl.appendChild(item);
    });
    return tl;
  }

  function placeholderBlock(title, rows, note) {
    var box = h('div', 'empty');
    var list = h('div', 'empty__rows');
    rows.forEach(function (r) {
      var row = h('div', 'empty__row');
      row.appendChild(h('span', null, r[0]));
      row.appendChild(h('i'));
      list.appendChild(row);
    });
    box.appendChild(list);
    box.appendChild(h('p', 'empty__note', note));
    return box;
  }

  /* ===================================================
     8. 技能
     =================================================== */
  function paintSkills() {
    var grid = $('#skillGrid');
    if (!grid) return;
    grid.innerHTML = '';
    D.skills.forEach(function (s, i) {
      var card = h('div', 'skill');
      card.appendChild(h('span', 'skill__n', '0' + (i + 1)));
      card.appendChild(h('h3', 'skill__t', s.title));
      card.appendChild(h('p', 'skill__d', s.desc));
      if (s.proof && s.proof.length) {
        var wrap = h('div', 'skill__proof');
        s.proof.forEach(function (pid) {
          var p = byId[pid];
          if (!p) return;
          var b = h('button', null, '↗ ' + p.title.split(' · ')[0]);
          b.type = 'button';
          b.title = '查看作品：' + p.title;
          b.addEventListener('click', function () { openProject(pid); });
          wrap.appendChild(b);
        });
        card.appendChild(wrap);
      }
      grid.appendChild(card);
    });

    var sw = $('#softwareList');
    if (sw) {
      sw.innerHTML = '';
      D.software.forEach(function (s) {
        var li = h('li');
        li.appendChild(h('span', 'sw__badge', s.short || s.name.slice(0, 2)));
        var wrap = h('div');
        wrap.appendChild(h('p', 'sw__name', s.name));
        wrap.appendChild(h('p', 'sw__use', s.use));
        li.appendChild(wrap);
        sw.appendChild(li);
      });
    }

    var pl = $('#pluginList');
    if (pl) {
      pl.innerHTML = '';
      (D.certs || []).forEach(function (n) { pl.appendChild(h('li', null, n)); });
    }
  }

  /* ===================================================
     9. 简历 —— 由 assets/js/resume.js 渲染（与 PDF 打印页共用）
     =================================================== */

  /* ===================================================
     10. 联系方式
     =================================================== */
  function paintContact() {
    var box = $('#contactRows');
    if (!box) return;
    box.innerHTML = '';

    var rows = [
      { label: 'WeChat', value: D.contact.wechat, prefix: '' },
      { label: 'Email', value: D.contact.email, prefix: '' },
      { label: 'Phone', value: D.contact.phone, prefix: '' }
    ].filter(function (r) { return r.value || r.label !== 'Phone'; });

    var hasAny = D.contact.wechat || D.contact.email || D.contact.phone;

    rows.forEach(function (r) {
      var row = h('div', 'crow');
      row.appendChild(h('span', 'crow__label', r.label));

      var val = h('span', 'crow__value' + (r.value ? '' : ' is-empty'), r.value || '待补充');
      row.appendChild(val);

      if (r.value) {
        var btn = h('button', 'crow__copy');
        btn.type = 'button';
        btn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5H6a2 2 0 0 0-2 2v9"/></svg>复制';
        btn.addEventListener('click', function () { copyText(r.value, btn); });
        row.appendChild(btn);
      }
      box.appendChild(row);
    });

    if (!hasAny && box.parentNode) {
      var hint = h('p', 'contact__hint', '联系方式由本人补充后自动显示，届时可一键复制。');
      box.parentNode.insertBefore(hint, box.nextSibling);
    }
  }

  function copyText(text, btn) {
    var done = function () {
      btn.classList.add('is-done');
      var old = btn.textContent;
      btn.textContent = '已复制';
      setTimeout(function () { btn.classList.remove('is-done'); btn.textContent = old; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { legacyCopy(text); done(); });
    } else {
      legacyCopy(text); done();
    }
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ===================================================
     11. 导航 / 抽屉 / 滚动
     =================================================== */
  function initNav() {
    var nav = $('#nav');
    var burger = $('#burger');
    var drawer = $('#drawer');

    var onScroll = function () {
      if (nav) nav.classList.toggle('is-stuck', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function setDrawer(open) {
      if (!drawer || !burger) return;
      drawer.hidden = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
      document.body.classList.toggle('is-locked', open || openCount > 0);
    }

    if (burger) {
      burger.addEventListener('click', function () {
        setDrawer(drawer.hidden);
      });
    }
    if (drawer) {
      $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
    }
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080 && drawer && !drawer.hidden) setDrawer(false);
    });

    // 当前区块高亮
    var links = $$('.nav__links a');
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var sections = $$('main section[id]');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var a = map[en.target.id];
          if (!a) return;
          if (en.isIntersecting) {
            links.forEach(function (l) { l.classList.remove('is-active'); });
            a.classList.add('is-active');
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(function (s) { io.observe(s); });
    }
  }

  function initReveal() {
    var sel = '.sec-head, .card, .skill, .factcard, .paper, .crow, .sw li, .empty';
    var targets = $$(sel);
    if (!('IntersectionObserver' in window) || reduceMotion) return; // 不隐藏，直接可见

    targets.forEach(function (t) { t.classList.add('reveal'); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    targets.forEach(function (t) { io.observe(t); });

    // 兜底：无论观察器是否触发，2.6s 后全部可见
    setTimeout(function () {
      $$('.reveal').forEach(function (t) { t.classList.add('is-in'); });
    }, 2600);
  }

  /* ===================================================
     12. 事件绑定
     =================================================== */
  function bind() {
    var watch = $('#watchReel');
    if (watch) watch.addEventListener('click', openTheater);

    $$('[data-close]').forEach(function (n) {
      n.addEventListener('click', function () {
        if (!sheet.hidden) closeSheet();
        if (theater && !theater.hidden) closeTheater();
      });
    });

    ['loadeddata', 'playing'].forEach(function (ev) {
      sheetVideo.addEventListener(ev, function () {
        var m = $('#sheetMedia');
        if (m) m.classList.add('is-ready');
      });
    });

    var sp = $('#sheetPrev'), sn = $('#sheetNext');
    if (sp) sp.addEventListener('click', function () { openProject(sp.getAttribute('data-target')); });
    if (sn) sn.addEventListener('click', function () { openProject(sn.getAttribute('data-target')); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (theater && !theater.hidden) closeTheater();
        else if (sheet && !sheet.hidden) closeSheet();
        else if (drawer && !drawer.hidden) {
          drawer.hidden = true;
          $('#burger').setAttribute('aria-expanded', 'false');
          document.body.classList.remove('is-locked');
        }
      }
      if (!sheet.hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        var t = e.key === 'ArrowRight' ? $('#sheetNext') : $('#sheetPrev');
        if (t) t.click();
      }
    });

    // 点击浮层空白处关闭
    $$('.sheet__backdrop, .theater__backdrop').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.classList.contains('theater__backdrop')) closeTheater(); else closeSheet();
      });
    });

    // 页面隐藏时暂停所有视频
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) pauseOthers(null);
    });
  }

  /* ===================================================
     启动
     =================================================== */
  function boot() {
    paintProfile();
    paintCrafts();
    buildCards();
    paintAbout();
    paintExperience();
    paintSkills();
    var paper = $('#resumePaper');
    if (paper && window.renderResumeData) window.renderResumeData(paper);
    paintContact();
    initNav();
    initReel();
    bind();
    initReveal();
    openFromLink();
  }

  /* 支持 ?p=p1 或 #p1 直接打开某个作品（方便单独发给 HR） */
  function openFromLink() {
    var id = null;
    try {
      id = new URLSearchParams(location.search).get('p');
    } catch (e) {}
    if (!id && /^#p[0-9]+$/.test(location.hash)) id = location.hash.slice(1);
    if (id && byId[id]) {
      setTimeout(function () { openProject(id); }, 240);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
