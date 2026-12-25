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
    var f = fenetre(), p = f && f.querySelector('.k-palin');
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
})();
