/* MODULAR DESIGN PRO — parametric furniture engine, millimetres */
'use strict';
const MDP=(()=>{
const N=v=>Number(v),round=v=>Math.round(v*100)/100,uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const color=(v,f='#eae8e2')=>/^#[0-9a-f]{6}$/i.test(v||'')?v:f;
const band=(kind='doors',more={})=>({id:uid(),kind,h:0,doors:kind==='doors'?2:1,shelves:kind==='doors'?1:0,drawers:3,lock:false,...more});
const col=(bands=[band()],w=0)=>({id:uid(),w,bands});
const materials=()=>({body:{code:'',edge:'',color:'#d5d6d6',grain:'solid'},front:{code:'',edge:'',color:'#f0eee6',grain:'solid'},top:{code:'',edge:'',color:'#b99b77',grain:'wood'},back:{code:'',edge:'',color:'#edecea',grain:'solid'},metal:{code:'',edge:'',color:'#48525b',grain:'solid'}});
const unit=(kind='cabinet',o={})=>({id:uid(),kind,name:kind==='desk'?'مكتب':kind==='frame'?'وحدة حديد وخشب':kind==='space'?'فراغ جهاز':'خزانة',qty:1,room:'المكتب',w:900,h:900,d:400,t:17,back:4,face:17,base:80,baseType:'plinth',baseInset:10,cap:0,capGap:0,overL:0,overR:0,overF:0,overB:0,gap:2,betweenGap:4,verticalGap:2.5,backTrimW:2,backTrimH:1,sideSlide:12.5,shelfGap:10,drawerClearance:30,drawerDepthGap:20,drawerT:17,drawerBottom:4,edgeT:0,deductEdge:false,backType:'external',handle:'handle',handleCode:'',hingeCode:'',slideCode:'',x:0,y:0,z:0,rotation:0,profile:20,frameRows:2,deskSupport:'metal-u',modesty:350,topSegments:1,holes:[],cols:[col([band()])],materials:materials(),overrides:{},...o});
function preset(name){
 let p={id:uid(),name:'مشروع جديد',order:'',client:'',date:new Date().toISOString().slice(0,10),notes:'',units:[],updated:new Date().toISOString()};
 let c=(o={})=>unit('cabinet',o),d=(o={})=>unit('desk',{w:1800,h:750,d:800,cap:28,base:0,baseType:'none',...o});
 let two=()=>[col([band('doors',{doors:2,shelves:1})])];
 const add=(...a)=>p.units.push(...a);
 switch(name){
 case 'tall': p.name='خزانة مرتفعة ببابين';add(c({name:p.name,w:800,h:2100,d:400,cap:28,capGap:2,cols:[col([band('doors',{doors:2,shelves:4,fixed:1,lock:true})])]}));break;
 case 'low700':p.name='خزانة 700 بدون سوكل';add(c({name:p.name,w:800,h:700,d:380,base:0,baseType:'none',cap:28,capGap:2,cols:[col([band('doors',{doors:2,shelves:1,lock:true})])]}));break;
 case 'tall2020':p.name='خزانة 2020 بدون سوكل';add(c({name:p.name,w:800,h:2020,d:380,base:0,baseType:'none',cap:28,capGap:2,cols:[col([band('doors',{doors:2,shelves:4,fixed:1,lock:true})])]}));break;
 case 'gridopen':p.name='مكتبة 8 خانات مفتوحة';add(c({name:p.name,w:800,h:1700,d:400,cols:Array.from({length:2},()=>col([band('open',{shelves:3,fixed:3,doors:0})]))}));break;
 case 'lockers':p.name='لوكرات 10 أبواب';add(c({name:p.name,w:800,h:2100,d:400,cols:Array.from({length:2},()=>col(Array.from({length:5},()=>band('doors',{doors:1,shelves:0,lock:true}))))}));break;
 case 'mixed':p.name='مكتبة مع باب سفلي';add(c({name:p.name,w:400,h:2100,d:400,cap:28,cols:[col([band('open',{shelves:2,h:1150}),band('doors',{doors:1,shelves:1,lock:true})])]}));break;
 case 'drawercombo':p.name='خزانة مع جرارات';add(c({name:p.name,w:650,h:713,d:407,cols:[col([band('open',{shelves:0})]),col([band('drawers',{drawers:4,lock:true})],366)]}));break;
 case 'drawers':p.name='وحدة جرارات';add(c({name:p.name,w:400,h:590,d:429,base:60,baseType:'casters',cap:28,capGap:2,cols:[col([band('drawers',{drawers:4})])]}));break;
 case 'open':p.name='مكتبة مفتوحة';add(c({name:'مكتبة 1',w:800,h:2100,d:400,cols:[col([band('open',{shelves:5,doors:0})])]}),c({name:'مكتبة 2',x:800,w:800,h:2100,d:400,cols:[col([band('open',{shelves:5,doors:0})])]}));break;
 case 'sideboard':p.name='خزانة جانبية مركبة';add(c({name:p.name,w:1600,h:650,d:500,cols:[col([band('open',{shelves:0})],0),col([band('doors',{doors:1,shelves:1})],0),col([band('drawers',{drawers:3})],366),col([band('doors',{doors:1,shelves:1})],0)]}));break;
 case 'wall':p.name='خزانة جدارية مركبة';add(...[0,1,2].map(i=>c({name:'وحدة '+(i+1),x:i*768,w:768,h:2130,d:400,cap:28,cols:[col([band('doors',{h:752,doors:2,shelves:1}),band('open',{h:366,shelves:0}),band('doors',{doors:2,shelves:1})])]})));break;
 case 'desk':p.name='مكتب مستقيم';add(d({name:p.name}));break;
 case 'cornerdesk':p.name='مكتب زاوية';add(d({name:'سطح المكتب',w:1800,d:800,deskSupport:'metal-slant',modesty:350}),c({name:'خزانة جانبية',x:1300,y:1600,rotation:270,w:1600,h:650,d:500,cols:[col([band('open',{shelves:0})]),col([band('doors',{doors:1,shelves:1})]),col([band('drawers',{drawers:3})],366),col([band('doors',{doors:1,shelves:1})])]}));break;
 case 'frame':p.name='كونسولا حديد وخشب';add(unit('frame',{name:p.name,w:2000,h:950,d:400,base:80,profile:20,frameRows:2,cols:[col([band('open',{shelves:0}),band('doors',{doors:1,shelves:0})]),col([band('doors',{doors:1,shelves:0}),band('open',{shelves:0})]),col([band('open',{shelves:0}),band('doors',{doors:1,shelves:0})]),col([band('doors',{doors:1,shelves:0}),band('vacant',{shelves:0})])]}));break;
 case 'meeting':p.name='طاولة اجتماعات';add(d({name:'سطح الطاولة',kind:'desk',w:3320,h:750,d:1600,deskSupport:'none',modesty:0,topSegments:2,holes:[0,1,2,3].map(i=>({x:400+i*800,y:650,w:130,d:60}))}),...Array.from({length:4},(_,i)=>c({name:'وحدة الاتصالات '+(i+1),w:800,h:722,d:700,x:100+i*800,y:450,base:50,cols:[col([band('doors',{doors:2,shelves:1,vent:true})])]})));break;
 case 'wardrobeL':p.name='غرفة ملابس زاوية';add(c({name:'خزانة الجدار أ',w:1610,h:2670,d:550,cols:[col([band('open',{h:1250,shelves:3}),band('hanging',{doors:0})]),col([band('open',{h:820,shelves:2}),band('hanging',{doors:0})])]}),c({name:'خزانة الجدار ب',w:1240,h:2670,d:550,x:2160,y:0,rotation:90,cols:[col([band('doors',{h:820,doors:1,shelves:2}),band('open',{shelves:5})],320),col([band('doors',{h:820,doors:2,shelves:2}),band('open',{h:850,shelves:3}),band('drawers',{drawers:3})])]}));break;
 case 'kitchen':p.name='مطبخ زاوية';add(c({name:'وحدة طويلة',w:600,h:2180,d:580,base:100,cols:[col([band('doors',{h:750,doors:1,shelves:2}),band('vacant',{h:600}),band('doors',{doors:1,shelves:1})])]}),c({name:'جرارات سفلية',w:600,h:880,d:580,base:100,x:600,cap:28,cols:[col([band('drawers',{drawers:3})])]}),c({name:'خزانة سفلية',w:800,h:880,d:580,base:100,x:1200,cap:28,cols:[col([band('doors',{doors:2,shelves:1})])]}),c({name:'خزانة علوية',w:1400,h:790,d:320,base:0,baseType:'none',z:1390,x:600,cols:[col([band('doors',{doors:2,shelves:1})]),col([band('doors',{doors:2,shelves:1})])]}),c({name:'وحدة الجدار الثاني',w:1200,h:880,d:580,base:100,x:2580,y:0,rotation:90,cap:28,cols:[col([band('doors',{doors:2,shelves:1})]),col([band('drawers',{drawers:3})])]}));break;
 default:p.name='خزانة منخفضة ببابين';add(c({name:p.name,w:800,h:900,d:400,cap:28,capGap:2,cols:[col([band('doors',{doors:2,shelves:1,lock:true})])]}));
 }return p;
}
const kinds={doors:'أبواب ورفوف',open:'رفوف مفتوحة',drawers:'جرارات',hanging:'تعليق ملابس',vacant:'فراغ / جهاز'};
function distribute(total,values){
 const nums=values.map(N);if(nums.some(v=>!Number.isFinite(v)||v<0))throw Error('قياسات التقسيم غير صالحة.');
 const fixed=nums.reduce((a,v)=>a+v,0),auto=nums.filter(v=>v===0).length,left=total-fixed;
 if(total<=0||left<-0.05||(!auto&&Math.abs(left)>.05)||(auto&&left/auto<35))throw Error('مجموع التقسيمات لا يطابق الفراغ المتاح ('+round(total)+' ملم). اجعل إحدى القيم صفرًا للتوزيع التلقائي.');
 const out=nums.map(v=>v||left/auto);if(out.some(v=>v<35))throw Error('يجب ألا يقل الفراغ الداخلي عن 35 ملم.');
 return out;
}
function calc(u){
 const errors=[],parts=[],hardware=[],boxes=[],cells=[],holeList=[];
 const {kind,materials:m}=u, W=N(u.w),H=N(u.h),D=N(u.d),T=N(u.t),B=N(u.back),F=N(u.face),Q=N(u.qty),G=N(u.gap),cap=N(u.cap),cg=cap?Math.max(0,N(u.capGap)||0):0,base=u.baseType==='none'?0:N(u.base),prof=N(u.profile);
 const shape={W,H,D,cap,base,body:H-cap-cg-base};
 const c=(key)=>m[key]||m.body||{};
 const edgeNames={none:'—',L:'طول واحد',LL:'طولان',A:'عرض واحد',AA:'عرضان',all:'4 جهات'};
 function add(name,L,A,t,count=1,mat='body',edge='none',group='الهيكل',meta={}){
  if(!count)return;if(![L,A,t,count].every(Number.isFinite)||L<=0||A<=0||t<=0||count<1){errors.push('قياس غير صالح: '+name);return}
  const id='p'+parts.length,orig={L:round(L),A:round(A)},o=u.overrides?.[id]||{};
  const edgeDir=Object.hasOwn(edgeNames,o.edge)?o.edge:edge, ed=N(u.edgeT)||0;
  if(u.deductEdge&&ed>0&&mat!=='metal'){L-=ed*(edgeDir==='A'?1:edgeDir==='AA'||edgeDir==='all'?2:0);A-=ed*(edgeDir==='L'?1:edgeDir==='LL'||edgeDir==='all'?2:0);}
  if(o.L!==undefined&&o.L!=='')L=N(o.L);if(o.A!==undefined&&o.A!=='')A=N(o.A);
  if(!Number.isFinite(L)||!Number.isFinite(A)||L<=0||A<=0){errors.push('خصم كنت أو تعديل يدوي غير صالح: '+name);return}
  const edgeLen=(edgeDir==='all'?2*(orig.L+orig.A):edgeDir==='L'?orig.L:edgeDir==='LL'?2*orig.L:edgeDir==='A'?orig.A:edgeDir==='AA'?2*orig.A:0)*count*Q;
  parts.push({id,name,L:round(L),A:round(A),t:round(t),count:count*Q,unitCount:count,material:o.material??c(mat).code??'',edgeCode:o.edgeCode??c(mat).edge??'',edge:edgeDir,edgeLabel:edgeNames[edgeDir],edgeLen,area:mat==='metal'&&meta.linear?0:L*A*count*Q/1e6,mat,group,manual:Object.keys(o).length>0,...meta});
 }
 function hw(name,count,unit='قطعة',code=''){if(count>0)hardware.push({name,count:count*Q,unit,code})}
 function box(x,y,z,w,d,h,mat='body',tag='panel',extra={}){if([x,y,z,w,d,h].every(Number.isFinite)&&w>0&&d>0&&h>0)boxes.push({x,y,z,w,d,h,mat,tag,color:color(c(mat).color),grain:c(mat).grain||'solid',...extra})}
 function fail(e){errors.push(e);return {errors,parts:[],hardware:[],boxes:[],cells:[],holeList:[],shape,area:0,edge:0,count:0}}
 if(![W,H,D,T,B,F,cap,base,Q,G].every(Number.isFinite)||W<100||H<100||D<80||W>10000||H>5000||D>4000||T<8||B<0||F<8||Q<1||Q%1||cap<0||base<0||G<0||G>20)return fail('راجع الأبعاد والسماكات والكمية.');
 if(kind==='space'){cells.push({x:0,z:0,w:W,h:H,kind:'vacant',label:'فراغ جهاز'});return {errors,parts,hardware,boxes,cells,holeList,shape,area:0,edge:0,count:0}}
 if(kind==='desk'){
  let ct=cap||28,segments=N(u.topSegments),overL=N(u.overL),overR=N(u.overR),overF=N(u.overF),overB=N(u.overB);
  if(!Number.isInteger(segments)||segments<1||segments>12||H<=ct||[overL,overR,overF,overB].some(v=>!Number.isFinite(v)||v<0))return fail('راجع السطح والتقسيم.');
  const topW=W+overL+overR,topD=D+overF+overB,seg=topW/segments;
  add('سطح المكتب',seg,topD,ct,segments,'top','all','السطح');
  for(let i=0;i<segments;i++)box(-overL+i*seg,-overF,H-ct,seg-.25,topD,ct,'top','top');
  const supH=H-ct;
  if(u.deskSupport==='wood'){add('جانب المكتب',supH,D,T,2,'body','L');box(0,0,0,T,D,supH);box(W-T,0,0,T,D,supH)}
  else if(u.deskSupport!=='none'){
   const pf=Math.max(20,prof||40),x=[35,W-35-pf];hw('هيكل معدني '+({'metal-u':'U','metal-slant':'مائل','metal-x':'X'}[u.deskSupport]||''),2,'طقم',c('metal').code);
   for(const xx of x){box(xx,40,0,pf,pf,supH,'metal','frame');box(xx,D-40-pf,0,pf,pf,supH,'metal','frame');box(xx,40,supH-pf,pf,D-80,pf,'metal','frame');}
   // Diagonal support is rendered as a line overlay, no speculative fabrication angles.
  }
  if(N(u.modesty)>0){if(N(u.modesty)>supH-10||W<2*T)return fail('ارتفاع ستر المكتب غير صالح.');add('ستر المكتب',W-2*T,N(u.modesty),T,1,'body','LL');box(T,D-120,supH-N(u.modesty),W-2*T,T,N(u.modesty),'body','panel')}
  for(const h of u.holes||[]){let x=N(h.x),y=N(h.y),w=N(h.w),d=N(h.d);if(![x,y,w,d].every(Number.isFinite)||w<=0||d<=0||x<0||y<0||x+w>W||y+d>D){errors.push('فتحة كهرباء خارج حدود السطح.');continue}holeList.push({x,y,w,d});hw('غطاء فتحة كهرباء',1,'قطعة',h.code||'')}
 }else{
  const frame=kind==='frame',bt=frame?prof:T,bodyH=H-base-cap-cg,backDepth=u.backType==='none'||frame?0:B,bodyD=D-backDepth,innerW=W-2*bt-(u.cols.length-1)*bt,innerH=bodyH-2*bt;
  if(!Array.isArray(u.cols)||u.cols.length<1||u.cols.length>12||bodyH<=2*bt||bodyD<=60||bt<=0)return fail('لا توجد مساحة داخلية كافية.');
  let widths;try{widths=distribute(innerW,u.cols.map(c=>c.w))}catch(e){return fail(e.message)}
  const over=[N(u.overL),N(u.overR),N(u.overF),N(u.overB)];if(over.some(v=>!Number.isFinite(v)||v<0))return fail('بروز السطح غير صالح.');
  if(frame){
   if(prof<10||prof>100)return fail('مقطع الحديد غير صالح.');
   for(const xx of [0,W-prof])for(const yy of [0,D-prof])box(xx,yy,base,prof,prof,bodyH,'metal','frame');
   add('قائم حديد',bodyH,prof,prof,4,'metal','none','الحديد',{linear:true});
   const rows=Math.max(1,Math.min(10,N(u.frameRows)||2));for(let i=0;i<=rows;i++){const zz=base+(bodyH-prof)*i/rows;box(0,0,zz,W,D,prof,'metal','frame');add('رف / صفيحة معدنية',W,D,prof,1,'metal','none','الحديد')}
  }else{
   add('جنب يمين',bodyH,bodyD,T,1,'body','L');add('جنب يسار',bodyH,bodyD,T,1,'body','L');
   box(0,0,base,T,bodyD,bodyH);box(W-T,0,base,T,bodyD,bodyH);
   add('سقف و قاعدة بين الجوانب',W-2*T,bodyD,T,2,'body','L');box(T,0,base,W-2*T,bodyD,T);box(T,0,base+bodyH-T,W-2*T,bodyD,T);
   if(u.backType!=='none'&&B>0){
    const inset=u.backType==='inset';add('ظهر',(inset?bodyH-2*T:bodyH)-(N(u.backTrimH)||0),(inset?W-2*T:W)-(N(u.backTrimW)||0),B,1,'back','none','الظهر');box(inset?T:0,bodyD,base+(inset?T:0),inset?W-2*T:W,B,inset?bodyH-2*T:bodyH,'back','back');
   }
  }
  if(cap>0){const [l,r,f,b]=over;add('سطح علوي',W+l+r,D+f+b,cap,1,'top','all','السطح');box(-l,-f,H-cap,W+l+r,D+f+b,cap,'top','top')}
  if(base>0){
   if(u.baseType==='plinth'){const inset=Math.max(0,N(u.baseInset)||0),bw=W-2*inset,bd=D-2*inset;if(bw<=2*T||bd<=2*T)return fail('بروز القاعدة كبير جدًا.');
    add('سوكل أمامي وخلفي',bw,base,T,2,'body','LL','القاعدة');add('سوكل جانبي',bd-2*T,base,T,2,'body','L','القاعدة');
    box(inset,inset,0,bw,T,base);box(inset,D-inset-T,0,bw,T,base);box(inset,inset+T,0,T,bd-2*T,base);box(W-inset-T,inset+T,0,T,bd-2*T,base);
   }else{let v=base>15?Math.min(50,base):base;for(let xx of [25,W-25-v])for(let yy of [25,D-25-v])box(xx,yy,0,v,v,base,'metal','leg');hw(u.baseType==='casters'?'عجلات':'أرجل قابلة للتعديل',4);}
  }
  let cx=bt;
  for(let i=0;i<u.cols.length;i++){
   const co=u.cols[i],cw=widths[i],bs=co.bands;if(!Array.isArray(bs)||!bs.length||bs.length>12)return fail('أضف قسماً داخلياً.');
   if(i>0&&!frame){add('فاصل عمودي '+i,innerH,bodyD,T,1,'body','L','التقسيم');box(cx-bt,0,base+bt,bt,bodyD,innerH)}
   let hs;try{hs=distribute(innerH-(bs.length-1)*bt,bs.map(b=>b.h))}catch(e){return fail('العمود '+(i+1)+': '+e.message)}
   let top=base+bodyH-bt;
   for(let j=0;j<bs.length;j++){
    const b=bs[j],ch=hs[j],z=top-ch,typ=b.kind,nShelf=N(b.shelves)||0,doorCount=N(b.doors)||0;
    const section='ق'+(i+1)+'-'+(j+1);
    if(j>0&&!frame){add('فاصل أفقي '+section,cw,bodyD,T,1,'body','L','التقسيم');box(cx,0,top, cw,bodyD,T)}
    const cell={x:cx,z,w:cw,h:ch,kind:typ,label:section,shelves:nShelf,doors:doorCount,drawers:N(b.drawers)||0,vent:!!b.vent};cells.push(cell);
    if(frame&&typ!=='vacant'){add('جوانب صندوق '+section,ch,bodyD,T,2,'body','L','الصناديق');box(cx,0,z,T,bodyD,ch);box(cx+cw-T,0,z,T,bodyD,ch);add('سقف و قاعدة صندوق '+section,cw-2*T,bodyD,T,2,'body','L','الصناديق');box(cx+T,0,z,cw-2*T,bodyD,T);box(cx+T,0,z+ch-T,cw-2*T,bodyD,T);}
    const realW=frame?cw-2*T:cw,realH=frame?ch-2*T:ch,realX=cx+(frame?T:0),realZ=z+(frame?T:0),shelfD=bodyD-N(u.shelfGap);
    if(['doors','open','hanging'].includes(typ)){
     if(!Number.isInteger(nShelf)||nShelf<0||nShelf>16||realH-nShelf*T<30*(nShelf+1))return fail('توزيع الرفوف غير ممكن في '+section);
     let gaps;try{let vals=String(b.clearHeights||'').trim().split(/[,،;\s]+/).filter(Boolean);if(vals.length&&vals.length!==nShelf+1)throw Error('عدد الفراغات يجب أن يساوي عدد الرفوف + 1.');gaps=distribute(realH-nShelf*T,vals.length?vals:Array(nShelf+1).fill(0));}catch(e){return fail(section+': '+e.message)}
     cell.gaps=gaps;cell.realZ=realZ;cell.realW=realW;cell.realX=realX;
     if(nShelf){let fixed=Math.max(0,Math.min(nShelf,Math.trunc(N(b.fixed)||0)));if(fixed)add('رف ثابت '+section,realW,bodyD,T,fixed,'body','L','الرفوف');if(nShelf-fixed)add('رف متحرك '+section,realW,shelfD,T,nShelf-fixed,'body','L','الرفوف');let zz=realZ;for(let k=0;k<nShelf;k++){zz+=gaps[k];const f=k<fixed;box(realX,f?0:N(u.shelfGap),zz,realW,f?bodyD:shelfD,T,'body','shelf');zz+=T;}hw('حوامل رفوف',(nShelf-fixed)*4);}
     if(typ==='hanging'){hw('عصا تعليق '+section,1,'قطعة');box(realX,bodyD*.5,realZ+Math.max(30,realH-85),realW,25,25,'metal','rail')}
    }
    const leftPad=frame?0:(i===0?T:T/2),rightPad=frame?0:(i===u.cols.length-1?T:T/2),topPad=frame?0:(j===0?T:T/2),botPad=frame?0:(j===bs.length-1?T:T/2);
    const VG=Number.isFinite(N(u.verticalGap))?N(u.verticalGap):G,BG=Number.isFinite(N(u.betweenGap))?N(u.betweenGap):G;
    const fx=cx-leftPad+G*(i===0?1:.5),fz=z-botPad+VG*(j===bs.length-1?1:.5);
    const fw=cw+leftPad+rightPad-G*((i===0?1:.5)+(i===u.cols.length-1?1:.5)),fh=ch+topPad+botPad-VG*((j===0?1:.5)+(j===bs.length-1?1:.5));
    if(typ==='doors'||(typ==='hanging'&&doorCount>0)){
     if(!Number.isInteger(doorCount)||doorCount<1||doorCount>8)return fail('عدد الأبواب غير صالح في '+section);
     let dw=(fw-(doorCount-1)*BG)/doorCount;if(dw<=30||fh<=30)return fail('فراغ الأبواب غير كافٍ.');
     add('باب '+section,fh,dw,F,doorCount,'front','all','الواجهات');for(let k=0;k<doorCount;k++)box(fx+k*(dw+BG),-F,fz,dw,F,fh,'front','front',{vent:!!b.vent,handle:u.handle,handleSide:k%2===0?'right':'left',lock:!!b.lock&&k===doorCount-1});
     const hinges=fh>1800?4:fh>1000?3:2;hw('مفصلات',doorCount*hinges,'قطعة',u.hingeCode);hw('قواعد مفصلات',doorCount*hinges);
     if(u.handle==='handle')hw('مقابض',doorCount,'قطعة',u.handleCode);if(u.handle==='push')hw('فتّاحة ضغط',doorCount);if(b.lock)hw('قفل',1);
    }
    if(typ==='drawers'){
     let n=N(b.drawers),st=N(u.drawerT),db=N(u.drawerBottom),bw=realW-2*N(u.sideSlide),bd=bodyD-N(u.drawerDepthGap),df=(fh-(n-1)*G)/n,dh=ch/n-N(u.drawerClearance);
     if(!Number.isInteger(n)||n<1||n>12||[bw-2*st,bd,df,dh].some(v=>!Number.isFinite(v)||v<=10)||!Number.isFinite(db)||db<=0)return fail('راجع قياسات الجرار ومساراته في '+section);
     add('واجهة جرار '+section,fw,df,F,n,'front','all','الواجهات');add('جنب جرار '+section,bd,dh,st,2*n,'body','L','صندوق الجرار');add('أمام و خلف جرار '+section,bw-2*st,dh,st,2*n,'body','L','صندوق الجرار');add('قاع جرار '+section,bd,bw,db,n,'back','none','صندوق الجرار');
     for(let k=0;k<n;k++){box(fx,-F,fz+k*(df+G),fw,F,df,'front','front',{handle:u.handle,drawer:true});box(realX+N(u.sideSlide),10,realZ+k*ch/n,bw,bd,db,'back','drawer')}
     hw('مسارات جرارات',n,'زوج',u.slideCode);if(u.handle==='handle')hw('مقابض',n,'قطعة',u.handleCode);if(u.handle==='push')hw('فتّاحة ضغط',n);if(b.lock)hw('قفل جرارات',1);
    }
    top=z-bt;
   }cx+=cw+bt;
  }
 }
 if(errors.length)return {errors,parts,hardware,boxes,cells,holeList,shape,area:0,edge:0,count:0};
 return {errors,parts,hardware,boxes,cells,holeList,shape,area:parts.reduce((a,p)=>a+p.area,0),edge:parts.reduce((a,p)=>a+p.edgeLen/1000,0),count:parts.reduce((a,p)=>a+p.count,0)};
}
return {uid,unit,col,band,preset,calc,distribute,kinds,round,color};
})();
