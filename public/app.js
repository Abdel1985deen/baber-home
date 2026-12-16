const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),F=n=>Number(n).toLocaleString('fr-FR')+' F';
async function J(u,b){const r=await fetch(u,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.e||'Erreur');return j}
const chatHtml=(m,me)=>m.map(x=>`<div class="msg${x.f==me?' me':''}">${esc(x.t)}</div>`).join('');

const nz=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'').replace(/kp/g,'p');
function lieux(p){const D=$(p.dep),C=$(p.com),Q=$(p.qt),X=$(p.qx);
 D.innerHTML='<option value="">Département</option>'+Object.keys(LIEUX).map(d=>`<option>${d}</option>`).join('');
 const quart=()=>{const q=(LIEUX[D.value]||{})[C.value]||[];Q.innerHTML='<option value="">Quartier / arrondissement</option>'+q.map(x=>`<option>${esc(x)}</option>`).join('')+'<option value="__autre">Autre (je l’écris)</option>';X.classList.add('h')};
 const comm=()=>{C.innerHTML='<option value="">Commune</option>'+Object.keys(LIEUX[D.value]||{}).map(c=>`<option>${c}</option>`).join('');quart()};
 D.onchange=comm;C.onchange=quart;Q.onchange=()=>X.classList.toggle('h',Q.value!='__autre');comm();
 return{get(){return{dep:D.value,com:C.value,qt:(Q.value=='__autre'?X.value.trim():Q.value)}},
 set(dn,cn,qn){let dep='',com='';for(const d in LIEUX)for(const c in LIEUX[d])if(nz(c)==nz(cn)){dep=d;com=c}
  if(!dep&&dn)dep=Object.keys(LIEUX).find(d=>nz(dn).includes(nz(d)))||'';if(!dep)return false;
  D.value=dep;comm();if(com){C.value=com;quart();if(qn){const o=[...Q.options].find(o=>o.value&&o.value!='__autre'&&nz(o.value)==nz(qn));if(o)Q.value=o.value;else{Q.value='__autre';X.value=qn;X.classList.remove('h')}}}return true}}}
function detect(L){return new Promise(ok=>navigator.geolocation?navigator.geolocation.getCurrentPosition(async p=>{const pos=[p.coords.latitude,p.coords.longitude];try{const g=await J('/api/geo?lat='+pos[0]+'&lng='+pos[1]);L.set(g.dep,g.com,g.qt)}catch(e){}ok(pos)},()=>ok(null),{enableHighAccuracy:true,timeout:15000}):ok(null))}

document.body.insertAdjacentHTML('beforeend','<div class="m" style="text-align:center;padding:18px"><a href="/" style="color:#d4a937">Accueil</a> · Powered by <a href="https://altechinnov.netlify.app" target="_blank" rel="noopener" style="color:#d4a937">Altechinnov</a></div>');
