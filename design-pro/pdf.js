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
    obj(pageId,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+imageId+' 0 R >> >> /Contents '+streamId+' 0 R >>');
    obj(imageId,['<< /Type /XObject /Subtype /Image /Width '+pic.width+' /Height '+pic.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+pic.bytes.length+' >>\nstream\n',pic.bytes,'\nendstream']);
    const content='q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';
    obj(streamId,'<< /Length '+encoder.encode(content).length+' >>\nstream\n'+content+'endstream');
  });
  const xref=length;
  push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for(let i=1;i<offsets.length;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
  push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'});
}
function pdfSvgImage(markup){
  return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup.replace('<svg ','<svg width="480" height="340" ').replaceAll('font-size="12"','font-size="15"').replaceAll('font-size="11"','font-size="14"'));});
}
async function buildProjectPdf(s,r){
  const W=595,H=842,margin=35,inner=W-margin*2,bodyLimit=755,scale=2.5;
  const navy='#122c42',blue='#176d90',gray='#58717e',light='#e6eff3',ink='#183346';
  const pages=[];let ctx,cv,y=0;
  const date=new Date().toLocaleDateString('en-GB');
  const name=s.name.trim()||titles[s.type];
  const titleText=(str,x,yy,size=12,color=ink,weight='normal',align='right',dir='rtl')=>{
    ctx.font=weight+' '+size+'px Arial, -apple-system, sans-serif';ctx.fillStyle=color;ctx.textAlign=align;ctx.direction=dir;ctx.textBaseline='middle';ctx.fillText(String(str),x,yy);
  };
  const box=(x,yy,w,h,fill='#fff',border=null)=>{
    if(fill){ctx.fillStyle=fill;ctx.fillRect(x,yy,w,h)}
    if(border){ctx.strokeStyle=border;ctx.lineWidth=.65;ctx.strokeRect(x+.325,yy+.325,w-.65,h-.65)}
  };
  const rule=(x1,y1,x2,y2,color=light)=>{ctx.strokeStyle=color;ctx.lineWidth=.75;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()};
  function fit(text,max,size=12,weight='normal'){
    ctx.font=weight+' '+size+'px Arial, -apple-system, sans-serif';
    const chars=Array.from(String(text??'—'));if(ctx.measureText(chars.join('')).width<=max)return chars.join('');
    while(chars.length&&ctx.measureText(chars.join('')+'…').width>max)chars.pop();return chars.join('')+'…';
  }
  function makePage(section){
    cv=document.createElement('canvas');cv.width=Math.round(W*scale);cv.height=Math.round(H*scale);ctx=cv.getContext('2d',{alpha:false});ctx.scale(cv.width/W,cv.height/H);box(0,0,W,H,'#fff');
    box(0,0,W,70,navy);box(0,70,W,4,blue);
    titleText('MODULAR DESIGN PRO',margin,28,18,'#fff','bold','left','ltr');
    titleText('FURNITURE MANUFACTURING',margin,49,9,'#acc8d9','normal','left','ltr');
    titleText(section,W-margin,35,12,'#fff','bold');
    titleText(date,W-margin,53,10,'#acc8d9','normal','right','ltr');
    y=96;pages.push({canvas:cv});
  }
  function section(label){
    if(y+30>bodyLimit)makePage('قائمة التصنيع — تكملة');
    titleText(label,W-margin,y+8,13,navy,'bold');y+=21;
    rule(margin,y,W-margin,y,blue);y+=7;
  }
  function table(headers,rows,widths,directions){
    const rowH=23,headH=24;
    function header(){
      box(margin,y,inner,headH,'#e8f1f6');let edge=W-margin;
      headers.forEach((h,i)=>{const w=widths[i];titleText(fit(h,w-8,10,'bold'),i===0?edge-6:edge-w/2,y+headH/2,10,navy,'bold',i===0?'right':'center',directions[i]||'rtl');edge-=w});
      y+=headH;
    }
    if(y+headH+rowH>bodyLimit)makePage('قائمة التصنيع — تكملة');
    header();
    rows.forEach((row,j)=>{
      if(y+rowH>bodyLimit){makePage('قائمة التصنيع — تكملة');header()}
      box(margin,y,inner,rowH,j%2===0?'#f9fbfc':'#ffffff');
      let edge=W-margin;row.forEach((value,i)=>{
        const w=widths[i],size=10.5;
        titleText(fit(value,w-10,size,i===0?'bold':'normal'),i===0?edge-6:edge-w/2,y+rowH/2,size,ink,i===0?'bold':'normal',i===0?'right':'center',directions[i]||'rtl');
        edge-=w;
      });
      rule(margin,y+rowH,W-margin,y+rowH);y+=rowH;
    });y+=14;
  }
  makePage('مخطط المشروع');
  titleText(fit(name,inner,22,'bold'),W-margin,y,22,navy,'bold');y+=26;
  titleText(titles[s.type],W-margin,y,11,gray);y+=24;
  const half=(inner-12)/2;
  const info=[
    ['رقم الطلب',s.order||'—','الزبون',s.client||'—'],
    ['الكمية',s.quantity,'لون / رقم الخشب',s.material||'—'],
    ['سماكة اللوح',fmt(s.thickness)+' mm','لون / رقم الكنت',s.edgeCode||'—'],
    ['الأبعاد الخارجية',fmt(s.width)+' × '+fmt(s.height)+' × '+fmt(s.depth)+' mm','نوع التصنيع',r.sample?'قالب العينة التجريبي':'قالب عام']
  ];
  for(const row of info){
    for(let i=0;i<2;i++){
      const x=i===0?W-margin-half:margin;
      box(x,y,half,36,'#f3f7f9');
      titleText(row[i*2],x+half-8,y+10,9,gray);
      const val=String(row[i*2+1]);
      titleText(fit(val,half-16,12,'bold'),x+half-8,y+25,12,ink,'bold','right',/^[-+\d. ×mm]+$/.test(val)?'ltr':'rtl');
    }
    y+=40;
  }
  y+=10;
  const views=[['iso','منظور ثلاثي الأبعاد'],['front','المسقط الأمامي'],['side','المسقط الجانبي'],['top','المسقط العلوي']];
  const drawings=await Promise.all(views.map(([v])=>pdfSvgImage(drawing(s,r,v,v==='front'))));
  const panelW=half,panelH=173;
  for(let i=0;i<views.length;i++){
    const row=Math.floor(i/2),col=i%2,xx=col===0?W-margin-panelW:margin,yy=y+row*(panelH+10);
    box(xx,yy,panelW,panelH,'#fff','#ccdce4');
    titleText(views[i][1],xx+panelW-9,yy+13,10,navy,'bold');
    const im=drawings[i],maxW=panelW-4,maxH=panelH-27,ratio=Math.min(maxW/im.width,maxH/im.height),iw=im.width*ratio,ih=im.height*ratio;
    ctx.drawImage(im,xx+(panelW-iw)/2,yy+23+(maxH-ih)/2,iw,ih);
  }
  y+=2*(panelH+10)+2;
  const statW=(inner-16)/3;
  for(const [i,[label,val]] of [['عدد القطع',r.count],['مساحة الألواح (م²)',fmt(r.area)],['الكنت (م)',fmt(r.edge)]].entries()){
    const x=W-margin-statW-i*(statW+8);box(x,y,statW,42,'#edf5f7');
    titleText(label,x+statW-9,y+12,9,gray);titleText(val,x+statW-9,y+30,17,blue,'bold','right','ltr');
  }
  y+=51;
  if(s.notes)titleText('ملاحظات: '+fit(s.notes,inner-55,10),W-margin,y,10,gray);
  makePage('قائمة التصنيع');
  titleText(fit(name,inner,18,'bold'),W-margin,y,18,navy,'bold');y+=27;
  titleText(fmt(s.width)+' × '+fmt(s.height)+' × '+fmt(s.depth)+' mm',W-margin,y,11,gray,'normal','right','ltr');y+=26;
  section('جدول القص — القياسات بالملم');
  table(['اسم القطعة','الطول','العرض','السمك','العدد','الكنت'],r.p.map(p=>[p.name,fmt(p.L),fmt(p.A),fmt(p.t),p.count,edges[p.edge]]),[157,70,70,65,55,108],['rtl','ltr','ltr','ltr','ltr','rtl']);
  if(r.hardware.length){section('الإكسسوارات');table(['الإكسسوار','الكمية','الوحدة'],r.hardware.map(p=>[p.name,p.count,p.unit]),[inner-185,95,90],['rtl','ltr','rtl'])}
  const eRows=r.p.filter(p=>p.edgeLen).map(p=>[p.name,edges[p.edge],fmt(p.edgeLen/1000)]);
  if(eRows.length){section('الكنت — الأطوال الصافية بالمتر');eRows.push(['الإجمالي',s.edgeCode||'—',fmt(r.edge)]);table(['القطعة','التلبيس','الطول (م)'],eRows,[inner-190,115,75],['rtl','rtl','ltr'])}
  if(s.notes){
    if(y+24>bodyLimit)makePage('قائمة التصنيع — تكملة');
    titleText('ملاحظات',W-margin,y,11,navy,'bold');y+=18;
    let line='';for(const word of s.notes.split(/\s+/)){
      if(ctx.measureText((line+' '+word).trim()).width>inner-2&&line){if(y+15>bodyLimit)makePage('قائمة التصنيع — تكملة');titleText(line,W-margin,y,11,gray);y+=15;line=word;}else line=(line+' '+word).trim();
    }if(line){if(y+15>bodyLimit)makePage('قائمة التصنيع — تكملة');titleText(fit(line,inner,11),W-margin,y,11,gray)}
  }
  // Add consistent footer after the page count is known.
  const images=[];
  for(let i=0;i<pages.length;i++){
    cv=pages[i].canvas;ctx=cv.getContext('2d',{alpha:false});
    rule(margin,775,W-margin,775,'#9ab3c0');
    titleText('مسودة تصنيع — تُراجع القياسات والخصومات قبل القص.',W-margin,791,9,gray);
    titleText('Mohammad sadaldeen',margin,806,13,navy,'italic','left','ltr');
    titleText('التوقيع',W-margin,806,10,gray);
    titleText((i+1)+' / '+pages.length,W/2,827,9,gray,'normal','center','ltr');
    const jpg=cv.toDataURL('image/jpeg',.94).split(',')[1],binary=atob(jpg),bytes=new Uint8Array(binary.length);
    for(let j=0;j<binary.length;j++)bytes[j]=binary.charCodeAt(j);
    images.push({bytes,width:cv.width,height:cv.height});
  }
  return assembleProjectPdf(images);
}
let pdfBusy=false;
async function downloadProjectPdf(saved=false){
  if(pdfBusy||!current||current.r.error)return;
  pdfBusy=true;const button=$('saveBtn'),exportButton=$('pdfBtn'),old=button.textContent;
  button.disabled=exportButton.disabled=true;button.textContent='جاري إنشاء PDF…';
  const s={...current.s},r=current.r;
  try{
    const pdf=await buildProjectPdf(s,r),filename=(s.name.trim()||titles[s.type]).replace(/[/\\:*?"<>|]/g,'_')+'.pdf';
    const url=URL.createObjectURL(pdf),a=document.createElement('a');
    a.href=url;a.download=filename;a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    toast(saved?'تم حفظ المشروع وإنشاء ملف PDF':'تم إنشاء ملف PDF');
  }catch(e){console.error('PDF generation failed',e);toast('تعذر إنشاء PDF مباشرة. سيتم فتح نسخة الطباعة.');printProject()}
  finally{pdfBusy=false;button.textContent=old;render()}
}
