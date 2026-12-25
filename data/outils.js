/* CORAN vs HADITH — socle commun des outils : corpus, recherche, dossier d'enquête. */
(function(){
'use strict';
var C={}, pend={};
window.LABD=window.LABD||{};
function load(n){ if(LABD[n]) return Promise.resolve(LABD[n]); return pend[n]||(pend[n]=new Promise(function(ok,ko){ var s=document.createElement('script'); s.src='data/lab/'+n+'.js'; s.onload=function(){ok(LABD[n]);}; s.onerror=function(){delete pend[n];ko(new Error('Données indisponibles'));}; document.head.appendChild(s); })); }
var DIAC=/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, MAPN={'ٱ':'ا','أ':'ا','إ':'ا','آ':'ا','ى':'ي','ؤ':'و','ئ':'ي'};
function norm(t){ return t.replace(DIAC,'').replace(/[ٱأإآىؤئ]/g,function(c){return MAPN[c];}); }
function esc(t){ return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
function url(s,v){ return 'https://islamducoran.fr/sourate/'+s+'/#ayah-s-'+s+'-'+v; }
function verse(s,v){ if(!(s>=1&&s<=114)) return Promise.resolve(null); return load('s'+s).then(function(d){ var e=d[v]; var g=e&&e.g; return e?{s:s,v:v,g:g,ref:s+':'+(g?g[0]+'–'+g[1]:v),key:s+':'+(g?g[0]:v),w:e.w,ar:e.ar||e.w.map(function(w){return w[0];}).join(' '),fr:e.fr||''}:null; }); }
function verses(list){ return Promise.all(list.map(function(r){var p=r.split(':'); return verse(+p[0],+p[1]);})).then(function(a){var seen={}; return a.filter(function(e){ if(!e||seen[e.key]) return false; seen[e.key]=1; return true; });}); }
function parseRefs(t,max){ var out=[],m,re=/(\d{1,3})\s*:\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?/g; while((m=re.exec(t))){ var s=+m[1],a=+m[2],b=m[3]?Math.min(+m[3],a+9):a; if(s<1||s>114) continue; for(var v=a;v<=b;v++){ var k=s+':'+v; if(out.indexOf(k)<0&&out.length<(max||30)) out.push(k); } } return out; }

/* recherche par le sens : mots de la traduction de référence */
function fold(t){ return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’'*]/g,' '); }
var STOP='avec avez avait ainsi alors apres aucun aussi autre autres avant bien celle celui cela cette ceux chaque chez comme comment contre dans depuis dire dont elle elles encore entre etre est ete fait faire jamais leur leurs lorsque lui mais meme mes moins mon nous notre nos parce pas plus pour pourquoi quand que quel quelle qui quoi sans sauf selon sera seront ses seul soit son sont sous sur tandis tant tel telle toi tous tout toute toutes tres une vers vers voici voila votre vos vous ceci donc car les des aux ils ont peut rien'.split(' ');
function mots(q){ var seen={}; return fold(q).split(/[^a-z0-9]+/).filter(function(w){ if(w.length<4||STOP.indexOf(w)>=0) return false; var k=w.replace(/(ements|ement|ations|ation|aient|erent|issent|ait|ant|ent|ons|ez|re|er|ir|es|e|s|x)$/,''); if(k.length<4) k=w; if(seen[k]) return false; seen[k]=1; return true; }).map(function(w){ var k=w.replace(/(ements|ement|ations|ation|aient|erent|issent|ait|ant|ent|ons|ez|re|er|ir|es|e|s|x)$/,''); return {m:w,k:k.length<4?w:k}; }); }
var ALL=null;
function corpus(){ if(ALL) return Promise.resolve(ALL); var p=[]; for(var s=1;s<=114;s++) p.push(load('s'+s)); return Promise.all(p).then(function(a){ ALL=[]; a.forEach(function(d,i){ Object.keys(d).forEach(function(v){ var e=d[v]; if(e.fr&&(!e.g||e.g[0]===+v)) ALL.push({s:i+1,v:+v,f:' '+fold(e.fr).replace(/[^a-z0-9]+/g,' ')+' '}); }); }); return ALL; }); }
function searchFr(q,max){ var t=mots(q); if(!t.length) return Promise.resolve({mots:[],total:0,list:[]}); return corpus().then(function(A){
  var df=t.map(function(x){var re=new RegExp(' '+x.k); x.re=re; return A.filter(function(e){return re.test(e.f);}).length;});
  var res=[]; A.forEach(function(e){ var sc=0,n=0; t.forEach(function(x,i){ if(x.re.test(e.f)){ n++; sc+=Math.log(1+A.length/(1+df[i])); } }); if(n) res.push({s:e.s,v:e.v,n:n,sc:sc*(1+n)}); });
  res.sort(function(a,b){return b.sc-a.sc||a.s-b.s||a.v-b.v;});
  return {mots:t.map(function(x){return x.m;}),total:res.length,list:res.slice(0,max||30).map(function(e){return e.s+':'+e.v;})}; }); }

/* racines */
var LAT={th:'ث',kh:'خ',dh:'ذ',sh:'ش',gh:'غ',b:'ب',t:'ت',j:'ج','ḥ':'ح',d:'د',r:'ر',z:'ز',s:'س','ṣ':'ص','ḍ':'ض','ṭ':'ط','ẓ':'ظ','ʿ':'ع',f:'ف',q:'ق',k:'ك',l:'ل',m:'م',n:'ن',h:'ه',w:'و',y:'ي','ʾ':'ء'};
function rootsIn(q){ return Promise.all([load('forms'),load('occ')]).then(function(x){ var forms=x[0],occ=x[1],idx={},c=[]; Object.keys(occ).forEach(function(r){var k=norm(r);(idx[k]=idx[k]||[]).push(r);});
  function add(a){(a||[]).forEach(function(r){if(c.indexOf(r)<0)c.push(r);});}
  (q.match(/[\u0600-\u06FF]+/g)||[]).forEach(function(w){var k=norm(w); add(forms[k]||idx[k]);});
  (q.match(/(?:^|\s)[a-zḥṣḍṭẓʿʾ]{1,2}(?:-[a-zḥṣḍṭẓʿʾ]{1,2}){2,3}(?=\s|$|[.,;?!])/gi)||[]).forEach(function(w){var o='',ok=true; w.trim().toLowerCase().split('-').forEach(function(t){ if(LAT[t]) o+=LAT[t]; else ok=false;}); if(ok) add(idx[norm(o)]);});
  return c.map(function(r){ var l=occ[r],tot=0,vs=[]; Object.keys(l).forEach(function(k){ l[k].split(' ').forEach(function(o){tot++; var v=o.split(':').slice(0,2).join(':'); if(vs.indexOf(v)<0) vs.push(v);});}); return {r:r,tot:tot,versets:vs,lemmes:Object.keys(l).map(function(k){return {l:k,n:l[k].split(' ').length};})}; }); }); }

/* dossier d'enquête (conservé dans ce navigateur) */
var KEY='cvh.enquete', mem=null;
function vide(){ return {titre:'',source:'',ar:'',fr:'',claims:[{t:'',v:[]}],actif:0,objection:'',dit:'',nondit:'',inf:'',concl:''}; }
function get(){ if(mem) return mem; try{ mem=JSON.parse(localStorage.getItem(KEY)); }catch(e){} if(!mem||!mem.claims||!mem.claims.length) mem=vide(); return mem; }
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(get())); }catch(e){} badge(); }
function reset(){ mem=vide(); save(); }
function addVerse(ref,i){ var d=get(); if(i==null) i=d.actif||0; if(!d.claims[i]) i=0; var L=d.claims[i].v; if(L.some(function(x){return x.r===ref;})) return false; L.push({r:ref,s:'',note:''}); save(); return i; }
function count(){ return get().claims.reduce(function(a,c){return a+c.v.length;},0); }
function badge(){ var n=count(); document.querySelectorAll('[data-dossier]').forEach(function(e){e.textContent=n;}); }

/* carte verset */
function card(e,opt){ opt=opt||{}; var ref=opt.ar?e.s+':'+e.v:e.ref, grp=e.g&&opt.ar?'<p class="note">Traduction commune aux versets '+e.g[0]+'–'+e.g[1]+'.</p>':'';
  return '<div class="vc"><div class="vc-h"><a href="'+url(e.s,e.g?e.g[0]:e.v)+'" target="_blank" rel="noopener">S.'+ref+'</a><span><a href="laboratoire.html#q='+e.s+':'+e.v+'">Mot à mot</a>'+(opt.add===false?'':' <button type="button" class="vc-add" data-add="'+e.key+'">+ Mon enquête</button>')+'</span></div><div class="ar vc-ar" dir="rtl">'+(opt.ar||esc(e.ar))+'</div><p class="vc-fr">'+(e.fr?esc(e.fr):'<em>Traduction de ce verset non encore publiée sur islamducoran.fr.</em>')+'</p>'+grp+'</div>'; }
document.addEventListener('click',function(ev){ var b=ev.target.closest('[data-add]'); if(!b) return; ev.preventDefault(); var i=addVerse(b.getAttribute('data-add')); b.textContent=i===false?'Déjà dans l’enquête':'✓ Ajouté (affirmation '+(i+1)+')'; b.disabled=true; });

/* enregistrement d'un fichier */
function saveFile(name,blob){ var p=window.claude&&window.claude.use?window.claude.use('downloads'):Promise.resolve(null);
  return p.then(function(d){ if(d) return d.save({filename:name,data:blob}); var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); }); }

window.CVH={load:load,norm:norm,esc:esc,url:url,verse:verse,verses:verses,parseRefs:parseRefs,searchFr:searchFr,rootsIn:rootsIn,fold:fold,get:get,save:save,reset:reset,addVerse:addVerse,count:count,badge:badge,card:card,saveFile:saveFile,vide:vide};
document.addEventListener('DOMContentLoaded',badge);
})();
