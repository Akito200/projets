/* Petromag — interactions du site (sans dépendance, compatible navigateurs récents) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var csrf = document.body.dataset.csrf;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lockScroll = function (on) { document.body.style.overflow = on ? 'hidden' : ''; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- En-tête au défilement ---------- */
  var header = $('#header');
  var onScroll = function () { if (header) header.classList.toggle('scrolled', window.scrollY > 30); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Overlays génériques (menu mobile, recherche, panier) ---------- */
  /* <dialog> natifs ouverts avec showModal() : focus piégé, reste de la page inerte,
     Échap géré par le navigateur, focus rendu au bouton d'origine à la fermeture. */
  function overlay(el, trigger) {
    if (!el) return null;
    var timer;
    var setExpanded = function (v) { if (trigger) trigger.setAttribute('aria-expanded', v ? 'true' : 'false'); };
    var api = {
      open: function () {
        clearTimeout(timer);
        if (!el.open) { if (el.showModal) el.showModal(); else el.setAttribute('open', ''); }
        // laisse le navigateur peindre l'état fermé avant de lancer la transition
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('open'); }); });
        setExpanded(true);
      },
      close: function () {
        if (!el.open) return;
        el.classList.remove('open'); setExpanded(false);
        timer = setTimeout(function () { el.close ? el.close() : el.removeAttribute('open'); }, reduceMotion ? 0 : 420);
      },
      isOpen: function () { return el.open; }
    };
    // Échap : on intercepte pour jouer l'animation de sortie
    el.addEventListener('cancel', function (e) { e.preventDefault(); api.close(); });
    $$('[data-close]', el).forEach(function (b) { b.addEventListener('click', api.close); });
    // clic sur le fond (hors du panneau) = fermeture
    el.addEventListener('click', function (e) { if (e.target === el) api.close(); });
    return api;
  }
  var drawer = overlay($('#drawer'), $('#menuOpen'));
  var search = overlay($('#search'));
  var cart = overlay($('#cartDrawer'));
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMega();
    if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && search && !/input|textarea|select/i.test(e.target.tagName)) { e.preventDefault(); openSearch(); }
  });
  $('#menuOpen') && $('#menuOpen').addEventListener('click', function () { drawer.open(); });
  function openSearch() { search.open(); setTimeout(function () { $('#search input').focus(); }, 80); }
  $('#searchOpen') && $('#searchOpen').addEventListener('click', openSearch);

  /* ---------- Méga-menu ---------- */
  var megaWrap = $('#megaWrap'), megaBtn = $('#megaBtn'), megaTimer;
  function openMega() { clearTimeout(megaTimer); megaWrap.classList.add('open'); header.classList.add('menu-open'); megaBtn.setAttribute('aria-expanded', 'true'); }
  function closeMega() { if (!megaWrap) return; megaWrap.classList.remove('open'); header.classList.remove('menu-open'); megaBtn.setAttribute('aria-expanded', 'false'); }
  if (megaWrap) {
    megaBtn.addEventListener('click', function () { megaWrap.classList.contains('open') ? closeMega() : openMega(); });
    if (window.matchMedia('(hover: hover)').matches) {
      megaWrap.addEventListener('mouseenter', openMega);
      megaWrap.addEventListener('mouseleave', function () { megaTimer = setTimeout(closeMega, 180); });
    }
    document.addEventListener('click', function (e) { if (!megaWrap.contains(e.target)) closeMega(); });
  }

  /* ---------- Apparition au défilement ---------- */
  var reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add('in'); });

  /* ---------- Compteurs animés ---------- */
  function countUp(el) {
    var target = parseInt(el.dataset.count, 10) || 0, start = null, dur = 1600;
    if (reduceMotion) { el.textContent = target; return; }
    function tick(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur), eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { co.observe(el); });
  } else counters.forEach(function (el) { el.textContent = el.dataset.count; });

  /* ---------- Parallaxe légère du hero ---------- */
  var stage = $('.hero-stage');
  if (stage && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
    var hero = $('.hero');
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      stage.style.transform = 'translate3d(' + (x * -18) + 'px,' + (y * -14) + 'px,0)';
    });
    hero.addEventListener('mouseleave', function () { stage.style.transform = ''; });
    stage.style.transition = 'transform .6s cubic-bezier(.2,.7,.2,1)';
  }

  /* ---------- Trouveur d'huile ---------- */
  $$('[data-finder]').forEach(function (f) {
    var tabs = $$('.finder-tab', f);
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.toggle('active', x === t); x.setAttribute('aria-selected', String(x === t)); });
        $$('.finder-panel', f).forEach(function (p) { p.classList.toggle('active', p.id === t.dataset.target); });
      });
    });
  });

  /* ---------- Carrousel ---------- */
  $$('[data-carousel-nav]').forEach(function (nav) {
    var track = document.getElementById(nav.dataset.carouselNav);
    if (!track) return;
    var btns = $$('button', nav);
    var update = function () {
      btns[0].disabled = track.scrollLeft < 8;
      btns[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
    };
    btns.forEach(function (b) {
      b.addEventListener('click', function () { track.scrollBy({ left: parseInt(b.dataset.dir, 10) * track.clientWidth * 0.8, behavior: 'smooth' }); });
    });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update); update();
  });

  /* ---------- Quantités ---------- */
  var cartTimer;
  $$('.qty').forEach(function (box) {
    var input = $('input', box);
    $$('[data-qty]', box).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var min = parseInt(input.min || '0', 10);
        input.value = Math.max(min, Math.min(999, (parseInt(input.value, 10) || 0) + parseInt(btn.dataset.qty, 10)));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  });
  $$('[data-autosubmit-delay]').forEach(function (input) {
    input.addEventListener('change', function () { clearTimeout(cartTimer); cartTimer = setTimeout(function () { input.form.submit(); }, 600); });
  });
  $$('[data-autosubmit]').forEach(function (el) { el.addEventListener('change', function () { el.form.submit(); }); });

  /* ---------- Fiche produit ---------- */
  var picker = $$('.variant-picker input');
  var mainImg = $('#pdpImg');
  var thumbs = $$('.pdp-thumbs button');
  function setImage(src) {
    if (!mainImg || !src || mainImg.getAttribute('src') === src) return;
    mainImg.style.opacity = '0';
    setTimeout(function () { mainImg.src = src; mainImg.style.opacity = '1'; }, 160);
  }
  function updateVariant() {
    var sel = picker.filter(function (i) { return i.checked; })[0];
    if (!sel) return;
    $('#pdpPrice').textContent = sel.dataset.price;
    var old = $('#pdpOld'); old.textContent = sel.dataset.old; old.hidden = !sel.dataset.old;
    var save = $('#pdpSave'); if (save) { save.textContent = sel.dataset.save ? '−' + sel.dataset.save + '%' : ''; save.hidden = !sel.dataset.save; }
    $('#pdpSku').textContent = 'Réf. ' + sel.dataset.sku;
    $('#pdpSize') && ($('#pdpSize').textContent = sel.dataset.label);
    var stock = parseInt(sel.dataset.stock, 10), st = $('#pdpStock');
    if (stock > 10) { st.className = 'stock in'; st.textContent = 'En stock — expédié sous 24h'; }
    else if (stock > 0) { st.className = 'stock low'; st.textContent = 'Plus que ' + stock + ' en stock'; }
    else { st.className = 'stock out'; st.textContent = 'Rupture de stock'; }
    $('#addBtn').disabled = stock <= 0;
    var sb = $('#stickyPrice'); if (sb) sb.textContent = sel.dataset.price;
    if (mainImg && mainImg.dataset.generated) setImage(mainImg.dataset.generated + encodeURIComponent(sel.dataset.label));
    thumbs.forEach(function (t) { t.classList.toggle('active', t.dataset.variant === sel.value); });
  }
  picker.forEach(function (i) { i.addEventListener('change', updateVariant); });
  if (picker.length) {
    if (!picker.some(function (i) { return i.checked; })) { $('#addBtn').disabled = true; $('#pdpStock').className = 'stock out'; $('#pdpStock').textContent = 'Rupture de stock'; }
    else updateVariant();
  }
  thumbs.forEach(function (t) {
    t.addEventListener('click', function () {
      var input = picker.filter(function (i) { return i.value === t.dataset.variant; })[0];
      if (input && !input.disabled) { input.checked = true; updateVariant(); }
      else { setImage(t.dataset.src); thumbs.forEach(function (x) { x.classList.toggle('active', x === t); }); }
    });
  });
  var zoomBox = $('.pdp-main-img');
  if (zoomBox && window.matchMedia('(hover: hover)').matches) {
    zoomBox.addEventListener('mousemove', function (e) {
      var r = zoomBox.getBoundingClientRect();
      zoomBox.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%');
      zoomBox.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%');
    });
    zoomBox.addEventListener('mouseenter', function () { zoomBox.classList.add('zoom'); });
    zoomBox.addEventListener('mouseleave', function () { zoomBox.classList.remove('zoom'); });
  }
  // Barre d'achat collante (mobile)
  var sticky = $('#stickyBuy'), addBtn = $('#addBtn');
  if (sticky && addBtn && 'IntersectionObserver' in window) {
    document.body.classList.add('has-sticky-buy');
    new IntersectionObserver(function (en) { sticky.classList.toggle('show', !en[0].isIntersecting && en[0].boundingClientRect.top < 0); }).observe(addBtn);
    $('#stickyAdd').addEventListener('click', function () { $('#addToCart').requestSubmit ? $('#addToCart').requestSubmit() : addBtn.click(); });
  }

  /* ---------- Onglets ---------- */
  $$('[data-tabs]').forEach(function (tabs) {
    $$('.tab-nav button', tabs).forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('.tab-nav button', tabs).forEach(function (b) { b.classList.toggle('active', b === btn); });
        $$('.tab-panel', tabs).forEach(function (p) { p.classList.toggle('active', p.id === 'tab-' + btn.dataset.tab); });
      });
    });
  });

  /* ---------- Panier latéral ---------- */
  var toast = $('#toast'), toastTimer;
  function showToast(msg) {
    if (!toast) return;
    $('#toastMsg').textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3200);
  }
  function setBadge(n) {
    var b = $('#cartBadge'); if (!b) return;
    b.textContent = n; b.hidden = !n;
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }
  function renderCart(d) {
    $('#cdCount').textContent = d.count ? '(' + d.count + ')' : '';
    var ship = $('#cdShip');
    if (d.freeFrom > 0 && d.count) {
      ship.hidden = false;
      ship.innerHTML = (d.remaining > 0 ? 'Plus que <b>' + esc(d.remainingText) + '</b> pour la <b>livraison offerte</b>' : '🎉 <b>Livraison offerte</b> sur votre commande') +
        '<div class="progress"><i style="width:' + d.progress + '%"></i></div>';
    } else ship.hidden = true;
    var box = $('#cdItems');
    if (!d.items.length) {
      box.innerHTML = '<div class="cd-empty"><svg class="icon"><use href="#i-cart"/></svg><p>Votre panier est vide.</p><a href="/produits" class="btn btn-dark btn-sm">Découvrir nos produits</a></div>';
      $('#cdFoot').hidden = true;
    } else {
      box.innerHTML = d.items.map(function (i, k) {
        return '<div class="cd-item" style="animation-delay:' + (k * 0.05) + 's"><a href="/produit/' + esc(i.slug) + '"><img src="' + esc(i.image) + '" alt=""></a>' +
          '<div><b>' + esc(i.name) + '</b><span>' + esc(i.label) + ' · Qté ' + i.qty + '</span></div>' +
          '<div><div class="tot">' + esc(i.total) + '</div><button class="link-btn" data-remove="' + i.id + '" aria-label="Retirer"><svg class="icon"><use href="#i-trash"/></svg></button></div></div>';
      }).join('');
      $('#cdFoot').hidden = false;
      $('#cdSubtotal').textContent = d.subtotal;
    }
    setBadge(d.count);
  }
  function loadCart() {
    return fetch('/panier/mini', { headers: { Accept: 'application/json' }, credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(renderCart);
  }
  if (cart) {
    var cartLink = $('#cartOpen');
    cartLink && cartLink.addEventListener('click', function (e) {
      if (location.pathname === '/panier' || location.pathname.indexOf('/commande') === 0) return;
      e.preventDefault(); loadCart().then(cart.open).catch(function () { location.href = '/panier'; });
    });
    $('#cdItems').addEventListener('click', function (e) {
      var b = e.target.closest('[data-remove]'); if (!b) return;
      b.disabled = true;
      fetch('/panier/supprimer/' + b.dataset.remove, { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json', 'X-CSRF-Token': csrf } }).then(loadCart);
    });
  }
  $$('form[data-ajax-cart]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      if (!window.fetch) return;
      e.preventDefault();
      var btn = $('[type=submit]', form); btn.disabled = true;
      fetch(form.action, { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json', 'X-CSRF-Token': csrf }, body: new URLSearchParams(new FormData(form)) })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data.ok) return showToast(data.message || 'Produit indisponible');
          if (cart) loadCart().then(cart.open); else { setBadge(data.count); showToast('✓ ' + data.message); }
        })
        .catch(function () { form.submit(); })
        .then(function () { btn.disabled = false; if (picker.length) updateVariant(); });
    });
  });

  /* ---------- Formulaires : états cochés (navigateurs sans :has) ---------- */
  function syncChecked() {
    $$('.radio-card, .seg label').forEach(function (l) { var i = $('input', l); if (i) l.classList.toggle('is-checked', i.checked); });
  }
  $$('.radio-card input, .seg input').forEach(function (i) { i.addEventListener('change', syncChecked); }); syncChecked();

  // Particulier / professionnel
  var typeRadios = $$('input[name=customer_type]');
  function togglePro() {
    var pro = typeRadios.some(function (r) { return r.checked && r.value === 'professionnel'; });
    $$('.pro-only').forEach(function (el) { el.style.display = pro ? '' : 'none'; });
  }
  typeRadios.forEach(function (r) { r.addEventListener('change', togglePro); });
  if (typeRadios.length) togglePro();

  // Frais de livraison selon la ville
  var shipSel = $('[data-shipping]');
  shipSel && shipSel.addEventListener('change', function () {
    fetch('/commande/frais?ville=' + encodeURIComponent(shipSel.value), { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (d) { $('#shipAmount').textContent = d.shippingText; $('#totalAmount').textContent = d.total; })
      .catch(function () {});
  });

  /* ---------- « Trouver mon huile » : viscosités selon la gamme ---------- */
  $$('[data-finder-form]').forEach(function (f) {
    var map = {}; try { map = JSON.parse(f.dataset.map || '{}'); } catch (e) {}
    var cat = $('[name=categorie]', f), vis = $('[name=visco]', f);
    function fill() {
      var list = map[cat.value] || map[''] || [], cur = vis.value;
      vis.innerHTML = '<option value="">Toutes les viscosités</option>' + list.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('');
      if (list.indexOf(cur) > -1) vis.value = cur;
    }
    cat.addEventListener('change', fill); fill();
  });

  /* ---------- Filtres du catalogue ---------- */
  var facets = $('#facets'), facetForm = $('[data-facet-form]');
  if (facets && facetForm) {
    var setFacets = function (on) { facets.classList.toggle('open', on); lockScroll(on); };
    $('#filterOpen') && $('#filterOpen').addEventListener('click', function () { setFacets(true); });
    $('#facetsClose') && $('#facetsClose').addEventListener('click', function () { setFacets(false); });
    $('#facetsApply') && $('#facetsApply').addEventListener('click', function () { facetForm.submit(); });
    // Ordinateur : filtrage immédiat ; mobile : bouton « Appliquer »
    facetForm.addEventListener('change', function () { if (window.matchMedia('(min-width: 901px)').matches) facetForm.submit(); });
  }

  /* ---------- Comparateur (4 produits max, mémorisé dans le navigateur) ---------- */
  var CMP_KEY = 'pm_compare';
  function cmpLoad() { try { return JSON.parse(localStorage.getItem(CMP_KEY)) || []; } catch (e) { return []; } }
  function cmpSave(l) { try { localStorage.setItem(CMP_KEY, JSON.stringify(l)); } catch (e) {} }
  function cmpSync() {
    var l = cmpLoad(), ids = l.map(function (x) { return String(x.id); });
    $$('[data-compare]').forEach(function (i) { i.checked = ids.indexOf(i.dataset.compare) > -1; });
    var bar = $('#compareBar'); if (!bar) return;
    bar.hidden = !l.length || location.pathname === '/comparer'; document.body.classList.toggle('has-compare', !!l.length);
    $('#cmpCount').textContent = l.length;
    $('#cmpNames').textContent = l.map(function (x) { return x.name; }).join(' · ');
    $('#cmpGo').href = '/comparer?ids=' + ids.join(',');
    $('#cmpGo').style.display = l.length > 1 ? '' : 'none';
  }
  document.addEventListener('change', function (e) {
    var i = e.target; if (!i || !i.matches || !i.matches('[data-compare]')) return;
    var id = i.dataset.compare, l = cmpLoad().filter(function (x) { return String(x.id) !== id; });
    if (i.checked) {
      if (l.length >= 4) { i.checked = false; showToast('Vous pouvez comparer 4 produits maximum'); return; }
      l.push({ id: id, name: i.dataset.name });
    }
    cmpSave(l); cmpSync();
  });
  $('#cmpClear') && $('#cmpClear').addEventListener('click', function () { cmpSave([]); cmpSync(); });
  $$('[data-compare-remove]').forEach(function (a) {
    a.addEventListener('click', function () { cmpSave(cmpLoad().filter(function (x) { return String(x.id) !== a.dataset.compareRemove; })); });
  });
  cmpSync();

  /* ---------- Vidéo d'accueil : chargée seulement si utile, en pause hors écran ---------- */
  var hv = $('#heroVideo');
  if (hv) {
    var conn = navigator.connection || {};
    var saveData = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
    if (!reduceMotion && !saveData) {
      hv.src = hv.dataset.src;
      hv.addEventListener('playing', function () { hv.classList.add('on'); }, { once: true });
      var tryPlay = function () { var pr = hv.play(); if (pr && pr.catch) pr.catch(function () {}); };
      tryPlay();
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { en[0].isIntersecting ? tryPlay() : hv.pause(); }, { threshold: 0.05 }).observe(hv);
      }
      document.addEventListener('visibilitychange', function () { document.hidden ? hv.pause() : tryPlay(); });
    }
  }

  /* ---------- Décodeur de viscosité ---------- */
  var dec = $('[data-decoder]');
  if (dec) {
    var COLD = { '0': 'Très fluide à froid : circule presque instantanément au démarrage, même par grand froid.', '5': 'Très bonne fluidité à froid : bonne protection dès le démarrage.', '10': 'Bonne fluidité à froid dans la plupart des climats tempérés.', '15': 'Fluidité à froid correcte : convient aux climats doux ou chauds.', '20': 'Plus épaisse à froid : plutôt pour les climats chauds et les moteurs anciens.' };
    var HOT = { '20': 'Viscosité à chaud faible : conçue pour certains moteurs récents (économie de carburant).', '30': 'Viscosité à chaud moyenne, très répandue sur les moteurs récents.', '40': 'Film d’huile plus épais à chaud : protection renforcée sous forte sollicitation.', '50': 'Film d’huile épais à chaud : moteurs anciens, grande chaleur ou fortes charges.' };
    var setGrade = function (g) {
      var m = /^(\d+)W-(\d+)$/.exec(g); if (!m) return;
      $('#dvCold').textContent = m[1]; $('#dvHot').textContent = m[2];
      $('#dvColdTxt').textContent = m[1] + 'W'; $('#dvHotTxt').textContent = m[2];
      $('#dvColdMsg').textContent = COLD[m[1]] || ''; $('#dvHotMsg').textContent = HOT[m[2]] || '';
      $$('[data-grade]', dec).forEach(function (b) { b.classList.toggle('active', b.dataset.grade === g); });
    };
    $$('[data-grade]', dec).forEach(function (b) { b.addEventListener('click', function () { setGrade(b.dataset.grade); }); });
    setGrade('5W-30');
  }

  /* ---------- Guide « Choisir mon huile » (arbre de décision) ---------- */
  var wz = $('#wizard');
  if (wz) {
    var tree = JSON.parse(wz.dataset.wizard), cats = JSON.parse(wz.dataset.cats);
    var body = $('#wizBody'), back = $('#wizBack'), bar = $('#wizBar');
    var path = [tree], depth = 0;
    var el = function (tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
    var icon = function (name) {
      var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), use = document.createElementNS(NS, 'use');
      svg.setAttribute('class', 'icon'); use.setAttribute('href', '#i-' + name); svg.appendChild(use); return svg;
    };
    var qs = function (cat, grade) { return '/produits?categorie=' + encodeURIComponent(cat) + (grade ? '&visco=' + encodeURIComponent(grade) : ''); };
    var render;
    var showResult = function (r) {
      body.textContent = '';
      var box = el('div', 'wiz-res');
      box.appendChild(el('span', 'tag', 'Notre recommandation'));
      box.appendChild(el('h3', null, r.title));
      if (r.grades.length) {
        box.appendChild(el('p', 'muted', 'Grades à privilégier — cliquez pour voir les produits :'));
        var g = el('div', 'wiz-grades');
        r.grades.forEach(function (x) { var a = el('a', null, x.replace(/^SAE /, '')); a.href = qs(r.cat, x); g.appendChild(a); });
        box.appendChild(g);
      }
      box.appendChild(el('div', 'wiz-note', r.note + ' Vérifiez toujours la viscosité et les normes indiquées dans le carnet d’entretien de votre véhicule.'));
      var act = el('div', 'wiz-actions');
      var a1 = el('a', 'btn btn-primary btn-lg', 'Voir la gamme ' + (cats[r.cat] || '')); a1.href = '/categorie/' + r.cat; act.appendChild(a1);
      var a2 = el('button', 'btn btn-outline btn-lg', 'Recommencer'); a2.type = 'button'; a2.addEventListener('click', function () { path = [tree]; depth = 0; render(); }); act.appendChild(a2);
      box.appendChild(act); body.appendChild(box);
      bar.style.width = '100%'; back.hidden = false;
    };
    render = function () {
      var node = path[depth];
      body.textContent = '';
      body.appendChild(el('h2', 'wiz-q', node.q));
      var list = el('div', 'wiz-opts');
      node.opts.forEach(function (o) {
        var b = el('button', 'wiz-opt'); b.type = 'button';
        if (o.ic) { var w = el('span', 'wi'); w.appendChild(icon(o.ic)); b.appendChild(w); }
        b.appendChild(el('span', null, o.l));
        b.addEventListener('click', function () {
          if (o.res) { path[depth + 1] = { res: o.res }; depth++; showResult(o.res); }
          else { path[depth + 1] = o.next; depth++; render(); }
        });
        list.appendChild(b);
      });
      body.appendChild(list);
      bar.style.width = Math.round((depth + 0.4) / (depth + 2.4) * 100) + '%';
      back.hidden = depth === 0;
    };
    back.addEventListener('click', function () { if (depth > 0) { depth--; path.length = depth + 1; render(); } });
    render();
  }
})();
