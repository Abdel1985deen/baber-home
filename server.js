const express=require('express'),multer=require('multer'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const app=express(),PORT=process.env.PORT||3000,ADMIN=process.env.ADMIN_KEY||'bh2026',COM=0.15,COMD=0.05,RAY=15,FREE_SLOTS=10,PACK_PRICE=+process.env.PACK_PRICE||2000;
const CAT=require('./catalog.js');
const D=process.env.DATA_DIR||'.',UP=path.join(D,'uploads'),DBF=path.join(D,'data.json');
let d={pros:[],reqs:[]};try{d=JSON.parse(fs.readFileSync(DBF))}catch(e){}
const save=()=>fs.writeFileSync(DBF,JSON.stringify(d));
const id=()=>crypto.randomBytes(5).toString('hex'),H=s=>crypto.createHash('sha256').update(String(s)+'bh').digest('hex');
const km=(a,b,c,e)=>{const r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(e-b)/2)**2;return 12742*Math.asin(Math.sqrt(h))};
fs.mkdirSync(UP,{recursive:true});
const up=multer({storage:multer.diskStorage({destination:UP,filename:(q,f,cb)=>cb(null,id()+path.extname(f.originalname).toLowerCase().replace(/[^.a-z0-9]/g,''))}),limits:{fileSize:8e6}});
if(!d.clients)d.clients=[];
if(!d.creas)d.creas=[];
const FK=process.env.FEDAPAY_KEY,FB=(process.env.FEDAPAY_ENV=='live'?'https://api.fedapay.com':'https://sandbox-api.fedapay.com')+'/v1',BASE=process.env.BASE_URL||process.env.RENDER_EXTERNAL_URL||'http://localhost:'+PORT;
const fp=async(u,b)=>{const r=await fetch(FB+u,{method:b?'POST':'GET',headers:{Authorization:'Bearer '+FK,'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.message||'Erreur de paiement');return j};
const tr=j=>j['v1/transaction']||j.transaction||j;
app.use(express.json());app.use(express.static('public'));
const adm=(q,r,n)=>(q.query.key||q.body.key)===ADMIN?n():r.status(403).json({e:'Clé admin incorrecte'});
const P=i=>d.pros.find(x=>x.id==i),R=i=>d.reqs.find(x=>x.id==i),busy=['accepted','started'];
const GC=new Map();let lastN=0;
const nom=async u=>{if(GC.has(u))return GC.get(u);const w=Math.max(0,1100-(Date.now()-lastN));if(w)await new Promise(x=>setTimeout(x,w));lastN=Date.now();const r=await fetch(u,{headers:{'User-Agent':'Babgo/1.0','Accept-Language':'fr'}});if(!r.ok)throw new Error('geo');const j=await r.json();GC.set(u,j);if(GC.size>500)GC.delete(GC.keys().next().value);return j};
app.get('/api/geo',async(q,r)=>{const la=+q.query.lat,lo=+q.query.lng;if(!(la>=5&&la<=13&&lo>=0&&lo<=4))return r.json({});try{const j=await nom('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&addressdetails=1&lat='+la.toFixed(4)+'&lon='+lo.toFixed(4)),a=j.address||{};r.json({dep:a.state||a.region||'',com:a.city||a.town||a.municipality||a.county||a.city_district||'',qt:a.suburb||a.neighbourhood||a.quarter||a.village||a.hamlet||''})}catch(e){r.json({})}});
app.get('/api/geocode',async(q,r)=>{try{const j=await nom('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=bj&q='+encodeURIComponent(String(q.query.q||'').slice(0,150)));if(!j[0])return r.status(404).json({e:'introuvable'});r.json({lat:+j[0].lat,lng:+j[0].lon})}catch(e){r.status(502).json({e:'Service de localisation indisponible'})}});
app.get('/healthz',(q,r)=>r.send('ok'));
const CREA_CAT='Créations des coiffeurs';
const VIS=p=>p.status=='ok'||(p.status=='pending'&&process.env.CREA_PUBLISH!='after');
const findStyle=sid=>{const c=CAT.find(x=>x.id==sid);if(c)return c;const k=d.creas.find(x=>'c-'+x.id==sid&&!x.hidden),p=k&&P(k.pro);return k&&p&&VIS(p)?{id:'c-'+k.id,s:k.s,c:CREA_CAT,n:k.n+' (par '+p.pseudo+')',p:k.p,m:k.m,t:0,by:p.pseudo,bid:p.id}:null};
app.get('/api/catalog',(q,r)=>{const cr=d.creas.filter(k=>!k.hidden).map(k=>({k,p:P(k.pro)})).filter(o=>o.p&&VIS(o.p)).map(o=>({id:'c-'+o.k.id,s:o.k.s,c:CREA_CAT,n:o.k.n,p:o.k.p,m:o.k.m,t:0,by:o.p.pseudo,cr:1,pend:o.p.status=='ok'?0:1})).reverse();r.json(cr.concat(CAT))});
if(!d.imgs)d.imgs={};
const hue=t=>{let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))%360;return h};
app.get('/style/:id',(q,r)=>{if(q.params.id.startsWith('c-')){const k=d.creas.find(x=>'c-'+x.id==q.params.id);if(k&&fs.existsSync(path.resolve(UP,k.img))){r.set('Cache-Control','public, max-age=3600');return r.sendFile(path.resolve(UP,k.img))}return r.sendStatus(404)}
 const f=d.imgs[q.params.id];if(f&&fs.existsSync(path.resolve(UP,f))){r.set('Cache-Control','public, max-age=300');return r.sendFile(path.resolve(UP,f))}
 const sp=path.join(__dirname,'public','styles',path.basename(q.params.id)+'.jpg');if(fs.existsSync(sp)){r.set('Cache-Control','no-cache');return r.sendFile(sp)}
 const s=CAT.find(x=>x.id==q.params.id);if(!s)return r.sendStatus(404);const h=hue(s.c),x=String(s.n).replace(/[&<>"]/g,'');
 r.type('svg').send(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},35%,22%)"/><stop offset="1" stop-color="#0e0e0e"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><g transform="translate(100,70)" fill="none" stroke="#d4a937" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M-32 14 0-16 32 14"/><path d="M-14 6 14 46M14 6-14 46"/><circle cx="-19" cy="54" r="8"/><circle cx="19" cy="54" r="8"/></g><text x="100" y="168" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#f3efe4">${x.slice(0,26)}</text><text x="100" y="186" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#a79f8c">Photo à venir</text></svg>`)});
app.post('/api/admin/style/:id',adm,up.single('photo'),(q,r)=>{if(!q.file||!CAT.some(x=>x.id==q.params.id))return r.status(400).json({e:'Photo ou style invalide'});if(!/^image\//.test(q.file.mimetype))return r.status(400).json({e:'Image seulement'});d.imgs[q.params.id]=q.file.filename;save();r.json({ok:1})});
app.get('/photo/:id',(q,r)=>{const p=P(q.params.id);p?r.sendFile(path.resolve(UP,p.photo)):r.sendStatus(404)});
app.post('/api/pro/register',up.fields([{name:'photo',maxCount:1},{name:'cip',maxCount:1},{name:'dips',maxCount:5},{name:'creas',maxCount:10}]),(q,r)=>{
 const b=q.body,f=q.files||{};
 if(!['Coiffeur','Coiffeuse'].includes(b.sexe))return r.status(400).json({e:'Précisez si vous êtes coiffeur ou coiffeuse'});
 if(!['Hommes','Femmes','Hommes et femmes'].includes(b.cible))return r.status(400).json({e:'Précisez si vous coiffez des hommes, des femmes ou les deux'});
 if(!(b.nom&&b.pseudo&&b.tel&&b.pin&&b.ville&&f.photo&&f.cip&&f.dips))return r.status(400).json({e:'Formulaire incomplet : photo, CIP et diplôme obligatoires'});
 if(d.pros.some(p=>p.tel==b.tel))return r.status(400).json({e:'Ce numéro est déjà inscrit'});
 let meta=[];try{meta=JSON.parse(b.creasMeta||'[]')}catch(e){}
 const cf=f.creas||[];
 if(!cf.length||cf.length!=meta.length||cf.length>FREE_SLOTS)return r.status(400).json({e:'Ajoutez de 1 à '+FREE_SLOTS+' réalisations (photo, prix, durée)'});
 for(const m of meta){const pr=Math.round(+m.p);if(!['F','H'].includes(m.s)||!String(m.n||'').trim()||!(pr>=500&&pr<=500000))return r.status(400).json({e:'Chaque réalisation doit avoir : Femme ou Homme, un nom et un prix (500 à 500 000 F)'})}
 const pid=id();d.pros.push({id:pid,nom:b.nom,pseudo:b.pseudo,sexe:b.sexe,cible:b.cible,tel:b.tel,pin:H(b.pin),ville:b.ville,quartier:b.quartier||'',specs:b.specs||'',photo:f.photo[0].filename,cip:f.cip[0].filename,dips:f.dips.map(x=>x.filename),status:'pending',online:false});
 meta.forEach((m,i)=>d.creas.push({id:id(),pro:pid,s:m.s,n:String(m.n).trim().slice(0,60),p:Math.round(+m.p),m:Math.min(Math.max(Math.round(+m.m)||90,10),720),img:cf[i].filename,ts:Date.now()}));
 save();r.json({ok:1})});
app.post('/api/pro/login',(q,r)=>{const p=d.pros.find(x=>x.tel==q.body.tel&&x.pin==H(q.body.pin));p?r.json({id:p.id}):r.status(401).json({e:'Numéro ou code incorrect'})});
app.post('/api/pro/:id/loc',(q,r)=>{const p=P(q.params.id);if(!p)return r.sendStatus(404);Object.assign(p,{lat:+q.body.lat,lng:+q.body.lng,online:!!q.body.online});save();r.json({ok:1})});
app.get('/api/pro/:id/state',async(q,r)=>{const p=P(q.params.id);if(!p)return r.sendStatus(404);
 if(p.packTx&&FK){try{const t=tr(await fp('/transactions/'+p.packTx));if(['approved','transferred'].includes(t.status)){p.slots=(p.slots||FREE_SLOTS)+10;delete p.packTx;save()}}catch(e){}}
 const j=d.reqs.find(x=>x.pro==p.id&&busy.includes(x.status)),net=x=>x.price-x.com+x.dep-(x.cd||0);
 const avail=p.status=='ok'&&p.online&&p.lat&&!j?d.reqs.filter(x=>x.status=='pending'&&(!x.target||x.target==p.id)&&km(p.lat,p.lng,x.lat,x.lng)<=RAY).map(x=>({id:x.id,style:x.style,adresse:x.adresse,urgent:x.urgent,dist:+km(p.lat,p.lng,x.lat,x.lng).toFixed(1),gain:net(x)})):[];
 r.json({slots:p.slots||FREE_SLOTS,used:d.creas.filter(x=>x.pro==p.id&&!x.hidden).length,packPrice:PACK_PRICE,pseudo:p.pseudo,status:p.status,online:p.online,avail,gains:d.reqs.filter(x=>x.pro==p.id&&x.status=='done').reduce((s,x)=>s+net(x),0),job:j&&{id:j.id,style:j.style,adresse:j.adresse,lat:j.lat,lng:j.lng,status:j.status,paid:!!j.paid,nom:j.nom,gain:net(j),msgs:j.msgs}})});
const tel=t=>{let n=String(t||'').replace(/\D/g,'');if(n.startsWith('229')&&n.length>10)n=n.slice(3);if(n.length==8)n='01'+n;return n};
const TW={sid:process.env.TWILIO_SID,tok:process.env.TWILIO_TOKEN,vs:process.env.TWILIO_VERIFY_SID},twOn=!!(TW.sid&&TW.tok&&TW.vs),OT=new Map();
const tw=async(p,form)=>{const r=await fetch('https://verify.twilio.com/v2/Services/'+TW.vs+p,{method:'POST',headers:{Authorization:'Basic '+Buffer.from(TW.sid+':'+TW.tok).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(form)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.message||'Erreur d’envoi du SMS');return j};
app.post('/api/client/otp',async(q,r)=>{const t=tel(q.body.tel);if(t.length!=10)return r.status(400).json({e:'Numéro invalide (8 ou 10 chiffres)'});
 if(process.env.SKIP_SMS=='1')return r.json({ok:1,skip:1});
 const o=OT.get(t)||{n:0,t0:Date.now(),f:0};if(Date.now()-o.t0>6e5){o.n=0;o.f=0;o.t0=Date.now()}if(o.n>=3)return r.status(429).json({e:'Trop de demandes, réessayez dans 10 minutes'});o.n++;
 try{if(twOn)await tw('/Verifications',{To:'+229'+t,Channel:'sms'});else{o.code=String(Math.floor(100000+Math.random()*900000));console.log('[TEST SMS] Code pour '+t+' : '+o.code)}OT.set(t,o);r.json({ok:1,test:!twOn})}catch(e){r.status(502).json({e:e.message})}});
app.post('/api/client/verify',async(q,r)=>{const t=tel(q.body.tel),code=String(q.body.code||'').trim();let ok=false;
 if(process.env.SKIP_SMS=='1'&&t.length==10){let c=d.clients.find(x=>x.tel==t);if(!c){c={id:id(),tel:t};d.clients.push(c);save()}return r.json({id:c.id,tel:c.tel})}
 try{if(twOn)ok=(await tw('/VerificationCheck',{To:'+229'+t,Code:code})).status=='approved';else{const o=OT.get(t);if(o&&o.code&&o.f<5&&Date.now()-o.t0<6e5){o.f++;ok=o.code==code;if(ok)delete o.code}}}catch(e){return r.status(502).json({e:e.message})}
 if(!ok)return r.status(401).json({e:'Code incorrect ou expiré'});
 let c=d.clients.find(x=>x.tel==t);if(!c){c={id:id(),tel:t};d.clients.push(c);save()}r.json({id:c.id,tel:c.tel})});
app.get('/api/client/:id',(q,r)=>{const c=d.clients.find(x=>x.id==q.params.id);if(!c)return r.status(404).json({e:'introuvable'});r.json({nom:c.nom,hist:d.reqs.filter(x=>x.client==c.id).slice(-5).reverse().map(x=>({style:x.style,total:x.total,status:x.status}))})});
app.post('/api/req',(q,r)=>{const b=q.body,s=findStyle(b.s);if(!s||!b.lat)return r.status(400).json({e:'Demande invalide'});
 const cl=d.clients.find(c=>c.id==b.client);if(!cl)return r.status(401).json({e:'Connectez-vous pour commander'});
 const near=d.pros.filter(p=>p.status=='ok'&&p.online&&p.lat&&(!s.bid||p.id==s.bid)&&!d.reqs.some(x=>x.pro==p.id&&busy.includes(x.status))).map(p=>km(p.lat,p.lng,+b.lat,+b.lng)).sort((a,c)=>a-c)[0];
 if(near===undefined||near>RAY)return r.status(404).json({e:s.bid?'Ce coiffeur n’est pas disponible pour le moment. Choisissez un autre style ou réessayez plus tard.':'Aucun coiffeur disponible près de vous pour le moment.'});
 const dep=Math.round((500+Math.max(0,near-2)*250)/50)*50,price=s.p+(b.urgent?1000:0);
 const x={id:id(),style:s.n,sid:s.id,price,dep,com:Math.round(price*COM),cd:Math.round(dep*COMD),target:s.bid||null,total:price+dep,lat:+b.lat,lng:+b.lng,adresse:String(b.adresse||'').slice(0,200),nom:(cl.nom||'Client '+cl.id.slice(0,4).toUpperCase()).slice(0,40),client:cl.id,t:Date.now(),urgent:!!b.urgent,status:'pending',code:String(1000+Math.floor(Math.random()*9000)),msgs:[]};
 d.reqs.push(x);save();r.json({id:x.id})});
app.get('/api/req/:id',async(q,r)=>{const x=R(q.params.id);if(!x)return r.status(404).json({e:'introuvable'});const p=P(x.pro);
 if(x.tx&&!x.paid&&FK){try{const t=tr(await fp('/transactions/'+x.tx));if(['approved','transferred'].includes(t.status)){x.paid=true;save()}}catch(e){}}
 r.json({status:x.status,style:x.style,total:x.total,msgs:x.pro?x.msgs:[],code:x.paid?x.code:null,paid:!!x.paid,pro:p&&{pseudo:p.pseudo,sexe:p.sexe,photo:'/photo/'+p.id,lat:p.lat,lng:p.lng},eta:p&&p.lat?Math.max(1,Math.round(km(p.lat,p.lng,x.lat,x.lng)/25*60)):null})});
app.post('/api/req/:id/accept',(q,r)=>{const x=R(q.params.id),p=P(q.body.pro);if(!x||x.status!='pending'||!p||p.status!='ok'||(x.target&&x.target!=p.id))return r.status(400).json({e:'Demande déjà prise'});x.status='accepted';x.pro=p.id;save();r.json({ok:1})});
app.post('/api/req/:id/pay',async(q,r)=>{const x=R(q.params.id);if(!x||x.status!='accepted'||x.paid)return r.status(400).json({e:'Paiement impossible'});
 if(!FK){x.paid=true;save();return r.json({paid:true})}
 try{if(!x.tx){const t=tr(await fp('/transactions',{description:'Babgo - '+x.style,amount:x.total,currency:{iso:'XOF'},callback_url:BASE+'/client.html',customer:{firstname:x.nom,lastname:'Client',email:'client-'+x.id+'@babgo.bj'}}));x.tx=t.id;save()}
 const k=await fp('/transactions/'+x.tx+'/token',{});r.json({url:k.url})}catch(e){r.status(502).json({e:e.message})}});
app.post('/api/req/:id/start',(q,r)=>{const x=R(q.params.id);if(x&&x.status=='accepted'&&!x.paid)return r.status(400).json({e:'Le client n’a pas encore payé'});if(!x||x.pro!=q.body.pro||x.status!='accepted'||String(q.body.code)!=x.code)return r.status(400).json({e:'Code incorrect'});x.status='started';save();r.json({ok:1})});
app.post('/api/req/:id/done',(q,r)=>{const x=R(q.params.id);if(x&&x.status=='started'){x.status='done';save()}r.json({ok:1})});
app.post('/api/req/:id/msg',(q,r)=>{const x=R(q.params.id);if(x&&x.pro&&q.body.t){x.msgs.push({f:q.body.f=='p'?'p':'c',t:String(q.body.t).slice(0,300)});save()}r.json({ok:1})});
app.get('/api/admin/pros',adm,(q,r)=>r.json({clients:d.clients.length,com:d.reqs.filter(x=>x.status=='done').reduce((s,x)=>s+x.com+(x.cd||0),0),pros:d.pros.map(p=>({id:p.id,nom:p.nom,pseudo:p.pseudo,sexe:p.sexe,cible:p.cible,tel:p.tel,ville:p.ville,quartier:p.quartier,specs:p.specs,status:p.status,dips:p.dips.length,du:d.reqs.filter(x=>x.pro==p.id&&x.status=='done'&&!x.rev).reduce((s,x)=>s+x.price-x.com+x.dep-(x.cd||0),0)}))}));
app.post('/api/admin/pro/:id',adm,(q,r)=>{const p=P(q.params.id);if(p&&['ok','refused','pending'].includes(q.body.status)){p.status=q.body.status;save()}r.json({ok:1})});
app.post('/api/admin/pro/:id/reverse',adm,(q,r)=>{d.reqs.filter(x=>x.pro==q.params.id&&x.status=='done').forEach(x=>x.rev=1);save();r.json({ok:1})});
app.get('/doc/:id/:t',adm,(q,r)=>{const p=P(q.params.id),f=p&&(q.params.t=='cip'?p.cip:p.dips[+q.params.t]);f?r.sendFile(path.resolve(UP,f)):r.sendStatus(404)});
if(!twOn)console.log('⚠ SMS en MODE TEST (TWILIO_* absentes) : le code s’affiche ici, aucun SMS envoyé.');
if(!FK)console.log('⚠ Paiement en MODE TEST (FEDAPAY_KEY absente) : aucun vrai paiement.');

// ---- Créations des coiffeurs (photo + prix, publiées automatiquement dans le catalogue)
app.post('/api/pro/:id/crea',(q,r,n)=>{const p=P(q.params.id);if(!p||p.status!='ok')return r.status(403).json({e:'Compte non validé'});n()},up.single('photo'),(q,r)=>{const p=P(q.params.id),b=q.body;
 if(!q.file||!/^image\//.test(q.file.mimetype))return r.status(400).json({e:'Ajoutez une photo de votre création'});
 const pr=Math.round(+b.p),m=Math.round(+b.m)||90,nm=String(b.n||'').trim().slice(0,60);
 if(!nm||!(pr>=500&&pr<=500000)||!['F','H'].includes(b.s))return r.status(400).json({e:'Nom, Femme/Homme et prix (500 à 500 000 F) obligatoires'});
 if(d.creas.filter(x=>x.pro==p.id&&!x.hidden).length>=(p.slots||FREE_SLOTS))return r.status(400).json({e:'Limite de '+(p.slots||FREE_SLOTS)+' réalisations atteinte : achetez +10 emplacements'});
 d.creas.push({id:id(),pro:p.id,s:b.s,n:nm,p:pr,m:Math.min(Math.max(m,10),720),img:q.file.filename,ts:Date.now()});save();r.json({ok:1})});
app.get('/api/pro/:id/creas',(q,r)=>{if(!P(q.params.id))return r.sendStatus(404);r.json(d.creas.filter(x=>x.pro==q.params.id&&!x.hidden).map(x=>({id:x.id,n:x.n,p:x.p,s:x.s,img:'/style/c-'+x.id})))});
app.post('/api/pro/:id/crea/:cid/del',(q,r)=>{const k=d.creas.find(x=>x.id==q.params.cid&&x.pro==q.params.id);if(k){k.hidden=true;save()}r.json({ok:1})});
app.get('/api/admin/creas',adm,(q,r)=>r.json(d.creas.map(k=>({id:k.id,n:k.n,p:k.p,s:k.s,by:(P(k.pro)||{}).pseudo,hidden:!!k.hidden,img:'/style/c-'+k.id}))));
app.post('/api/admin/crea/:id',adm,(q,r)=>{const k=d.creas.find(x=>x.id==q.params.id);if(k){if(q.body.del)d.creas=d.creas.filter(x=>x!==k);else k.hidden=!!q.body.hidden;save()}r.json({ok:1})});
app.get('/api/config',(q,r)=>r.json({sms:process.env.SKIP_SMS!='1',packPrice:PACK_PRICE}));
app.post('/api/pro/:id/pack',async(q,r)=>{const p=P(q.params.id);if(!p||p.status!='ok')return r.status(403).json({e:'Compte non validé'});
 if(!FK){p.slots=(p.slots||FREE_SLOTS)+10;save();return r.json({added:true})}
 try{if(!p.packTx){const t=tr(await fp('/transactions',{description:'Babgo - 10 realisations supplementaires',amount:PACK_PRICE,currency:{iso:'XOF'},callback_url:BASE+'/pro.html',customer:{firstname:p.pseudo,lastname:'Coiffeur',email:'pro-'+p.id+'@babgo.bj'}}));p.packTx=t.id;save()}
 const k=await fp('/transactions/'+p.packTx+'/token',{});r.json({url:k.url})}catch(e){r.status(502).json({e:e.message})}});
// ---- Appels vocaux client <-> coiffeur (WebRTC, signalisation par le serveur)
const CALLS={};
const callAuth=(q,r)=>{const x=R(q.params.id),w=(q.body&&q.body.who)||q.query.who,pr=(q.body&&q.body.pro)||q.query.pro;
 if(!x||!x.pro||!busy.includes(x.status)){r.status(403).json({e:'Appel indisponible'});return null}
 if(w!='c'&&w!='p'){r.status(400).json({e:'Requête invalide'});return null}
 if(w=='p'&&pr!=x.pro){r.status(403).json({e:'Non autorisé'});return null}
 return{x,w}};
app.get('/api/ice',(q,r)=>{const L=[{urls:'stun:stun.l.google.com:19302'}];if(process.env.TURN_URL)L.push({urls:process.env.TURN_URL.split(','),username:process.env.TURN_USER,credential:process.env.TURN_PASS});r.json(L)});
app.get('/api/call/:id',(q,r)=>{const a=callAuth(q,r);if(!a)return;const c=CALLS[a.x.id];if(!c)return r.json({state:'none'});if(c.state=='ringing'&&Date.now()-c.ts>45000)c.state='ended';
 const n=Math.max(0,+q.query.n||0),rem=a.w=='c'?c.p:c.c;
 r.json({state:c.state,from:c.from,offer:c.state=='ringing'&&c.from!=a.w?c.offer:undefined,answer:c.state=='active'&&c.from==a.w?c.answer:undefined,cands:rem.slice(n),nn:rem.length})});
app.post('/api/call/:id/start',(q,r)=>{const a=callAuth(q,r);if(!a)return;const o=q.body.offer;if(!o||typeof o.sdp!='string'||o.sdp.length>20000)return r.status(400).json({e:'Offre invalide'});CALLS[a.x.id]={from:a.w,state:'ringing',offer:o,c:[],p:[],ts:Date.now()};r.json({ok:1})});
app.post('/api/call/:id/cand',(q,r)=>{const a=callAuth(q,r);if(!a)return;const c=CALLS[a.x.id];if(c&&c.state!='ended'&&q.body.cand){const L=a.w=='c'?c.c:c.p;if(L.length<150)L.push(q.body.cand)}r.json({ok:1})});
app.post('/api/call/:id/answer',(q,r)=>{const a=callAuth(q,r);if(!a)return;const c=CALLS[a.x.id];if(c&&c.state=='ringing'&&c.from!=a.w&&q.body.answer&&typeof q.body.answer.sdp=='string'){c.answer=q.body.answer;c.state='active'}r.json({ok:1})});
app.post('/api/call/:id/end',(q,r)=>{const a=callAuth(q,r);if(!a)return;const c=CALLS[a.x.id];if(c)c.state='ended';r.json({ok:1})});
if(process.env.RENDER&&!process.env.ADMIN_KEY){console.error('ADMIN_KEY manquante : définissez-la dans Render (Environment).');process.exit(1)}
app.listen(PORT,()=>console.log('Babgo : http://localhost:'+PORT+'  | pro.html | admin.html (clé : '+(process.env.ADMIN_KEY?'définie':ADMIN)+')'));
