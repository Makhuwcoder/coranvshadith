/* Lecteurs audio — repris de islamducoran.fr/assets/js/audio.js. everyayah.com, al-Ḥuṣarī 128 kbps. */
(function(){
var BASE='https://everyayah.com/data/Husary_128kbps/';
function f3(n){return ('000'+n).slice(-3)}
function url(s,v){return BASE+f3(s)+f3(v)+'.mp3'}
function parse(t){var m=t.match(/(\d{1,3})\s*:\s*(\d{1,3})(?:\s*[–\-]\s*(\d{1,3}))?/),r=[];if(!m)return r;
  for(var v=+m[2],fin=+(m[3]||m[2]);v<=fin;v++)r.push({s:+m[1],v:v});return r}
function secours(source,box,href){source.addEventListener('error',function(){if(box.querySelector('a'))return;
  var a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener';a.textContent='ouvrir l’audio →';box.appendChild(a)})}
function lecteur(s,v){var w=document.createElement('div');w.className='verset__audio-inner';
  w.innerHTML='<span class="verset__audio-icon"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="5 3 19 12 5 21 5 3"/></svg></span><span class="verset__audio-label">S.'+s+':'+v+' · Ḥuṣarī</span>';
  var a=document.createElement('audio'),o=document.createElement('source');a.controls=true;a.preload='none';a.className='verset__audio-player';
  a.setAttribute('aria-label','Récitation de '+s+':'+v);o.src=url(s,v);o.type='audio/mpeg';secours(o,w,o.src);a.appendChild(o);w.appendChild(a);return w}
function poser(bloc,texte){if(bloc.querySelector('.verset__audio'))return;var l=parse(texte);if(!l.length)return;
  var d=document.createElement('div');d.className='verset__audio';l.forEach(function(x){d.appendChild(lecteur(x.s,x.v))});bloc.appendChild(d)}
function tout(){
  document.querySelectorAll('article.a').forEach(function(e){var b=e.querySelector('header b');if(b)poser(e,b.textContent)});
  document.querySelectorAll('blockquote').forEach(function(e){var a=e.querySelector('cite a[href*="islamducoran.fr/sourate/"]');if(a)poser(e,a.textContent)});
  document.querySelectorAll('div.v').forEach(function(e){var a=e.querySelector('a[href*="islamducoran.fr/sourate/"]');if(a)poser(e,a.textContent)});
  document.querySelectorAll('.defil__audio source').forEach(function(o){secours(o,o.closest('.tk').querySelector('.defil__note'),o.src)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tout);else tout();
})();

/* ════════════════════════════════════════════════
   SURVEILLANCE MOT À MOT PENDANT LA RÉCITATION
   Dès qu'un lecteur .verset__audio-player démarre, le mot arabe récité,
   le mot de la translittération et le mot de la traduction du verset
   sont surlignés ensemble, au rythme de l'audio (vitesse et pause suivies).
   Horodatage exact (/assets/lab/t/sN.json, calculé par alignement forcé sur les fichiers audio) quand il existe
   et concorde avec le fichier joué ; sinon estimation : chaque langue avance en proportion de la durée de
   l'audio selon la longueur des mots.
   Fonctionne sur islamducoran.fr et sur les sous-domaines (balisages variés).
════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__suiviMots) return; window.__suiviMots = true;

  var BLOC = '.verset, .verse-block, div.v, article.a, .vc, blockquote';
  var AR = '.verset__arabe, .verse-arabic, .vc-ar, .orig, .ar, [lang="ar"], [dir="rtl"]';
  var LAT = '.verset__trl, .verset__trad, .tr, .verse-translit, .vc-fr, .vc .note, .verse-fr, .verse-translation';
  var HORS = '.verset__audio, .verset__notes, .verset__bridge, .verset__ref, header, cite, audio';
  var LETTRE = /\p{L}/u;

  function dansHors(n, bloc) { return !!(n.closest && n.closest(HORS) && bloc.contains(n.closest(HORS))); }

  /* découpe les nœuds texte d'un élément en <span class="sm-w"> (un par mot) */
  function envelopper(racine) {
    var noeuds = [], w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      if (n.parentNode.closest && n.parentNode.closest('script,style,audio')) continue;
      if (LETTRE.test(n.nodeValue)) noeuds.push(n);
    }
    var mots = [];
    noeuds.forEach(function (t) {
      var parts = t.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        var m = /^\s+$/.test(p) ? null : p.match(/\p{L}/gu);
        if (!m) { frag.appendChild(document.createTextNode(p)); return; }
        var s = document.createElement('span'); s.className = 'sm-w'; s.textContent = p;
        frag.appendChild(s); mots.push({ el: s, n: m.length });
      });
      t.parentNode.replaceChild(frag, t);
    });
    var tot = 0, c = 0; mots.forEach(function (m) { tot += m.n; });
    mots.forEach(function (m) { m.a = c / tot; c += m.n; m.z = c / tot; });
    return mots;
  }

  function cibles(bloc) {
    var ar = [].slice.call(bloc.querySelectorAll(AR)).filter(function (e) { return !dansHors(e, bloc) && LETTRE.test(e.textContent); });
    /* ne garder que les éléments arabes les plus externes */
    ar = ar.filter(function (e) { return !ar.some(function (o) { return o !== e && o.contains(e); }); });
    var lat = [].slice.call(bloc.querySelectorAll(LAT)).filter(function (e) { return !dansHors(e, bloc) && LETTRE.test(e.textContent) && !ar.some(function (a) { return a.contains(e) || e.contains(a); }); });
    lat = lat.filter(function (e) { return !lat.some(function (o) { return o !== e && o.contains(e); }); });
    if (lat.length < 2 && ar.length) {          /* complément : éléments de texte qui suivent (traduction sans classe) */
      var fin = lat.concat(ar).sort(function (x, y) { return (x.compareDocumentPosition(y) & 4) ? -1 : 1; }).pop();
      var s = fin.nextElementSibling;
      while (s && lat.length < 2) {
        if (/^(P|DIV|SPAN)$/.test(s.tagName) && !s.matches(HORS) && !s.querySelector('audio') && LETTRE.test(s.textContent) && !s.matches('p:has(> em:only-child)')) lat.push(s);
        s = s.nextElementSibling;
      }
    }
    if (!ar.length && !lat.length) {            /* citation sans arabe (blockquote) : le premier paragraphe */
      var p = [].slice.call(bloc.querySelectorAll('p')).filter(function (e) { return !dansHors(e, bloc) && LETTRE.test(e.textContent); })[0];
      if (p) lat.push(p);
    }
    return ar.concat(lat);
  }

  var cur = null, boucle = 0;

  function preparer(bloc) {
    if (bloc._sm) return bloc._sm;
    var gs = cibles(bloc).map(function (e) { return { ar: e.matches(AR), g: envelopper(e) }; }).filter(function (x) { return x.g.length; });
    return (bloc._sm = { groupes: gs.map(function (x) { return x.g; }), ar: !!(gs.length && gs[0].ar), actifs: [] });
  }
  function effacer(sm) { if (!sm) return; sm.groupes.forEach(function (g) { g.forEach(function (m) { m.el.classList.remove('sm-on'); }); }); sm.actifs = []; }

  function lecteurs(bloc) { return [].slice.call(bloc.querySelectorAll('audio.verset__audio-player, .verset__audio audio')); }

  /* ── horodatage exact : position (0..1) dans le texte arabe affiché, d'après l'instant de chaque mot ── */
  var CONF_MIN = 0.35;
  function tValide(a) {
    var t = a._t; if (!t) return false;
    return !a.duration || Math.abs(a.duration - t.d) <= Math.max(0.25, t.d * 0.015);
  }
  function qExact(c) {
    var a = c.audio, t = a._t, L = c.sm.groupes[0];
    if (!t || !c.sm.ar || c.liste.length !== 1 || !a.duration || !tValide(a) || !L || L.length !== t.m) return null;
    var w = t.w, n = w.length / 2, ct = a.currentTime, j = -1, k;
    for (k = 0; k < n; k++) { if (w[2 * k] <= ct) j = k; else break; }
    var jj = j - t.off;
    if (j < 0 || jj < 0) return 0;
    if (jj >= t.m) return 1;
    var s0 = w[2 * j], s1 = j + 1 < n ? w[2 * j + 2] : w[2 * j + 1] + 0.3;
    var fr = Math.min(0.98, Math.max(0, (ct - s0) / Math.max(0.05, s1 - s0)));
    return L[jj].a + fr * (L[jj].z - L[jj].a);
  }
  function progression() {
    if (!cur) return;
    var a = cur.audio, N = cur.liste.length, k = Math.max(0, cur.liste.indexOf(a));
    var sm = cur.sm, q = qExact(cur);
    if (q === null) {                                          /* pas d'horodatage exact : estimation proportionnelle */
      var f = a.duration ? Math.min(1, a.currentTime / a.duration) : 0;
      if (a._ext && a.duration) f = Math.min(1, Math.max(0, (f - a._ext.a) / (a._ext.z - a._ext.a)));
      var g = (k + f) / N; q = Math.min(1, Math.max(0, (g - 0.02 / N) / (1 - 0.04 / N)));
    }
    sm.groupes.forEach(function (liste, i) {
      var j = 0; while (j < liste.length - 1 && q >= liste[j].z) j++;
      if (sm.actifs[i] !== j) {
        if (sm.actifs[i] !== undefined) liste[sm.actifs[i]].el.classList.remove('sm-on');
        liste[j].el.classList.add('sm-on'); sm.actifs[i] = j;
      }
    });
  }
  function tourner() { boucle = 0; if (!cur || cur.audio.paused) return; progression(); boucle = requestAnimationFrame(tourner); }

  document.addEventListener('play', function (e) {
    var a = e.target; if (!a || a.tagName !== 'AUDIO') return;
    var bloc = a.closest(BLOC); if (!bloc) return;
    var sm = preparer(bloc); if (!sm.groupes.length) return;
    if (cur && cur.sm !== sm) effacer(cur.sm);
    cur = { audio: a, bloc: bloc, sm: sm, liste: lecteurs(bloc) };
    progression();
    if (!boucle) boucle = requestAnimationFrame(tourner);
  }, true);
  document.addEventListener('seeked', function (e) { if (cur && e.target === cur.audio) progression(); }, true);
  document.addEventListener('ended', function (e) {
    if (!cur || e.target !== cur.audio) return;
    if (cur.liste.indexOf(cur.audio) >= cur.liste.length - 1) { effacer(cur.sm); cur = null; }
  }, true);

  /* ── RÉPÉTITION : option « répéter 2 à 10 fois / en boucle » sur chaque lecteur ── */
  var REP = '1,2,3,4,5,6,7,8,9,10,0'.split(',');
  function repSauvee() { try { var v = localStorage.getItem('sm.rep'); return REP.indexOf(v) >= 0 ? +v : 1; } catch (e) { return 1; } }
  function repAppliquer(n, source) {            /* le choix vaut pour tous les lecteurs de la page, et pour les pages suivantes */
    try { localStorage.setItem('sm.rep', String(n)); } catch (e) {}
    document.querySelectorAll('audio').forEach(function (a) { if (a._rep) { a._rep.n = n; a._rep.fait = 0; a.loop = (n === 0 && !a._ext); } });
    document.querySelectorAll('.sm-rep').forEach(function (s) { if (s !== source) s.value = String(n); });
  }
  function poserRep(a) {
    if (a._rep || a.closest('.ec-dock')) return;
    var host = a.closest('.verset__audio-inner, .defil__audio'); if (!host) return;
    var n0 = repSauvee(); a._rep = { n: n0, fait: 0 }; a.loop = (n0 === 0);
    var s = document.createElement('select'); s.className = 'sm-rep'; s.title = 'Répéter ce verset'; s.setAttribute('aria-label', 'Répétition de la récitation');
    REP.forEach(function (v) { var o = document.createElement('option'); o.value = v; o.textContent = v === '1' ? '↻ 1×' : v === '0' ? '↻ ∞ boucle' : '↻ ' + v + '×'; s.appendChild(o); });
    s.value = String(n0);
    s.addEventListener('change', function () { repAppliquer(+s.value, s); a._rep.n = +s.value; a.loop = (a._rep.n === 0 && !a._ext); });
    a.insertAdjacentElement('afterend', s);
  }
  function scanRep(racine) { (racine.querySelectorAll ? racine.querySelectorAll('audio') : []).forEach(poserRep); if (racine.tagName === 'AUDIO') poserRep(racine); }
  function initRep() {
    scanRep(document);
    new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) scanRep(n); }); }); }).observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initRep); else initRep();

  document.addEventListener('play', function (e) { var a = e.target; if (a && a._rep) { if (a._rejoue) a._rejoue = false; else a._rep.fait = 0; } }, true);
  document.addEventListener('ended', function (e) {
    var a = e.target; if (!a || !a._rep || (a.loop && !a._ext)) return;
    if (a._rep.n === 0 || a._rep.fait < a._rep.n - 1) { a._rep.fait++; a._rejoue = true; a.currentTime = 0; a.play().catch(function () {}); }
  }, true);

  /* ── EXTRAITS : quand le texte affiché n'est qu'une partie de l'ayah, l'audio est calé sur l'extrait ──
     Estimation : position des mots dans l'ayah complète, pondérée par la longueur et les signes de pause. */
  var BASE = /(^|\.)islamducoran\.fr$/.test(location.hostname) && location.hostname !== 'islamducoran.fr' ? 'https://islamducoran.fr' : '';
  var coursS = {};
  var coursT = {};
  function chargerT(n) { return coursT[n] || (coursT[n] = fetch(BASE + '/assets/lab/t/s' + n + '.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })); }
  function chargerS(n) { return coursS[n] || (coursS[n] = fetch(BASE + '/assets/lab/v/s' + n + '.json').then(function (r) { return r.json(); })); }
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]/g;
  function norm(c) { return c.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647'); }
  var PAUSE = /[\u06D6-\u06DC]/;
  /* texte → lettres de base + cumul de poids (pauses comprises) */
  function profil(s) {
    var L = '', cw = [0], w = 0, i, c;
    for (i = 0; i < s.length; i++) {
      c = s[i];
      if (PAUSE.test(c)) { w += 3; continue; }
      if (/\s/.test(c) || DIAC.test(c)) { DIAC.lastIndex = 0; continue; }
      DIAC.lastIndex = 0;
      if (!/[\u0621-\u064A\u0671\u06CC]/.test(c)) continue;
      L += norm(c); cw.push(w + 1); w += 1; 
    }
    /* cw[j] = poids cumulé AVANT la lettre j ; la dernière entrée est le poids total */
    cw = cw.slice(0, L.length + 1); cw[L.length] = w;
    return { L: L, cw: cw };
  }
  /* début (indice de lettre) de chaque mot du texte, mots = segments portant une lettre, comme sur le site */
  function debutsMots(s) {
    var res = [], c = 0;
    s.split(/\s+/).forEach(function (tok) {
      if (!LETTRE.test(tok)) return;
      res.push(c); c += profil(tok).L.length;
    });
    return res;
  }
  function analyser(a) {
    if (a._extPret) return a._extPret;
    var m = (a.currentSrc || a.src || (a.querySelector('source') || {}).src || '').match(/(\d{3})(\d{3})\.mp3/);
    var bloc = a.closest(BLOC), cibl = bloc && cibles(bloc)[0];
    if (!m || !cibl) return (a._extPret = Promise.resolve({ est: null, t: null }));
    var s = +m[1], v = +m[2];
    var txt = cibl.textContent;
    return (a._extPret = Promise.all([chargerS(s), chargerT(s)]).then(function (res) {
      var lst = res[0], T = res[1] && res[1].v && res[1].v[String(v)];
      var e = lst.filter(function (x) { return x.a <= v && v <= x.z; })[0];
      if (!e || e.a !== e.z) return { est: null, t: null };    /* versets groupés : on ne touche pas */
      var F = profil(e.ar), X = profil(txt), n = F.L.length;
      var dm = debutsMots(e.ar), nm = dm.length, mm = debutsMots(txt).length;
      var tok = T && T.c >= CONF_MIN && T.w && T.w.length === 2 * nm ? T : null;     /* horodatage exploitable ? */
      if (!X.L.length) return { est: null, t: null };
      if (X.L.length >= n * 0.97) {                            /* ayah complète */
        return { est: null, t: tok && mm === nm ? { d: tok.d, w: tok.w, off: 0, m: nm } : null };
      }
      var d = F.L.indexOf(X.L), fin;
      if (d < 0) {                                             /* repli : début et fin de l'extrait retrouvés séparément */
        var h = X.L.slice(0, 10), q = X.L.slice(-10), d0 = F.L.indexOf(h), d1 = F.L.lastIndexOf(q);
        if (d0 < 0 || d1 < 0 || d1 + q.length <= d0) return { est: null, t: null };
        d = d0; fin = d1 + q.length;
      } else fin = d + X.L.length;
      if (fin - d >= n * 0.97) return { est: null, t: null }; /* en réalité presque tout l'ayah */
      var PRE = 2, POST = 2, tot = F.cw[n] + PRE + POST;
      var est = { a: (PRE + F.cw[d]) / tot, z: Math.min(1, (PRE + F.cw[fin]) / tot + 0.01) };
      var off = 0; while (off + 1 < nm && dm[off + 1] <= d) off++;
      var tt = null;
      if (tok && off + mm <= nm) tt = { d: tok.d, w: tok.w, off: off, m: mm };
      return { est: est, t: tt };
    }).catch(function () { return { est: null, t: null }; }));
  }
  function extExact(t) {                                        /* extrait délimité par l'instant du premier et du dernier mot affichés */
    var d = t.d, deb = t.w[2 * t.off] - 0.15, fin = t.w[2 * (t.off + t.m) - 1] + 0.30;
    return { a: Math.max(0, deb / d), z: Math.min(1, fin / d), exact: true };
  }
  function noteExtrait(a, exact) {
    var host = a.closest('.verset__audio-inner, .defil__audio'); if (!host) return;
    var sp = host.querySelector('.sm-note');
    if (!sp) { sp = document.createElement('span'); sp.className = 'sm-note'; host.appendChild(sp); }
    sp.textContent = 'extrait de l\u2019ayah · calage ' + (exact ? 'exact' : 'estimé');
  }
  /* choisit l'extrait exact si l'horodatage concorde avec le fichier réellement joué, l'estimation sinon */
  function choisirExtrait(a) {
    if (!a._extE) return;
    var exact = !!(a._extT && tValide(a));
    a._ext = exact ? a._extT : a._extE; a.loop = false;
    noteExtrait(a, exact);
  }
  function caler(a) {
    choisirExtrait(a);
    if (!a._ext) return;
    var d = a.duration; if (!d) return;
    if (a.currentTime < a._ext.a * d - 0.05 || a.currentTime >= a._ext.z * d) a.currentTime = a._ext.a * d;
  }
  document.addEventListener('play', function (e) {
    var a = e.target; if (!a || a.tagName !== 'AUDIO' || !a.closest(BLOC)) return;
    if (a._extPret && !a._extEnCours) { if (a._ext) { if (a.duration) caler(a); else a.addEventListener('loadedmetadata', function f() { a.removeEventListener('loadedmetadata', f); caler(a); }); } return; }
    if (a._extPret) return;
    var muet = a.muted; a.muted = true;                         /* analyse en cours : on coupe le son le temps de caler */
    analyser(a).then(function (r) {
      a._t = r.t;
      if (r.est) {
        a._extE = r.est; a._extT = r.t ? extExact(r.t) : null; a._ext = r.est; a.loop = false;
        if (a.duration) caler(a); else a.addEventListener('loadedmetadata', function f() { a.removeEventListener('loadedmetadata', f); caler(a); });
      }
      a.muted = muet;
    });
  }, true);
  /* fin d'extrait : arrêt, puis « ended » pour déclencher répétitions et effacement du surlignage */
  function finExtrait(a) {
    if (a && a._ext && !a.paused && a.duration && a.currentTime >= a._ext.z * a.duration) { a.pause(); a.dispatchEvent(new Event('ended')); }
  }
  (function surveiller() { finExtrait(cur && cur.audio); requestAnimationFrame(surveiller); })();
  document.addEventListener('timeupdate', function (e) { finExtrait(e.target); }, true);
})();
