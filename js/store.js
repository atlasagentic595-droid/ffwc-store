(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (n) { return '$' + n.toFixed(n % 1 ? 2 : 0); };
  var C = window.BLITZ_CATALOG, P = C.products, byId = {};
  P.forEach(function (p) { byId[p.id] = p; });
  var BX = 'Blitz × World Champs';
  var CATS = ['Drinkware', 'Bags', 'Tees & Hoodies', 'Hats', 'Stickers', 'Youth'];
  $('#yr').textContent = new Date().getFullYear();

  // ---------- toast ----------
  function toast(t) { var el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 2200); }

  // ---------- categories ----------
  var CAT_IMG = { Drinkware: 'WC-BOTTLE', Bags: 'WC-TOTE', 'Tees & Hoodies': 'WC-TEE',
                  Hats: 'WC-HAT', Stickers: 'WC-STICKER', Youth: 'WC-YTH', 'Blitz × World Champs': 'BX-LEG' };
  $('#catRow').innerHTML = CATS.map(function (c) {
    var p = P.filter(function (x) { return x.style === CAT_IMG[c]; })[0] ||
            P.filter(function (x) { return x.category === c; })[0];
    var img = p.colors[0].images[0];
    return '<a class="cat" href="#shop" data-cat="' + c + '"><img src="' + img + '-sm.webp" alt="" loading="lazy"><span>' + c + '</span></a>';
  }).join('');

  // ---------- grid ----------
  var current = 'all';
  $('#filters').innerHTML = ['all'].concat(CATS).map(function (c) {
    return '<button role="tab" aria-selected="' + (c === 'all') + '" data-cat="' + c + '">' + (c === 'all' ? 'All' : c) + '</button>';
  }).join('');
  function card(p) {
    var c = p.colors[0], imgs = c.images;
    var dots = p.colors.slice(0, 6).map(function (k, i) {
      return '<button type="button" style="background:' + k.hex + '" aria-label="' + esc(k.name) + '" aria-pressed="' + (i === 0) + '" data-dot="' + i + '"></button>';
    }).join('') + (p.colors.length > 6 ? '<span class="more">+' + (p.colors.length - 6) + '</span>' : '');
    return '<article class="card" data-id="' + p.id + '" tabindex="0" aria-label="' + esc(p.name) + ', ' + money(p.price) + '">' +
      '<div class="ph"><img class="a" src="' + imgs[0] + '-sm.webp" alt="' + esc(p.name + ' in ' + c.name) + '" loading="lazy">' +
      (imgs[1] ? '<img class="b" src="' + imgs[1] + '-sm.webp" alt="" loading="lazy">' : '') +
      '<div class="qa"><span>Quick add</span>' + p.sizes.map(function (z) { return '<button type="button" data-qa="' + z + '" aria-label="Add size ' + z + ' to bag">' + z + '</button>'; }).join('') + '</div></div>' +
      '<div class="meta"><div><h3>' + esc(p.name) + '</h3><p class="sub">' + p.colors.length + ' color' + (p.colors.length > 1 ? 's' : '') + '</p></div><span class="pr">' + money(p.price) + '</span></div>' +
      '<div class="dots">' + dots + '</div></article>';
  }
  function renderGrid() {
    var list = P.filter(function (p) { return p.category !== BX && (current === 'all' || p.category === current); });
    $('#grid').innerHTML = list.map(card).join('');
    $('#count').textContent = list.length + ' product' + (list.length === 1 ? '' : 's');
    $$('#filters button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.cat === current); });
    $$('.cats a').forEach(function (a) { a.setAttribute('aria-current', a.dataset.cat === current); });
  }
  renderGrid();
  $('#bxGrid').innerHTML = P.filter(function (p) { return p.category === BX; }).map(card).join('');
  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-cat]');
    if (f) { current = f.dataset.cat; renderGrid(); }
  });
  $$('#grid, #bxGrid').forEach(function (g) { g.addEventListener('click', function (e) {
    var cardEl = e.target.closest('.card'); if (!cardEl) return;
    var p = byId[cardEl.dataset.id], dot = e.target.closest('[data-dot]'), qa = e.target.closest('[data-qa]');
    if (qa) { e.stopPropagation(); addToBag(p, +(cardEl.dataset.color || 0), qa.dataset.qa); return; }
    if (dot) {
      e.stopPropagation();
      var c = p.colors[+dot.dataset.dot];
      $('.ph .a', cardEl).src = c.images[0] + '-sm.webp';
      $('.ph .a', cardEl).alt = p.name + ' in ' + c.name;
      var b = $('.ph .b', cardEl); if (b && c.images[1]) b.src = c.images[1] + '-sm.webp';
      $$('[data-dot]', cardEl).forEach(function (d) { d.setAttribute('aria-pressed', d === dot); });
      cardEl.dataset.color = dot.dataset.dot;
      return;
    }
    openProduct(p.id, +(cardEl.dataset.color || 0));
  }); });
  $$('#grid, #bxGrid').forEach(function (g) { g.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var cardEl = e.target.closest('.card'); if (!cardEl || e.target !== cardEl) return;
    e.preventDefault(); openProduct(cardEl.dataset.id, +(cardEl.dataset.color || 0));
  }); });

  // ---------- product ----------
  var pdp = $('#pdp'), sel = { p: null, c: 0, s: null, i: 0 };
  function openProduct(id, colorIndex) {
    var p = byId[id]; if (!p) return;
    sel = { p: p, c: Math.max(0, Math.min(colorIndex || 0, p.colors.length - 1)), s: p.sizes.length === 1 ? p.sizes[0] : null, i: 0 };
    $('#pdpCat').textContent = p.category;
    $('#pdpName').textContent = p.name;
    $('#pdpPrice').textContent = money(p.price);
    $('#pdpBlurb').textContent = p.blurb;
    $('#pdpSpecs').innerHTML = '<li>' + esc(p.fabric) + '</li><li>Fabric weight ' + esc(p.weight) + '</li><li>Sizes ' + esc(p.sizes.join(', ')) + '</li><li>Style ' + esc(p.style) + '</li>';
    $('#pdpSizes').innerHTML = p.sizes.map(function (s) { return '<button type="button" role="radio" aria-checked="' + (s === sel.s) + '" data-size="' + s + '">' + s + '</button>'; }).join('');
    $('#pdpErr').textContent = '';
    var vw = $('#pdpVideoWrap'), v = $('#pdpVideo');
    vw.hidden = !p.video;
    if (p.video) { v.src = p.video; v.play().catch(function () {}); }
    renderColor();
    if (!pdp.open) pdp.showModal();
    if (location.hash !== '#p/' + p.id) history.replaceState(null, '', '#p/' + p.id);
  }
  function renderColor() {
    var p = sel.p, c = p.colors[sel.c];
    $('#pdpColor').textContent = c.name;
    $('#pdpSwatches').innerHTML = p.colors.map(function (k, i) {
      return '<button type="button" role="radio" aria-checked="' + (i === sel.c) + '" aria-label="' + esc(k.name) + '" title="' + esc(k.name) + '" style="background:' + k.hex + '" data-color="' + i + '"></button>';
    }).join('');
    $('#pdpThumbs').innerHTML = c.images.map(function (im, i) {
      return '<button type="button" aria-label="Photo ' + (i + 1) + ' of ' + c.images.length + '" aria-current="' + (i === sel.i) + '" data-img="' + i + '"><img src="' + im + '-sm.webp" alt=""></button>';
    }).join('');
    showImg(sel.i);
  }
  function showImg(i) {
    var c = sel.p.colors[sel.c], img = $('#pdpImg');
    sel.i = Math.max(0, Math.min(i, c.images.length - 1));
    img.classList.add('fade');
    var next = new Image(); next.src = c.images[sel.i] + '.webp';
    next.onload = function () { img.src = next.src; img.alt = sel.p.name + ' in ' + c.name; img.classList.remove('fade'); };
    $$('#pdpThumbs button').forEach(function (b) { b.setAttribute('aria-current', +b.dataset.img === sel.i); });
  }
  $('#pdpSwatches').addEventListener('click', function (e) { var b = e.target.closest('[data-color]'); if (!b) return; sel.c = +b.dataset.color; sel.i = 0; renderColor(); });
  $('#pdpThumbs').addEventListener('click', function (e) { var b = e.target.closest('[data-img]'); if (b) showImg(+b.dataset.img); });
  $('#pdpSizes').addEventListener('click', function (e) {
    var b = e.target.closest('[data-size]'); if (!b) return;
    sel.s = b.dataset.size; $('#pdpErr').textContent = '';
    $$('#pdpSizes button').forEach(function (x) { x.setAttribute('aria-checked', x === b); });
  });
  // arrow keys inside the radio groups
  [['#pdpSwatches', '[data-color]'], ['#pdpSizes', '[data-size]']].forEach(function (g) {
    $(g[0]).addEventListener('keydown', function (e) {
      if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].indexOf(e.key) < 0) return;
      var items = $$(g[1], this), i = items.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); var n = items[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length];
      n.click(); n.focus();
    });
  });
  // swipe between photos on phones
  (function () {
    var x0 = null, el = $('.main-img');
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) showImg(sel.i + (dx < 0 ? 1 : -1)); x0 = null; });
  })();
  $('#pdpAdd').addEventListener('click', function () {
    if (!sel.s) { $('#pdpErr').textContent = 'Pick a size first.'; $('#pdpSizes button') && $('#pdpSizes button').focus(); return; }
    addToBag(sel.p, sel.c, sel.s);
    pdp.close();
  });
  pdp.addEventListener('close', function () { $('#pdpVideo').pause(); if (location.hash.indexOf('#p/') === 0) history.replaceState(null, '', location.pathname); });

  // ---------- bag (saved on this device) ----------
  var KEY = 'blitz-bag-v1', bag = [];
  try { bag = JSON.parse(localStorage.getItem(KEY) || '[]').filter(function (l) { return byId[l.id]; }); } catch (e) { bag = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch (e) {} }
  function addToBag(p, ci, size) {
    var color = p.colors[ci].name, line = bag.filter(function (l) { return l.id === p.id && l.color === color && l.size === size; })[0];
    if (line) line.qty = Math.min(10, line.qty + 1); else bag.push({ id: p.id, color: color, size: size, qty: 1 });
    save(); renderBag();
    var b = $('#bagBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    toast('Added: ' + p.name + ', ' + color + ', ' + size);
  }
  function renderBag() {
    var n = bag.reduce(function (s, l) { return s + l.qty; }, 0), sub = 0;
    $('#bagN').textContent = n; $('#bagN').dataset.n = n;
    $('#bagBtn').setAttribute('aria-label', 'Open your bag, ' + n + ' item' + (n === 1 ? '' : 's'));
    $('#bagItems').innerHTML = bag.length ? bag.map(function (l, i) {
      var p = byId[l.id], c = p.colors.filter(function (k) { return k.name === l.color; })[0] || p.colors[0];
      sub += p.price * l.qty;
      return '<div class="line"><img src="' + c.images[0] + '-sm.webp" alt=""><div><b>' + esc(p.name) + '</b><span>' + esc(l.color) + ' · Size ' + esc(l.size) + '</span>' +
        '<div class="qty"><button type="button" data-q="' + i + '" data-d="-1" aria-label="One fewer">−</button><output>' + l.qty + '</output><button type="button" data-q="' + i + '" data-d="1" aria-label="One more">+</button></div>' +
        '<button class="rm" type="button" data-rm="' + i + '">Remove</button></div><span class="lp">' + money(p.price * l.qty) + '</span></div>';
    }).join('') : '<p class="empty">Your bag is empty.</p>';
    $('#bagSub').textContent = money(sub);
  }
  $('#bagItems').addEventListener('click', function (e) {
    var q = e.target.closest('[data-q]'), r = e.target.closest('[data-rm]');
    if (q) { var l = bag[+q.dataset.q]; l.qty = Math.max(1, Math.min(10, l.qty + +q.dataset.d)); }
    else if (r) bag.splice(+r.dataset.rm, 1);
    else return;
    save(); renderBag();
  });
  $('#bagBtn').addEventListener('click', function () { $('#bag').showModal(); });
  renderBag();

  // ---------- checkout: hand the bag to Shopify ----------
  $('#checkout').addEventListener('click', function () {
    if (!bag.length || !window.BLITZ_SHOP) return;
    var parts = [];
    for (var i = 0; i < bag.length; i++) {
      var l = bag[i], v = BLITZ_SHOP.v[byId[l.id].style + '|' + l.color + '|' + l.size];
      if (!v) { toast('Sorry — ' + byId[l.id].name + ' (' + l.color + ', ' + l.size + ') is unavailable right now.'); return; }
      parts.push(v + ':' + l.qty);
    }
    location.href = 'https://' + BLITZ_SHOP.domain + '/cart/' + parts.join(',');
  });

  // ---------- dialogs: close buttons, backdrop click, info links ----------
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    $$('[data-close]', d).forEach(function (b) { b.addEventListener('click', function () { d.close(); }); });
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#p/"]'); if (!a) return;
    var part = a.getAttribute('href').slice(3).split('/'), id = part[0]; if (!byId[id]) return;
    e.preventDefault(); openProduct(id, +(part[1] || 0));
  });
  document.addEventListener('click', function (e) { var o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); $('#' + o.dataset.open).showModal(); } });

  // ---------- hero: shop-the-look dots, placed on the photo as it is cropped ----------
  var SPOTS = [];
  var stageImg = $('#stageImg'), hsWrap = $('#hotspots');
  hsWrap.innerHTML = SPOTS.map(function (s, i) {
    var p = byId[s.id];
    return '<a class="hs' + (s.left ? ' l' : '') + '" href="#p/' + p.id + '" style="animation-delay:' + (0.6 + i * 0.12) + 's" aria-label="Shop the ' + esc(p.name) + ', ' + money(p.price) + '"><span class="tip">' + esc(p.name) + ' <b>' + money(p.price) + '</b></span></a>';
  }).join('');
  function placeSpots() {
    var W = hsWrap.clientWidth, H = hsWrap.clientHeight, iw = 2400, ih = 1340;
    var k = Math.max(W / iw, H / ih), rw = iw * k, rh = ih * k;
    var pos = getComputedStyle(stageImg).objectPosition.split(' ').map(parseFloat);
    var ox = (W - rw) * pos[0] / 100, oy = (H - rh) * pos[1] / 100;
    $$('.hs', hsWrap).forEach(function (a, i) {
      var x = ox + SPOTS[i].x * rw, y = oy + SPOTS[i].y * rh;
      a.style.left = x + 'px'; a.style.top = y + 'px';
      a.hidden = x < 16 || x > W - 16;
    });
  }
  placeSpots(); window.addEventListener('resize', placeSpots);

  // ---------- fitting room: any top over any bottom on one model ----------
  (function () {
    var F = window.BLITZ_FIT, fitSec = $('#fit');
    if (!F || !fitSec || !F.tops.length || !F.bottoms.length) { if (fitSec) fitSec.style.display = 'none'; return; }
    var stage = $('#fitStage'), topImg = $('#fitTop'), botImg = $('#fitBot'), scan = $('#fitScan');
    var view = 'front', cur = { t: 0, b: 0, tc: 0, bc: 0 }, busy = false, lastTop = null, lastBot = null, pending = null;
    function railItem(kind, x, i) {
      var p = byId[x.id];
      return '<button class="ri" type="button" role="radio" aria-checked="' + (i === 0) + '" data-' + kind + '="' + i + '"><img src="' + p.colors[0].images[0] + '-sm.webp" alt="" loading="lazy"><span><b>' + esc(p.name) + '</b><span>' + money(p.price) + '</span></span></button>';
    }
    $('#railTops').innerHTML = F.tops.map(function (x, i) { return railItem('t', x, i); }).join('');
    $('#railBots').innerHTML = F.bottoms.map(function (x, i) { return railItem('b', x, i); }).join('');
    var P = F.palette || {}, C = F.colors || {};
    function slug(id, i) { return (P[id] || [])[i]; }
    function colorSrc(t, b, tc, bc) {
      var top = F.tops[t], bot = F.bottoms[b];
      if (!tc && !bc) return null;
      return C[top.id + ':' + slug(top.id, tc) + '|' + bot.id + ':' + slug(bot.id, bc)] || null;
    }
    function okColors(t, b, tc, bc) { return (!tc && !bc) || !!colorSrc(t, b, tc, bc); }
    function dots(kind) {
      var isT = kind === 't', p = byId[isT ? F.tops[cur.t].id : F.bottoms[cur.b].id];
      $(isT ? '#dotsTop' : '#dotsBot').innerHTML = '<span class="dots-l">' + esc(p.name) + ' colors</span>' + p.colors.map(function (c, i) {
        var ok = isT ? okColors(cur.t, cur.b, i, cur.bc) : okColors(cur.t, cur.b, cur.tc, i);
        if (!ok) return '';
        var on = i === (isT ? cur.tc : cur.bc);
        return '<button type="button" class="dot" role="radio" aria-checked="' + on + '" data-' + kind + 'c="' + i + '" title="' + esc(c.name) + '" aria-label="' + esc(c.name) + '" style="--sw:' + (c.hex || '#999') + '"></button>';
      }).join('');
    }
    function summary() {
      var t = byId[F.tops[cur.t].id], b = byId[F.bottoms[cur.b].id];
      $('#fitSum').innerHTML = '<b>' + esc(t.name) + '</b> <span class="fine">' + esc(t.colors[cur.tc].name) + '</span> + <b>' + esc(b.name) + '</b> <span class="fine">' + esc(b.colors[cur.bc].name) + '</span><span class="tot">' + money(t.price + b.price) + '</span>';
      $('#fitSay').textContent = 'Now wearing the ' + t.name + ' with the ' + b.name + '.';
      topImg.alt = 'Model wearing the ' + t.name + ' and the ' + b.name;
      $$('#railTops .ri').forEach(function (r) { r.setAttribute('aria-checked', +r.dataset.t === cur.t); });
      $$('#railBots .ri').forEach(function (r) { r.setAttribute('aria-checked', +r.dataset.b === cur.b); });
      dots('t'); dots('b');
      var colored = !!(cur.tc || cur.bc);
      $$('#fitViews [data-view]').forEach(function (x) { var off = colored && x.dataset.view !== 'front'; x.disabled = off; x.title = off ? 'Side and back show the main colors' : ''; });
    }
    function show(t, b, instant, tc, bc) {
      tc = tc || 0; bc = bc || 0;
      if (!okColors(t, b, tc, bc)) { if (okColors(t, b, tc, 0)) bc = 0; else if (okColors(t, b, 0, bc)) tc = 0; else tc = bc = 0; }
      if (busy) { pending = [t, b, tc, bc]; return; } busy = true;
      if ((tc || bc) && view !== 'front') { view = 'front'; $$('#fitViews [data-view]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.view === 'front'); }); }
      var top = F.tops[t], bot = F.bottoms[b], lk = (F.looks || {})[top.id + '|' + bot.id], combo = colorSrc(t, b, tc, bc) || (lk ? (lk[view] || lk.front || lk.side || lk.back) : (F.combos || {})[top.id + '|' + bot.id]);
      var topSrc = combo || top.img, hem = combo ? 100 : top.hem;
      var changeTop = topSrc !== lastTop || instant, changeBot = bot.img !== lastBot && (!combo || instant);
      cur = { t: t, b: b, tc: tc, bc: bc }; lastTop = topSrc; if (changeBot) lastBot = bot.img; summary();
      var jobs = [];
      if (changeBot) jobs.push(swap(botImg, bot.img, null));
      if (changeTop) jobs.push(swap(topImg, topSrc, hem));
      var from = changeTop ? 0 : hem, to = changeBot || combo ? 100 : hem;
      if (!instant) { scan.style.setProperty('--from', from + '%'); scan.style.setProperty('--to', to + '%'); scan.classList.remove('go'); void scan.offsetWidth; scan.classList.add('go'); }
      Promise.all(jobs).then(function () { busy = false; if (pending) { var q = pending; pending = null; show(q[0], q[1], false, q[2], q[3]); } });
      function swap(el, src, hem) {
        return new Promise(function (done) {
          var im = new Image(); im.src = src;
          var go = function () {
            if (instant) { el.src = src; if (hem != null) el.style.setProperty('--hem', hem); return done(); }
            var layer = el.cloneNode(); layer.removeAttribute('id'); layer.src = src; layer.classList.add('incoming'); layer.alt = '';
            if (hem != null) layer.style.setProperty('--hem', hem);
            layer.style.clipPath = 'inset(0 0 100% 0)';
            el.after(layer); void layer.offsetWidth; layer.style.clipPath = 'inset(0 0 0% 0)';
            setTimeout(function () { el.src = src; if (hem != null) el.style.setProperty('--hem', hem); setTimeout(function () { layer.remove(); done(); }, 60); }, 720);
          };
          im.decode ? im.decode().then(go, go) : (im.onload = go);
        });
      }
    }
    // keep the top layer above any incoming bottom layer
    topImg.style.zIndex = 2; scan.style.zIndex = 3;
    show(0, 0, true);
    F.tops.concat(F.bottoms).map(function (x) { return x.img; }).concat(Object.values(F.combos || {})).forEach(function (src) { var i = new Image(); i.src = src; });
    $('#railTops').addEventListener('click', function (e) { var r = e.target.closest('[data-t]'); if (r) show(+r.dataset.t, cur.b); });
    $('#railBots').addEventListener('click', function (e) { var r = e.target.closest('[data-b]'); if (r) show(cur.t, +r.dataset.b); });
    $('#dotsTop').addEventListener('click', function (e) { var d = e.target.closest('[data-tc]'); if (d) show(cur.t, cur.b, false, +d.dataset.tc, cur.bc); });
    $('#dotsBot').addEventListener('click', function (e) { var d = e.target.closest('[data-bc]'); if (d) show(cur.t, cur.b, false, cur.tc, +d.dataset.bc); });
    $$('#fitViews [data-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        view = btn.dataset.view; lastTop = null;
        $$('#fitViews [data-view]').forEach(function (x) { x.setAttribute('aria-pressed', x === btn); });
        show(cur.t, cur.b, false, cur.tc, cur.bc);
      });
    });
    $('#fitShuffle').addEventListener('click', function () {
      var t, b; do { t = Math.floor(Math.random() * F.tops.length); b = Math.floor(Math.random() * F.bottoms.length); } while (t === cur.t && b === cur.b);
      show(t, b);
    });
    // add the look: choose a size for each piece
    var look = {};
    $('#fitAdd').addEventListener('click', function () {
      var items = [byId[F.tops[cur.t].id], byId[F.bottoms[cur.b].id]], ci = [cur.tc, cur.bc]; look = {};
      $('#lookRows').innerHTML = items.map(function (p, k) {
        var col = p.colors[ci[k]] || p.colors[0];
        return '<div class="look-line"><img src="' + col.images[0] + '-sm.webp" alt=""><div><b>' + esc(p.name) + '</b><span class="fine">' + esc(col.name) + ' · ' + money(p.price) + '</span>' +
          '<div class="sizes" role="radiogroup" aria-label="Size for ' + esc(p.name) + '">' + p.sizes.map(function (z) { return '<button type="button" role="radio" aria-checked="false" data-lp="' + p.id + '" data-ls="' + z + '">' + z + '</button>'; }).join('') + '</div></div></div>';
      }).join('');
      $('#lookErr').textContent = ''; $('#lookDlg').showModal();
    });
    $('#lookRows').addEventListener('click', function (e) {
      var b = e.target.closest('[data-ls]'); if (!b) return;
      look[b.dataset.lp] = b.dataset.ls; $('#lookErr').textContent = '';
      $$('[data-lp="' + b.dataset.lp + '"]', this).forEach(function (x) { x.setAttribute('aria-checked', x === b); });
    });
    $('#lookAdd').addEventListener('click', function () {
      var ids = [F.tops[cur.t].id, F.bottoms[cur.b].id];
      if (!ids.every(function (id) { return look[id]; })) { $('#lookErr').textContent = 'Pick a size for both pieces.'; return; }
      ids.forEach(function (id) { addToBag(byId[id], id === F.tops[cur.t].id ? cur.tc : id === F.bottoms[cur.b].id ? cur.bc : 0, look[id]); });
      toast('Added the look: ' + byId[ids[0]].name + ' + ' + byId[ids[1]].name);
      $('#lookDlg').close();
    });
  })();

  // ---------- card tilt + light glare (mouse only) ----------
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    $$('#grid, #bxGrid').forEach(function (g) { g.addEventListener('mousemove', function (e) {
      var ph = e.target.closest('.ph'); if (!ph) return;
      var r = ph.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      ph.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg'); ph.style.setProperty('--rx', ((.5 - y) * 7).toFixed(2) + 'deg');
      ph.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); ph.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    }); });
    $$('#grid, #bxGrid').forEach(function (g) { g.addEventListener('mouseout', function (e) {
      var ph = e.target.closest('.ph'); if (ph && !ph.contains(e.relatedTarget)) { ph.style.setProperty('--rx', '0deg'); ph.style.setProperty('--ry', '0deg'); }
    }); });
  }

  // ---------- reveal sections as they scroll in ----------
  document.documentElement.classList.add('js');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: .12 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else $$('.reveal').forEach(function (el) { el.classList.add('in'); });

  // ---------- tap a lookbook photo: shop everything the model wears ----------
  $$('.looks .look').forEach(function (fig) {
    var img = fig.querySelector('img'); if (!img) return;
    img.style.cursor = 'pointer';
    img.setAttribute('role', 'button');
    img.addEventListener('click', function () {
      var rows = '';
      $$('.chip', fig).forEach(function (ch) {
        var part = ((ch.getAttribute('href') || '').split('#p/')[1] || '').split('/'),
            id = part[0], p = byId[id];
        if (!p) return;
        var c = p.colors[+(part[1] || 0)] || p.colors[0];
        rows += '<a class="look-line" href="#p/' + p.id + (part[1] ? '/' + part[1] : '') + '"><img src="' + c.images[0] + '-sm.webp" alt="">' +
          '<div><b>' + esc(p.name) + '</b><span class="fine">' + money(p.price) +
          ' · tap to pick color and size</span></div></a>';
      });
      if (!rows) return;
      $('#lookRows').innerHTML = rows;
      $('#lookErr').textContent = '';
      $('#lookAdd').style.display = 'none';
      $('#lookH').textContent = 'Shop this look';
      $('#lookDlg').showModal();
    });
  });
  $('#lookRows').addEventListener('click', function (e) {
    if (e.target.closest('a[href^="#p/"]')) $('#lookDlg').close();
  });

  // ---------- deep links: #p/<id> opens that product ----------
  function route() { var m = location.hash.match(/^#p\/([^\/]+)(?:\/(\d+))?$/); if (m && byId[m[1]]) openProduct(m[1], +(m[2] || 0)); }
  window.addEventListener('hashchange', route); route();
})();
