'use strict';
const MDPV=(()=>{
 const ink='#263c4b', dim='#476678', fmt=n=>String(MDP.round(n));
 const lines=(ctx,pts,fill,stroke=ink,lw=.8)=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}};
 const line=(c,a,b,stroke=dim,w=.7,dash=[])=>{c.beginPath();c.setLineDash(dash);c.strokeStyle=stroke;c.lineWidth=w;c.moveTo(...a);c.lineTo(...b);c.stroke();c.setLineDash([])};
 const txt=(c,s,x,y,size=12,align='center',fill=ink,white=false)=>{c.font=size+'px "DejaVu Sans", Arial, "Noto Sans Arabic",sans-serif';c.textAlign=align;c.textBaseline='middle';c.direction='ltr';if(white){let w=c.measureText(String(s)).width;c.fillStyle='#ffffffed';c.fillRect(x-(align==='center'?w/2:0)-2,y-size/2,w+4,size)}c.fillStyle=fill;c.fillText(String(s),x,y)};
 function shade(hex,f){let h=hex.replace('#','');return '#'+[0,2,4].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('')}
 function coords(b){let {x,y,z,w,d,h}=b;return [[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z],[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]]}
 function transform(p,u,project){if(!project)return p;let a=(Number(u.rotation)||0)*Math.PI/180;return [p[0]*Math.cos(a)-p[1]*Math.sin(a)+Number(u.x||0),p[0]*Math.sin(a)+p[1]*Math.cos(a)+Number(u.y||0),p[2]+Number(u.z||0)]}
 // Determine visibility over overlapping projected areas, not average depth:
 // tall doors must occlude every internal shelf.
 function orderFaces(faces){
  const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
  function intersect(a,b){let poly=a.slice();for(let i=0;i<b.length&&poly.length;i++){let A=b[i],B=b[(i+1)%b.length],out=[];for(let j=0;j<poly.length;j++){let P=poly[j],Q=poly[(j+1)%poly.length],p=cross(A,B,P),q=cross(A,B,Q),pi=p<=.000001,qi=q<=.000001;if(pi)out.push(P);if(pi!==qi){let t=p/(p-q);out.push([P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t])}}poly=out}return poly}
  function depthAt(f,p){let [a,b,c]=f.p,[z0,z1,z2]=f.depth,det=cross(a,b,c);if(Math.abs(det)<1e-8)return f.z;let v=((p[0]-a[0])*(c[1]-a[1])-(p[1]-a[1])*(c[0]-a[0]))/det,w=((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/det;return z0+v*(z1-z0)+w*(z2-z0)}
  for(let f of faces){f.bounds=[Math.min(...f.p.map(p=>p[0])),Math.max(...f.p.map(p=>p[0])),Math.min(...f.p.map(p=>p[1])),Math.max(...f.p.map(p=>p[1]))];f.next=[];f.in=0}
  for(let i=0;i<faces.length;i++)for(let j=i+1;j<faces.length;j++){let a=faces[i],b=faces[j],x=a.bounds,y=b.bounds;if(x[1]<=y[0]||y[1]<=x[0]||x[3]<=y[2]||y[3]<=x[2])continue;let ps=intersect(a.p,b.p);if(ps.length<3)continue;let area=0;for(let k=0;k<ps.length;k++){let l=ps[(k+1)%ps.length];area+=ps[k][0]*l[1]-l[0]*ps[k][1]}if(Math.abs(area)<.1)continue;let ctr=ps.reduce((s,p)=>[s[0]+p[0]/ps.length,s[1]+p[1]/ps.length],[0,0]),delta=depthAt(a,ctr)-depthAt(b,ctr);if(Math.abs(delta)<.01)continue;let far=delta<0?a:b,near=delta<0?b:a;far.next.push(near);near.in++}
  let left=faces.slice().sort((a,b)=>a.z-b.z),out=[];while(left.length){let i=left.findIndex(f=>f.in===0);if(i<0)i=0;let f=left.splice(i,1)[0];out.push(f);for(let n of f.next)n.in--}return out;
 }
 function draw(c,items,opts={}){
  const ctx=c.getContext('2d'),W=c.width,H=c.height;ctx.clearRect(0,0,W,H);ctx.fillStyle=opts.background||'#fff';ctx.fillRect(0,0,W,H);
  const view=opts.view||'iso',multi=!!opts.project,inside=!!opts.inside,wire=!!opts.wire,scaleFont=Math.max(.6,Math.min(2,W/560)),f=12*scaleFont;
  const valid=items.filter(i=>i.r.boxes.length||i.r.cells.length);
  if(!valid.length){txt(ctx,'راجع الأبعاد والتقسيمات',W/2,H/2,15*scaleFont);return}
  if(view==='iso'){
   let a=(Number(opts.angle??30))*Math.PI/180,e=.50,ce=Math.sqrt(1-e*e);
   const project=p=>{let xx=p[0]*Math.cos(a)-p[1]*Math.sin(a),yy=p[0]*Math.sin(a)+p[1]*Math.cos(a);return [xx,-yy*e-p[2]*ce,-yy*ce+p[2]*e]};
   const all=[],drawables=[];for(let {u,r} of valid){for(let b of r.boxes){if(inside&&b.tag==='front')continue;const vs=coords(b).map(p=>project(transform(p,u,multi)));all.push(...vs);drawables.push({b,vs,u})}}
   if(!all.length)return;const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),s=Math.min((W-44*scaleFont)/(x1-x0||1),(H-44*scaleFont)/(y1-y0||1))*(opts.zoom||1),map=p=>[(p[0]-(x0+x1)/2)*s+W/2,(p[1]-(y0+y1)/2)*s+H/2],faces=[];
   const faceDefs=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],tones=[.75,1.12,1,.85,.82,.92];
   for(let {b,vs,u} of drawables){faceDefs.forEach((ids,i)=>{let p=ids.map(j=>vs[j]),v=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0]);if(v>=-1e-7)return;faces.push({p:p.map(map),depth:p.map(q=>q[2]),z:p.reduce((sum,q)=>sum+q[2],0)/4,fill:wire?'#fff':shade(b.color,tones[i]),b,i,u})});}
   for(let face of orderFaces(faces)){
    const {p,b,i}=face;lines(ctx,p,face.fill,wire?'#263745':'#53616b',.65*scaleFont);
    if(!wire&&b.grain==='wood'&&i===1){ctx.save();ctx.beginPath();p.forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q));ctx.clip();for(let t=0;t<1;t+=.07){let lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];line(ctx,lerp(p[0],p[3],t),lerp(p[1],p[2],t),'#523a2226',.5)}ctx.restore()}
    if(i===2&&b.tag==='front'){
     const at=(x,z)=>map(project(transform([b.x+b.w*x,b.y-.5,b.z+b.h*z],face.u,multi)));
     if(b.handle==='handle'){let hx=b.drawer?.5:b.handleSide==='right'?.9:.1,hy=b.drawer?.5:(b.h>1100?.50:.82);if(b.drawer)line(ctx,at(.36,hy),at(.64,hy),'#48545b',2.4*scaleFont);else line(ctx,at(hx,Math.max(.1,hy-.06)),at(hx,Math.min(.94,hy+.06)),'#48545b',2.4*scaleFont)}
     if(b.lock){let q=at(.15,.78);ctx.fillStyle='#364b54';ctx.beginPath();ctx.arc(q[0],q[1],2*scaleFont,0,2*Math.PI);ctx.fill()}
     if(b.vent)for(let k=0;k<3;k++)line(ctx,at(.13,.13+k*.035),at(.87,.13+k*.035),'#687984',.8*scaleFont)
    }
   }
   for(let {u,r} of valid)for(let h of r.holeList){let ps=[[h.x,h.y,r.shape.H+.1],[h.x+h.w,h.y,r.shape.H+.1],[h.x+h.w,h.y+h.d,r.shape.H+.1],[h.x,h.y+h.d,r.shape.H+.1]].map(p=>map(project(transform(p,u,multi))));lines(ctx,ps,'#5c6468',ink,.7)}
   return;
  }
  if(view==='top'){
   const corners=[];for(let {u,r} of valid){let {W:w,D:d}=r.shape;let l=Number(u.overL)||0,rr=Number(u.overR)||0,f=Number(u.overF)||0,b=Number(u.overB)||0;let p=[[-l,-f,0],[w+rr,-f,0],[w+rr,d+b,0],[-l,d+b,0]].map(q=>transform(q,u,multi));corners.push({u,r,p})}
   const all=corners.flatMap(o=>o.p),a=Math.min(...all.map(p=>p[0])),b=Math.max(...all.map(p=>p[0])),d=Math.min(...all.map(p=>p[1])),e=Math.max(...all.map(p=>p[1])),s=Math.min((W-90*scaleFont)/(b-a||1),(H-80*scaleFont)/(e-d||1)),map=p=>[W/2+(p[0]-(a+b)/2)*s,H/2+(p[1]-(d+e)/2)*s];
   for(let o of corners){let p=o.p.map(map);lines(ctx,p,wire?'#fff':'#e8e9e4',ink,1);let center=map(o.p.reduce((acc,q)=>[acc[0]+q[0]/4,acc[1]+q[1]/4,0],[0,0,0]));txt(ctx,multi?o.u.name:fmt(o.r.shape.W)+' × '+fmt(o.r.shape.D),...center,f);for(let h of o.r.holeList)lines(ctx,[[h.x,h.y,0],[h.x+h.w,h.y,0],[h.x+h.w,h.y+h.d,0],[h.x,h.y+h.d,0]].map(q=>map(transform(q,o.u,multi))),'#a5b0b4',ink)}
   const p=map([a,e]),q=map([b,e]);dh(ctx,p,q,18*scaleFont,fmt(b-a),f);dv(ctx,map([a,d]),p,-22*scaleFont,fmt(e-d),f);return;
  }
  const {u,r}=valid[0],side=view==='side',sw=side?r.shape.D:r.shape.W,sh=r.shape.H,extra=side?Math.max(0,+u.overF||0,+u.overB||0,+u.face||0):Math.max(0,+u.overL||0,+u.overR||0),s=Math.min((W-105*scaleFont)/(sw+2*extra),(H-80*scaleFont)/sh),ox=W/2-sw*s/2,oy=H/2+sh*s/2,map=(x,z)=>[ox+x*s,oy-z*s];
  for(let b of [...r.boxes].sort((a,b)=>side?a.x-b.x:b.y-a.y)){if(b.tag==='front'&&inside&&!side)continue;let x=side?b.y:b.x,w=side?b.d:b.w,[xx,yy]=map(x,b.z+b.h);let fill=b.tag==='back'?'#f6f7f7':b.tag==='front'?'#e5e6e3':'#e4e9eb';if(b.tag==='shelf'||b.tag==='panel'||b.tag==='top')fill='#d8dfe1';ctx.fillStyle=wire?'#fff':fill;ctx.fillRect(xx,yy,w*s,b.h*s);ctx.strokeStyle=ink;ctx.lineWidth=.7*scaleFont;ctx.strokeRect(xx,yy,w*s,b.h*s)}
  if(!side&&inside){
   for(let cell of r.cells){let {x,z,w,h}=cell;if(cell.gaps){let zz=cell.realZ;for(let hh of cell.gaps){let [cx,cy]=map((cell.realX??x)+(cell.realW??w)/2,zz+hh/2);if(hh*s>f*1.7){txt(ctx,fmt(cell.realW??w),cx,cy,f,'center',dim,true);if(w*s>f*4){let p=map(x+w-16/s,zz+hh/2);ctx.save();ctx.translate(...p);ctx.rotate(-Math.PI/2);txt(ctx,fmt(hh),0,0,f*.86,'center',dim,true);ctx.restore()}}zz+=hh+Number(u.t)}}
    else if(w*s>f*2&&h*s>f*2){let q=map(x+w/2,z+h/2);txt(ctx,fmt(w)+'×'+fmt(h),...q,f*.85,'center',dim,true)}
    if(cell.kind==='doors'||(cell.kind==='hanging'&&cell.doors)){let p1=map(x,z),p2=map(x+w,z+h),p3=map(x,z+h),p4=map(x+w,z);line(ctx,p1,p2,'#aebbc2',.7,[4,4]);line(ctx,p3,p4,'#aebbc2',.7,[4,4]);}
   }
  }else if(!side){for(let b of r.boxes.filter(b=>b.tag==='front')){let x=b.drawer?b.x+b.w/2:b.x+b.w*(b.handleSide==='right'?.9:.1),z=b.z+b.h*(b.drawer?.5:b.h>1100?.5:.82);if(b.handle==='handle'){if(b.drawer)line(ctx,map(x-b.w*.13,z),map(x+b.w*.13,z),ink,2);else line(ctx,map(x,z-b.h*.04),map(x,z+b.h*.04),ink,2)}}}
  dh(ctx,map(0,0),map(sw,0),20*scaleFont,fmt(sw),f);dv(ctx,map(0,sh),map(0,0),-23*scaleFont,fmt(sh),f);
  if(!side&&r.shape.base>0&&r.shape.base*s>6)dv(ctx,map(sw,r.shape.base),map(sw,0),15*scaleFont,fmt(r.shape.base),f*.85);
  if(!side)txt(ctx,'D '+fmt(r.shape.D),ox+sw*s+12*scaleFont,oy-sh*s-9*scaleFont,f*.9);
 }
 function dh(c,p,q,off,s,f){let y=p[1]+off;line(c,p,[p[0],y+4]);line(c,q,[q[0],y+4]);line(c,[p[0],y],[q[0],y]);line(c,[p[0]-3,y+3],[p[0]+3,y-3]);line(c,[q[0]-3,y+3],[q[0]+3,y-3]);txt(c,s,(p[0]+q[0])/2,y-7,f,'center',dim,true)}
 function dv(c,p,q,off,s,f){let x=p[0]+off;line(c,p,[x-4,p[1]]);line(c,q,[x-4,q[1]]);line(c,[x,p[1]],[x,q[1]]);line(c,[x-3,p[1]+3],[x+3,p[1]-3]);line(c,[x-3,q[1]+3],[x+3,q[1]-3]);c.save();c.translate(x-7,(p[1]+q[1])/2);c.rotate(-Math.PI/2);txt(c,s,0,0,f,'center',dim,true);c.restore()}
 return {draw};
})();
