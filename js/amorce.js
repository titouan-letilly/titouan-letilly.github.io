/* Portfolio de Titouan Letilly.
   La page arrive déjà écrite en HTML ; ce fichier prépare la version animée, puis prend le relais sans saut. */
(function () {
  var P = window.__PAGE; if (!P) return;
  /* images : chaque écran reçoit la taille qu'il lui faut, l'original reste servi aux grands écrans */
  var SZ = window.__SZ, actif = !!SZ, poser = Element.prototype.setAttribute;
  function jeu(s, t) { var b = '/images/petit/' + s.slice(8).replace(/\./g, '-') + '-'; return t[1].map(function (w) { return b + w + '.webp ' + w + 'w'; }).concat(s + ' ' + t[0] + 'w').join(', '); }
  if (SZ) {
    Element.prototype.setAttribute = function (n, v) {
      if (n === 'src' && this.tagName === 'IMG') {
        var t = actif && SZ[v];
        if (t) { poser.call(this, 'sizes', t[2]); poser.call(this, 'srcset', jeu(v, t)); }
        else if (this.hasAttribute('srcset')) { this.removeAttribute('srcset'); this.removeAttribute('sizes'); }
      }
      return poser.call(this, n, v);
    };
    /* une image agrandie par un filtre ou un clic repasse à une taille plus grande */
    var ajuste = function () { document.querySelectorAll('#dc-pret img[srcset]').forEach(function (m) { var w = Math.ceil(m.getBoundingClientRect().width); if (w > 40 && w > (m.__l || 0) && m.currentSrc.indexOf('/petit/') > 0) { var c = +m.currentSrc.replace(/^.*-(\d+)\.webp$/, '$1'); if (c < w * Math.min(window.devicePixelRatio || 1, 3) * .55) { m.__l = w; m.sizes = w + 'px'; } } }); };
    ['click', 'resize', 'keyup'].forEach(function (n) { window.addEventListener(n, function () { clearTimeout(ajuste.t); ajuste.t = setTimeout(ajuste, 700); }, { passive: true }); });
  }
  var pre = !!window.__PRE, d = document, fige = '\n;Component.prototype.componentDidMount=function(){};';
  var C = window.__COUV || {}, res = {}, blobs = {};
  Object.keys(C).forEach(function (k) {
    res['./' + k.slice(4) + '.dc.html'] = k;
    blobs[k] = new Blob([pre ? C[k].replace('</script>', function () { return fige + '</script>'; }) : C[k]]);
  });
  window.__resources = res; window.__resourceBlobs = blobs;
  var page = d.getElementById('dc-page'), att = d.createElement('div'), x = d.createElement('x-dc'), s = d.createElement('script');
  att.id = 'dc-attente';
  Object.defineProperty(x, 'innerHTML', { get: function () { return P.tpl; } });
  s.type = 'text/x-dc'; s.setAttribute('data-dc-script', ''); s.setAttribute('data-props', P.props); s.textContent = P.logic + (pre ? fige : '');
  att.appendChild(x); d.body.appendChild(att); d.body.appendChild(s);
  var t0 = Date.now(), fini = false;
  function complet() { var r = d.getElementById('dc-root'); return r && r.firstElementChild && r.querySelector('main,section,header') && !r.querySelector('.sc-placeholder'); }
  function relais() {
    if (fini) return; fini = true;
    if (pre) { window.__PRETE = 1; return; }
    var y = window.scrollY, a = page.querySelectorAll('*'), r = d.getElementById('dc-root'), b = r.querySelectorAll('*'), temps = new Map(), i;
    var same = a.length === b.length, doc = d.timeline;
    try {
      if (same) { var ix = new Map(); for (i = 0; i < a.length; i++) ix.set(a[i], b[i]); d.getAnimations().forEach(function (n) { var e = n.effect && n.effect.target; if (n.timeline === doc && e && ix.has(e)) { var k = ix.get(e); if (!temps.has(k)) temps.set(k, {}); temps.get(k)[(n.effect.pseudoElement || '') + '|' + (n.animationName || '')] = n.currentTime; } }); }
    } catch (e) { }
    page.remove(); att.id = 'dc-pret'; actif = false;
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: 'instant' });
    try {
      d.getAnimations().forEach(function (n) { var e = n.effect && n.effect.target; if (n.timeline !== doc || !e || !r.contains(e)) return; var m = temps.get(e), k = (n.effect.pseudoElement || '') + '|' + (n.animationName || ''); if (m && m[k] != null) n.currentTime = m[k]; });
    } catch (e) { }
    window.dispatchEvent(new Event('resize'));
    if (location.hash && !window.__bouge) { try { var c = d.getElementById(decodeURIComponent(location.hash.slice(1))); if (c) c.scrollIntoView({ behavior: 'instant' }); } catch (e) { } }
  }
  ['wheel', 'touchstart', 'keydown'].forEach(function (n) { window.addEventListener(n, function () { window.__bouge = 1; }, { passive: true, once: true }); });
  function verifie() {
    if (fini) return;
    if (!complet()) { if (Date.now() - t0 < 8000) return; mo.disconnect(); return; }
    mo.disconnect();
    if (pre) { setTimeout(relais, 60); return; }
    /* on attend que les images déjà à l'écran soient prêtes côté version animée */
    var vis = [].filter.call(page.querySelectorAll('img'), function (m) { if (!m.complete || !m.naturalWidth) return false; var q = m.getBoundingClientRect(); return q.bottom > 0 && q.top < window.innerHeight && q.width > 40; }).map(function (m) { return m.getAttribute('src'); });
    var att2 = [].filter.call(d.getElementById('dc-root').querySelectorAll('img'), function (m) { return vis.indexOf(m.getAttribute('src')) >= 0; }).slice(0, 12).map(function (m) { m.loading = 'eager'; return m.decode ? m.decode().catch(function () { }) : 0; });
    var go = function () { requestAnimationFrame(relais); };
    var lim = setTimeout(go, 500); Promise.all(att2).then(function () { clearTimeout(lim); go(); });
  }
  var mo = new MutationObserver(verifie); mo.observe(att, { childList: true, subtree: true });
})();
