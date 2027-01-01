'use strict';
// A4 image-page PDF writer. It embeds high-resolution JPEG pages so Arabic
// shaping, engineering diagrams and colors remain faithful without online fonts.
function assembleProjectPdf(images){
  const encoder=new TextEncoder(), chunks=[], offsets=[0]; let length=0;
  const push=x=>{const b=typeof x==='string'?encoder.encode(x):x;chunks.push(b);length+=b.length};
  const obj=(id,content)=>{offsets[id]=length;push(id+' 0 obj\n');if(Array.isArray(content))content.forEach(push);else push(content);push('\nendobj\n')};
  push('%PDF-1.4\n%');push(new Uint8Array([0xe2,0xe3,0xcf,0xd3,10]));
  const count=images.length,ids=images.map((_,i)=>3+i*3);
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Count '+count+' /Kids ['+ids.map(id=>id+' 0 R').join(' ')+'] >>');
  images.forEach((pic,i)=>{
    const pageId=ids[i],imageId=pageId+1,streamId=pageId+2;
    obj(pageId,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 '+imageId+' 0 R >> >> /Contents '+streamId+' 0 R >>');
    obj(imageId,['<< /Type /XObject /Subtype /Image /Width '+pic.width+' /Height '+pic.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+pic.bytes.length+' >>\nstream\n',pic.bytes,'\nendstream']);
    const content='q\n841.89 0 0 595.28 0 0 cm\n/Im0 Do\nQ\n';
    obj(streamId,'<< /Length '+encoder.encode(content).length+' >>\nstream\n'+content+'endstream');
  });
  const xref=length;
  push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for(let i=1;i<offsets.length;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
  push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'});
}
const MDPR=(()=>{
 const W=842,H=595,sc=2.5,margin=24,ink='#1e3039',gray='#657781',accent='#126f78',stroke='#bac7cb',fmt=MDP.round;
 async function build(p,all){
  const pages=[];let cv,c; const roomsCount=all.length>1?new Set(all.map(x=>x.u.room)).size:0; const totalPages=roomsCount+all.reduce((n,{r})=>n+1+Math.max(1,Math.ceil(r.parts.length/16))+Math.max(1,Math.ceil(r.hardware.length/16),Math.ceil(new Set(r.parts.filter(x=>x.edgeLen).map(x=>x.edgeCode||'بدون كود')).size/16)),0);
  function finish(){if(!cv)return;t(String(pages.length+1)+' / '+totalPages,W/2,566,10,'center',false,gray,80,'ltr');let src=cv.toDataURL('image/jpeg',.91).split(',')[1],binary=atob(src),bytes=new Uint8Array(binary.length);for(let j=0;j<binary.length;j++)bytes[j]=binary.charCodeAt(j);pages.push({bytes,width:cv.width,height:cv.height});cv.width=1;cv.height=1;cv=null}
  function t(s,x,y,size=11,align='right',bold=false,col=ink,max=780,dir='rtl'){c.font=(bold?'bold ':'')+size+'px "DejaVu Sans", Arial, "Noto Sans Arabic",sans-serif';c.textAlign=align;c.textBaseline='middle';c.direction=dir;c.fillStyle=col;let str=String(s??'—');while(str.length>1&&c.measureText(str).width>max)str=str.slice(0,-2)+'…';c.fillText(str,x,y)}
  function rect(x,y,w,h,fill=null,border=stroke){if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}if(border){c.lineWidth=.6;c.strokeStyle=border;c.strokeRect(x,y,w,h)}}
  function rule(x,y,w){rect(x,y,w,.7,stroke,null)}
  function page(title,subtitle,u=null){
   finish();cv=document.createElement('canvas');cv.width=Math.round(W*sc);cv.height=Math.round(H*sc);c=cv.getContext('2d');c.scale(sc,sc);rect(0,0,W,H,'white',null);
   rect(margin,margin,W-2*margin,61,null,stroke);rect(margin,margin,178,61,'#edf5f5',stroke);t('MODULAR',margin+89,43,17,'center',true,ink,160,'ltr');t('DESIGN PRO',margin+89,63,12,'center',true,accent,160,'ltr');
   t(title,W-margin-13,42,19,'right',true,ink,570);t(subtitle,W-margin-13,64,11,'right',false,gray,570);
   t('رقم الطلب: '+(p.order||'—'),W-margin,100,12,'right',true);t('الزبون: '+(p.client||'—'),W-margin-220,100,11,'right',false,ink,220);
   t(p.date||'',margin+1,100,11,'left',false,gray,150,'ltr');rule(margin,113,W-2*margin);
   if(u){t('الغرفة: '+(u.room||'—')+'   |   الكمية: '+u.qty,W-margin,129,11,'right',true);t([u.w,u.h,u.d].join(' × ')+' mm  (W × H × D)',margin,129,11,'left',true,ink,270,'ltr')}
   rule(margin,553,W-2*margin);t('للمراجعة قبل التصنيع · جميع الأبعاد بالملم',W-margin,566,9,'right',false,gray);t('Mohammad sadaldeen',margin,566,12,'left',true,accent,230,'ltr');
  }
  function drawPanel(items,x,y,w,h,title,opts){rect(x,y,w,h,'white',stroke);t(title,x+w-9,y+13,10,'right',true,gray);let d=document.createElement('canvas');d.width=Math.round((w-6)*sc);d.height=Math.round((h-25)*sc);MDPV.draw(d,items,opts);c.drawImage(d,x+3,y+22,w-6,h-25)}
  function rowTable(headers,rows,x,y,w,widths,rowHeight=21){let sum=widths.reduce((a,v)=>a+v,0);let xx=x+w;for(let i=0;i<headers.length;i++){let cw=w*widths[i]/sum;xx-=cw;rect(xx,y,cw,rowHeight,'#edf3f4',stroke);t(headers[i],xx+cw/2,y+rowHeight/2,10,'center',true,ink,cw-6)}y+=rowHeight;for(let row of rows){xx=x+w;row.forEach((val,i)=>{let cw=w*widths[i]/sum;xx-=cw;rect(xx,y,cw,rowHeight,'white',stroke);t(val,i===0?xx+cw-5:xx+cw/2,y+rowHeight/2,10,i===0?'right':'center',false,ink,cw-8,i===0?'rtl':'ltr')});y+=rowHeight}return y}
  if(all.length>1){
   const rooms=[...new Set(all.map(x=>x.u.room))];
   for(let room of rooms){const items=all.filter(x=>x.u.room===room);page(p.name,'ملخص الطلبية · '+(room||'بدون غرفة'));drawPanel(items,24,125,480,320,'منظور مجمّع',{view:'iso',project:true,angle:28});drawPanel(items,511,125,307,320,'المسقط العلوي',{view:'top',project:true});let y=454;t('عدد الوحدات: '+items.reduce((a,x)=>a+Number(x.u.qty),0)+'  |  قطع القص: '+items.reduce((a,x)=>a+x.r.count,0),818,y+10,12,'right',true);t(p.notes||'',818,y+36,11,'right',false,gray,790)}
  }
  for(let [idx,item] of all.entries()){
   let {u,r}=item,one=[item];page(u.name,p.name+'  ·  وحدة '+(idx+1),u);
   drawPanel(one,24,148,350,395,'مسقط أمامي · الأبعاد الداخلية',{view:'front',inside:true,wire:true});
   drawPanel(one,382,148,244,241,'منظور ثلاثي الأبعاد',{view:'iso',angle:30,wire:false});
   drawPanel(one,634,148,184,241,'مسقط جانبي',{view:'side',wire:true});
   drawPanel(one,382,397,244,146,'مسقط علوي',{view:'top',wire:true});
   rect(634,397,184,146,null,stroke);t('مواصفات الخامات',810,409,10,'right',true,accent);let y=425;
   for(let [k,n]of Object.entries({body:'هيكل',front:'واجهات',top:'سطح',back:'ظهر',metal:'حديد'})){let mat=u.materials[k];if(!mat)continue;rect(642,y-6,9,9,mat.color,stroke);t(n+'  '+(mat.code||'—')+' / '+(mat.edge||'—'),810,y,9,'right',false,ink,151);y+=20}
   const hdr=['القطعة','العدد','الطول','العرض','السماكة','رمز الخام','رمز الكنت','جهات الكنت'],widths=[2.6,.68,.85,.85,.8,1.45,1.3,1.3];
   const rows=r.parts.map(x=>[x.name+(x.manual?' *':''),x.count,x.L,x.A,x.t,x.material||'—',x.edgeCode||'—',x.edgeLabel]);
   for(let i=0;i<Math.max(1,rows.length);i+=16){page(u.name,p.name+'  ·  قائمة ألواح القص · '+(Math.floor(i/16)+1),u);rowTable(hdr,rows.slice(i,i+16),24,148,794,widths,22);t('مجموع قطع الوحدة: '+r.count+'  |  مساحة اللوح: '+fmt(r.area)+' m²  |  الكنت: '+fmt(r.edge)+' m',818,537,11,'right',true);if(rows.some(x=>x[0].endsWith('*')))t('* قياس معدل يدويًا',24,537,9,'left',false,gray)}
   let edgeTotals={};for(let x of r.parts.filter(x=>x.edgeLen)){let k=x.edgeCode||'بدون كود';edgeTotals[k]=(edgeTotals[k]||0)+x.edgeLen/1000}
   let ed=Object.entries(edgeTotals).map(([a,b])=>[a,fmt(b)]), hw=r.hardware.map(h=>[h.name,h.count,h.unit,h.code||'—']);
   for(let i=0;i<Math.max(1,Math.ceil(hw.length/16),Math.ceil(ed.length/16));i++){page(u.name,p.name+'  ·  الكنت والإكسسوارات',u);t('الكنت',412,151,12,'right',true);t('الإكسسوارات',818,151,12,'right',true);rowTable(['كود الكنت','متر'],ed.slice(i*16,i*16+16),24,164,388,[2,1],21);rowTable(['الصنف','الكمية','الوحدة','الكود'],hw.slice(i*16,i*16+16),420,164,398,[2.2,1,1,1.4],21);t('تقدير الكميات حسب القواعد الحالية؛ تُراجع الإكسسوارات والتوصيلات حسب نوع المورد.',818,536,10,'right',false,gray)}
  }
  finish();
  return assembleProjectPdf(pages);
 }
 return {build};
})();
