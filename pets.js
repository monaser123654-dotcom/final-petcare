// PetCare: تاب ملف الحيوان، مربوط بالفحص والحجز
(()=>{
const $=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const get=k=>{try{return localStorage.getItem(k)||''}catch{return ''}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const f=window.fetch;
const rpc=async(n,b)=>{if(/^(pet_(get|add|update|delete)|event_delete)$/.test(n)){n='my_'+n;let m={};try{m=JSON.parse(get('pc-me'))||{}}catch{}b={p_token:m.token||'',...b}}const r=await f(PC.url+'/rest/v1/rpc/'+n,{method:'POST',headers:{apikey:PC.key,'Content-Type':'application/json'},signal:AbortSignal.timeout?.(15000),body:JSON.stringify(b)});if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(n+' '+r.status+' '+(d.message||''))}return r.json()};
document.head.append($('style',{textContent:`#pets{position:fixed;inset:var(--top,70px) 0 0;z-index:9000;overflow:auto;background:#090d0c;color:#e8f0ee;padding:16px;direction:rtl}
#pets>div{max-width:560px;margin:auto;display:grid;gap:12px}.pc input,.pc select,.pc textarea,.pc button,.pc a.b{font:inherit;padding:10px 12px;border-radius:12px;border:1px solid #2d4a45;background:#13201e;color:#e8f0ee;text-align:center;cursor:pointer}
.pc [hidden]{display:none!important}.pc .main{background:#0f766e}.pc .del{color:#fca5a5}.pc .card{border:1px solid #2d4a45;border-radius:16px;padding:12px;display:grid;gap:8px;white-space:pre-wrap}.pc .row{display:flex;flex-wrap:wrap;gap:8px}.pc .row>*{flex:1}
@media(max-width:480px){#pc-tab span{display:none}#root header nav{padding-inline:10px;gap:6px}#root header nav>a{flex:0 0 auto}#root header nav>a>span{gap:6px}#root header nav>div{gap:6px;flex:0 0 auto}#root header .pc-logo{height:32px!important}#root header .pc-credit{font-size:8px!important;letter-spacing:0!important}#root header nav>div .btn{padding-inline:10px!important}}
@media(max-width:360px){#root header nav{padding-inline:6px;gap:4px}#root header nav>div{gap:4px}#root header .pc-logo{height:28px!important}#root header .pc-credit{font-size:7px!important}#pc-tab{padding:8px!important}#root header nav>div .btn{padding-inline:7px!important}}
html.on-pets,html.on-pets body{overflow:hidden}#pets{overscroll-behavior:contain}#pc-tab{padding:8px 12px;border-radius:24px;border:1px solid #2d4a45;white-space:nowrap}
#pc-add{position:fixed;top:var(--top,70px);inset-inline:8px;z-index:9500;background:#13201e;color:#fff;border:2px solid #0f766e;border-radius:14px;padding:10px;display:flex;gap:8px;direction:rtl;flex-wrap:wrap;align-items:center}
a[href="#/booking"][style*="fixed"]{display:none!important}html.on-booking .al-dl-float,html.on-pets .al-dl-float{display:none!important}`}));
const btn=(t,fn,c='')=>$('button',{type:'button',textContent:t,className:c,onclick:async e=>{const b=e.currentTarget;b.disabled=true;try{await fn()}catch(x){alert('حصل خطأ: '+(x?.message||'جرب تاني'))}b.disabled=false}});
const link=(t,href,c='')=>$('a',{textContent:t,href,className:'b '+c});
const card=(...k)=>$('div',{className:'card'},...k),row=(...k)=>$('div',{className:'row'},...k);
const input=(ph,v='')=>$('input',{placeholder:ph,value:v});
let box,tab='الكل',shown='';
function clinic(){const r=row();if(PC.phone)r.append(link('🚑 طوارئ العيادة','tel:'+PC.phone));if(PC.whatsapp)r.append(link('💬 واتساب','https://wa.me/'+PC.whatsapp));if(PC.map)r.append(link('📍 مكاننا',PC.map));return r}
const form=(p={})=>{const n=input('اسم الحيوان',p.name||''),a=input('السن',p.age||''),w=input('الوزن',p.weight||''),sp=$('select',{},$('option',{value:'cat',textContent:'قطة'}),$('option',{value:'dog',textContent:'كلب'}));sp.value=p.species||'cat';return{els:[n,sp,a,w],val:()=>{if(!n.value.trim())throw alert('اكتب الاسم');return{p_name:n.value,p_species:sp.value,p_age:a.value,p_weight:w.value}}}};
const me=()=>{try{return JSON.parse(get('pc-me'))}catch{return null}};
const mine=()=>rpc('my_pets',{p_token:me().token||''});
const phoneFix=v=>v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'').replace(/^(00)?20/,'0');
const logout=()=>{set('pc-me','');set('pc-pet','');set('pc-share','');start()};
function start(){if(me())return home();
 const ph=input('رقم الموبايل (01XXXXXXXXX)'),n=input('اسمك');ph.type='tel';
 const code=input('اكتب الرمز (4 أرقام)');code.inputMode='numeric';code.maxLength=4;code.autocomplete='one-time-code';
 const info=$('b'),one=card(),two=card();two.hidden=true;let phone='';
 const send=async()=>{phone=phoneFix(ph.value);if(!/^01[0125]\d{8}$/.test(phone)||n.value.trim().length<2)return alert('اكتب رقم موبايل صحيح واسمك');
  let ok=false;try{ok=(await f('https://n8n.srv2239911.hstgr.cloud/webhook/petcare-otp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone})})).ok}catch{}
  if(!ok)return alert('مقدرناش نبعت الرمز دلوقتي، جرب تاني بعد شوية');
  info.textContent='الخطوة 2 من 2: اكتب الرمز اللي هيوصلك على واتساب رقم '+phone;code.value='';one.hidden=true;two.hidden=false;code.focus()};
 one.append($('b',{textContent:'الخطوة 1 من 2: اكتب رقمك واسمك'}),ph,n,btn('📩 ابعتلي رمز التأكيد على الواتساب',send,'main'));
 two.append(info,code,btn('✅ تأكيد ودخول',async()=>{const token=await rpc('otp_verify',{p_phone:phone,p_code:phoneFix(code.value),p_owner:n.value.trim()});if(!token)return alert('الرمز غلط أو انتهى');set('pc-me',JSON.stringify({token,owner:n.value.trim(),phone}));await home()},'main'),
  $('small',{textContent:'الرمز صالح 5 دقايق. لو موصلش، اتأكد إن الرقم عليه واتساب.'}),btn('🔁 ابعت الرمز تاني',send),btn('✏️ غير الرقم',()=>{two.hidden=true;one.hidden=false}));
 box.replaceChildren($('h2',{textContent:'🐾 دخول صاحب الحيوان'}),one,two,clinic())}
async function home(){const moved=shown!=='home';set('pc-pet','');const list=await mine();if(!list){set('pc-me','');return start()}if(!box)return;const n=form();
 box.replaceChildren($('h2',{textContent:'أهلاً '+me().owner}),row(link('📷 افحص','#/scanner','main'),link('📅 احجز','#/booking')),
  ...list.map(p=>btn((p.species==='cat'?'🐱 ':'🐶 ')+p.name,()=>show(p.code))),
  $('details',{open:!list.length},$('summary',{textContent:'➕ ضيف حيوان'}),card(...n.els,btn('حفظ',async()=>{const m=me();await show(await rpc('pet_new',{p_token:m.token,...n.val()}))},'main'))),
  clinic(),btn('خروج',logout));if(moved)box.parentElement.scrollTop=0;shown='home'}
async function show(code=get('pc-pet')){
 if(!code)return start();
 const p=await rpc('pet_get',{p_code:code});if(!p){set('pc-pet','');return start()}
 set('pc-pet',p.code);if(!box)return;
 const again=()=>show(p.code),scan=get('pc-last-scan');
 const add=async(kind,note)=>{if(!await rpc('pet_add',{p_code:p.code,p_kind:kind,p_note:note.slice(0,1000)}))return alert('متحفظش');await again()};
 const share=$('input',{type:'checkbox',checked:get('pc-share')===p.code,onchange:()=>set('pc-share',share.checked?p.code:'')});
 const kind=$('select',{},...['ملاحظة','تطعيم'].map(x=>$('option',{textContent:x}))),note=$('textarea',{placeholder:'اكتب التفاصيل',maxLength:1000});
 const edit=form(p),ed=$('details',{},$('summary',{textContent:'✏️ تعديل البيانات'}),card(...edit.els,btn('حفظ التعديل',async()=>{await rpc('pet_update',{p_code:p.code,...edit.val()});await again()},'main'),
  btn('🗑 حذف الملف كله',async()=>{if(!confirm('تمسح ملف '+p.name+' بكل سجله؟'))return;await rpc('my_tag_delete',{p_token:me().token,p_code:p.code}).catch(()=>{});await rpc('my_journey_delete',{p_token:me().token,p_code:p.code,p_id:null}).catch(()=>{});await rpc('pet_delete',{p_code:p.code});set('pc-share','');await home()},'del')));
 const tabs=row(...['الكل','فحص','تطعيم','ملاحظة'].map(t=>btn(`${t} (${p.events.filter(e=>t==='الكل'||e.kind===t).length})`,()=>{tab=t;return again()},t===tab?'main':'')));
 box.replaceChildren(
  card($('h2',{textContent:(p.species==='cat'?'🐱 ':'🐶 ')+p.name}),`السن: ${p.age||'-'} · الوزن: ${p.weight||'-'}`,
   btn('→ '+'My animals',()=>{set('pc-share','');return home()})),
  row(link('📷 فحص جديد','#/scanner','main'),link('📅 حجز','#/booking'),link('📄 ملخص الطبيب','#/summary')),
  $('label',{},share,' ابعت ملف الحيوان للعيادة (مع الحجز والملخص)'),ed,...(window.pcExtra?window.pcExtra(p,me().token):[]),tagBox(p),
  ...(scan?[btn('➕ ضيف آخر فحص للملف',()=>add('فحص',scan))]:[]),
  card(kind,note,btn('إضافة',()=>add(kind.value,note.value),'main')),tabs,
  ...p.events.filter(e=>tab==='الكل'||e.kind===tab).map(e=>card(`${e.kind} · ${new Date(e.at).toLocaleDateString('ar-EG')}\n${e.note}`,btn('🗑 مسح',async()=>{if(!confirm('تمسح السطر ده؟'))return;await rpc('event_delete',{p_code:p.code,p_id:e.id});await again()},'del'))),
  clinic());if(shown!==p.code)box.parentElement.scrollTop=0;shown=p.code}
// بطاقة QR للطوق
const qrLib=()=>window.qrcode?Promise.resolve():new Promise((ok,no)=>document.head.append($('script',{src:'qr.js',onload:ok,onerror:e=>{e.target.remove();no(Error('ملف qr.js مش مرفوع على الموقع'))}})));
function tagBox(p){const ph=input('الرقم اللي هيظهر للي يلاقيه',me().phone||'');ph.type='tel';const out=card();out.hidden=true;
 return $('details',{},$('summary',{textContent:'🏷️ بطاقة QR للطوق (لو تاه)'}),card('أي حد يمسح الكود هيشوف اسم '+p.name+' والرقم ده.',ph,
  btn('اعمل البطاقة',async()=>{const phone=phoneFix(ph.value);if(!/^01[0125]\d{8}$/.test(phone))return alert('اكتب رقم موبايل صحيح');
   await qrLib();const tag=await rpc('my_tag_save',{p_token:me().token,p_code:p.code,p_phone:phone});if(!tag)return alert('متحفظش');
   const url=location.href.split('#')[0]+'#/tag/'+tag,q=qrcode(0,'M');q.addData(url);q.make();
   const c=$('canvas',{width:600,height:760}),x=c.getContext('2d'),n=q.getModuleCount(),s=Math.floor(520/(n+8)),o=(600-s*n)/2;
   x.fillStyle='#fff';x.fillRect(0,0,600,760);x.fillStyle='#000';x.textAlign='center';x.direction='rtl';
   x.font='bold 44px sans-serif';x.fillText('🐾 '+p.name,300,70);x.font='30px sans-serif';x.fillText('لو لقيتني تايه، امسح الكود',300,700);
   for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(o+k*s,120+r*s,s,s);
   const img=c.toDataURL('image/png');out.hidden=false;
   out.replaceChildren($('img',{src:img,alt:'QR',style:'width:100%;max-width:300px;margin:auto;border-radius:12px'}),$('a',{textContent:'⬇ نزل البطاقة للطباعة',href:img,download:'petcare-qr.png',className:'b main'}),link('👀 شوف اللي هيظهر',url))},'main'),
  out,btn('⛔ وقف البطاقة',async()=>{if(!confirm('الكود المطبوع هيبطل يشتغل، متأكد؟'))return;if(!await rpc('my_tag_delete',{p_token:me().token,p_code:p.code}))return alert('متوقفتش');out.hidden=true;alert('البطاقة اتوقفت')},'del')))}
// بعد أي فحص ناجح: اعرض إضافته لملف الحيوان
async function offer(d){if(!me()||d?.status!=='ok')return;const list=await mine();if(!list?.length)return;
 document.getElementById('pc-add')?.remove();
 const note=[d.summary,...(d.conditions||[]).map(c=>c.name+' '+c.probability+'%')].join('\n').slice(0,1000);
 const bar=$('div',{id:'pc-add',className:'pc'});
 bar.append('احفظ الفحص لمين؟',...list.map(p=>btn(p.name,async()=>{if(!await rpc('pet_add',{p_code:p.code,p_kind:'فحص',p_note:note}))throw 0;set('pc-pet',p.code);bar.remove()},'main')),btn('✕',()=>bar.remove()));document.body.append(bar)}
window.fetch=async(u,o)=>{const c=get('pc-share');
 if(c&&String(u).includes('/webhook/petcare-book')&&typeof o?.body==='string'){try{const b=JSON.parse(o.body);if(b.action==='confirm'||b.action==='waitlist'){b.pet=((b.pet||'').slice(0,45)+' '+c).trim();o={...o,body:JSON.stringify(b)}}}catch{}}
 const r=await f(u,o);if(String(u).includes('/webhook/aleef-scan')&&r.ok)r.clone().json().then(d=>offer(Array.isArray(d)?d[0]:d)).catch(()=>{});return r};
// التاب في الهيدر
function place(){const h=document.querySelector('#root header');if(!h)return;document.documentElement.style.setProperty('--top',h.offsetHeight+'px');
 const label=' '+'My animals',old=document.querySelector('#pc-tab span');if(old){if(old.textContent!==label)old.textContent=label;return}const en=[...h.querySelectorAll('button')].find(b=>/English|العربية|عربي/.test(b.textContent));
 const a=$('a',{id:'pc-tab',href:'#/pets',title:'My animals'},'🐾',$('span',{textContent:label}));en?en.before(a):h.append(a)}
async function open(){const b=box;b.replaceChildren('⏳ بيحمل...');try{await(get('pc-pet')&&me()?show():start())}catch(e){if(box!==b)return;
 b.replaceChildren(card($('b',{textContent:'الصفحة مقدرتش تحمل بياناتك'}),$('small',{dir:'ltr',textContent:String(e?.message||e)})),btn('🔁 جرب تاني',open,'main'),btn('تسجيل دخول من جديد',logout))}}
function route(){const h=location.hash;document.documentElement.classList.toggle('on-booking',h.startsWith('#/booking'));document.documentElement.classList.toggle('on-pets',h==='#/pets');
 document.getElementById('pets')?.remove();box=null;shown='';place();
 if(h==='#/pets'){box=$('div',{className:'pc'});document.body.append($('div',{id:'pets'},box));open()}}
new MutationObserver(place).observe(document.body,{childList:true,subtree:true});
addEventListener('hashchange',route);route();
})();

// تطوير ملخص الطبيب (#/summary)
(()=>{
const el=(t,text,css)=>{const e=document.createElement(t);if(text)e.textContent=text;if(css)e.style.cssText=css;return e};
const s=el('style',`@media print{#pets-btn,.al-dl,.al-dl-float,#pc-res,body>a[style*="fixed"]{display:none!important}
.al-paper h2:has(+textarea:placeholder-shown){display:none}.al-paper{font-size:12px!important;line-height:1.5!important}.pc-vet{break-inside:avoid}}`);
document.head.append(s);
const title=t=>el('h2',t,'font-size:1.05rem;font-weight:700;color:#123C38;border-bottom:2px solid #123C38;margin:14px 0 6px');
async function enhance(){
 if(!location.hash.startsWith('#/summary'))return;
 const paper=document.querySelector('.al-paper');if(!paper||paper.querySelector('.pc-vet'))return;
 const vet=el('div');vet.className='pc-vet';vet.append(title('خانة الطبيب'));
 for(const k of ['الوزن / الحرارة','التشخيص','العلاج','ميعاد المتابعة','التوقيع'])vet.append(el('div',k+':','border-bottom:1px dotted #777;height:34px;padding-top:12px;font-weight:600'));
 paper.insertBefore(vet,paper.querySelector('footer'));
 let code='';try{code=localStorage.getItem('pc-share')||''}catch{}
 if(!code)return;
 try{const r=await fetch(PC.url+'/rest/v1/rpc/my_pet_get',{method:'POST',headers:{apikey:PC.key,'Content-Type':'application/json'},body:JSON.stringify({p_token:JSON.parse(localStorage.getItem('pc-me')||'{}').token||'',p_code:code})});
  const p=r.ok&&await r.json();if(!p)return;
  const h=el('div');h.append(title(`سجل ${p.name} (${p.code})`));
  p.events.slice(0,4).forEach(e=>h.append(el('div',`• ${new Date(e.at).toLocaleDateString('ar-EG')} · ${e.kind}: ${e.note.slice(0,120)}`)));
  if(!p.events.length)h.append(el('div','مفيش سجل سابق'));
  paper.insertBefore(h,vet)}catch{}
}
new MutationObserver(enhance).observe(document.body,{childList:true,subtree:true});enhance();
})();

// الروشتة: للدكتور على #/rx (مبتتحفظش)
(()=>{let b;const E=(t,p={})=>Object.assign(document.createElement(t),p);
const css=E('style',{textContent:`#rx{position:fixed;inset:0;z-index:10001;overflow:auto;background:#fff;color:#111;direction:rtl;padding:24px}#rx>div{max-width:600px;margin:auto}
#rx input,#rx textarea{width:100%;box-sizing:border-box;font:inherit;border:0;border-bottom:1px dotted #777;margin:6px 0;padding:6px;background:#fff;color:#111}#rx textarea{min-height:45vh;border:0;line-height:2.2}
@media print{body>:not(#rx){display:none!important}#rx{position:static;padding:0}#rx button{display:none}@page{size:A5;margin:12mm}}`});document.head.append(css);
async function go(){b?.remove();b=null;if(location.hash!=='#/rx')return;let t='';try{t=sessionStorage.getItem('pc-admin')||''}catch{}let ok=false;try{const r=await fetch(PC.url+'/rest/v1/rpc/admin_cases',{method:'POST',headers:{apikey:PC.key,'Content-Type':'application/json'},body:JSON.stringify({p_token:t,p_q:''})});ok=r.ok&&!!await r.json()}catch{}if(location.hash!=='#/rx')return;if(!ok){location.hash='#/admin';return}b?.remove();const d=E('div');b=E('div',{id:'rx'});b.append(d);
 d.append(E('h2',{textContent:PC.clinic||'العيادة البيطرية'}),E('div',{textContent:'التاريخ: '+new Date().toLocaleDateString('ar-EG')}),E('input',{placeholder:'اسم الحيوان / صاحبه'}),E('input',{placeholder:'النوع / السن / الوزن'}),E('h1',{textContent:'℞',style:'direction:ltr'}),E('textarea',{dir:'auto',placeholder:'اكتب العلاج، أو اتكلم من ميكروفون الكيبورد'}),E('input',{placeholder:'توقيع الطبيب'}),E('button',{textContent:'طباعة',onclick:()=>print()}));
 document.body.append(b)}addEventListener('hashchange',go);go()})();

// صفحة الدكتور: #/admin
(()=>{let box;const $=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const rpc=async(n,b)=>{const r=await fetch(PC.url+'/rest/v1/rpc/'+n,{method:'POST',headers:{apikey:PC.key,'Content-Type':'application/json'},body:JSON.stringify(b)});if(!r.ok)throw 0;return r.json()};
const tok=()=>{try{return sessionStorage.getItem('pc-admin')||''}catch{return ''}},setTok=v=>{try{sessionStorage.setItem('pc-admin',v)}catch{}};
const btn=(t,f)=>$('button',{type:'button',textContent:t,onclick:async()=>{try{await f()}catch{alert('حصل خطأ')}}});
function login(){const u=$('input',{placeholder:'اسم المستخدم'}),p=$('input',{placeholder:'الباسورد',type:'password'});
 box.replaceChildren($('h2',{textContent:'👨‍⚕️ دخول الدكتور'}),u,p,btn('دخول',async()=>{const t=await rpc('admin_login',{p_user:u.value,p_pass:p.value});if(!t)return alert('البيانات غلط، أو استنى ربع ساعة');setTok(t);await main()}))}
async function main(q=''){const list=await rpc('admin_cases',{p_token:tok(),p_q:q});if(!list){setTok('');return login()}
 const s=$('input',{placeholder:'ابحث برقم الموبايل',value:q,inputMode:'tel'});
 box.replaceChildren($('h2',{textContent:`👨‍⚕️ الحالات (${list.length})`}),s,btn('🔍 بحث',()=>main(s.value.trim())),btn('℞ روشتة',()=>{location.hash='#/rx'}),
  ...list.map(c=>{const f=['الوزن / الحرارة','التشخيص','العلاج','ميعاد المتابعة'].map(l=>[l,$('textarea',{placeholder:l,rows:1})]);
   return $('details',{className:'card'},$('summary',{textContent:`${c.species==='cat'?'🐱':'🐶'} ${c.name} · ${c.owner||''} · ${c.phone||''}`}),`السن: ${c.age||'-'} · الوزن: ${c.weight||'-'}`,...f.map(x=>x[1]),
    btn('💾 حفظ الكشف',async()=>{const note=f.filter(x=>x[1].value.trim()).map(x=>x[0]+': '+x[1].value.trim()).join('\n');if(!note)return alert('اكتب حاجة الأول');if(!await rpc('admin_add',{p_token:tok(),p_code:c.code,p_note:note}))return alert('متحفظش');alert('اتحفظ');await main(q)}),
    ...(window.pcAdmin?[window.pcAdmin(c.code,tok())]:[]),...c.events.map(e=>$('div',{className:'card',textContent:`${e.kind} · ${new Date(e.at).toLocaleDateString('ar-EG')}\n${e.note}`})))}),
  btn('خروج',()=>{setTok('');login()}))}
function go(){document.getElementById('admin')?.remove();if(location.hash!=='#/admin')return;box=$('div');
 document.body.append($('div',{id:'admin',className:'pc',style:'position:fixed;inset:0;z-index:9800;overflow:auto;background:#090d0c;color:#e8f0ee;padding:16px;direction:rtl'},box));
 box.style.cssText='max-width:600px;margin:auto;display:grid;gap:10px';
 tok()?main().catch(login):login()}
addEventListener('hashchange',go);go()})();

// زرار APK: بيظهر بس لو ملف PetCare.apk مرفوع جنب الموقع
if(location.protocol==='https:')fetch('PetCare.apk',{method:'HEAD'}).then(r=>{if(!r.ok)return;const a=Object.assign(document.createElement('a'),{href:'PetCare.apk',download:'PetCare.apk',textContent:'⬇ تحميل APK للأندرويد'});
a.style.cssText='position:fixed;left:12px;bottom:12px;z-index:8000;background:#0f766e;color:#fff;padding:10px 14px;border-radius:24px';document.body.appendChild(a)}).catch(()=>{});

// صفحة اللي لقى الحيوان: #/tag/CODE
(()=>{const E=(t,text,css='')=>{const e=document.createElement(t);e.textContent=text;e.style.cssText=css;return e};let box;
async function go(){box?.remove();box=null;const m=location.hash.match(/^#\/tag\/(\w+)$/);if(!m)return;
 const b=box=E('div','','position:fixed;inset:0;z-index:10002;overflow:auto;background:#090d0c;color:#e8f0ee;direction:rtl;text-align:center;padding:32px 16px');
 const d=E('div','','max-width:440px;margin:auto;display:grid;gap:16px');b.append(d);d.append(E('p','⏳ بيحمل...'));document.body.append(b);
 let t,fail=false;try{const r=await fetch(PC.url+'/rest/v1/rpc/tag_view',{method:'POST',headers:{apikey:PC.key,'Content-Type':'application/json'},body:JSON.stringify({p_tag:m[1]})});if(!r.ok)throw 0;t=await r.json()}catch{fail=true}
 if(box!==b)return;
 if(fail){const a=E('button','🔁 جرب تاني','font:inherit;padding:14px;border-radius:14px');a.onclick=go;return d.replaceChildren(E('h2','مقدرناش نحمل البطاقة'),a)}
 if(!t)return d.replaceChildren(E('h2','البطاقة دي مش شغالة'));
 const link=(text,href)=>{const a=E('a',text,'display:block;padding:16px;border-radius:16px;background:#0f766e;color:#fff;font-size:1.2rem;text-decoration:none');a.href=href;return a};
 d.replaceChildren(E('div','🐾','font-size:64px'),E('h1','أنا '+t.name+' وتايه','font-size:2rem'),E('p','ساعدني أرجع لصاحبي، كلمه على الرقم ده:'),
  E('div',t.phone,'direction:ltr;font-size:2rem;font-weight:700'),link('📞 اتصل بصاحبي','tel:'+t.phone),link('💬 واتساب','https://wa.me/2'+t.phone+'?text='+encodeURIComponent('لقيت '+t.name)))}
addEventListener('hashchange',go);go()})();

// رحلة العلاج وكارت الصحة
(()=>{const $=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const rpc=async(n,b)=>{const r=await fetch(PC.url+'/rest/v1/rpc/'+n,{method:'POST',headers:{apikey:PC.key,'Content-Type':'application/json'},body:JSON.stringify(b)});if(!r.ok)throw Error(n+' '+r.status);return r.json()};
const btn=(t,fn,c='')=>$('button',{type:'button',textContent:t,className:c,onclick:async e=>{const b=e.currentTarget;b.disabled=true;try{await fn()}catch(x){alert('حصل خطأ: '+(x?.message||''))}b.disabled=false}});
const V={better:['✅ فيه تحسن','#4ade80'],same:['➖ مفيش فرق واضح','#e8f0ee'],worse:['⚠️ خطر: الحالة شكلها أسوأ','#f87171'],unclear:['❔ مش واضح، صور من نفس المسافة والإضاءة','#fbbf24']};
const day=d=>new Date(d).toLocaleDateString('ar-EG');
const verdict=x=>x.verdict&&V[x.verdict]?$('div',{style:'font-weight:700;color:'+V[x.verdict][1]},V[x.verdict][0],$('div',{style:'font-weight:400',textContent:x.note||''})):'';
const pic=(x,label)=>$('figure',{style:'margin:0;text-align:center'},$('img',{src:x.img,alt:label,style:'width:100%;border-radius:12px'}),$('figcaption',{textContent:label+' · '+day(x.at)}));
const compareView=list=>list.length<2?[]:[$('div',{style:'display:grid;grid-template-columns:1fr 1fr;gap:8px'},pic(list[1],'قبل'),pic(list[0],'بعد')),verdict(list[0])];
async function shrink(file){const u=URL.createObjectURL(file);try{const i=new Image();i.src=u;await i.decode();const k=Math.min(1,900/Math.max(i.width,i.height));const c=$('canvas',{width:Math.round(i.width*k),height:Math.round(i.height*k)});c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.72)}finally{URL.revokeObjectURL(u)}}
const panel=(title,load)=>{const body=$('div',{style:'display:grid;gap:8px;margin-top:8px'});const run=async()=>{body.replaceChildren('⏳ بيحمل...');try{await load(body,run)}catch(e){body.replaceChildren('مقدرناش نحمل: '+e.message,btn('🔁 جرب تاني',run))}};
 let done=false;return $('details',{ontoggle:e=>{if(e.target.open&&!done){done=true;run()}}},$('summary',{textContent:title}),body)};
function journey(p,token){const a={p_token:token,p_code:p.code};
 // بترجع رسالة لو المقارنة متعملتش
 const ai=async()=>{try{const r=await fetch('https://n8n.srv2239911.hstgr.cloud/webhook/petcare-compare',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,code:p.code})});
   if(!r.ok)return 'n8n رد بخطأ '+r.status;const now=await rpc('my_journey',a)||[];return now.length>1&&!now[0].verdict?'الطلب وصل n8n بس مفيش نتيجة، راجع Executions':''}
  catch(e){return 'الطلب موصلش لـ n8n (الوركفلو مش Active أو الـ CORS): '+e.message}};
 const compare=async()=>{const m=await ai();if(m)alert('المقارنة متعملتش. '+m)};
 return panel('📸 رحلة العلاج',async(body,again)=>{const list=await rpc('my_journey',a)||[];
  const file=$('input',{type:'file',accept:'image/*',onchange:async()=>{if(!file.files[0])return;try{body.prepend('⏳ بنرفع الصورة ونقارنها...');file.disabled=true;const r=await rpc('my_journey_add',{...a,p_img:await shrink(file.files[0])});if(r==='limit')alert('وصلت للحد: 5 صور في اليوم و30 للملف');else if(r!=='ok')alert('الصورة متحفظتش');else if((await rpc('my_journey',a)||[]).length>1)await compare();else alert('الصورة اتحفظت. ارفع صورة تانية بعدين عشان نقارن')}catch(e){alert('الصورة متحفظتش')}await again()}});
  const worse=list[0]?.verdict==='worse';
  body.replaceChildren($('small',{textContent:'صور نفس المكان من نفس المسافة وفي نور كويس. المقارنة دي مش تشخيص، ولو قلقان كلم الدكتور حتى لو النتيجة تحسن.'}),file,...compareView(list),
   ...(worse&&PC.phone?[$('a',{className:'b del',href:'tel:'+PC.phone,textContent:'📞 كلم العيادة حالاً'})]:[]),
   ...(worse&&!PC.phone?[$('b',{textContent:'اعرضه على الدكتور في أسرع وقت'})]:[]),
   ...(list.length>1&&!list[0].verdict?[btn('🤖 قارن بالـ AI',async()=>{await compare();await again()},'main')]:[]),
   ...list.map(x=>$('div',{className:'card'},pic(x,'صورة'),btn('🗑 مسح',async()=>{if(!confirm('تمسح الصورة دي؟'))return;await rpc('my_journey_delete',{...a,p_id:x.id});await again()},'del'))))})}
function health(p,token){const a={p_token:token,p_code:p.code};
 return panel('📋 كارت الصحة',async(body,again)=>{const v=await rpc('my_vax_get',a);
  const t=$('input',{placeholder:'التطعيم الجاي (مثلاً: السعار)',value:v?.title||'',maxLength:60}),d=$('input',{type:'date',value:v?.due||''});
  const c=$('canvas',{width:720,height:900}),x=c.getContext('2d');x.direction='rtl';x.textAlign='right';
  x.fillStyle='#090d0c';x.fillRect(0,0,720,900);x.fillStyle='#0f766e';x.fillRect(0,0,720,130);
  const text=(s,y,size,color='#e8f0ee',bold='')=>{x.font=bold+' '+size+'px sans-serif';x.fillStyle=color;x.fillText(s,670,y,620)};
  text(PC.clinic||'PetCare',82,44,'#fff','bold');text((p.species==='cat'?'🐱 ':'🐶 ')+p.name,210,56,'#e8f0ee','bold');
  text('السن: '+(p.age||'-')+'   الوزن: '+(p.weight||'-'),265,30);text('التطعيمات (سجلها صاحب الحيوان)',345,32,'#5eead4','bold');
  const vax=p.events.filter(e=>e.kind==='تطعيم').slice(0,5);vax.forEach((e,i)=>text(day(e.at)+' · '+e.note.replace(/\s+/g,' ').slice(0,40),400+i*55,28));if(!vax.length)text('لسه مفيش تطعيمات مسجلة',400,28);
  text('التطعيم الجاي',730,32,'#5eead4','bold');text(v?v.title+' · '+day(v.due):'لسه متحددش',785,34);
  const img=c.toDataURL('image/png');
  body.replaceChildren($('img',{src:img,alt:'كارت الصحة',style:'width:100%;border-radius:12px'}),
   btn('📤 مشاركة على الواتساب',async()=>{const blob=await new Promise(r=>c.toBlob(r,'image/png')),f=new File([blob],'petcare-card.png',{type:'image/png'});
    if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')throw e}}else{$('a',{href:img,download:'petcare-card.png'}).click();alert('الكارت نزل عندك، ابعته من الواتساب')}},'main'),
   $('small',{textContent:'ميعاد التطعيم الجاي (الدكتور هو اللي يحدده)'}),t,d,btn('حفظ الميعاد',async()=>{if(!t.value.trim()||!d.value)return alert('اكتب اسم التطعيم وتاريخه');if(!await rpc('my_vax_save',{...a,p_title:t.value.trim(),p_due:d.value}))return alert('متحفظش');await again()}))})}
window.pcExtra=(p,token)=>[journey(p,token),health(p,token)];
window.pcAdmin=(code,token)=>panel('📸 رحلة العلاج',async body=>{const list=await rpc('admin_journey',{p_token:token,p_code:code})||[];
 body.replaceChildren(...(list.length?[...compareView(list),...list.map(x=>$('div',{className:'card'},pic(x,'صورة'),verdict(x)))]:['مفيش صور لسه']))});
})();

// جوه التطبيق المتثبت: مفيش داعي لأي زرار تحميل
(()=>{let app=matchMedia('(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)').matches&&!document.fullscreenElement||navigator.standalone===true||document.referrer.startsWith('android-app://');
try{if(app)sessionStorage.setItem('pc-app','1');else app=sessionStorage.getItem('pc-app')==='1'}catch{}
if(app)document.head.append(Object.assign(document.createElement('style'),{textContent:'.al-dl,.al-dl-float,a[download="PetCare.apk"]{display:none!important}'}))})();


// إخفاء زراير التحميل بعد ما التطبيق ينزل
(()=>{const hide=()=>{try{localStorage.setItem('pc-installed','1')}catch{}
document.head.append(Object.assign(document.createElement('style'),{textContent:'.al-dl,.al-dl-float,a[download="PetCare.apk"]{display:none!important}'}))};
let saved=false;try{saved=localStorage.getItem('pc-installed')==='1'}catch{}
if(saved||matchMedia('(display-mode: standalone),(display-mode: minimal-ui)').matches||navigator.standalone===true||document.referrer.startsWith('android-app://'))hide();
addEventListener('click',e=>{if(e.target.closest?.('a[download="PetCare.apk"]'))setTimeout(hide,500)},true)})();
