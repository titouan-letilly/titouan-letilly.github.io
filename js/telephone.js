/* Portfolio de Titouan Letilly : gestes et fenêtres sur téléphone et tablette.
   Sur ordinateur (souris et grand écran), ce fichier ne change rien. */
(function () {
  var d = document, H = d.documentElement, mq = window.matchMedia('(max-width:1023px),(pointer:coarse)');
  var ouvert = null, dernier = null, retour = null, lien = 0, tempo;
  function fenetre() { var l = d.querySelectorAll('#dc-pret [role="dialog"][aria-modal="true"]'); return l.length ? l[l.length - 1] : null; }
  function marque() { return !!(history.state && history.state.fen); }
  function ferme(f) { var b = f && f.querySelector('.k-opclose,.k-mnx,.k-palx,.k-lb-btn[aria-label="Fermer"]'); if (b) b.click(); }

  /* fenêtre ouverte : la page derrière ne défile plus, et le bouton retour du téléphone ferme la fenêtre au lieu de quitter la page */
  function verifie() {
    var f = fenetre(), p = f && f.querySelector('.k-palin'); if (f) bouton();
    if (gros && !gros.isConnected) gros = null;
    if (p && window.innerWidth <= 700) p.placeholder = 'Un projet, un outil…';
    if (f && !ouvert) {
      if (!mq.matches) return;
      retour = dernier; H.classList.add('k-fige');
      if (!marque()) history.pushState({ fen: 1 }, '');
    } else if (!f && ouvert) {
      H.classList.remove('k-fige');
      if (Date.now() - lien > 500) {
        if (marque()) history.back();
        if (retour && retour.isConnected) retour.focus({ preventScroll: true });
      }
      retour = null;
    }
    ouvert = f;
  }
  /* bouton « Animations » du menu : on peut tout mettre en pause, et le choix est gardé sur l'appareil */
  function calme() { return H.classList.contains('k-calme'); }
  try { if (localStorage.getItem('animations') === 'non') H.classList.add('k-calme'); } catch (e) { }
  function bouton() {
    var z = d.querySelector('#dc-pret .k-mnfoot'), b; if (!z || z.querySelector('.k-calm')) return;
    b = d.createElement('button'); b.type = 'button'; b.className = 'k-calm'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(!calme()));
    b.innerHTML = '<span>Animations</span><i aria-hidden="true"></i>';
    b.addEventListener('click', function (e) {
      e.stopPropagation(); var non = !calme(); H.classList.toggle('k-calme', non); b.setAttribute('aria-checked', String(!non));
      if (non && actif) { eteint(actif); actif = null; }
      try { localStorage.setItem('animations', non ? 'non' : 'oui'); } catch (x) { }
    });
    z.appendChild(b);
  }
  /* un point médian ne se retrouve jamais seul en début de ligne */
  function points(z) {
    if (!z || !mq.matches) return; var w = d.createTreeWalker(z, 4), n;
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(' · ') >= 0 && !n.parentElement.closest('script,style')) n.nodeValue = n.nodeValue.replace(/ · /g, '\u00a0· ');
  }
  points(d.getElementById('dc-page'));
  var pret = false;
  new MutationObserver(function () { if (!pret && d.getElementById('dc-pret')) { pret = true; points(d.getElementById('dc-pret')); } clearTimeout(tempo); tempo = setTimeout(verifie, 30); }).observe(d.body, { childList: true, subtree: true });
  window.addEventListener('popstate', function () {
    var f = fenetre();
    if (marque()) { if (!f) history.back(); return; }
    if (f && mq.matches) ferme(f);
  });
  window.addEventListener('pageshow', function () { if (marque() && !fenetre()) history.back(); });
  d.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('a,button,[role="button"]'); if (!t) return;
    if (!ouvert) dernier = t;
    else if (t.tagName === 'A' && t.getAttribute('href') && !t.hasAttribute('download') && t.target !== '_blank') lien = Date.now();
  }, true);

  /* fiche projet : on revient en haut quand on change de projet, et la miniature active reste visible */
  var titre = '';
  d.addEventListener('click', function () {
    setTimeout(function () {
      var b = d.querySelector('#dc-pret .k-opbox'); if (!b) { titre = ''; return; } if (!mq.matches) return;
      var h = b.querySelector('#op-titre').textContent, th = b.querySelector('.k-opth[aria-pressed="true"]');
      if (titre && h !== titre) b.scrollTop = 0; titre = h;
      if (th) { var p = th.parentNode, r = th.getBoundingClientRect(), q = p.getBoundingClientRect(); p.scrollBy({ left: r.left - q.left - (q.width - r.width) / 2, behavior: 'smooth' }); }
    }, 80);
  }, true);

  /* deux touches rapides agrandissent l'image, puis un doigt la déplace */
  var gros = null, zx = 0, zy = 0, ox = 0, oy = 0, K = 2.6, tap = 0, vues = 0;
  function pose() { var r = gros.__r, mx = r.width * (K - 1) / 2, my = r.height * (K - 1) / 2; zx = Math.max(-mx, Math.min(mx, zx)); zy = Math.max(-my, Math.min(my, zy)); gros.style.transform = 'translate(' + zx.toFixed(1) + 'px,' + zy.toFixed(1) + 'px) scale(' + K + ')'; }
  function petit() { if (!gros) return; var g = gros; gros = null; g.style.transform = ''; g.classList.remove('k-glisse'); setTimeout(function () { if (g !== gros) g.classList.remove('k-zoome'); }, 260); }
  function grand(im, x, y) { gros = im; im.__r = im.getBoundingClientRect(); im.classList.add('k-zoome'); zx = (im.__r.left + im.__r.width / 2 - x) * (K - 1); zy = (im.__r.top + im.__r.height / 2 - y) * (K - 1); pose(); H.classList.add('k-zoomvu'); }
  d.addEventListener('click', function (e) { if (gros && e.target !== gros) petit(); }, true);
  d.addEventListener('touchmove', function (e) {
    if (!gros || e.touches.length !== 1 || e.target !== gros) return;
    e.preventDefault(); var t = e.touches[0]; gros.classList.add('k-glisse'); zx += t.clientX - ox; zy += t.clientY - oy; ox = t.clientX; oy = t.clientY; pose();
  }, { passive: false });

  /* glisser à gauche ou à droite change d'image, glisser vers le bas ferme la visionneuse */
  var x0, y0, zone = null;
  function zoome() { return window.visualViewport && window.visualViewport.scale > 1.05; }
  d.addEventListener('touchstart', function (e) {
    zone = null; if (e.touches.length !== 1 || zoome() || !e.target.closest || e.target.closest('.k-opthumbs')) return;
    var z = e.target.closest('.k-lb,.k-opmedia'), t = e.touches[0]; if (!z) return;
    if (e.target.tagName === 'VIDEO' && t.clientY > e.target.getBoundingClientRect().bottom - 72) return;
    zone = z; x0 = ox = t.clientX; y0 = oy = t.clientY;
  }, { passive: true });
  d.addEventListener('touchmove', function (e) { if (e.touches.length > 1) zone = null; }, { passive: true });
  d.addEventListener('touchend', function (e) {
    if (!zone || zoome()) return;
    var t = e.changedTouches[0], x = t.clientX - x0, y = t.clientY - y0, z = zone, b; zone = null;
    if (Math.abs(x) < 12 && Math.abs(y) < 12 && e.target.matches('.k-lb>figure>img,.k-opimg')) {
      if (e.timeStamp - tap < 320) { tap = 0; if (gros) petit(); else grand(e.target, t.clientX, t.clientY); } else tap = e.timeStamp;
      return;
    }
    if (gros) return;
    if (++vues > 4) H.classList.add('k-zoomvu');
    if (Math.abs(x) > 45 && Math.abs(x) > 1.5 * Math.abs(y)) { b = z.querySelector(x < 0 ? '[aria-label="Image suivante"],[aria-label="Visuel suivant"]' : '[aria-label="Image précédente"],[aria-label="Visuel précédent"]'); if (b) b.click(); }
    else if (y > 90 && y > 1.5 * Math.abs(x) && z.classList.contains('k-lb')) ferme(z);
  }, { passive: true });

  /* effets de survol au doigt : seul l'élément au centre de l'écran s'anime, et il reste animé tant qu'il y est.
     Deux éléments côte à côte se passent le relais, de gauche à droite. */
  var viv = '', vus = new Set(), pris = new WeakSet(), actif = null, io = null, demande = 0, repos, dY = 0, dT = 0, vite = 0;
  var GARDE = '.k-phones,.k-ctxs li';
  function dit(n, el) { d.dispatchEvent(new CustomEvent(n, { detail: el })); }
  function allume(el) { dit('k-centre', el); el.classList.add('k-on'); [].forEach.call(el.querySelectorAll(viv), function (x) { x.classList.add('k-on'); }); }
  function eteint(el) { dit('k-parti', el); if (el.matches(GARDE)) return; el.classList.remove('k-on'); [].forEach.call(el.querySelectorAll('.k-on'), function (x) { x.classList.remove('k-on'); }); }
  function centre() {
    demande = 0; if (H.classList.contains('k-fige') || calme()) return;
    var h = window.innerHeight, W = H.clientWidth, y = Math.max(0, window.scrollY), fin = Math.max(0, H.scrollHeight - h - y), now = performance.now();
    if (dT) vite = now - dT > 90 ? 0 : Math.abs(y - dY) / Math.max(1, now - dT) * .5 + vite * .5;
    dY = y; dT = now;
    /* tout en haut et tout en bas de la page, le repère suit pour que chaque élément ait son tour */
    var f = h * .5 * Math.min(1, .4 + .6 * y / (h * .35)); if (fin < h * .5) f = Math.max(f, h * .5 + (h * .5 - fin) * .8);
    var mieux = null, note = 1e9, sien = 1e9;
    vus.forEach(function (el) {
      if (!el.isConnected) { vus.delete(el); return; }
      var r = el.getBoundingClientRect(); if (!r.height) return;
      var c = r.top + r.height / 2, bord = Math.max(0, Math.abs(f - c) - r.height / 2);
      var n = bord > 0 ? 1000 + bord : Math.abs(f - c - ((r.left + r.width / 2) / W - .5) * r.height * .8);
      if (bord > h * .14) n = 1e9;
      if (el === actif) sien = n; if (n < note) { note = n; mieux = el; }
    });
    if (actif && sien === 1e9) { eteint(actif); actif = null; }
    if (!mieux || mieux === actif || note + 14 > sien || vite > 2.4) return;
    if (actif) eteint(actif); actif = mieux; allume(actif);
  }
  function suis() { if (!viv) return; if (!demande) demande = requestAnimationFrame(centre); clearTimeout(repos); repos = setTimeout(function () { vite = 0; dT = 0; centre(); }, 110); }
  function branche() { [].forEach.call(d.querySelectorAll(viv), function (el) { if (pris.has(el) || el.closest('#dc-page') || el.parentElement.closest(viv)) return; pris.add(el); io.observe(el); }); }
  function vivants() {
    if (!window.__kViv || viv) return; viv = window.__kViv.join(',');
    /* mêmes propriétés, mais des transitions plus longues et plus douces, à l'aller comme au retour */
    var t = d.getElementById('k-tact'), l = [], st = d.createElement('style'), E = 'cubic-bezier(.3,.7,.1,1)';
    if (t && t.sheet) [].forEach.call(t.sheet.cssRules, function (r) { r.selectorText.split(',').forEach(function (q) { q = q.replace('.k-on', '').trim(); if (l.indexOf(q) < 0) l.push(q); }); });
    if (l.length) {
      st.id = 'k-doux'; st.textContent = l.join(',') + '{transition:' + ['transform', 'translate', 'box-shadow', 'width', 'background-size', 'clip-path'].map(function (p) { return p + ' 700ms ' + E; }).concat(['opacity', 'color', 'background-color', 'border-color', 'filter'].map(function (p) { return p + ' 480ms ease'; })).join(',') + '}' +
        /* cartes « domaines » : fond et texte changent ensemble, le texte reste lisible pendant le passage */
        'html.k-touch .k-doma::before{transform:none;opacity:0;transition:opacity 420ms ease}html.k-touch .k-doma.k-on::before{opacity:1}' +
        'html.k-touch .k-doma,html.k-touch .k-doma .k-domn,html.k-touch .k-doma .k-domd,html.k-touch .k-doma .k-domx,html.k-touch .k-doma .k-domtags span{transition:color 160ms linear 110ms,border-color 160ms linear 110ms}' +
        'html.k-touch .k-doma .k-domp{transition:filter 160ms linear 110ms,transform 700ms ' + E + '}';
      d.head.insertBefore(st, t);
    }
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) vus.add(e.target); else { vus.delete(e.target); if (e.target === actif) { eteint(actif); actif = null; } } }); suis(); });
    branche(); setTimeout(branche, 1500);
    d.addEventListener('click', function () { setTimeout(function () { branche(); suis(); }, 420); }, true);
    d.addEventListener('scroll', suis, { capture: true, passive: true }); window.addEventListener('resize', suis);
  }
  vivants(); d.addEventListener('k-vivants', vivants);
})();
