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

function shrink(f){return createImageBitmap(f).then(b=>{const k=Math.min(1,800/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise(ok=>c.toBlob(ok,'image/jpeg',.82))})}
const WA='<svg viewBox="0 0 24 24" width="30" height="30" fill="#fff"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
document.body.insertAdjacentHTML('beforeend','<a class="wa" href="https://wa.me/2290167698516?text=Bonjour%20Altechinnov%2C%20j%E2%80%99ai%20une%20question%20sur%20Baber%20home%20BH" target="_blank" rel="noopener" aria-label="Écrire sur WhatsApp">'+WA+'</a><div class="m" style="text-align:center;padding:18px 18px 80px"><a href="/" style="color:#d4a937">Accueil</a> · Powered by <a href="https://altechinnov.netlify.app" target="_blank" rel="noopener" style="color:#d4a937">Altechinnov</a><br>Plus de renseignements, contactez Altechinnov : <a href="tel:+2290167698516" style="color:#d4a937">+229 01 67 69 85 16</a></div>');
const Call=(()=>{let ctx=null,pc=null,ms=null,n=0,pend=[],out=[],ready=false,timer=null,mode='idle',offer=null;
 const U=document.createElement('div');U.className='h';
 U.style.cssText='position:fixed;left:0;right:0;top:0;z-index:70;background:#1d1810;border-bottom:2px solid #d4a937;padding:calc(12px + env(safe-area-inset-top,0px)) 16px 12px;text-align:center;color:#f3efe4';
 U.innerHTML='<div class="t" id="cst"></div><div class="g" style="margin-top:8px"><button class="b" id="cok">Répondre</button><button class="b o" id="cno">Raccrocher</button></div><audio id="cau" autoplay playsinline></audio>';
 document.body.appendChild(U);
 const E=i=>document.getElementById(i),body=o=>Object.assign({who:ctx.who,pro:ctx.pro},o);
 const show=(t,a)=>{U.classList.remove('h');E('cst').textContent=t;E('cok').classList.toggle('h',!a)},hide=()=>U.classList.add('h');
 const send=c=>J('/api/call/'+ctx.rid+'/cand',body({cand:c})).catch(()=>{});
 function clean(){if(pc){try{pc.close()}catch(e){}pc=null}if(ms){ms.getTracks().forEach(t=>t.stop());ms=null}mode='idle';n=0;pend=[];out=[];ready=false;offer=null;E('cau').srcObject=null}
 function end(s){if(s&&ctx)J('/api/call/'+ctx.rid+'/end',body({})).catch(()=>{});clean();hide()}
 async function mk(callee){const ice=await J('/api/ice');ready=!!callee;pc=new RTCPeerConnection({iceServers:ice});
  pc.onicecandidate=e=>{if(!e.candidate)return;const c=e.candidate.toJSON?e.candidate.toJSON():e.candidate;ready?send(c):out.push(c)};
  pc.ontrack=e=>{E('cau').srcObject=e.streams[0];E('cau').play().catch(()=>{})};
  pc.onconnectionstatechange=()=>{if(!pc)return;if(pc.connectionState=='connected'){mode='live';show('En communication 🔊',false)}else if(pc.connectionState=='failed'){show('Connexion impossible (réseau)',false);setTimeout(()=>end(true),2500)}};
  ms=await navigator.mediaDevices.getUserMedia({audio:true});ms.getTracks().forEach(t=>pc.addTrack(t,ms))}
 async function start(){if(mode!='idle'||!ctx)return;if(!window.RTCPeerConnection||!navigator.mediaDevices)return alert('Appels non pris en charge sur ce navigateur');
  try{mode='out';show('Appel en cours…',false);await mk(false);const o=await pc.createOffer();await pc.setLocalDescription(o);await J('/api/call/'+ctx.rid+'/start',body({offer:{type:o.type,sdp:o.sdp}}));ready=true;out.forEach(send);out=[]}
  catch(e){alert('Appel impossible : '+(e.name=='NotAllowedError'?'autorisez le micro':e.message));end(true)}}
 async function answer(){if(mode!='in'||!offer)return;
  try{await mk(true);await pc.setRemoteDescription(offer);const P=pend;pend=[];for(const c of P)await pc.addIceCandidate(c).catch(()=>{});const a=await pc.createAnswer();await pc.setLocalDescription(a);await J('/api/call/'+ctx.rid+'/answer',body({answer:{type:a.type,sdp:a.sdp}}));show('Connexion…',false)}
  catch(e){alert('Appel impossible : '+(e.name=='NotAllowedError'?'autorisez le micro':e.message));end(true)}}
 async function tick(){if(!ctx)return;let r;try{r=await J('/api/call/'+ctx.rid+'?who='+ctx.who+(ctx.pro?'&pro='+ctx.pro:'')+'&n='+n)}catch(e){return}
  if(r.state=='none'||r.state=='ended'){if(mode!='idle'){clean();hide()}return}
  if(r.state=='ringing'){if(r.from!=ctx.who&&mode=='idle'){mode='in';offer=r.offer;show('📞 Appel entrant',true)}return}
  if(!pc)return;
  if(r.answer&&mode=='out'&&!pc.remoteDescription)await pc.setRemoteDescription(r.answer).catch(()=>{});
  for(const c of(r.cands||[])){if(pc.remoteDescription)await pc.addIceCandidate(c).catch(()=>{});else pend.push(c)}
  if(pc.remoteDescription&&pend.length){const P=pend;pend=[];for(const c of P)await pc.addIceCandidate(c).catch(()=>{})}
  n=r.nn}
 E('cok').onclick=answer;E('cno').onclick=()=>end(true);
 return{start,init(c){ctx=c;if(!timer)timer=setInterval(tick,1500)},stop(){if(ctx&&mode!='idle')end(true);ctx=null;if(timer){clearInterval(timer);timer=null}}}})();
