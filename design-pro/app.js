'use strict';
const $=id=>document.getElementById(id);
const q=(s,r=document)=>Array.from(r.querySelectorAll(s));
const key='modular-design-pro-v1-projects',draftKey='modular-design-pro-v1-draft';
const fields=['name','order','client','width','height','depth','thickness','back','quantity','base','doors','shelves','drawers','slide','deskTop','modesty','gap','material','color','rule','edgeCode','notes'];
const nums=new Set(['width','height','depth','thickness','back','quantity','base','doors','shelves','drawers','slide','deskTop','modesty','gap']);
const titles={cabinet:'خزانة منخفضة',tall:'خزانة مرتفعة',drawers:'وحدة جرارات',desk:'مكتب مستقيم'};
const defaults={cabinet:{name:'خزانة مكتبية',width:733.5,height:815,depth:380,doors:2,shelves:1,rule:'sample',base:0},tall:{name:'خزانة مرتفعة',width:1000,height:2100,depth:500,doors:2,shelves:4,rule:'standard',base:0},drawers:{name:'وحدة جرارات',width:400,height:590,depth:425,base:60,drawers:4,rule:'standard'},desk:{name:'مكتب مستقيم',width:1500,height:750,depth:700,base:0,rule:'standard'}};
const baseDefaults={order:'',client:'',thickness:17,back:4,quantity:1,doors:2,shelves:1,drawers:4,slide:12.5,deskTop:28,modesty:400,gap:2,material:'',color:'#f4f4ee',rule:'standard',edgeCode:'',notes:''};
let type='cabinet',view='iso',tab='cuts',inside=false,activeId=null,installPrompt=null,current=null;
const fmt=n=>Number.isFinite(n)?String(Math.round(n*100)/100):'—';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validColor=s=>/^#[0-9a-f]{6}$/i.test(s)?s:'#f4f4ee';
function getStore(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
function putStore(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
function projects(){let p=getStore(key,[]);return Array.isArray(p)?p:[]}
function read(){let s={type,id:activeId};fields.forEach(id=>s[id]=nums.has(id)?($(id).value===''?NaN:Number($(id).value)):$(id).value);s.color=validColor(s.color);return s}
function load(s){type=Object.hasOwn(defaults,s.type)?s.type:'cabinet';activeId=s.id||null;const v={...baseDefaults,...defaults[type],...s};fields.forEach(id=>{$(id).value=v[id]??''});typeUI();render()}
function start(t){activeId=null;view='iso';inside=false;tab='cuts';load({type:t});updateTabs()}
function typeUI(){q('.template').forEach(b=>b.classList.toggle('selected',b.dataset.type===type));const cabinet=type==='cabinet'||type==='tall';$('cabinetFields').hidden=!cabinet;$('drawerFields').hidden=type!=='drawers';$('deskFields').hidden=type!=='desk';$('baseField').hidden=type==='desk';$('backField').hidden=type==='desk';$('gapField').hidden=type==='desk';$('ruleField').hidden=!cabinet;$('insideBtn').hidden=type==='desk';$('insideBtn').textContent=inside?'إظهار الواجهة':'إظهار الداخل';$('ruleNote').textContent=type==='desk'?'مكتب خشبي بجانبين وساتر اختياري، وليس هيكلًا معدنيًا.':type==='drawers'?'صندوق جرار خشبي نظري، يجب تأكيد قياسات المسارات قبل التصنيع.':$('rule').value==='sample'?'خصومات مستنتجة من خزانة 733.5 × 815 × 380 ملم. لا تشمل سطح كاست مشترك أو أرجل.':'السقف والقاعدة بين الجانبين. العمق هو عمق الهيكل شامل الظهر الخارجي، دون سماكة الواجهة.';q('#swatches button').forEach(b=>b.classList.toggle('active',b.dataset.color===$('color').value));}
function compute(s){
const {width:W,height:H,depth:D,thickness:T,back:B,quantity:Q,base:base,doors:N,shelves:S,drawers:J,gap:G,slide:slide,deskTop:DT,modesty:M}=s;
let err=[],p=[],hardware=[];const cab=s.type==='cabinet'||s.type==='tall',drawer=s.type==='drawers',desk=s.type==='desk',sample=cab&&s.rule==='sample';const active=['width','height','depth','thickness','quantity',...(desk?['deskTop','modesty']:['back','base','gap',...(cab?['doors','shelves']:['drawers','slide'])])];
for(const id of active){let el=$(id),v=s[id];if(!Number.isFinite(v)||v<Number(el.min)||v>Number(el.max)||(['quantity','doors','shelves','drawers'].includes(id)&&!Number.isInteger(v)))err.push(el.parentElement.firstChild.textContent.trim())}
if(err.length)return {error:'تحقق من القيم التالية: '+err.join('، '),p:[],hardware:[]};
const bh=H-(desk?0:base),iw=W-2*T,bd=D-B;
if(iw<=0||(!desk&&(bh<=2*T||bd<=0)))return {error:'الأبعاد لا تسمح بتركيب الألواح بالسماكة المحددة.',p:[],hardware:[]};
function add(name,L,A,t,count,edge='none',group='الهيكل'){
if(!count)return;
if(![L,A,t,count].every(Number.isFinite)||L<=0||A<=0||count<=0){err.push(name);return}
const len=edge==='all'?2*(L+A):edge==='long'?L:edge==='short'?A:edge==='twolong'?2*L:0;
p.push({name,L:Math.round(L*100)/100,A:Math.round(A*100)/100,t,count:count*Q,edge,group,edgeLen:len*count*Q,area:L*A*count*Q});
}
const h=(name,count,unit='قطعة')=>{if(count>0)hardware.push({name,count:count*Q,unit})};
if(cab){
if(sample){
add('جانب يمين',bh-2*T,D-B,T,1,'long');add('جانب يسار',bh-2*T,D-B,T,1,'long');
add('ظهر مزونيت',bh-T-2,W-4,B,1,'none','الظهر');
add('سقف داخلي',iw,D-B-3,T,1,'long');add('قاعدة سفلية',W+1,D-B,T,1,'all');
add('رف متحرك',iw,D-B-10,T,S,'long');
if(N)add('باب',(bh-T-5),(W-(N+1)*G-2.5)/N,T,N,'all','الواجهات');
}else{
add('جانب يمين',bh,bd,T,1,'long');add('جانب يسار',bh,bd,T,1,'long');
add('سقف داخلي',iw,bd,T,1,'long');add('قاعدة سفلية',iw,bd,T,1,'long');
add('ظهر',bh,W,B,1,'none','الظهر');add('رف متحرك',iw,bd-10,T,S,'long');
if(N)add('باب',bh-2*G,(W-(N+1)*G)/N,T,N,'all','الواجهات');
}
if((bh-2*T-S*T)/(S+1)<20)err.push('توزيع الرفوف');
const hinges=bh>1800?4:bh>1000?3:2;
h('مفصلات أبواب (تقديري)',N*hinges);h('قواعد المفصلات',N*hinges);h('مقابض أبواب',N);h('حوامل رفوف',S*4);h('أرجل / قاعدة',base>0?4:0);
}else if(drawer){
add('جانب يمين',bh,bd,T,1,'long');add('جانب يسار',bh,bd,T,1,'long');add('سقف داخلي',iw,bd,T,1,'long');add('قاعدة سفلية',iw,bd,T,1,'long');add('ظهر',bh,W,B,1,'none','الظهر');
const fh=(bh-(J+1)*G)/J,boxW=iw-2*slide,boxD=bd-20,boxH=(bh-2*T)/J-30;
add('واجهة جرار',W-2*G,fh,T,J,'all','الواجهات');add('جنب صندوق الجرار',boxD,boxH,T,2*J,'long','صندوق الجرار');add('أمام / خلف صندوق الجرار',boxW-2*T,boxH,T,2*J,'long','صندوق الجرار');add('قاع صندوق الجرار',boxD,boxW,B,J,'none','صندوق الجرار');
h('زوج مسارات جرار',J,'زوج');h('مقابض جرار',J);h('عجلات / أرجل',base>0?4:0);
}else if(desk){
add('سطح المكتب',W,D,DT,1,'all','السطح');add('جانب المكتب',H-DT,D,T,2,'long');
if(M>H-DT)err.push('ارتفاع ستر المكتب');else add('ستر المكتب',iw,M,T,1,'long');
}
if(err.length)return {error:'لا يمكن حساب القطع: '+err.join('، ')+'. راجع الأبعاد والفراغات.',p:[],hardware:[]};
return {p,hardware,area:p.reduce((a,v)=>a+v.area,0)/1e6,edge:p.reduce((a,v)=>a+v.edgeLen,0)/1000,count:p.reduce((a,v)=>a+v.count,0),sample,bh,iw,bd};
}
const line=(x1,y1,x2,y2,attrs='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${attrs}/>`;
const rect=(x,y,w,h,fill,attrs='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" fill="${fill}" ${attrs}/>`;
const txt=(x,y,t,attrs='')=>`<text x="${x}" y="${y}" ${attrs}>${esc(t)}</text>`;
function drawing(s,r,v='iso',open=false){
if(r.error)return '<div class="empty">أدخل قياسات صالحة لعرض التصميم</div>';
const W=s.width,H=s.height,D=s.depth,T=s.thickness,c=validColor(s.color),desk=s.type==='desk',dr=s.type==='drawers',cab=!desk&&!dr,base=desk?0:s.base,bodyH=H-base;
let g='', dims='', V=480, VH=340;const stroke='#36586a';
function dimH(x,y,w,label,from){dims+=line(x,from,x,y+5,'stroke="#7c9aaa"')+line(x+w,from,x+w,y+5,'stroke="#7c9aaa"')+line(x,y,x+w,y,'stroke="#52758a"')+line(x-3,y+4,x+3,y-4,'stroke="#52758a"')+line(x+w-3,y+4,x+w+3,y-4,'stroke="#52758a"')+txt(x+w/2,y-5,fmt(label)+' mm','text-anchor="middle" font-size="12" fill="#35576a"');}
function dimV(x,y,h,label,from){dims+=line(from,y,x-5,y,'stroke="#7c9aaa"')+line(from,y+h,x-5,y+h,'stroke="#7c9aaa"')+line(x,y,x,y+h,'stroke="#52758a"')+line(x-4,y-3,x+4,y+3,'stroke="#52758a"')+line(x-4,y+h-3,x+4,y+h+3,'stroke="#52758a"')+txt(x-7,y+h/2,fmt(label)+' mm',`text-anchor="middle" font-size="12" fill="#35576a" transform="rotate(-90 ${x-7} ${y+h/2})"`);}
function face(x,y,w,h,t,mode){
const plinth=base/H*h,body=h-plinth;const fill=mode==='line'?'#f9fcfd':c;
let a='';
if(desk){
const tt=Math.max(2,s.deskTop/H*h),side=Math.max(3,w*T/W);
a+=rect(x,y,w,tt,fill)+rect(x,y+tt,side,h-tt,fill)+rect(x+w-side,y+tt,side,h-tt,fill);
if(s.modesty>0)a+=rect(x+side,y+tt,w-2*side,s.modesty/H*h,fill,'fill-opacity=".75"');
return a;
}
a+=rect(x,y,w,body,open?'#e8eef1':fill);
const tpx=Math.max(1.2,t);
if(open||cab&&s.doors===0){
a+=rect(x,y,tpx,body,fill)+rect(x+w-tpx,y,tpx,body,fill)+rect(x+tpx,y,w-2*tpx,tpx,fill)+rect(x+tpx,y+body-tpx,w-2*tpx,tpx,fill);
if(cab){for(let i=1;i<=s.shelves;i++)a+=rect(x+tpx,y+tpx+(body-2*tpx)*i/(s.shelves+1)-tpx/2,w-2*tpx,tpx,fill);}
if(dr){for(let i=0;i<s.drawers;i++){let yy=y+tpx+(body-2*tpx)*i/s.drawers;a+=rect(x+tpx+3,yy+3,w-2*tpx-6,Math.max(2,(body-2*tpx)/s.drawers-7),'#d2e3ea','stroke-dasharray="4 2"');}}
}else if(cab){
const gap=Math.max(1,w*s.gap/W);
for(let i=0;i<s.doors;i++){let ww=(w-gap*(s.doors+1))/s.doors,xx=x+gap+i*(ww+gap);a+=rect(xx,y+gap,ww,body-gap*2,fill);const hx=xx+ww*(s.doors===1?.78:i%2===0?.79:.21);a+=line(hx,y+body*.16,hx,y+body*.16+Math.min(25,body*.14),'stroke="#526773" stroke-width="2.7" stroke-linecap="round"');}
}else{const gap=Math.max(1,body*s.gap/bodyH);for(let i=0;i<s.drawers;i++){const hh=(body-gap*(s.drawers+1))/s.drawers,yy=y+gap+i*(hh+gap);a+=rect(x+1.5,yy,w-3,hh,fill);a+=line(x+w*.4,yy+hh/2,x+w*.6,yy+hh/2,'stroke="#526773" stroke-width="2.8" stroke-linecap="round"');}}
if(plinth>0){if(dr){for(const xx of [x+w*.17,x+w*.83])a+=rect(xx-2,y+body,4,Math.max(1,plinth*.5),'#657d89')+`<circle cx="${xx}" cy="${y+body+plinth*.75}" r="${Math.min(6,plinth*.28)}" fill="#456476"/>`;}else a+=rect(x+w*.07,y+body,w*.86,plinth,'#c6d0d5');}
return a;
}
if(v==='front'){
const scale=Math.min(286/W,245/H),w=W*scale,h=H*scale,x=250-w/2,y=20+(245-h)/2;
g=face(x,y,w,h,T*scale,'line');dimH(x,y+h+27,w,W,y+h);dimV(x-32,y,h,H,x);
}else if(v==='side'){
const scale=Math.min(265/D,245/H),w=D*scale,h=H*scale,x=250-w/2,y=20+(245-h)/2,bh=h*(bodyH/H),tt=Math.max(1.2,T*scale);
if(desk)g=rect(x,y,w,Math.max(2,s.deskTop*scale),'#f9fcfd')+rect(x,y+Math.max(2,s.deskTop*scale),w,h-Math.max(2,s.deskTop*scale),'#f9fcfd');
else{g=rect(x,y,w,bh,'#f9fcfd')+rect(x+w-tt,y,tt,bh,'#e2ebef');if(base)g+=rect(x+w*.08,y+bh,w*.84,h-bh,'#c6d0d5');const n=dr?s.drawers:s.shelves+1;for(let i=1;i<n;i++)g+=line(x+2,y+bh*i/n,x+w-tt,y+bh*i/n,'stroke-dasharray="5 3"');}
dimH(x,y+h+27,w,D,y+h);dimV(x-32,y,h,H,x);
}else if(v==='top'){
const scale=Math.min(295/W,225/D),w=W*scale,h=D*scale,x=250-w/2,y=30+(225-h)/2;
g=rect(x,y,w,h,'#f9fcfd');if(!desk){g+=rect(x,y,Math.max(1,T*scale),h,'#d9e6ec')+rect(x+w-Math.max(1,T*scale),y,Math.max(1,T*scale),h,'#d9e6ec');}
dimH(x,y+h+27,w,W,y+h);dimV(x-32,y,h,D,x);
}else{
const scale=Math.min(300/(W+D*.56),245/(H+D*.34)),w=W*scale,h=H*scale,dx=D*.56*scale,dy=D*.34*scale,x=V/2-(w+dx)/2,y=30+dy+(245-(h+dy))/2;
const floor=y+h,ph=h*(base/H);
const poly=(pts,fill,attr='')=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" ${attr}/>`;
g+=poly([[x,y],[x+dx,y-dy],[x+w+dx,y-dy],[x+w,y]],c);
if(desk){
const tt=Math.max(2,s.deskTop*scale),lw=Math.max(3,T*scale);
g+=poly([[x+w,y],[x+w+dx,y-dy],[x+w+dx,y-dy+tt],[x+w,y+tt]],'#bacbd3');
g+=poly([[x+w,y+tt],[x+w+dx,y-dy+tt],[x+w+dx,floor-dy],[x+w,floor]],'#d5e0e5');
g+=poly([[x,y+tt],[x+dx,y-dy+tt],[x+dx,floor-dy],[x,floor]],'#cbd9df');
}else{g+=poly([[x+w,y],[x+w+dx,y-dy],[x+w+dx,floor-ph-dy],[x+w,floor-ph]],'#c4d1d8');if(base)g+=poly([[x+w-w*.08,floor-ph],[x+w+dx-w*.08,floor-ph-dy],[x+w+dx-w*.08,floor-dy],[x+w-w*.08,floor]],'#b3c3cb');}
g+=face(x,y,w,h,T*scale,'color');
dimH(x,floor+29,w,W,floor);dimV(x-30,y,h,H,x);
dims+=line(x+w+5,y-4,x+w+dx+5,y-dy-4,'stroke="#52758a"')+txt(x+w+dx/2+8,y-dy/2-12,fmt(D)+' mm','text-anchor="middle" font-size="11" fill="#35576a"');
}
return `<svg viewBox="0 0 ${V} ${VH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="مخطط الأثاث" style="direction:ltr"><g stroke="${stroke}" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round">${g}</g><g stroke-width=".85" font-family="Arial,sans-serif">${dims}</g></svg>`;
}
const edges={none:'—',all:'4 جهات',long:'طول واحد',short:'عرض واحد',twolong:'طولان'};
function cutTable(r,s){if(r.error)return '<p class="empty">لا توجد نتائج قبل تصحيح القياسات.</p>';return '<div class="tablewrap"><table><thead><tr><th>القطعة</th><th class="num">الطول mm</th><th class="num">العرض mm</th><th class="num">السمك</th><th class="num">العدد</th><th>الكنت المقترح</th></tr></thead><tbody>'+r.p.map(p=>`<tr><td><b>${esc(p.name)}</b><div class="rowgroup">${esc(p.group)}</div></td><td class="num">${fmt(p.L)}</td><td class="num">${fmt(p.A)}</td><td class="num">${fmt(p.t)}</td><td class="num">${p.count}</td><td><span class="edgepill">${edges[p.edge]}</span></td></tr>`).join('')+'</tbody></table></div><div class="tablefooter">صافي مساحة القطع: '+fmt(r.area)+' م² · الأعداد تشمل '+s.quantity+' وحدة · القياسات قبل اعتماد خصم سماكة الكنت.</div>'}
function hardwareTable(r){return !r.hardware.length?'<p class="empty">لا توجد إكسسوارات محسوبة لهذا التكوين.</p>':'<div class="tablewrap"><table><thead><tr><th>الإكسسوار</th><th class="num">الكمية</th><th>الوحدة</th></tr></thead><tbody>'+r.hardware.map(p=>`<tr><td>${esc(p.name)}</td><td class="num">${p.count}</td><td>${esc(p.unit)}</td></tr>`).join('')+'</tbody></table></div><div class="tablefooter">الكميات تقديرية. راجع نوع المفصلة والمسار ومواصفات الشركة المصنّعة.</div>'}
function edgeTable(r,s){if(r.error)return '<p class="empty">صحح القياسات أولًا.</p>';return '<div class="tablewrap"><table><thead><tr><th>القطعة</th><th>التلبيس</th><th class="num">الطول (م)</th></tr></thead><tbody>'+r.p.filter(p=>p.edgeLen).map(p=>`<tr><td>${esc(p.name)}</td><td>${edges[p.edge]}</td><td class="num">${fmt(p.edgeLen/1000)}</td></tr>`).join('')+`<tr><td><b>الإجمالي</b></td><td>${esc(s.edgeCode||'غير محدد')}</td><td class="num"><b>${fmt(r.edge)}</b></td></tr></tbody></table></div><div class="tablefooter">الطول الصافي التقريبي دون هدر أو بدل القص.</div>`;}
function updateTabs(){q('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));q('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));}
function render(){const s=read(),r=compute(s);current={s,r};typeUI();updateTabs();
$('designTitle').textContent=s.name.trim()||titles[type];$('sizeLine').textContent=[s.width,s.height,s.depth].map(fmt).join(' × ')+' mm';$('viewCaption').textContent={iso:'منظور ثلاثي الأبعاد',front:'المسقط الأمامي',side:'المسقط الجانبي',top:'المسقط العلوي'}[view];
$('drawing').innerHTML=drawing(s,r,view,inside);$('partCount').textContent=r.error?'—':r.count;$('area').textContent=r.error?'—':fmt(r.area);$('edgeTotal').textContent=r.error?'—':fmt(r.edge);
$('warning').classList.toggle('error',!!r.error);$('warningText').textContent=r.error||(r.sample?'مطابقة تجريبية لخصومات العينة؛ يجب اعتمادها قبل قص الخشب.':'قواعد تصنيع أولية؛ راجع خصومات الكنت وطريقة التركيب قبل القص.');
$('resultBody').innerHTML=tab==='cuts'?cutTable(r,s):tab==='hardware'?hardwareTable(r):edgeTable(r,s);
for(let id of ['saveBtn','csvBtn','pdfBtn'])$(id).disabled=!!r.error;
$('projectCount').textContent=projects().length;
if(!r.error)putStore(draftKey,s);
}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.remove('show'),2400)}
async function saveProject(){if(current.r.error)return;let s={...current.s,id:activeId||('p-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)),updated:new Date().toISOString()};s.name=s.name.trim()||titles[s.type];const p=projects().filter(x=>x.id!==s.id);p.unshift(s);if(!putStore(key,p)){toast('لم يتم الحفظ — تحقق من مساحة التخزين');return}activeId=s.id;$('name').value=s.name;render();await downloadProjectPdf(true)}
function listProjects(){const p=projects();$('projectList').innerHTML=p.length?p.map(x=>`<div class="savedrow"><div><strong>${esc(x.name)}</strong><small dir="ltr">${fmt(x.width)} × ${fmt(x.height)} × ${fmt(x.depth)} mm</small></div><div><button class="outline small" data-open="${esc(x.id)}">فتح</button><button class="outline small" data-delete="${esc(x.id)}">حذف</button></div></div>`).join(''):'<p class="empty">لا توجد مشاريع محفوظة بعد.</p>';q('[data-open]',$('projectList')).forEach(b=>b.onclick=()=>{const v=projects().find(x=>x.id===b.dataset.open);if(v){inside=false;view='iso';tab='cuts';load(v);$('projectsDialog').close();toast('تم فتح المشروع')}});q('[data-delete]',$('projectList')).forEach(b=>b.onclick=()=>{if(confirm('حذف هذا المشروع من الجهاز؟')){if(putStore(key,projects().filter(x=>x.id!==b.dataset.delete))){if(activeId===b.dataset.delete)activeId=null;listProjects();render()}else toast('لم يتم الحذف')}})}
function downloadCsv(){const {s,r}=current;if(r.error)return;let rows=[['القطعة','الطول mm','العرض mm','السمك mm','العدد','الكنت','المادة'],...r.p.map(p=>[p.name,p.L,p.A,p.t,p.count,edges[p.edge],s.material])];const csv='\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""').replace(/^[=+@-]/,"'$&")+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download=(s.name||'modular-design').replace(/[/\\:*?"<>|]/g,'_')+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('تم إنشاء جدول CSV')}
function printProject(){const {s,r}=current;if(r.error)return;const label=s.name||titles[s.type];$('printSheet').innerHTML=`<div class="print-sheet"><div class="print-title"><h1>${esc(label)}</h1><div dir="ltr"><b>MODULAR DESIGN PRO</b><br>${new Date().toLocaleDateString('en-GB')}</div></div><div class="print-meta"><span>رقم الطلب: ${esc(s.order||'—')}</span><span>الزبون: ${esc(s.client||'—')}</span><span>الكمية: ${s.quantity}</span><span dir="ltr">${fmt(s.width)} × ${fmt(s.height)} × ${fmt(s.depth)} mm</span><span>الخشب: ${esc(s.material||'—')}</span><span>الكنت: ${esc(s.edgeCode||'—')}</span></div><div class="print-views">${['front','side','iso'].map(v=>`<div><h3>${{front:'أمامي',side:'جانبي',iso:'منظور'}[v]}</h3>${drawing(s,r,v,v==='front')}</div>`).join('')}</div><h2>قائمة القص</h2>${cutTable(r,s)}<h2>الإكسسوارات</h2>${hardwareTable(r)}<h2>الكنت</h2>${edgeTable(r,s)}<p>ملاحظات: ${esc(s.notes||'—')}</p><p dir="ltr" style="text-align:left">Mohammad sadaldeen</p><div class="notice">مسودة تصنيع: مراجعة القياسات والخصومات مطلوبة قبل القص.</div></div>`;window.print()}
q('.template').forEach(b=>b.onclick=()=>start(b.dataset.type));
q('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;render()});
q('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
q('#swatches button').forEach(b=>b.onclick=()=>{$('color').value=b.dataset.color;render()});
fields.forEach(id=>$(id).addEventListener('input',render));
$('insideBtn').onclick=()=>{inside=!inside;render()};
$('newBtn').onclick=()=>{if(confirm('بدء مشروع جديد؟ احفظ المشروع الحالي أولًا عند الحاجة.'))start(type)};
$('saveBtn').onclick=saveProject;$('projectsBtn').onclick=()=>{listProjects();$('projectsDialog').showModal()};
q('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$('pdfBtn').onclick=()=>downloadProjectPdf(false);$('csvBtn').onclick=downloadCsv;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
$('installBtn').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null}else $('installDialog').showModal()};
let draft=getStore(draftKey,null);load(draft&&draft.type?draft:{type:'cabinet'});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
