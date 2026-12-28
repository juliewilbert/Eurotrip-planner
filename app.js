const iso=['2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07','2027-01-08','2027-01-09','2027-01-10','2027-01-11','2027-01-12','2027-01-13'];
const L=(en,pt)=>lang==='pt'?pt:en;
const todayIso=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const dayIndex=()=>{const t=todayIso();return t<iso[0]?0:t>iso[15]?15:iso.indexOf(t)};
const mapUrl=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
const btn=(href,text)=>`<a class="btn light" target="_blank" rel="noopener" href="${esc(href)}">${text}</a> `;
const depart=t=>{const n=parseInt(t[0]);return new Date(n>20?2026:2027,n>20?11:0,n,...t[4].split(':').map(Number))};
// Night of iso[i] -> index in stays
const stayFor=i=>i<1?0:i<6?1:i<8?2:i<10?3:i<14?4:i<15?5:-1;

// Hotel addresses
const addresses={'B&B Hotel Fiera 1':'Via Giulio Romano 79, 00054 Fiumicino','Hotel Central':'Gilmstraße 5, 6020 Innsbruck','IntercityHotel Wien':'Mariahilfer Straße 122, 1070 Vienna','Hotel Acta MOA':'Avenida Almirante Gago Coutinho 30, 1000-017 Lisbon'};
const stayMap=s=>mapUrl(s[2]+', '+(addresses[s[2]]||s[0]));
const baseStays=renderStays;
renderStays=function(){baseStays();document.querySelectorAll('#stayList article').forEach((a,i)=>{const s=stays[i];a.lastElementChild.insertAdjacentHTML('beforeend',`${addresses[s[2]]?`<p>${addresses[s[2]]}</p>`:''}${btn(stayMap(s),L('Open map','Abrir mapa'))}`)})};

function renderToday(){
  const i=dayIndex(),d=(lang==='pt'?daysPT:days)[i],next=transport.find(t=>depart(t)>new Date()),s=stays[stayFor(i)];
  const mine=getCustomPlaces().filter(p=>p.day===iso[i]);
  $('#today').innerHTML=`<h2 class="section-title">${todayIso()<iso[0]?L('Your first day','Seu primeiro dia'):L('Today','Hoje')}</h2>`+
  (next?`<article class="card"><div class="meta">${L('Next journey','Próxima viagem')} · ${next[0]}</div><h3>${next[1]}</h3><p>${next[2]} → ${next[3]}</p><div class="times"><div class="timebox"><small>${L('Departs','Saída')}</small><b>${next[4]}</b></div><div class="timebox"><small>${L('Arrives','Chegada')}</small><b>${next[5]}</b></div></div></article>`:'')+
  (s?`<article class="card"><div class="meta">${(todayIso()<iso[0]?L('First stay','Primeira hospedagem'):L('Tonight’s stay','Hospedagem de hoje'))} · ${s[0]}</div><h3>${s[2]}</h3><p>${addresses[s[2]]||''}</p>${btn(stayMap(s),L('Open map','Abrir mapa'))}</article>`:'')+
  `<article class="card"><div class="meta">${d[0]}</div><h3>${d[1]}</h3><p>${d[2]}</p>${btn(days[i][4],L('Open map','Abrir mapa'))}</article>`+
  mine.map(p=>`<article class="card"><h3>${esc(p.name)}</h3><p>${esc(p.notes||'')}</p>${btn(p.url||mapUrl(p.address||p.name+' '+p.city),L('Open map','Abrir mapa'))}</article>`).join('');
}

const baseDays=renderDays;
renderDays=function(filter=''){
  baseDays(filter);const ps=getCustomPlaces();
  document.querySelectorAll('#dayList article').forEach(a=>{
    const head=a.querySelector('.dayhead'),title=head.querySelector('h3').textContent;
    const i=(lang==='pt'?daysPT:days).findIndex(d=>d[0]+' · '+d[1]===title);
    const el=document.createElement('details');el.className='card day';el.open=!!filter||i===dayIndex();
    el.innerHTML=`<summary>${esc(title)}</summary>`;head.querySelector('h3').remove();
    el.append(...a.childNodes);
    ps.filter(p=>p.day===iso[i]).forEach(p=>el.insertAdjacentHTML('beforeend',`<p>★ ${esc(p.name)}</p>`));
    a.replaceWith(el);
  });
};

// Places: add, edit, delete, assign to a day
let editing=-1;
const form=$('#placeForm').cloneNode(true);$('#placeForm').replaceWith(form);
form.querySelector('button[type=submit],button:not([type])').insertAdjacentHTML('beforebegin',`<label class="meta" for="placeDay">Day / Dia</label><select id="placeDay" class="search"><option value="">—</option>${days.map((d,i)=>`<option value="${iso[i]}">${d[0]}</option>`).join('')}</select>`);
const fields={city:'#placeCity',name:'#placeName',address:'#placeAddress',notes:'#placeNotes',url:'#placeUrl',day:'#placeDay'};
const store=a=>{localStorage.setItem('eurotripCustomPlaces',JSON.stringify(a));editing=-1;form.reset();renderCustomPlaces();renderDays();renderToday()};
form.addEventListener('submit',e=>{e.preventDefault();const p={};for(const k in fields)p[k]=$(fields[k]).value.trim();if(!p.name)return;if(p.url&&!/^https?:\/\//i.test(p.url))p.url='';const a=getCustomPlaces();editing<0?a.push(p):a[editing]=p;store(a)});
const basePlaces=renderCustomPlaces;
renderCustomPlaces=function(){basePlaces();document.querySelectorAll('[data-remove-place]').forEach(b=>b.insertAdjacentHTML('beforebegin',`<button type="button" class="btn" data-edit="${b.dataset.removePlace}">${L('Edit','Editar')}</button>`))};
$('#customPlaces').addEventListener('click',e=>{
  const b=e.target.closest('[data-edit]');
  if(b){editing=+b.dataset.edit;const p=getCustomPlaces()[editing];for(const k in fields)$(fields[k]).value=p[k]||'';form.scrollIntoView();return}
  if(e.target.closest('[data-remove-place]')){editing=-1;form.reset();renderDays();renderToday()}
});

// Bottom bar
const names={today:['Today','Hoje'],days:['Plan','Roteiro'],transport:['Tickets','Bilhetes'],stays:['Hotels','Hotéis'],more:['More','Mais'],home:['Overview','Início'],sight:['Sightseeing','Passeios'],walks:['Walks','Caminhadas'],addplace:['My places','Meus lugares'],check:['Checklist','Checklist']};
let current='today';
const navButtons=ids=>ids.map(id=>`<button type="button" data-nav="${id}" class="${id===current||(id==='more'&&['home','sight','walks','addplace','check'].includes(current))?'active':''}">${L(...names[id])}</button>`).join('');
function renderBar(){$('#bar').innerHTML=navButtons(['today','days','transport','stays','more']);$('#sheet').innerHTML=navButtons(['home','sight','walks','addplace','check'])}
switchTab=function(id){current=id;document.querySelectorAll('.section').forEach(s=>s.classList.toggle('active',s.id===id));$('#sheet').classList.remove('open');renderBar();if(id==='today')renderToday();window.scrollTo(0,0)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-nav]');if(b)b.dataset.nav==='more'?$('#sheet').classList.toggle('open'):switchTab(b.dataset.nav);else if(!e.target.closest('#sheet'))$('#sheet').classList.remove('open')});
$('#lang').addEventListener('click',()=>{renderBar();renderStays();renderToday();renderCustomPlaces()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderToday()});

renderDays();renderStays();renderCustomPlaces();switchTab('today');
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js');
