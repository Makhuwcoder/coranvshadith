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
