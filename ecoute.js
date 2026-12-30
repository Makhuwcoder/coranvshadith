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
   Estimation : pas d'horodatage mot à mot disponible, chaque langue avance
   en proportion de la durée de l'audio selon la longueur des mots.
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
    var groupes = cibles(bloc).map(envelopper).filter(function (g) { return g.length; });
    return (bloc._sm = { groupes: groupes, actifs: [] });
  }
  function effacer(sm) { if (!sm) return; sm.groupes.forEach(function (g) { g.forEach(function (m) { m.el.classList.remove('sm-on'); }); }); sm.actifs = []; }

  function lecteurs(bloc) { return [].slice.call(bloc.querySelectorAll('audio.verset__audio-player, .verset__audio audio')); }

  function progression() {
    if (!cur) return;
    var a = cur.audio, N = cur.liste.length, k = Math.max(0, cur.liste.indexOf(a));
    var f = a.duration ? Math.min(1, a.currentTime / a.duration) : 0;
    var g = (k + f) / N, q = Math.min(1, Math.max(0, (g - 0.02 / N) / (1 - 0.04 / N)));
    var sm = cur.sm;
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
    document.querySelectorAll('audio').forEach(function (a) { if (a._rep) { a._rep.n = n; a._rep.fait = 0; a.loop = (n === 0); } });
    document.querySelectorAll('.sm-rep').forEach(function (s) { if (s !== source) s.value = String(n); });
  }
  function poserRep(a) {
    if (a._rep || a.closest('.ec-dock')) return;
    var host = a.closest('.verset__audio-inner, .defil__audio'); if (!host) return;
    var n0 = repSauvee(); a._rep = { n: n0, fait: 0 }; a.loop = (n0 === 0);
    var s = document.createElement('select'); s.className = 'sm-rep'; s.title = 'Répéter ce verset'; s.setAttribute('aria-label', 'Répétition de la récitation');
    REP.forEach(function (v) { var o = document.createElement('option'); o.value = v; o.textContent = v === '1' ? '↻ 1×' : v === '0' ? '↻ ∞ boucle' : '↻ ' + v + '×'; s.appendChild(o); });
    s.value = String(n0);
    s.addEventListener('change', function () { repAppliquer(+s.value, s); a._rep.n = +s.value; a.loop = (a._rep.n === 0); });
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
    var a = e.target; if (!a || !a._rep || a.loop) return;
    if (a._rep.fait < a._rep.n - 1) { a._rep.fait++; a._rejoue = true; a.currentTime = 0; a.play().catch(function () {}); }
  }, true);
})();
