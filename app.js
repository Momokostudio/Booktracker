const $=s=>document.querySelector(s),M='jan feb mrt apr mei jun jul aug sep okt nov dec'.split(' ');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const eur=n=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(n||0);
const num=v=>{const n=parseFloat(String(v??'').replace(/[€\s]/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'));return isNaN(n)?0:n};
const nl=v=>String(v).replace('.',','),stars=s=>s?`<span class="st">★ ${nl(s)}</span>`:'';
const avg=l=>{const r=l.filter(b=>b.s);return r.length?nl((r.reduce((x,b)=>x+b.s,0)/r.length).toFixed(2)):'–'};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
let data={books:[],goals:{}},db,tab='Dashboard',year=new Date().getFullYear(),q='';
const say=t=>$('#msg').textContent=t;
const store=m=>db.transaction('d',m).objectStore('d');
function save(){return new Promise((ok,no)=>{const t=db.transaction('d','readwrite');t.objectStore('d').put(data,'data');t.oncomplete=ok;t.onabort=no}).then(()=>say(''),()=>say('Opslaan is niet gelukt. Maak een back-up en controleer de opslagruimte.'))}
const open=indexedDB.open('boeken',1);
open.onupgradeneeded=()=>open.result.createObjectStore('d');
open.onsuccess=()=>{db=open.result;store('readonly').get('data').onsuccess=e=>{data=e.target.result||data;render()};navigator.storage?.persist?.()};
open.onerror=()=>say('De opslag kan niet worden geopend. Gebruik Safari zonder privémodus.');
const box=(title,html,c='')=>`<section class="box ${c}"><h2>${title}</h2><div class="in">${html}</div></section>`;
const cover=b=>b.c?`<img class="cov" alt="" src="${esc(b.c)}">`:`<span class="cov">${esc(b.t)}</span>`;
const when=b=>b.y?`Gelezen: ${b.m?M[b.m-1]+' ':''}${b.y}`:'Nog te lezen';
const price=b=>`<span class="price ${b.p?'':'none'}">${b.p?eur(b.p):'Prijs ontbreekt'}</span>`;
const cards=l=>{const kast=tab=='Boekenkast';return `<div class="grid">${l.map(b=>`<button class="card${kast?' lib':''}" data-id="${b.id}">${kast&&order=='mine'?'<span class="grip">⠿</span>':''}${cover(b)}${rating(b.s)}<b>${esc(b.t)}</b><small>${esc(b.a)}</small><small>${when(b)}</small><small>${vorm(b.v)}</small>${kast?price(b):''}</button>`).join('')}</div>`};
const thumbs=l=>`<div class="thumbs">${l.map(b=>`<button data-id="${b.id}" title="${esc(b.t)}" aria-label="${esc(b.t)}">${b.c?`<img alt="" src="${esc(b.c)}">`:esc(b.t.slice(0,1))}</button>`).join('')}</div>`;
function render(){
 const B=data.books,read=B.filter(b=>b.y),own=B.filter(b=>b.k),inY=read.filter(b=>b.y==year),g=data.goals[year]||0,n=inY.length;
 const ys=[...new Set([new Date().getFullYear(),year,...read.map(b=>b.y)])].sort((a,b)=>b-a);
 const pick=`<select id="yr" aria-label="Jaar">${ys.map(y=>`<option ${y==year?'selected':''}>${y}</option>`).join('')}</select>`;
 $('#tabs').innerHTML=['Dashboard','Boekenkast','Challenge','Bibliotheek','Gegevens'].map(t=>`<button data-tab="${t}" class="${t==tab?'on':''}">${t}</button>`).join('')+'<button data-id="">+ Boek</button>';
 const pct=g?Math.min(100,Math.round(n/g*100)):0;
 const donut=`<div class="donut" style="background:conic-gradient(var(--rose) ${pct}%,#eee 0)"><b>${pct}%</b></div>`;
 let h='';
 if(tab=='Dashboard'){
  const rc=[1,2,3,4,5].map(s=>[s,inY.filter(b=>b.s&&Math.floor(b.s)==s).length]),mx=Math.max(1,...rc.map(x=>x[1]));
  const months=[...M,'?'].map((m,i)=>[m,inY.filter(b=>(b.m||13)==i+1)]),mm=Math.max(1,...months.map(x=>x[1].length));
  const dear=[...own].sort((a,b)=>b.p-a.p)[0];
  h=`<div class="row">${pick}</div><div class="cols"><div>${box('Leesdoel',`<div class="goal">${donut}<div><p>${n} van ${g||'?'} boeken</p><label>Doel <input id="goal" type="number" min="0" value="${g||''}" style="width:80px"></label></div></div>`,'r')}
  ${formBox(inY,`Gelezen als in ${year}`)}
  ${box('Totalen',`Gelezen in totaal: <b>${read.length}</b><br>Gemiddeld in ${year}: <b>${avg(inY)}</b> ★`)}
  ${box('Sterren',`<div class="bars">${rc.map(([s,c])=>`<div>${c}<i style="height:${c/mx*45}px"></i><span class="st">${s}★</span></div>`).join('')}</div>`,'r')}
  ${box('Waarde boekenkast',`<b>${eur(own.reduce((x,b)=>x+b.p,0))}</b> (${own.length} boeken)${dear?`<br>Duurste: ${esc(dear.t)}`:''}`)}</div>
  <div>${box(`Lezen in ${year}`,`<table><tr><th>Maand<th>Aantal<th>Sterren<th style="width:65%">Boeken</tr>${months.filter((x,i)=>i<12||x[1].length).map(([m,l])=>`<tr><td>${m}<td>${l.length}<td>${avg(l)}<td>${thumbs(l)}`).join('')}</table>`)}</div></div>`;
 }else if(tab=='Boekenkast'){
  const done=own.filter(b=>b.y).length;
  h=`<div class="kpis">${box('Boeken in kast',own.length)}${box('Gelezen',done,'r')}${box('Nog te lezen',own.length-done)}${box('Waarde',eur(own.reduce((x,b)=>x+b.p,0)),'r')}</div>${controls(order,{mine:['Eigen volgorde'],...SORT})+(order=='mine'?'<p style="text-align:center">Sleep aan ⠿ om te verplaatsen.</p>':'')+cards(arrange(own))}`;
 }else if(tab=='Challenge'){
  h=`<div class="row">${pick}<b>${n} gelezen, ${g?Math.max(0,g-n)+' te gaan':'stel een doel in op het dashboard'}</b></div>${formBox(inY,`Gelezen als in ${year}`)}${cards(added(inY).sort((a,b)=>b.m-a.m))}`;
 }else if(tab=='Bibliotheek'){
  h=library(B,read);
 }else h=box('Back-up',`<p>Je boeken staan alleen op dit apparaat. Bewaar regelmatig een back-up in iCloud.</p><button data-act="backup">Back-up opslaan</button><p><label>Back-up terugzetten <input type="file" id="restore" accept=".json"></label>`)+box('CSV importeren',`<p>Kolommen: <code>titel;auteur;jaar;maand;sterren;prijs;kast;vorm</code></p><p>Vorm: fysiek, ereader of audio.</p><input type="file" id="csv" accept=".csv">`,'r');
 $('#view').innerHTML=h;
}
const shrink=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=300;c.height=300*i.height/i.width;c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.8))};i.onerror=no;i.src=URL.createObjectURL(f)});
function edit(id){
 const b=data.books.find(x=>x.id==id)||{},now=new Date();
 const f=(n,l,v,x='')=>`<label>${l}<input name="${n}" value="${esc(v)}" ${x}></label>`;
 $('#dlg').innerHTML=`<form>${f('t','Titel',b.t,'required')}${f('a','Auteur',b.a)}${f('y','Gelezen in jaar (leeg = niet gelezen)',id?b.y||'':year,'type="number"')}
 <label>Maand<select name="m"><option value="0">onbekend</option>${M.map((m,i)=>`<option value="${i+1}" ${(id?b.m:now.getMonth()+1)==i+1?'selected':''}>${m}</option>`).join('')}</select></label>
 <label>Sterren<select name="s"><option value="0">geen</option>${Array.from({length:17},(_,i)=>1+i/4).map(v=>`<option value="${v}" ${b.s==v?'selected':''}>${nl(v)}</option>`).join('')}</select></label>
 <label>Gelezen als<select name="v">${['',...Object.keys(FORM)].map(k=>`<option value="${k}" ${(b.v||'')==k?'selected':''}>${FORM[k]||'onbekend'}</option>`).join('')}</select></label>
 <label><input type="checkbox" name="k" ${b.k?'checked':''}> In mijn boekenkast</label>${f('p','Betaald (€)',b.p?nl(b.p):'','inputmode="decimal"')}<label>Cover<input type="file" name="f" accept="image/*"></label>
 <div class="row"><button class="on">Opslaan</button><button type="button" data-act="close">Annuleren</button>${id?'<button type="button" id="del">Verwijderen</button>':''}</div></form>`;
 const form=$('#dlg form'),d=form.elements;
 form.onsubmit=async e=>{e.preventDefault();let c=b.c||'';
  if(d.f.files[0])try{c=await shrink(d.f.files[0])}catch{say('Deze afbeelding kan niet worden gelezen.')}
  const nb={id:id||newId(),t:d.t.value.trim(),a:d.a.value.trim(),y:+d.y.value||0,m:+d.m.value,s:+d.s.value,k:d.k.checked,p:num(d.p.value),c,v:d.v.value};
  data.books=[...data.books.filter(x=>x.id!=nb.id),nb];$('#dlg').close();render();save()};
 if(id)$('#del').onclick=e=>{if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent='Tik nogmaals';return}data.books=data.books.filter(x=>x.id!=id);$('#dlg').close();render();save()};
 $('#dlg').showModal();
}
function parse(text){
 text=text.replace(/^\uFEFF/,'');const first=text.split('\n')[0],sep=first.split(';').length>first.split(',').length?';':',';
 const rows=[[]];let cur='',inq=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(inq){if(c=='"'){if(text[i+1]=='"'){cur+='"';i++}else inq=false}else cur+=c}
  else if(c=='"')inq=true;else if(c==sep){rows.at(-1).push(cur);cur=''}
  else if(c=='\n'){rows.at(-1).push(cur);cur='';rows.push([])}else if(c!='\r')cur+=c}
 rows.at(-1).push(cur);return rows;
}
async function importCsv(file){
 const buf=await file.arrayBuffer();let text;
 try{text=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{text=new TextDecoder('windows-1252').decode(buf)}
 const [head,...rows]=parse(text),H=head.map(x=>x.trim().toLowerCase());
 if(!H.includes('titel'))return say('Geen kolom “titel” gevonden.');
 let n=0;
 for(const r of rows){const g=k=>(r[H.indexOf(k)]||'').trim();if(!g('titel'))continue;const m=g('maand').toLowerCase();
  data.books.push({id:newId(),t:g('titel'),a:g('auteur'),y:parseInt(g('jaar'))||0,m:parseInt(m)||M.indexOf(m.replace('maart','mrt').slice(0,3))+1,s:Math.min(5,Math.round(num(g('sterren'))*4)/4),k:/^(ja|j|x|1|true)$/i.test(g('kast'))||!!g('prijs'),p:num(g('prijs')),c:'',v:form(g('vorm'))});n++}
 await save();say(`${n} boeken geïmporteerd.`);
}
async function backup(){
 const file=new File([JSON.stringify(data)],'boeken-backup.json',{type:'application/json'});
 if(navigator.canShare?.({files:[file]}))return navigator.share({files:[file]}).catch(()=>{});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();
}
document.onclick=e=>{const el=e.target.closest('[data-tab],[data-id],[data-act]');if(!el||!db)return;const d=el.dataset;
 if(d.tab){tab=d.tab;q='';page=0;say('');render()}else if(d.act=='backup')backup();else if(d.act=='close')$('#dlg').close();else edit(d.id)};
document.onchange=async e=>{const t=e.target;
 if(t.id=='yr'){year=+t.value;render()}
 if(t.id=='goal'){data.goals[year]=+t.value;render();save()}
 if(t.id=='csv'&&t.files[0])importCsv(t.files[0]);
 if(t.id=='restore'&&t.files[0])try{const d=JSON.parse(await t.files[0].text());if(!Array.isArray(d.books))throw 0;
  const have=new Set(data.books.map(b=>b.id));data.books.push(...d.books.filter(b=>!have.has(b.id)));data.goals={...data.goals,...d.goals};data.order=d.order||data.order;data.shelfOrder=d.shelfOrder||data.shelfOrder;await save();say('Back-up teruggezet.')}catch{say('Dit is geen geldige back-up.')}};
document.oninput=e=>{if(e.target.id=='q'){q=e.target.value.toLowerCase();page=0;render();const i=$('#q');i.focus();i.setSelectionRange(q.length,q.length)}};
navigator.serviceWorker?.register('sw.js');
document.head.insertAdjacentHTML('beforeend',`<style>
.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:10px 0 0}
.kpis h2{letter-spacing:0;font-size:11px;padding:5px 2px;min-height:40px;display:grid;place-items:center}
.kpis .in{padding:10px 2px;font-size:clamp(14px,3.5vw,26px);font-weight:700}
.thumbs{display:flex;flex-wrap:wrap;gap:4px}
.thumbs button{width:64px;height:96px;padding:0;overflow:hidden;flex:none}
.thumbs img{width:100%;height:100%;object-fit:cover;display:block}
</style>`);
let order='mine';
const time=b=>parseInt(b.id.slice(0,-5),36)||0,added=l=>[...l].reverse().sort((a,b)=>time(b)-time(a));
const az=k=>(a,b)=>String(a[k]).localeCompare(String(b[k]),'nl'),date=b=>b.y?b.y*100+b.m:0;
const by=(f,dir)=>(a,b)=>(!f(a)-!f(b))||dir*(f(a)-f(b));
const SORT={new:['Laatst toegevoegd'],aa:['Auteur A–Z',az('a')],az:['Auteur Z–A',(a,b)=>az('a')(b,a)],ta:['Titel A–Z',az('t')],tz:['Titel Z–A',(a,b)=>az('t')(b,a)],
sh:['Sterren hoog–laag',by(b=>b.s,-1)],sl:['Sterren laag–hoog',by(b=>b.s,1)],dn:['Leesdatum nieuw–oud',by(date,-1)],do:['Leesdatum oud–nieuw',by(date,1)],ph:['Prijs hoog–laag',by(b=>b.p,-1)],pl:['Prijs laag–hoog',by(b=>b.p,1)]};
function arrange(list,o=order){
 const l=added(list).filter(b=>[b.t,b.a,b.s?nl(b.s)+' sterren':'',b.y?(M[b.m-1]||'')+' '+b.y:'',b.p?nl(b.p.toFixed(2)):''].join(' ').toLowerCase().includes(q));
 if(o=='mine'){const p=data[orderKey()]||[];return l.sort((a,b)=>p.indexOf(a.id)-p.indexOf(b.id))}
 return o=='new'?l:l.sort(SORT[o][1]);
}
function controls(o=order,all=SORT){return `<div class="row"><input id="q" type="search" placeholder="Zoek auteur, titel, jaar…" value="${esc(q)}"><select id="sort" aria-label="Sorteren">${Object.entries(all).map(([k,v])=>`<option value="${k}" ${k==o?'selected':''}>${v[0]}</option>`).join('')}</select></div>`}
document.addEventListener('change',e=>{if(e.target.id=='sort'){if(tab=='Bibliotheek')libOrder=e.target.value;else order=e.target.value;page=0;render()}});
document.head.insertAdjacentHTML('beforeend',`<style>
.cols{display:block}.cols>div:first-child{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:0 12px}
.thumbs{display:grid;grid-template-columns:repeat(10,minmax(0,44px));gap:3px}
.thumbs button{width:100%;height:auto;aspect-ratio:2/3;min-width:0}
tr[data-id] .thumbs{grid-template-columns:36px}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.thumbs button{position:relative;background:transparent;border:0}
.thumbs img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.cov{object-fit:contain}
.goal{display:flex;gap:12px;align-items:center;justify-content:center;text-align:left}.goal p{margin:0 0 6px}
.goal .donut{width:80px;height:80px;margin:0;flex:none}.goal .donut b{width:56px;height:56px;font-size:15px}
.bars{height:80px;gap:8px}
tr[data-id] td{padding:2px 6px;vertical-align:middle;line-height:1.2}
tr[data-id] .thumbs{grid-template-columns:24px}tr[data-id] .thumbs button{height:36px;padding:0}
</style>`);
const FORM={fysiek:'Fysiek',ereader:'E-reader',audio:'Audioboek'};
function form(t){t=t.toLowerCase();return /audio|luister/.test(t)?'audio':/e-?reader|e-?book/.test(t)?'ereader':/fysiek|papier|paperback|hardcover/.test(t)?'fysiek':''}
function formBox(l,title){
 const items=Object.entries(FORM).map(([k])=>[vorm(k),l.filter(b=>b.v==k).length]),none=l.filter(b=>!FORM[b.v]).length;
 if(none)items.push(['Onbekend',none]);
 return box(title,`<div style="display:flex;justify-content:space-around;gap:6px">${items.map(([v,c])=>`<div><b style="font-size:22px">${c}</b><br>${v}</div>`).join('')}</div>`,'r');
}
document.head.insertAdjacentHTML('beforeend',`<style>
.cols>div:first-child{grid-template-columns:repeat(6,minmax(0,1fr));gap:0 10px}
.cols>div:first-child>.box:nth-child(1){grid-column:span 2;order:1}
.cols>div:first-child>.box:nth-child(4){grid-column:span 2;order:2}
.cols>div:first-child>.box:nth-child(3){grid-column:span 2;order:3}
.cols>div:first-child>.box:nth-child(2){grid-column:span 3;order:4}
.cols>div:first-child>.box:nth-child(5){grid-column:span 3;order:5}
.cols .goal{flex-wrap:wrap}
@media(max-width:560px){.cols>div:first-child>.box:nth-child(n){grid-column:1/-1}}
</style>`);
let libOrder='mine',page=0,drag=null;
const svg=p=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" style="vertical-align:-4px;margin-right:4px" aria-hidden="true">${p}</svg>`;
const ICON={fysiek:svg('<path d="M5 4h14v16H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12"/>'),ereader:svg('<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 7h8M8 11h8M8 15h5M11 19h2"/>'),audio:svg('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h4v6H4zM16 14h4v6h-4z"/>')};
const vorm=k=>FORM[k]?ICON[k]+FORM[k]:'Vorm onbekend';
const rating=s=>`<span class="five" role="img" aria-label="${s?nl(s)+' van 5 sterren':'geen sterren'}">★★★★★<i style="width:${(s||0)*20}%">★★★★★</i></span>`;
function library(B,read){
 const l=arrange(B,libOrder),pages=Math.max(1,Math.ceil(l.length/100));page=Math.min(page,pages-1);
 const mine=libOrder=='mine',miss=B.filter(b=>!b.p).length;
 const nav=pages>1?`<div class="row">${Array.from({length:pages},(_,i)=>`<button data-page="${i}" class="${i==page?'on':''}">${i+1}</button>`).join('')}</div>`:'';
 return `${formBox(read,'Gelezen als (alle jaren)')}${controls(libOrder,{mine:['Eigen volgorde'],...SORT})}<p style="text-align:center">${l.length} boeken, ${miss} zonder prijs${mine?'. Sleep aan ⠿ om te verplaatsen.':''}</p>${nav}${box(`${l.length} boeken`,`<table><tr><th><th>Cover<th>Titel<th>Auteur<th>Gelezen<th>Als<th>Sterren<th>In kast<th>Betaald</tr>${l.slice(page*100,page*100+100).map(b=>`<tr class="lib" data-id="${b.id}"><td>${mine?'<span class="grip row-grip">⠿</span>':''}<td>${thumbs([b])}<td>${esc(b.t)}<td>${esc(b.a)}<td>${b.y?(b.m?M[b.m-1]+' ':'')+b.y:''}<td>${FORM[b.v]?vorm(b.v):''}<td>${stars(b.s)}<td>${b.k?'✓':''}<td>${price(b)}`).join('')}</table>`,'r')}${nav}`;
}
function move(id,target,first){
 const k=q;q='';const all=arrange(data.books,'mine').map(b=>b.id);q=k;
 const from=all.indexOf(id),to=all.indexOf(target);if(from<0||to<0||(from==to))return;
 all.splice(from,1);all.splice(first&&from<to?to-1:to,0,id);data[orderKey()]=all;render();save();
}
document.addEventListener('click',e=>{
 if(e.target.closest('.grip')){e.preventDefault();e.stopPropagation();return}
 const p=e.target.closest('[data-page]');if(p){page=+p.dataset.page;render();scrollTo(0,0)}
},true);
document.addEventListener('pointerdown',e=>{const g=e.target.closest('.grip');if(!g)return;e.preventDefault();drag=g.closest('[data-id]');drag.style.opacity=.4;g.setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{if(!drag)return;if(e.clientY<90)scrollBy(0,-18);else if(e.clientY>innerHeight-90)scrollBy(0,18)});
function drop(e){
 if(!drag)return;const id=drag.dataset.id;drag.style.opacity='';drag=null;if(e.type=='pointercancel')return;
 const el=document.elementFromPoint(e.clientX,e.clientY),card=el?.closest('.lib'),p=el?.closest('[data-page]');
 if(card)move(id,card.dataset.id);
 else if(p){const t=arrange(data.books,libOrder)[p.dataset.page*100];if(t)move(id,t.id,true)}
}
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
document.head.insertAdjacentHTML('beforeend',`<style>
.five{position:relative;display:inline-block;white-space:nowrap;color:#bbb;font-size:20px;line-height:1.2}
.five i{position:absolute;left:0;top:0;overflow:hidden;color:#c99a1c;font-style:normal}
.lib{position:relative;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.lib img{pointer-events:none}
.grip{position:absolute;top:2px;right:2px;width:40px;height:40px;display:grid;place-items:center;background:#fff;border-radius:4px;font-size:20px;touch-action:none;cursor:grab}
.price{margin-top:auto;width:100%;border-radius:4px;padding:4px;font-weight:700;background:#3f6b52;color:#fff}
.price.none{background:#fff0c2;color:#8a4b00;border:1px dashed #c47a00}
</style>`);
function orderKey(){return tab=='Boekenkast'?'shelfOrder':'order'}
document.head.insertAdjacentHTML('beforeend',`<style>
.row-grip{position:static;width:34px;height:36px}
td .price{display:inline-block;width:auto;padding:2px 6px;white-space:nowrap}
</style>`);
