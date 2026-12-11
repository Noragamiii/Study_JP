/* Sổ luyện N3 — v20: Linh thú 言霊 (ことだま)
   Dàn nhân vật tự thiết kế cho sổ, vẽ bằng SVG theo kiểu "bánh mochi": thân tròn, mắt to, má hồng.
   Mỗi tên là một từ tiếng Nhật thật để học luôn. Không dùng hình hay dữ liệu của trò chơi nào khác. */
(function(){
"use strict";
const L={}; let UID=0;
const f=n=>Math.round(n*10)/10;
function hx(c){ c=String(c).replace("#",""); if(c.length===3) c=c.split("").map(x=>x+x).join(""); return [0,2,4].map(i=>parseInt(c.substr(i,2),16)) }
function mix(a,b,t){ const A=hx(a),B=hx(b); return "#"+A.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(B[i]-v)*t))).toString(16).padStart(2,"0")).join("") }
const dk=(c,t)=>mix(c,"#2b1a3a",t==null?.5:t), lt=(c,t)=>mix(c,"#ffffff",t==null?.55:t);
L.mix=mix; L.dk=dk; L.lt=lt;
const INK="#2a1f3d";
const E=(cx,cy,rx,ry,fill,st,x)=>`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${st?` stroke="${st}" stroke-width="2"`:""}${x||""}/>`;
const C=(cx,cy,r,fill,st,x)=>`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}"${st?` stroke="${st}" stroke-width="2"`:""}${x||""}/>`;
const Pa=(d,fill,st,x,w)=>`<path d="${d}" fill="${fill||"none"}"${st?` stroke="${st}" stroke-width="${w||2}" stroke-linejoin="round" stroke-linecap="round"`:""}${x||""}/>`;
const rot=(a,x,y)=>` transform="rotate(${f(a)} ${f(x)} ${f(y)})"`;
const op=o=>` opacity="${o}"`;
const mir=s=>s+`<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;
function leafP(x0,y0,x1,y1,w){ const mx=(x0+x1)/2,my=(y0+y1)/2, dx=x1-x0,dy=y1-y0, l=Math.hypot(dx,dy)||1, nx=-dy/l*w, ny=dx/l*w;
  return `M${f(x0)},${f(y0)}Q${f(mx+nx)},${f(my+ny)} ${f(x1)},${f(y1)}Q${f(mx-nx)},${f(my-ny)} ${f(x0)},${f(y0)}Z` }
function flameP(x,yb,h,w){ return `M${f(x)},${f(yb-h)}C${f(x+w*.18)},${f(yb-h*.55)} ${f(x+w*.6)},${f(yb-h*.5)} ${f(x+w*.5)},${f(yb-h*.18)}C${f(x+w*.45)},${f(yb+h*.06)} ${f(x-w*.45)},${f(yb+h*.06)} ${f(x-w*.5)},${f(yb-h*.18)}C${f(x-w*.6)},${f(yb-h*.5)} ${f(x-w*.18)},${f(yb-h*.55)} ${f(x)},${f(yb-h)}Z` }
function flame(x,yb,h,w,o,i,x2){ return Pa(flameP(x,yb,h,w),o,dk(o,.35),x2,1.6)+Pa(flameP(x,yb-h*.04,h*.58,w*.55),i,null,x2) }
function boltP(x,y,s){ const p=[[1,-10],[6,-10],[2,-2.5],[7,-2.5],[-3,11],[-.5,1.5],[-5.5,1.5]]; return "M"+p.map(q=>f(x+q[0]*s)+","+f(y+q[1]*s)).join("L")+"Z" }
function spark(x,y,r,c,x2){ return Pa(`M${f(x)},${f(y-r)}Q${f(x)},${f(y)} ${f(x+r)},${f(y)}Q${f(x)},${f(y)} ${f(x)},${f(y+r)}Q${f(x)},${f(y)} ${f(x-r)},${f(y)}Q${f(x)},${f(y)} ${f(x)},${f(y-r)}Z`,c,null,x2) }
function flower(x,y,r,c,mid){ let s=""; for(let i=0;i<5;i++){ const a=i*72*Math.PI/180-Math.PI/2; s+=C(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.5,c,dk(c,.25),' stroke-width="0.8"') } return s+C(x,y,r*.32,mid||"#ffe066") }
function floret(x,y,r,c){ let s=""; for(let i=0;i<4;i++){ const a=(i*90+45)*Math.PI/180; s+=E(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.48,r*.48,c,dk(c,.2),' stroke-width="0.7"') } return s+C(x,y,r*.18,lt(c,.6)) }
function curl(x,y,r,c){ return C(x,y,r,c,dk(c,.3),' stroke-width="1.4"')+Pa(`M${f(x+r*.55)},${f(y)}A${f(r*.55)},${f(r*.55)} 0 1 0 ${f(x)},${f(y+r*.55)}A${f(r*.3)},${f(r*.3)} 0 1 0 ${f(x+r*.05)},${f(y-r*.05)}`,"none",dk(c,.35),"",1.3) }
function puff(x,y,r,c,st){ return C(x-r*.7,y+r*.15,r*.62,c,st,' stroke-width="1.4"')+C(x+r*.7,y+r*.15,r*.62,c,st,' stroke-width="1.4"')+C(x,y-r*.2,r*.8,c,st,' stroke-width="1.4"')+E(x,y+r*.4,r*1.2,r*.42,c) }
function blobP(cx,cy,rx,ry,rb,k2){ const k=.56; k2=k2||.8;
  return `M${f(cx-rx)},${f(cy)}C${f(cx-rx)},${f(cy-k*ry)} ${f(cx-k*rx)},${f(cy-ry)} ${f(cx)},${f(cy-ry)}C${f(cx+k*rx)},${f(cy-ry)} ${f(cx+rx)},${f(cy-k*ry)} ${f(cx+rx)},${f(cy)}C${f(cx+rx)},${f(cy+k2*rb)} ${f(cx+k2*rx)},${f(cy+rb)} ${f(cx)},${f(cy+rb)}C${f(cx-k2*rx)},${f(cy+rb)} ${f(cx-rx)},${f(cy+k2*rb)} ${f(cx-rx)},${f(cy)}Z` }

const GEO={
  1:{cx:50,cy:66,rx:25,ry:23,rb:18,ey:64,sep:9.6,er:4.7,my:70.6,bly:69.2,bls:17.4,bel:null},
  2:{cx:50,cy:60,rx:26,ry:28,rb:25,ey:55.5,sep:10.4,er:5,my:62.2,bly:61,bls:18.4,bel:[50,74.5,14,9.5]},
  3:{cx:50,cy:57,rx:29,ry:31,rb:28,ey:50.5,sep:11.4,er:5.3,my:57.8,bly:56.5,bls:20.4,bel:[50,72.5,17,12]}};
Object.values(GEO).forEach(g=>{ g.top=g.cy-g.ry; g.bot=g.cy+g.rb });

/* ---------- các phần dùng chung ---------- */
function body(G,P,o){ o=o||{}; const d=o.d||blobP(G.cx,G.cy,G.rx,G.ry,G.rb,o.k2);
  return `<path class="lt-bd" d="${d}" fill="url(#gb${P.u})" stroke="${P.o}" stroke-width="2.3" stroke-linejoin="round"/>`
    +(G.bel&&!o.nobel?E(G.bel[0],G.bel[1],G.bel[2],G.bel[3],P.c||P.l,null,op(.95)):"")
    +E(G.cx-G.rx*.48,G.top+G.ry*.36,G.rx*.2,G.ry*.12,"#fff",null,op(.5)+rot(-32,G.cx-G.rx*.48,G.top+G.ry*.36)) }
function feet(G,P,sep){ sep=sep||G.rx*.42; return [-1,1].map(d=>E(G.cx+d*sep,G.bot-1.2,6.4,3.8,dk(P.b,.08),P.o)).join("") }
function arms(G,P,dy){ const y=G.cy+(dy==null?G.rb*.35:dy); return [-1,1].map(d=>E(G.cx+d*(G.rx-1.5),y,4.6,6.2,`url(#gb${P.u})`,P.o,rot(-d*28,G.cx+d*(G.rx-1.5),y))).join("") }
function eyes(G,P,st){ const {cx,ey,sep,er}=G; let s="";
  for(const x of [cx-sep,cx+sep]){
    if(st==="happy") s+=Pa(`M${f(x-er)},${f(ey+1.5)}Q${f(x)},${f(ey-er*1.4)} ${f(x+er)},${f(ey+1.5)}`,"none",INK,"",2.4);
    else if(st==="sleep") s+=Pa(`M${f(x-er)},${f(ey-.5)}Q${f(x)},${f(ey+er*1.15)} ${f(x+er)},${f(ey-.5)}`,"none",INK,"",2.4);
    else if(st==="hurt"){ const d=x<cx?1:-1; s+=Pa(`M${f(x-er*d)},${f(ey-er*.8)}L${f(x+er*.7*d)},${f(ey)}L${f(x-er*d)},${f(ey+er*.8)}`,"none",INK,"",2.4) }
    else if(st==="ko") s+=Pa(`M${f(x-er*.8)},${f(ey-er*.8)}L${f(x+er*.8)},${f(ey+er*.8)}M${f(x+er*.8)},${f(ey-er*.8)}L${f(x-er*.8)},${f(ey+er*.8)}`,"none",INK,"",2.2);
    else s+=`<g class="lt-eye">${E(x,ey,er,er*1.2,INK)}${E(x,ey+er*.52,er*.74,er*.5,P.e,null,op(.92))}${C(x-er*.32,ey-er*.42,er*.44,"#fff")}${C(x+er*.38,ey+er*.4,er*.19,"#fff")}</g>`;
  } return s }
function blush(G){ return [-1,1].map(d=>E(G.cx+d*G.bls,G.bly,4.2,2.5,"#ff7f9f",null,op(.55))).join("") }
function mouth(G,P,t){ const x=G.cx, y=G.my;
  if(t==="w") return Pa(`M${f(x-4.2)},${f(y-.6)}Q${f(x-2.1)},${f(y+2.4)} ${x},${f(y-.4)}Q${f(x+2.1)},${f(y+2.4)} ${f(x+4.2)},${f(y-.6)}`,"none",INK,"",1.6);
  if(t==="o") return Pa(`M${f(x-3.4)},${f(y-.8)}Q${x},${f(y+5.6)} ${f(x+3.4)},${f(y-.8)}Z`,"#d6456a",INK,"",1.4)+E(x,y+2.4,1.9,1.2,"#ff9db0");
  if(t==="beak") return E(x,y+.2,4.4,2.5,P.a2||"#ffd166",dk(P.a2||"#ffd166",.4),' stroke-width="1.4"')+Pa(`M${f(x-3.4)},${f(y+.2)}L${f(x+3.4)},${f(y+.2)}`,"none",dk(P.a2||"#ffd166",.45),"",1);
  if(t==="bird") return Pa(`M${f(x-3.2)},${f(y-1.6)}L${f(x+3.2)},${f(y-1.6)}L${x},${f(y+2.8)}Z`,P.a2||"#ffb24d",dk(P.a2||"#ffb24d",.4),"",1.4);
  if(t==="tongue") return Pa(`M${f(x-3.6)},${f(y-.8)}Q${x},${f(y+3)} ${f(x+3.6)},${f(y-.8)}`,"none",INK,"",1.6)+Pa(`M${f(x-1.6)},${f(y+.9)}Q${f(x)},${f(y+6)} ${f(x+1.9)},${f(y+.9)}`,"#ff7f96",dk("#ff7f96",.4),"",1.1);
  return Pa(`M${f(x-2.8)},${f(y-.4)}Q${x},${f(y+2.6)} ${f(x+2.8)},${f(y-.4)}`,"none",INK,"",1.6) }
function face(G,P,o){ o=o||{}; return (o.pre||"")+eyes(G,P,o.mood||o.eye)+blush(G)+mouth(G,P,o.mood==="ko"?"s":o.m) }

/* ---------- từng dòng linh thú ---------- */
const ART={};
/* 1. Thỏ lá: 双葉 → 若葉 → 木霊 */
ART.bun=(v,P,G,o)=>{ let back="",top="",fr="";
  if(v===1){ back=mir(E(40.5,37,5.6,11,`url(#gb${P.u})`,P.o,rot(-16,40.5,37))+E(40.5,38,2.6,7,P.a2,null,rot(-16,40.5,38)+op(.85)));
    top=Pa("M50,44Q49.4,38.5 50,33.5","none",dk(P.a,.3),"",2)+Pa(leafP(50,34,40.5,29,4.6),P.a,dk(P.a,.45),"",1.6)+Pa(leafP(50,34,60,27.5,4.8),P.a,dk(P.a,.45),"",1.6) }
  else { const L3=v===3; const tip=L3?[27,2]:[31,6], b=L3?[43,29]:[44,34];
    if(L3) back+=mir(Pa("M43,28Q38,16 33,10M37.5,18Q32,15.5 27.5,17.5","none","#8b5a3c","",3)+flower(33,9.5,4.6,P.a2)+flower(27,17.5,3.8,P.a2));
    back+=mir(Pa(leafP(b[0],b[1],tip[0],tip[1],L3?9:8),`url(#ga${P.u})`,dk(P.a,.45),"",1.8)+Pa(`M${b[0]},${b[1]}L${f((b[0]+tip[0])/2+1)},${f((b[1]+tip[1])/2)}`,"none",dk(P.a,.35),"",1.2));
    back+=Pa(leafP(G.cx+G.rx-4,G.bot-10,G.cx+G.rx+9,G.bot-17,4),P.a,dk(P.a,.45),"",1.6);
    top=flower(L3?39:61,L3?G.top+3:G.top+2.5,L3?3.4:3.6,P.a2);
    if(L3){ fr=""; for(const a of [-62,-31,0,31,62]){ const r=a*Math.PI/180, x=50+Math.sin(r)*13, y=64+Math.abs(Math.sin(r))*-2; fr+=Pa(leafP(x,y,x+Math.sin(r)*8,y+9-Math.abs(Math.sin(r))*2,3.6),P.a,dk(P.a,.45),"",1.4) }
      fr+=[[14,30],[86,26],[12,62],[88,60],[22,14]].map(([x,y],i)=>C(x,y,2.4-i%2*.8,"#f6ffb5",null,` class="lt-tw" style="animation-delay:${i*.4}s"`)).join("") } }
  return back+body(G,P)+(v>1?arms(G,P):"")+feet(G,P)+face(G,P,o)+top+fr };
/* 2. Cáo lửa: 火の粉 → 狐火 → 焔 */
ART.fox=(v,P,G,o)=>{ let back="",top="",fr="";
  const earL=v===1?"M29,52Q27,30 34.5,24Q42,31 45,43Z":v===2?"M28,44Q25,18 34,11Q43,20 46,34Z":"M27,40Q22,12 32,4Q43,13 46,30Z";
  const inL=v===1?"M32,46Q31.5,33 35,29Q39.5,34 41.5,41Z":v===2?"M31,38Q30,23 34.5,18Q40,24 42,33Z":"M30.5,34Q28.5,17 33,12Q39.5,19 42,29Z";
  const tails=v===1?[0]:v===2?[0]:[-34,0,34];
  for(const a of tails){ const x=v===1?76:73, y=G.bot-8; back+=`<g${rot(a+28,62,G.bot-6)}>`+E(x,y-8,v===1?8:10,v===1?12:16,`url(#gb${P.u})`,P.o)+E(x,y-17-(v>1?4:0),v===1?4.8:6,v===1?5:6.6,P.c||P.l,null)+flame(x,y-(v===1?17:23),v===1?11:14,v===1?8:10,P.a2,P.a)+`</g>` }
  back+=mir(Pa(earL,`url(#gb${P.u})`,P.o,"",2.2)+Pa(inL,P.c||P.l,null));
  if(v===3) back+=mir(flame(31,7,9,7,P.a2,P.a));
  top=flame(50,G.top+4,v===1?9:v===2?11:13,v===1?7:9,P.a2,P.a);
  const muz=E(50,G.my+(v===1?.5:1),v===1?10.5:11.5,v===1?6.5:7,P.c||P.l,null,op(.95));
  if(v>1) fr+=[[14,38],[86,32]].concat(v===3?[[50,8]]:[]).map(([x,y],i)=>`<g class="lt-fl" style="animation-delay:${i*.5}s">${flame(x,y,10,8,P.a2,"#fff4c2",op(.9))}</g>`).join("");
  if(v===3) fr+=mir(flame(36,66,8,6.5,P.a2,P.a)+flame(43,68.5,7,6,P.a2,P.a))+flame(50,69.5,7,6,P.a2,P.a);
  return back+body(G,P)+muz+(v>1?arms(G,P):"")+feet(G,P)+face(G,P,Object.assign({m:"w"},o))+top+fr };
/* 3. Hà đồng: 雫 → 河童 → 滝 */
ART.kappa=(v,P,G,o)=>{ let back="",top="",fr="";
  if(v===1){ const {cx,cy,rx,rb}=G; const d=`M${cx-rx},${cy}C${cx-rx},${cy-13} ${cx-9},${cy-18} ${cx},${cy-33}C${cx+9},${cy-18} ${cx+rx},${cy-13} ${cx+rx},${cy}C${cx+rx},${f(cy+.8*rb)} ${f(cx+.8*rx)},${cy+rb} ${cx},${cy+rb}C${f(cx-.8*rx)},${cy+rb} ${cx-rx},${f(cy+.8*rb)} ${cx-rx},${cy}Z`;
    return body(G,P,{d})+feet(G,P)+face(G,P,Object.assign({m:"beak"},o))+E(43,47,2.4,4,"#fff",null,op(.7)+rot(25,43,47)) }
  back+=E(50,G.cy+3,G.rx+6,G.ry*.86,`url(#ga${P.u})`,dk(P.a,.45))+mir(Pa(`M${f(50-G.rx-5)},${f(G.cy+2)}Q${f(50-G.rx+2)},${f(G.cy-8)} ${f(50-G.rx+8)},${f(G.cy+4)}`,"none",dk(P.a,.45),"",1.4));
  if(v===3) back+=mir(Pa(`M38,${G.top+4}C26,${G.top+12} 20,${G.cy} 16,${G.bot-6}C22,${G.bot-12} 26,${G.cy-2} 34,${G.top+12}Z`,lt(P.b,.25),dk(P.b,.35),op(.85),1.4)+Pa(`M30,${G.top+12}Q22,${G.cy-4} 20,${G.bot-12}`,"none","#fff","",1.2));
  const dy=G.top+2.5, dw=v===3?13.5:12;
  top=mir([0,1,2,3,4].map(i=>{ const a=(200+i*16)*Math.PI/180; return E(50+Math.cos(a)*dw*1.08,dy+Math.sin(a)*-4.6+2.2,3.2,3.8,P.a,dk(P.a,.45),' stroke-width="1.2"') }).join(""))+E(50,dy,dw,4.6,"#f6fcff",dk(P.b,.4))+E(50,dy-.6,dw*.62,2.2,lt(P.b,.4));
  if(v===3){ fr+=`<g${rot(-24,74,G.cy+6)}>`+`<rect x="70" y="${G.cy-8}" width="8" height="25" rx="4" fill="#58b860" stroke="${dk("#58b860",.45)}" stroke-width="1.6"/>`+[0,1,2].map(i=>C(73+i%2*2,G.cy-3+i*7,.9,"#c7f2b5")).join("")+`</g>`;
    fr+=[[12,40],[88,46],[18,20]].map(([x,y],i)=>Pa(`M${x},${y-4}Q${x+3},${y} ${x},${y+2.4}Q${x-3},${y} ${x},${y-4}Z`,lt(P.b,.3),dk(P.b,.35),` class="lt-tw" style="animation-delay:${i*.5}s"`,1.1)).join("") }
  return back+body(G,P)+arms(G,P)+feet(G,P)+face(G,P,Object.assign({m:"beak"},o))+top+fr };
/* 4. Chồn sấm: ぱちぱち → 稲妻 → 雷獣 */
ART.raiju=(v,P,G,o)=>{ let back="",top="",fr="";
  if(v===3){ const R=40, cy=G.cy-4; back+=Pa(`M${50-R},${cy}A${R},${R} 0 0 1 ${50+R},${cy}`,"none","#c58b3a","",2.6);
    for(let i=0;i<7;i++){ const a=Math.PI+i*Math.PI/6, x=50+Math.cos(a)*R, y=cy+Math.sin(a)*R; back+=C(x,y,6.2,"#ef5b5b",dk("#ef5b5b",.45))+C(x,y,3.6,"#ffe3a3")+C(x,y,1.2,"#ef5b5b") } }
  back+=`<g${rot(v===1?18:10,G.cx+G.rx-4,G.bot-8)}>`+Pa(boltP(G.cx+G.rx+4,G.bot-(v===1?14:22),v===1?1.2:v===2?2:2.2),P.a,dk(P.a,.45),"",1.6)+`</g>`;
  if(v===1) back+=mir(C(33,G.top+5,6.5,`url(#gb${P.u})`,P.o)+C(33,G.top+5.4,3.5,P.c||P.l));
  else back+=mir(Pa(v===2?"M28,46Q26,22 35,16Q42,25 45,35Z":"M26,40Q21,14 32,8Q41,18 45,30Z",`url(#gb${P.u})`,P.o,"",2.2)+Pa(v===2?"M30.5,27Q32,19 35,17Q37,21 35,26Z":"M28,23Q29,12 32,9Q35,14 33,21Z",P.a,null));
  top=Pa(boltP(50,G.top+(v===1?6.5:7),v===1?.55:.7),P.a,dk(P.a,.45),"",1.2);
  if(v>1){ for(let i=0;i<7;i++){ const x=32+i*6, y=G.my+5.2+Math.abs(i-3)*-1.1; fr+=C(x,y,v===3?4.8:4,"#fff",dk(P.b,.25),' stroke-width="1.2"') } }
  else fr+=puff(50,G.bot-6,4.2,"#fff",dk(P.b,.25));
  fr+=[[13,34],[86,28],[16,72],[85,70]].slice(0,v===1?2:4).map(([x,y],i)=>spark(x,y,4.2,P.a,` class="lt-tw" style="animation-delay:${i*.3}s"`)).join("");
  return back+body(G,P,{nobel:v>1})+(v>1?arms(G,P):"")+feet(G,P)+face(G,P,Object.assign({m:v===1?"o":"s"},o))+top+fr };
/* 5. Lửng chồn: 団栗 → 狸 → 分福 */
ART.tanuki=(v,P,G,o)=>{ let back="",top="",fr="";
  const mask=[-1,1].map(d=>E(G.cx+d*G.sep,G.ey+.8,G.er*1.75,G.er*1.5,P.a,null,op(.9)+rot(d*-12,G.cx+d*G.sep,G.ey))).join("");
  const tail=`<g${rot(22,G.cx+G.rx-2,G.bot-8)}>`+E(G.cx+G.rx+3,G.bot-13,v===1?6:8,v===1?9:13,`url(#gb${P.u})`,P.o)+[0,1].map(i=>Pa(`M${f(G.cx+G.rx-(v===1?2.5:4))},${f(G.bot-(v===1?15:19)+i*(v===1?5:7))}Q${f(G.cx+G.rx+3)},${f(G.bot-(v===1?13:16)+i*(v===1?5:7))} ${f(G.cx+G.rx+(v===1?8.5:10.5))},${f(G.bot-(v===1?15:19)+i*(v===1?5:7))}`,"none",P.a,"",v===1?2.4:3)).join("")+`</g>`;
  if(v===3){ const ky=G.cy+10;
    back+=Pa(`M${G.cx-22},${G.top+6}C${G.cx-26},${G.top-14} ${G.cx+26},${G.top-14} ${G.cx+22},${G.top+6}`,"none","#4b5160","",3.2)+tail;
    const head={cx:50,cy:46,rx:21,ry:20,rb:15,ey:44.5,sep:8.6,er:4.6,my:51,bly:49.6,bls:15.4}; head.top=head.cy-head.ry; head.bot=head.cy+head.rb;
    const hmask=[-1,1].map(d=>E(50+d*8.6,45.3,8,6.8,P.a,null,op(.9)+rot(d*-12,50+d*8.6,45))).join("");
    let s=back+mir(C(33,30,5.5,P.a,dk(P.a,.4)))+feet(G,P)+body(head,P,{nobel:1})+hmask+eyes(head,P,o&&o.mood)+blush(head)+mouth(head,P,o&&o.mood==="ko"?"s":"o");
    s+=Pa(`M${G.cx-27},${ky-12}C${G.cx-30},${ky+16} ${G.cx-14},${G.bot+1} ${G.cx},${G.bot+1}C${G.cx+14},${G.bot+1} ${G.cx+30},${ky+16} ${G.cx+27},${ky-12}Z`,"url(#gk"+P.u+")","#3a3f4b","",2.3);
    s+=E(50,ky-12,28.5,4.8,"#6b7385","#3a3f4b")+E(50,ky-12.6,20,2.6,"#454b59")+Pa(`M${G.cx-26},${ky+2}Q50,${ky+7} ${G.cx+26},${ky+2}`,"none","#8a93a8","",1.6)+E(36,ky,3.4,6,"#fff",null,op(.25));
    s+=[[18,20],[80,16],[86,36]].map(([x,y],i)=>`<g class="lt-tw" style="animation-delay:${i*.5}s">${puff(x,y,4,"#fff",null)}</g>`).join("");
    return s }
  if(v===1){ back+=mir(C(32,G.top+6,5,P.a,dk(P.a,.4))); top=Pa(`M36,${G.top+5}Q50,${G.top-11} 64,${G.top+5}Q50,${G.top+9} 36,${G.top+5}Z`,"#a5713f",dk("#a5713f",.45),"",1.8)+Pa(`M40,${G.top+2}L60,${G.top+2}M43,${G.top-1.5}L57,${G.top-1.5}`,"none",dk("#a5713f",.3),"",1)+Pa(`M50,${G.top-5}Q51,${G.top-10} 54,${G.top-11}`,"none","#6d4a2a","",2) }
  else { back+=mir(C(31,G.top+7,6,P.a,dk(P.a,.4))+C(31,G.top+7.5,3,dk(P.a,.25))); top=Pa(leafP(42,G.top+2,62,G.top-5,5.6),P.a2,dk(P.a2,.45),"",1.6)+Pa(`M42,${G.top+2}L58,${G.top-3.6}`,"none",dk(P.a2,.4),"",1) }
  return back+tail+body(G,P)+(v>1?arms(G,P):"")+feet(G,P)+mask+eyes(G,P,o&&o.mood)+blush(G)+mouth(G,P,o&&o.mood==="ko"?"s":v===1?"s":"o")+top+fr };
/* 6. Chim gió: そよ風 → つむじ風 → 烏天狗 */
ART.bird=(v,P,G,o)=>{ let back="",top="",fr="";
  if(v===3) back+=mir(Pa(`M31,${G.cy-8}C20,${G.cy-24} 5,${G.cy-20} 3,${G.cy-8}Q7,${G.cy-5} 5,${G.cy}Q10,${G.cy} 9,${G.cy+6}Q14,${G.cy+5} 14,${G.cy+11}Q20,${G.cy+9} 21,${G.cy+15}Q27,${G.cy+12} 31,${G.cy+14}Z`,`url(#ga${P.u})`,dk(P.a,.5),"",2)+Pa(`M27,${G.cy-10}Q16,${G.cy-14} 8,${G.cy-6}M26,${G.cy-4}Q18,${G.cy-4} 12,${G.cy+3}`,"none",lt(P.a,.35),"",1.3));
  const wing=v===1?leafP(G.cx-G.rx+3,G.cy+2,G.cx-G.rx-6,G.cy+9,4.5):leafP(G.cx-G.rx+3,G.cy+2,G.cx-G.rx-9,G.cy+12,6);
  if(v===1) top=mir(Pa(leafP(49,G.top+2,44,G.top-7,2.4),P.b,P.o,"",1.6))+Pa(leafP(50,G.top+2,52,G.top-8,2.4),P.b,P.o,"",1.6);
  if(v===2){ top=Pa(`M50,${G.top+3}C44,${G.top-6} 52,${G.top-14} 58,${G.top-9}C62,${G.top-5} 56,${G.top-1} 54,${G.top-5}`,"none",P.o,"",4.4)+Pa(`M50,${G.top+3}C44,${G.top-6} 52,${G.top-14} 58,${G.top-9}C62,${G.top-5} 56,${G.top-1} 54,${G.top-5}`,"none",lt(P.b,.2),"",2.2);
    fr=[[12,40,1],[88,34,-1],[16,70,1]].map(([x,y,d],i)=>Pa(`M${x-6*d},${y}C${x},${y-6} ${x+8*d},${y-2} ${x+4*d},${y+3}C${x+1*d},${y+5} ${x-2*d},${y+1} ${x+1*d},${y-1}`,"none","#8fe3f0","",1.8)).join("") }
  if(v===3){ top=Pa(`M42,${G.top+5}L45,${G.top-3}L55,${G.top-3}L58,${G.top+5}Q50,${G.top+8} 42,${G.top+5}Z`,"#26232e","#111","",1.6)+Pa(`M45,${G.top+6}Q40,${G.top+14} 38,${G.top+20}`,"none","#26232e","",1.2);
    top+=[0,1,2].map(i=>C(36+i*4.2,G.top+17+i*.6,2.6,"#ff4d6d",dk("#ff4d6d",.4),' stroke-width="1"')).join("");
    fr=`<g${rot(-18,80,G.cy+4)}>`+Pa("M80,"+(G.cy+16)+"L80,"+(G.cy+2),"none","#8b5a3c","",2.4)+[-60,-30,0,30,60].map(a=>{ const r=a*Math.PI/180; return Pa(leafP(80,G.cy+1,80+Math.sin(r)*11,G.cy+1-Math.cos(r)*12,3.4),"#4caf50",dk("#4caf50",.45),"",1.2) }).join("")+`</g>` }
  const wings=mir(Pa(wing,`url(#ga${P.u})`,dk(P.a,.45),"",1.8));
  return back+(v<3?wings:"")+body(G,P)+(v===3?wings:"")+feet(G,P)+face(G,P,Object.assign({m:"bird"},o))+top+fr };
/* 7. Chó đá giữ đền: 狛犬 → 獅子 */
ART.koma=(v,P,G,o)=>{ let back="",top="",fr="";
  if(v===2){ for(let i=0;i<9;i++){ const a=Math.PI*(1.05+i*0.11), r=G.rx+1; back+=curl(50+Math.cos(a)*r,G.cy-6+Math.sin(a)*r*.95,6.4,P.a) } }
  back+=`<g${rot(10,G.cx+G.rx,G.bot-10)}>`+curl(G.cx+G.rx+5,G.bot-16,v===1?5:6.5,P.a)+curl(G.cx+G.rx+9,G.bot-24,v===1?3.8:5,P.a)+`</g>`;
  back+=mir(E(G.cx-G.rx+2,G.ey-2,5.6,9.5,P.a,dk(P.a,.4),rot(20,G.cx-G.rx+2,G.ey-2)));
  top=v===1?curl(44,G.top+3,4.4,P.a)+curl(56,G.top+3,4.4,P.a)+curl(50,G.top-1,4.8,P.a):Pa(`M47,${G.top+5}L50,${G.top-6}L53,${G.top+5}Z`,"#fff6dc",dk(P.b,.4),"",1.6);
  const cy=G.my+(v===1?5.5:6.5);
  fr=Pa(`M${f(G.cx-G.rx*.78)},${f(cy-1)}Q50,${f(cy+5)} ${f(G.cx+G.rx*.78)},${f(cy-1)}`,"none",P.a2,"",3.2)+C(50,cy+4.8,3.6,"#ffd24d",dk("#ffd24d",.45),' stroke-width="1.4"')+Pa(`M48.4,${f(cy+5.8)}L51.6,${f(cy+5.8)}`,"none",dk("#ffd24d",.5),"",1);
  if(v===2) fr+=C(G.cx-G.rx+3,G.bot-8,7.5,"url(#gt"+P.u+")",dk("#53c7b8",.45))+Pa(`M${G.cx-G.rx-2},${G.bot-11}Q${G.cx-G.rx+3},${G.bot-5} ${G.cx-G.rx+8},${G.bot-11}`,"none","#fff","",1.4,"")+E(G.cx-G.rx+6,G.bot-7,4.6,3.6,`url(#gb${P.u})`,P.o);
  return back+body(G,P)+(v>1?E(G.cx+G.rx-1.5,G.cy+G.rb*.35,4.6,6.2,`url(#gb${P.u})`,P.o,rot(-28,G.cx+G.rx-1.5,G.cy+G.rb*.35)):"")+feet(G,P)+face(G,P,Object.assign({m:"o"},o))+top+fr };
/* 8. Mèo bóng: 子猫 → 猫又 */
ART.cat=(v,P,G,o)=>{ let back="",top="",fr="";
  const tails=v===1?[0]:[-18,18];
  for(const a of tails){ const x0=G.cx+G.rx-4, y0=G.bot-6; back+=`<g${rot(a,x0,y0)}>`+Pa(`M${x0},${y0}C${x0+14},${y0-2} ${x0+12},${y0-20} ${x0+6},${y0-26}`,"none",P.o,"",v===1?7.5:8.5)+Pa(`M${x0},${y0}C${x0+14},${y0-2} ${x0+12},${y0-20} ${x0+6},${y0-26}`,"none",P.b,"",v===1?4:5)+`<g class="lt-fl">${flame(x0+6,y0-25,10,8,P.a,"#effcff",op(.92))}</g></g>` }
  back+=mir(Pa(v===1?"M30,52Q28,34 34,27Q41,33 45,42Z":"M29,42Q26,22 34,15Q42,22 46,33Z",`url(#gb${P.u})`,P.o,"",2.2)+Pa(v===1?"M32.5,46Q32,36 34.5,32Q38,35.5 40,41Z":"M31.5,36Q31,25 34,21Q38,25 41,31Z","#ffb3c7",null,op(.8)));
  fr=mir(Pa(`M${f(G.cx-G.sep-6)},${f(G.my-1)}L${f(G.cx-G.sep-15)},${f(G.my-3)}M${f(G.cx-G.sep-6)},${f(G.my+1.4)}L${f(G.cx-G.sep-15)},${f(G.my+2.6)}`,"none",dk(P.b,.4),"",1.1));
  if(v===2){ top=Pa(`M47,${G.top+8}A6,6 0 1 0 54,${G.top+14}A4.6,4.6 0 1 1 47,${G.top+8}Z`,P.a2,dk(P.a2,.4),"",1.2)+`<g${rot(-14,66,G.top+8)}>`+E(62.5,G.top+8,4.6,3.2,"#ff6b8a",dk("#ff6b8a",.45))+E(70.5,G.top+8,4.6,3.2,"#ff6b8a",dk("#ff6b8a",.45))+C(66.5,G.top+8,2.2,"#ff8fa6",dk("#ff6b8a",.45))+`</g>` }
  return back+body(G,P)+(v>1?arms(G,P):"")+feet(G,P)+face(G,P,Object.assign({m:"w"},o))+top+fr };
/* 9. Heo vòi ăn mộng: 夢 → 獏 */
ART.baku=(v,P,G,o)=>{ let back="",top="",fr="";
  back+=mir(E(G.cx-G.rx+5,G.top+9,5,6.5,`url(#gb${P.u})`,P.o,rot(-25,G.cx-G.rx+5,G.top+9))+E(G.cx-G.rx+5,G.top+9.5,2.4,3.6,"#ffb3c7",null,rot(-25,G.cx-G.rx+5,G.top+9)));
  const cap=v===1?`M33,${G.top+8}Q38,${G.top-14} 66,${G.top-4}Q76,${G.top} 80,${G.top+12}Q72,${G.top+4} 66,${G.top+8}Q52,${G.top+12} 33,${G.top+8}Z`:`M31,${G.top+9}Q38,${G.top-16} 68,${G.top-6}Q82,${G.top+2} 86,${G.top+20}Q76,${G.top+8} 68,${G.top+10}Q50,${G.top+14} 31,${G.top+9}Z`;
  top=Pa(cap,P.a,dk(P.a,.45),"",1.8)+Pa(`M33,${G.top+8}Q50,${G.top+13} 67,${G.top+8}`,"none","#fff","",3.4)+spark(v===1?80:86,G.top+(v===1?13:21),4.6,P.a2)+[[44,G.top+1],[58,G.top-2]].map(([x,y])=>spark(x,y,2,P.a2)).join("");
  const tw=v===1?5:6, th=v===1?9:13; const tx=50, ty=G.my-3.5;
  fr=Pa(`M${tx-tw},${ty}L${tx-tw+.5},${ty+th-3}Q${tx},${ty+th+2.5} ${tx+tw-.5},${ty+th-3}L${tx+tw},${ty}Z`,`url(#gb${P.u})`,P.o,"",1.8)+E(tx-2,ty+th-2.4,1,1.4,dk(P.b,.45))+E(tx+2,ty+th-2.4,1,1.4,dk(P.b,.45));
  if(v===2) fr+=[[34,70],[64,76],[40,80],[70,66]].map(([x,y])=>spark(x,y,2.2,lt(P.a2,.3))).join("")+`<g class="lt-tw">${C(84,52,7,"#fff",dk(P.b,.2),op(.9))+C(77,60,2.4,"#fff",dk(P.b,.2))+spark(84,52,3.4,P.a2)}</g>`;
  else fr+=`<g class="lt-tw"><text x="74" y="${G.top+4}" font-size="8" font-weight="700" fill="${dk(P.a,.2)}">z</text><text x="80" y="${G.top-3}" font-size="6" font-weight="700" fill="${dk(P.a,.2)}">z</text></g>`;
  const G2=Object.assign({},G,{my:G.my+(v===1?8:11)});
  return back+body(G,P)+(v>1?arms(G,P):"")+feet(G,P)+eyes(G,P,(o&&o.mood)||(v===1?"sleep":""))+blush(Object.assign({},G,{bls:G.bls+1}))+fr+top };
/* 10. Ốc cẩm tú cầu: 蕾 → 紫陽花 */
ART.snail=(v,P,G,o)=>{ let back="",fr="";
  const B=v===1?{cx:50,cy:74,rx:22,ry:13,rb:10,ey:73,sep:8.6,er:4.4,my:78.4,bly:77.4,bls:15}:{cx:50,cy:70,rx:29,ry:17,rb:14,ey:69,sep:10.6,er:5,my:75,bly:74,bls:18.6};
  B.top=B.cy-B.ry; B.bot=B.cy+B.rb;
  if(v===1){ const x=50,y=50,h=26,w=17;
    back+=Pa(`M${x},${y-h/2-4}C${x+w*.9},${y-h*.3} ${x+w},${y+h*.4} ${x},${y+h/2+2}C${x-w},${y+h*.4} ${x-w*.9},${y-h*.3} ${x},${y-h/2-4}Z`,`url(#ga${P.u})`,dk(P.a,.45),"",2)
      +Pa(`M${x},${y-h/2-1}C${x+6},${y-4} ${x+5},${y+6} ${x},${y+h/2}`,"none",dk(P.a,.25),"",1.3)+Pa(`M${x-1},${y-h/2}C${x-6},${y-4} ${x-5},${y+6} ${x-1},${y+h/2}`,"none",lt(P.a,.4),"",1.3)
      +mir(Pa(leafP(x-1,y+h/2,x-15,y+h/2-6,4.6),"#7ccf72",dk("#7ccf72",.45),"",1.5));
  } else { const x=50,y=40; back+=C(x,y,24,"#86c97f",dk("#86c97f",.45)); const cols=[P.a,P.a2,P.a3,lt(P.a,.3)]; let k=0;
    for(let r=0;r<3;r++) for(let i=0;i<(r===0?1:r*6);i++){ const a=i/(r*6||1)*Math.PI*2+r*.5, rr=r*8.2; back+=floret(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.95,7,cols[(k++)%4]) }
    back+=Pa(leafP(x+20,y+10,x+36,y+18,5.4),"#7ccf72",dk("#7ccf72",.45),"",1.5)+Pa(leafP(x-20,y+12,x-34,y+4,5),"#7ccf72",dk("#7ccf72",.45),"",1.5) }
  const ax=v===1?8:10, at=B.top-(v===1?9:12);
  fr+=mir(Pa(`M${50-ax+3},${B.top+3}Q${50-ax},${B.top-4} ${50-ax-3},${at}`,"none",P.o,"",4)+Pa(`M${50-ax+3},${B.top+3}Q${50-ax},${B.top-4} ${50-ax-3},${at}`,"none",P.b,"",2)+C(50-ax-3,at-.6,3.2,`url(#gb${P.u})`,P.o,' stroke-width="1.6"'));
  if(v===2) fr+=Pa(`M${50+ax+3},${at-10}Q${50+ax+6},${at-5} ${50+ax+3},${at-2.5}Q${50+ax},${at-5} ${50+ax+3},${at-10}Z`,"#bfe7ff",dk("#bfe7ff",.45),' class="lt-tw"',1.1);
  return back+body(B,P,{nobel:1,k2:.95})+feet(B,P,B.rx*.55)+fr+face(B,P,Object.assign({m:"s"},o)) };
/* 11. Chuột lang suối nóng: 湯気 → 温泉 */
ART.capy=(v,P,G,o)=>{ let back="",top="",fr="";
  back+=mir(C(G.cx-G.rx+6,G.top+5,4.4,dk(P.b,.12),P.o,' stroke-width="1.8"'));
  const steam=(x,y,i)=>Pa(`M${x},${y}C${x-4},${y-4} ${x+4},${y-7} ${x},${y-11}C${x-4},${y-15} ${x+3},${y-17} ${x},${y-20}`,"none","#fff","",2.4,` class="lt-tw" style="animation-delay:${i*.5}s" opacity=".85"`);
  const nose=E(50,G.my-.5,10,6.2,P.c||P.l,dk(P.b,.25),' stroke-width="1.2"')+E(47,G.my-2,1.3,1.6,P.a)+E(53,G.my-2,1.3,1.6,P.a)+Pa(`M47.5,${G.my+1.4}Q50,${G.my+3.4} 52.5,${G.my+1.4}`,"none",P.a,"",1.4);
  const yuzu=(x,y,r)=>C(x,y,r,P.a2,dk(P.a2,.4),' stroke-width="1.4"')+C(x-r*.35,y-r*.35,r*.28,"#fff",null,op(.6))+Pa(leafP(x,y-r+.5,x+r*1.2,y-r*1.6,r*.4),"#6cc05c",dk("#6cc05c",.45),"",1);
  const d=blobP(G.cx,G.cy,G.rx+2,G.ry-1,G.rb,.95);
  const Gs=Object.assign({},G,{er:G.er*.82,ey:G.ey-2});
  let s=back+body(G,P,{d,nobel:v>1});
  if(v===1){ top=yuzu(50,G.top+1,5.6); fr=steam(16,44,0)+steam(84,40,1); return s+feet(G,P)+eyes(Gs,P,(o&&o.mood)||"happy")+blush(G)+nose+top+fr }
  top=Pa(`M33,${G.top+6}Q50,${G.top-5} 67,${G.top+6}L64,${G.top+11}Q50,${G.top+4} 36,${G.top+11}Z`,"#fff",dk(P.b,.3),"",1.6)+Pa(`M35,${G.top+8}Q50,${G.top} 65,${G.top+8}`,"none","#6aa9ff","",1.6);
  const ty=G.cy+10;
  fr=Pa(`M${G.cx-G.rx-5},${ty}L${G.cx-G.rx},${G.bot+1}L${G.cx+G.rx},${G.bot+1}L${G.cx+G.rx+5},${ty}Z`,"#d9a066",dk("#d9a066",.45),"",2)+[0,1,2,3,4].map(i=>Pa(`M${f(G.cx-G.rx-2+i*(G.rx*2+4)/4)},${ty+1}L${f(G.cx-G.rx+1+i*(G.rx*2-2)/4)},${G.bot}`,"none",dk("#d9a066",.3),"",1)).join("")+Pa(`M${G.cx-G.rx-3},${ty+9}L${G.cx+G.rx+3},${ty+9}`,"none","#6b4a2b","",2.4)+E(50,ty,G.rx+5,3.8,"#8fd6ff",dk("#8fd6ff",.4),' stroke-width="1.6"')+yuzu(66,ty-1.5,4.4)+steam(14,40,0)+steam(86,34,1)+steam(24,24,2);
  return s+eyes(Gs,P,(o&&o.mood)||"happy")+blush(G)+nose+top+fr };
/* 12. Ô giấy: 傘 → 唐傘 */
ART.kasa=(v,P,G,o)=>{ const big=v===2; const cx=50, cy=big?54:59, R=big?39:31, H=big?34:28;
  let s=Pa(`M${cx},${cy+(big?22:18)}L${cx},${cy+(big?28:22)}`,"none",dk(P.a2,.3),"",big?4:3.4);
  s+=`<rect x="${cx-(big?9:7)}" y="${cy+(big?27:21.5)}" width="${big?18:14}" height="${big?4.4:4}" rx="1.6" fill="#c08a5a" stroke="${dk("#c08a5a",.45)}" stroke-width="1.4"/>`+Pa(`M${cx-(big?5:4)},${cy+(big?31.4:25.5)}L${cx-(big?5:4)},${cy+(big?34:28)}M${cx+(big?5:4)},${cy+(big?31.4:25.5)}L${cx+(big?5:4)},${cy+(big?34:28)}`,"none",dk("#c08a5a",.45),"",2.4);
  s+=Pa(`M${cx},${cy}L${cx},${cy+(big?27:21.5)}`,"none",dk(P.a2,.45),"",big?5:4.4)+Pa(`M${cx},${cy}L${cx},${cy+(big?27:21.5)}`,"none",P.a2,"",big?2.6:2.2);
  let sc=""; const n=big?8:6; for(let i=0;i<n;i++){ const x0=cx-R+i*(2*R/n), x1=x0+2*R/n; sc+=`Q${f((x0+x1)/2)},${f(cy+5)} ${f(x1)},${cy}` }
  let back=""; let ribs=""; for(let i=1;i<n;i++){ const x=cx-R+i*(2*R/n); ribs+=Pa(`M${cx},${cy-H+1}Q${f(cx+(x-cx)*.9)},${f(cy-H*.55)} ${f(x)},${cy}`,"none",dk(P.b,.25),"",1) }
  let edge=`M${cx-R},${cy}`; for(let i=0;i<n;i++){ const x0=cx-R+i*(2*R/n), x1=x0+2*R/n; edge+=`Q${f((x0+x1)/2)},${cy+5} ${f(x1)},${cy}` }
  const canopy=`M${cx+R},${cy}C${cx+R},${f(cy-H*.75)} ${f(cx+R*.55)},${cy-H} ${cx},${cy-H}C${f(cx-R*.55)},${cy-H} ${cx-R},${f(cy-H*.75)} ${cx-R},${cy}`+edge.replace(`M${cx-R},${cy}`,"")+"Z";
  s+=`<path class="lt-bd" d="${canopy}" fill="url(#gb${P.u})" stroke="${P.o}" stroke-width="2.3" stroke-linejoin="round"/>`+ribs;
  if(big) s+=Pa(`M${cx-R*.62},${f(cy-H*.62)}Q${cx},${f(cy-H*1.02)} ${f(cx+R*.62)},${f(cy-H*.62)}`,"none",P.a,"",4.4,op(.9));
  else s+=[[-14,-9],[12,-12],[0,-18]].map(([dx,dy])=>C(cx+dx,cy+dy,2.2,P.a,null,op(.9))).join("");
  s+=E(cx,cy-H-1.6,3,2.6,P.a2,dk(P.a2,.4),' stroke-width="1.4"')+E(cx-R*.5,cy-H*.6,R*.16,H*.1,"#fff",null,op(.45)+rot(-35,cx-R*.5,cy-H*.6));
  const G2={cx,ey:cy-H*.36,sep:big?11.5:9.6,er:big?5.4:4.9,my:cy-H*.36+(big?8.6:7.4),bls:big?20:17}; G2.bly=G2.ey+(big?6:5.2);
  s+=mir(E(cx-R+2,cy+1,3.6,2.6,P.l,P.o,' stroke-width="1.6"'));
  s+=eyes(G2,P,o&&o.mood)+blush(G2)+mouth(G2,P,o&&o.mood==="ko"?"s":"tongue");
  if(big) s+=[[12,30],[88,26],[16,58]].map(([x,y],i)=>Pa(`M${x},${y-4}Q${x+3},${y} ${x},${y+2.4}Q${x-3},${y} ${x},${y-4}Z`,"#bfe7ff",dk("#bfe7ff",.45),` class="lt-tw" style="animation-delay:${i*.4}s"`,1.1)).join("");
  return s };
/* --- linh thú một dạng --- */
ART.fish=(v,P,G,o)=>{ let s=`<g class="lt-fl">`+mir(Pa(`M54,${G.bot-4}C38,${G.bot+2} 26,${G.bot-2} 22,${G.bot-12}C30,${G.bot-12} 36,${G.bot-8} 44,${G.bot-10}`,P.a,dk(P.b,.35),op(.85),1.6))+`</g>`;
  s+=Pa(`M42,${G.top+6}C40,${G.top-6} 54,${G.top-10} 60,${G.top+4}`,P.a,dk(P.b,.35),op(.9),1.6);
  s+=body(G,P,{d:blobP(G.cx,G.cy,G.rx,G.ry,G.rb-4,.7)})+mir(Pa(leafP(G.cx-G.rx+2,G.cy+4,G.cx-G.rx-7,G.cy+12,3.6),P.a,dk(P.b,.35),op(.9),1.4));
  s+=face(G,P,Object.assign({m:"o"},o))+[[16,30,3],[84,24,4],[80,46,2.4]].map(([x,y,r],i)=>C(x,y,r,"#e8f7ff",dk("#9fd4ff",.3),` class="lt-tw" stroke-width="1.2" style="animation-delay:${i*.4}s"`)).join("");
  return s };
ART.fly=(v,P,G,o)=>{ let s=mir(E(36,G.top+8,9,13,"#fff",dk(P.b,.3),op(.6)+rot(-35,36,G.top+8)));
  s+=C(50,G.bot-2,14,"url(#gg"+P.u+")",null,' class="lt-glow"')+E(50,G.bot-4,12,8.5,P.a,dk(P.a,.4))+Pa(`M40,${G.bot-6}L60,${G.bot-6}`,"none",dk(P.a,.25),"",1.2);
  s+=body(G,P)+E(50,G.top+3,9,4.2,P.a2,dk(P.a2,.4),' stroke-width="1.6"');
  s+=mir(Pa(`M46,${G.top+1}Q42,${G.top-8} 36,${G.top-10}`,"none",P.o,"",1.8)+C(36,G.top-10,2.2,P.a,dk(P.a,.4),' stroke-width="1.2"'));
  return s+feet(G,P)+face(G,P,Object.assign({m:"s"},o)) };
ART.kirin=(v,P,G,o)=>{ let s=C(50,G.cy-4,46,"url(#gg"+P.u+")",null,' class="lt-glow"');
  s+=`<g class="lt-fl">`+Pa(`M${G.cx+G.rx-4},${G.bot-10}C${G.cx+G.rx+16},${G.bot-14} ${G.cx+G.rx+12},${G.bot-34} ${G.cx+G.rx+20},${G.bot-40}C${G.cx+G.rx+8},${G.bot-38} ${G.cx+G.rx+2},${G.bot-26} ${G.cx+G.rx-6},${G.bot-18}Z`,P.a,dk(P.a,.35),"",1.6)+`</g>`;
  s+=mir(Pa(`M38,${G.top+6}C30,${G.top} 20,${G.top+10} 16,${G.top+26}C22,${G.top+20} 24,${G.top+28} 22,${G.top+36}C30,${G.top+26} 32,${G.top+16} 40,${G.top+14}Z`,P.a,dk(P.a,.35),"",1.6));
  s+=Pa(`M50,${G.top+4}L48,${G.top-8}L44,${G.top-14}M48,${G.top-8}L53,${G.top-15}M49,${G.top-3}L54,${G.top-7}`,"none",P.a2,"",3.2)+body(G,P);
  for(let r=0;r<2;r++) for(let i=0;i<4;i++) s+=Pa(`M${38+i*7+r*3.5},${G.cy+8+r*6}a3.4,3.4 0 0 0 6.8,0`,"none",dk(P.b,.2),"",1.1);
  s+=mir(Pa(leafP(G.cx-G.rx+4,G.ey-8,G.cx-G.rx-6,G.ey-14,3.4),`url(#gb${P.u})`,P.o,"",1.6));
  s+=[-1,1].map(d=>`<rect x="${G.cx+d*G.rx*.42-5}" y="${G.bot-6}" width="10" height="7" rx="2.4" fill="${dk(P.b,.55)}" stroke="${P.o}" stroke-width="1.6"/>`).join("");
  s+=puff(30,G.bot+2,4.4,"#fff",dk("#bfe7ff",.3))+puff(70,G.bot+2,4.4,"#fff",dk("#bfe7ff",.3));
  return s+face(G,P,Object.assign({m:"s"},o))+[[14,20],[86,18],[10,52],[90,56]].map(([x,y],i)=>spark(x,y,3.6,P.a2,` class="lt-tw" style="animation-delay:${i*.35}s"`)).join("") };
ART.dragon=(v,P,G,o)=>{ let s=C(50,G.cy-4,46,"url(#gg"+P.u+")",null,' class="lt-glow"');
  s+=Pa(`M${G.cx+G.rx-6},${G.bot-6}C${G.cx+G.rx+18},${G.bot} ${G.cx+G.rx+22},${G.bot-26} ${G.cx+G.rx+8},${G.bot-34}C${G.cx+G.rx+14},${G.bot-26} ${G.cx+G.rx+8},${G.bot-12} ${G.cx+G.rx-8},${G.bot-16}Z`,`url(#gb${P.u})`,P.o,"",2)+flame(G.cx+G.rx+8,G.bot-31,10,8,P.a,lt(P.a,.5));
  s+=mir(Pa(`M43,${G.top+4}L39,${G.top-8}L33,${G.top-12}M39,${G.top-8}L40,${G.top-16}`,"none",P.a2,"",3.2)+Pa(`M${G.cx-8},${G.my-1}C${G.cx-20},${G.my-2} ${G.cx-26},${G.my+6} ${G.cx-34},${G.my-6}`,"none",P.a2,"",1.6));
  s+=body(G,P,{nobel:1})+E(50,G.cy+12,14,13,P.c||P.l,null);
  for(let i=0;i<4;i++) s+=Pa(`M${40+i*.0},${G.cy+3+i*5.4}L60,${G.cy+3+i*5.4}`,"none",dk(P.c||P.l,.2),"",1);
  s+=mir(Pa(`M38,${G.top+3}Q44,${G.top-3} 50,${G.top+1}`,P.a,dk(P.a,.4),"",1.4));
  s+=feet(G,P)+face(G,P,Object.assign({m:"o"},o));
  s+=C(G.cx-G.rx-1,G.bot-12,7,"url(#gt"+P.u+")",dk("#9fd4ff",.4))+C(G.cx-G.rx-3,G.bot-14.5,2,"#fff",null,op(.85))+E(G.cx-G.rx+4,G.bot-9,4.6,3.6,`url(#gb${P.u})`,P.o);
  s+=puff(26,G.bot+3,5,"#fff",dk("#bfe7ff",.3))+puff(76,G.bot+3,5,"#fff",dk("#bfe7ff",.3));
  return s };

/* ---------- hệ (8 hệ, chữ Hán để học) ---------- */
L.TY={
  fire:{k:"火",r:"ひ",n:"Hỏa",c:"#ff6b3d"}, water:{k:"水",r:"みず",n:"Thủy",c:"#3d9bff"}, plant:{k:"草",r:"くさ",n:"Thảo",c:"#3dbb5e"}, elec:{k:"雷",r:"かみなり",n:"Lôi",c:"#7b6cff"},
  earth:{k:"土",r:"つち",n:"Thổ",c:"#b5793e"}, air:{k:"風",r:"かぜ",n:"Phong",c:"#2fb8c9"}, light:{k:"光",r:"ひかり",n:"Quang",c:"#f2a900"}, shadow:{k:"影",r:"かげ",n:"Ảnh",c:"#8a5cc4"}, none:{k:"無",r:"む",n:"Thường",c:"#8d8a99"}};
/* hệ tấn công → [mạnh với], [yếu trước] */
L.CH={fire:[["plant","shadow"],["water","earth"]],water:[["fire","earth"],["plant","elec"]],plant:[["water","earth"],["fire","air"]],elec:[["water","air"],["earth","plant"]],
  earth:[["fire","elec"],["plant","air"]],air:[["plant","earth"],["elec","fire"]],light:[["shadow"],["light","fire"]],shadow:[["light"],["shadow","fire"]],none:[[],[]]};
L.mult=(atk,defs)=>(defs||[]).reduce((m,d)=>{ const c=L.CH[atk]; if(!c) return m; return m*(c[0].includes(d)?2:c[1].includes(d)?.5:1) },1);
L.badge=(t,sz)=>{ const T=L.TY[t]||L.TY.none; return `<span class="lt-ty" style="--c:${T.c}${sz?`;font-size:${sz}px`:""}" title="Hệ ${T.n} — ${T.k}（${T.r}）"><b class="jp">${T.k}</b>${T.n}</span>` };

/* ---------- bảng màu (thường + màu hiếm) ---------- */
const PAL={
  bun:{b:"#a9e8a3",l:"#f1fff0",a:"#4cb85c",a2:"#ffb0c6",e:"#3f8a3c",sh:{b:"#ffc9dc",l:"#fff4f8",a:"#ff86ad",a2:"#ffffff",e:"#c2417a"}},
  fox:{b:"#ffa468",l:"#fff1e3",c:"#fff6ec",a:"#ffd34a",a2:"#ff5a36",e:"#c2410c",sh:{b:"#cfd9ff",l:"#f7f9ff",c:"#ffffff",a:"#bff4ff",a2:"#4f7dff",e:"#3048b5"}},
  kappa:{b:"#9ad8ff",l:"#f0fbff",a:"#ff9ec4",a2:"#ffd166",e:"#1e3a5f",sh:{b:"#ffd0e4",l:"#fff6fa",a:"#9a7bff",a2:"#ffd166",e:"#6b2d5c"}},
  kappa2:{b:"#6fb8f2",l:"#eaf6ff",a:"#ff8fbf",a2:"#ffd166",e:"#143a66",sh:{b:"#f7a8d0",l:"#fff3f9",a:"#8f7bff",a2:"#ffe08a",e:"#5c1f4a"}},
  kappa3:{b:"#4b97e0",l:"#e6f3ff",a:"#ff9ab8",a2:"#ffd166",e:"#0e2f5a",sh:{b:"#e07fb8",l:"#fff0f7",a:"#a08bff",a2:"#ffe08a",e:"#4a1640"}},
  raiju:{b:"#aab8ff",l:"#f1f3ff",c:"#ffffff",a:"#ffe14d",e:"#3b4bb5",sh:{b:"#a8f0d8",l:"#f2fffa",c:"#ffffff",a:"#ff8ad0",e:"#16845f"}},
  tanuki:{b:"#b89470",l:"#efe0cc",a:"#9aa4b0",e:"#4a3a2a",sh:{b:"#d9c2e8",l:"#fbf5ff",a:"#7fc7c0",e:"#4a2f5a"}},
  bird:{b:"#a0d8ff",l:"#f3fbff",a:"#86c8f5",a2:"#ffb24d",e:"#2563a8",sh:{b:"#ffc2a8",l:"#fff6f0",a:"#ff9f80",a2:"#ff7a59",e:"#c2410c"}},
  bird2:{b:"#7db6f0",l:"#eef7ff",a:"#5b9be0",a2:"#ffb24d",e:"#1d4f91",sh:{b:"#ffa98c",l:"#fff3ec",a:"#f08060",a2:"#ff7a59",e:"#b23a0b"}},
  bird3:{b:"#5a6fb8",l:"#e3e8ff",a:"#bfe7ff",a2:"#ffb24d",e:"#ffd166",sh:{b:"#b45a8f",l:"#ffe1f1",a:"#ffd1ec",a2:"#ffd166",e:"#ffe08a"}},
  koma:{b:"#e9ecff",l:"#ffffff",a:"#ffcf4d",a2:"#4a5aa8",e:"#3b4bb5",sh:{b:"#ffe3ef",l:"#ffffff",a:"#7fdbff",a2:"#c2417a",e:"#c2417a"}},
  cat:{b:"#4d457d",l:"#cfc6f5",c:"#d9d2fa",a:"#b8a6ff",a2:"#ffd166",e:"#f2b705",sh:{b:"#f2efe8",l:"#ffffff",c:"#ffffff",a:"#ffd1ec",a2:"#ff9ec7",e:"#4fb3d9"}},
  baku:{b:"#a79bea",l:"#f6f3ff",a:"#5c4fc4",a2:"#ffe27a",e:"#3d3290",sh:{b:"#8fe0c4",l:"#f4fffb",a:"#2f9e86",a2:"#ffd1f0",e:"#1f6f5f"}},
  snail:{b:"#ffdcb0",l:"#fff8ee",a:"#7fa9ff",a2:"#be98ff",a3:"#ff9fd0",e:"#9a5b2a",sh:{b:"#fff0b8",l:"#fffbea",a:"#ff6b6b",a2:"#ff9f43",a3:"#ffd166",e:"#a8551d"}},
  capy:{b:"#c99a6d",l:"#f1dcc3",c:"#e6c8a6",a:"#4b3022",a2:"#ffd23f",e:"#4a2f1f",sh:{b:"#f4b8c8",l:"#fff0f4",c:"#ffd9e3",a:"#8a3b52",a2:"#a8e06a",e:"#8a3b52"}},
  kasa:{b:"#78d3c6",l:"#f4fff9",a:"#5cbf6a",e:"#16584e",sh:{b:"#ffb3c7",l:"#fff6f9",a:"#c39bff",e:"#8a2a4a"}},
  fish:{b:"#ff7360",l:"#fff1ea",c:"#fff7f2",a:"#ffc9b8",e:"#a3261b",sh:{b:"#3b3550",l:"#d9d4ee",c:"#ece9f7",a:"#c3b8ff",e:"#ffd166"}},
  fly:{b:"#bdf0ae",l:"#f6fff1",a:"#fff6a0",a2:"#ff7b7b",e:"#2f7a3a",sh:{b:"#b8e3ff",l:"#f2faff",a:"#c8fbff",a2:"#6f8bff",e:"#1f5fa8"}},
  kirin:{b:"#fdf9ff",l:"#ffffff",a:"#ffd1ec",a2:"#ffe066",e:"#7048e8",sh:{b:"#2f3561",l:"#cfd6ff",a:"#9ad8ff",a2:"#ffe066",e:"#ffd166"}},
  dragon:{b:"#7fdcc6",l:"#f0fffa",c:"#fff3d1",a:"#ff7a59",a2:"#f5c451",e:"#11695a",sh:{b:"#ffd76a",l:"#fffaf0",c:"#fff6e0",a:"#ff5c8a",a2:"#ffffff",e:"#a86a00"}}
};

/* ---------- danh sách linh thú ----------
   g: cỡ khung (1 nhỏ, 2 vừa, 3 lớn) · b: chỉ số gốc [máu, công, thủ, tốc] · cr: dễ bắt (0–1) */
L.SP={};
const sp=(id,o)=>{ L.SP[id]=Object.assign({id},o) };
sp("futaba",{k:"双葉",r:"ふたば",vi:"hai lá mầm",art:"bun",v:1,g:1,t:["plant"],nx:"wakaba",ev:12,b:[45,47,48,45],cr:.45,d:"Bé thỏ mochi đội đôi lá mầm. Phơi nắng xong là cười tít mắt.",jx:"種から双葉が出ました。",jv:"Từ hạt đã nhú hai lá mầm."});
sp("wakaba",{k:"若葉",r:"わかば",vi:"lá non",art:"bun",v:2,g:2,t:["plant"],nx:"kodama",ev:26,pv:"futaba",b:[62,63,65,60],cr:.2,d:"Đôi tai đã thành hai chiếc lá. Đi qua đâu, cỏ ở đó xanh hơn.",jx:"春になると、木に若葉が出ます。",jv:"Đến mùa xuân, cây ra lá non."});
sp("kodama",{k:"大樹",r:"たいじゅ",vi:"cây đại thụ",art:"bun",v:3,g:3,t:["plant","light"],pv:"wakaba",b:[82,84,86,80],cr:.06,d:"Thỏ hươu gạc nở hoa anh đào, ngực phủ rêu xanh. Đi tới đâu cây cối tốt tươi tới đó.",jx:"公園に大きな大樹がある。",jv:"Trong công viên có một cây đại thụ lớn."});
sp("hinoko",{k:"火の粉",r:"ひのこ",vi:"tàn lửa, đốm lửa",art:"fox",v:1,g:1,t:["fire"],nx:"kitsunebi",ev:12,b:[42,52,40,52],cr:.45,d:"Cáo con có đốm lửa trên trán và chóp đuôi. Hắt xì một cái là bắn ra tia lửa.",jx:"たき火から火の粉が飛んだ。",jv:"Tàn lửa bay ra từ đống lửa trại."});
sp("kitsunebi",{k:"狐火",r:"きつねび",vi:"lửa cáo (đốm lửa ma trong đêm)",art:"fox",v:2,g:2,t:["fire"],nx:"homura",ev:26,pv:"hinoko",b:[58,70,55,68],cr:.2,d:"Hai chiếc đuôi bông xù cháy rực ở chóp. Chạy đêm trên đồi để lại những đốm lửa lơ lửng.",jx:"夜の山で狐火を見たという話がある。",jv:"Có chuyện kể rằng đã thấy lửa cáo trên núi ban đêm."});
sp("homura",{k:"焔",r:"ほむら",vi:"ngọn lửa",art:"fox",v:3,g:3,t:["fire"],pv:"kitsunebi",b:[76,92,72,90],cr:.06,d:"Ba chiếc đuôi rực lửa, bờm lửa quanh cổ, mắt vàng như hổ phách. Lửa của nó ấm chứ không bỏng người hiền.",jx:"焔のように赤い夕焼けだった。",jv:"Hoàng hôn đỏ như ngọn lửa."});
sp("shizuku",{k:"雫",r:"しずく",vi:"giọt nước",art:"kappa",v:1,g:1,t:["water"],nx:"kappa",ev:12,b:[50,44,50,42],cr:.45,d:"Kỳ giông nước con có giọt nước trên trán và sáu chiếc mang hồng. Lúc nào cũng cười tươi.",jx:"葉っぱから雫が落ちた。",jv:"Giọt nước rơi từ chiếc lá."});
sp("kappa",{k:"波",r:"なみ",vi:"sóng",art:"kappa",pal:"kappa2",v:2,g:2,t:["water"],nx:"taki",ev:26,pv:"shizuku",b:[68,60,68,56],cr:.2,d:"Mang hồng dài ra như bọt sóng, sống lưng gợn sóng. Bơi nhanh nhất khi có sóng lớn.",jx:"今日は海の波が高い。",jv:"Hôm nay sóng biển cao."});
sp("taki",{k:"渦潮",r:"うずしお",vi:"xoáy nước biển",art:"kappa",pal:"kappa3",v:3,g:3,t:["water"],pv:"kappa",b:[90,80,86,72],cr:.06,d:"Đuôi cuộn tròn như dòng nước xoáy, trên đầu có vây vàng như vương miện. Vẫy đuôi là biển nổi xoáy.",jx:"鳴門の渦潮はとても有名だ。",jv:"Xoáy nước ở Naruto rất nổi tiếng."});
sp("pachi",{k:"ぱちぱち",r:"ぱちぱち",vi:"lách tách (tiếng nổ nhỏ)",art:"raiju",v:1,g:1,t:["elec"],nx:"inazuma",ev:12,b:[40,48,40,60],cr:.45,d:"Chồn con lông bông xù tích điện, đuôi hình tia chớp. Ôm vào là tóc dựng lên lách tách.",jx:"火がぱちぱちと燃えている。",jv:"Lửa cháy lách tách."});
sp("inazuma",{k:"稲妻",r:"いなずま",vi:"tia chớp",art:"raiju",v:2,g:2,t:["elec"],nx:"raijuu",ev:26,pv:"pachi",b:[56,68,52,82],cr:.2,d:"Chạy nhanh như chớp, cổ quàng chuỗi mây trắng. Đuôi răng cưa sáng lên khi nó vui.",jx:"空に稲妻が光った。",jv:"Tia chớp lóe trên bầu trời."});
sp("raijuu",{k:"雷",r:"かみなり",vi:"sấm sét",art:"raiju",v:3,g:3,t:["elec","air"],pv:"inazuma",b:[74,90,68,104],cr:.06,d:"Bờm là cả một đám mây giông, trên đầu mọc hai sừng tia chớp. Gầm một tiếng là trời nổi sấm.",jx:"遠くで雷が鳴っている。",jv:"Sấm đang rền ở đằng xa."});
sp("donguri",{k:"石",r:"いし",vi:"hòn đá",art:"tanuki",v:1,g:1,t:["earth"],nx:"tanuki",ev:12,b:[52,46,54,38],cr:.45,d:"Gấu túi con đội một phiến đá trên đầu. Ngủ ở đâu cũng được, kể cả giữa đường.",jx:"川で丸い石を拾った。",jv:"Đã nhặt một hòn đá tròn ở sông."});
sp("tanuki",{k:"岩",r:"いわ",vi:"tảng đá",art:"tanuki",v:2,g:2,t:["earth"],nx:"bunbuku",ev:26,pv:"donguri",b:[72,62,72,50],cr:.2,d:"Lưng mọc thêm những phiến đá cứng. Cuộn tròn lăn xuống dốc thì không gì cản được.",jx:"大きな岩の上で休んだ。",jv:"Đã nghỉ trên một tảng đá lớn."});
sp("bunbuku",{k:"山",r:"やま",vi:"núi",art:"tanuki",v:3,g:3,t:["earth","plant"],pv:"tanuki",b:[100,80,96,60],cr:.06,d:"Lớn đến mức lưng thành cả một ngọn núi nhỏ, có tuyết và cây thông. Chim hay đến làm tổ.",jx:"週末に山に登りました。",jv:"Cuối tuần đã leo núi."});
sp("soyo",{k:"そよ風",r:"そよかぜ",vi:"gió nhẹ",art:"bird",pal:"bird",v:1,g:1,t:["air"],nx:"tsumuji",ev:12,b:[40,46,40,58],cr:.45,d:"Chú chim tròn vo, vỗ cánh là có làn gió mát thổi qua.",jx:"窓からそよ風が入ってくる。",jv:"Gió nhẹ thổi vào từ cửa sổ."});
sp("tsumuji",{k:"旋風",r:"つむじかぜ",vi:"gió xoáy",art:"bird",pal:"bird2",v:2,g:2,t:["air"],nx:"tengu",ev:26,pv:"soyo",b:[56,66,52,80],cr:.2,d:"Chiếc mào xoắn như cơn lốc. Bay vòng vòng làm lá cây xoay tít.",jx:"つむじ風で落ち葉が舞い上がった。",jv:"Gió xoáy làm lá rụng bay lên."});
sp("tengu",{k:"嵐",r:"あらし",vi:"bão",art:"bird",pal:"bird3",v:3,g:3,t:["air","water"],pv:"tsumuji",b:[72,92,66,100],cr:.06,d:"Đôi cánh viền mây trắng, mào hình tia chớp. Dang cánh ra là trời nổi gió mưa.",jx:"嵐で電車が止まった。",jv:"Tàu điện dừng vì bão."});
sp("komainu",{k:"星",r:"ほし",vi:"ngôi sao",art:"koma",v:1,g:1,t:["light"],nx:"shishi",ev:18,b:[52,50,56,44],cr:.35,d:"Cún con có ngôi sao vàng trên trán. Ban đêm chóp đuôi sáng lấp lánh để dẫn đường.",jx:"今夜は星がとてもきれいだ。",jv:"Đêm nay sao đẹp quá."});
sp("shishi",{k:"流れ星",r:"ながれぼし",vi:"sao băng",art:"koma",v:2,g:3,t:["light","air"],pv:"komainu",b:[84,82,90,62],cr:.1,d:"Sói sao chạy nhanh đến mức để lại vệt sáng như sao băng. Ai nhìn thấy là được một điều ước.",jx:"流れ星に願いごとをした。",jv:"Đã ước một điều khi thấy sao băng."});
sp("koneko",{k:"夜",r:"よる",vi:"đêm",art:"cat",v:1,g:1,t:["shadow"],nx:"nekomata",ev:18,b:[42,50,40,58],cr:.35,d:"Mèo con lông màu trời đêm lấm tấm sao, chóp đuôi treo một vầng trăng nhỏ. Ban ngày ngủ, đêm mới đi dạo.",jx:"夜になると、星が見える。",jv:"Khi đêm xuống thì nhìn thấy sao."});
sp("nekomata",{k:"月夜",r:"つきよ",vi:"đêm trăng",art:"cat",v:2,g:3,t:["shadow"],pv:"koneko",b:[70,88,64,96],cr:.1,d:"Báo đêm mang vầng trăng khuyết ở chóp đuôi, lông lấm tấm sao. Đi không một tiếng động.",jx:"月夜の道を一人で歩いた。",jv:"Một mình đi trên con đường đêm trăng."});
sp("yume",{k:"夢",r:"ゆめ",vi:"giấc mơ",art:"baku",v:1,g:1,t:["shadow"],nx:"baku",ev:18,b:[56,40,52,40],cr:.35,d:"Heo vòi con có sọc như quả dưa hấu, lúc nào cũng ngủ gật với chiếc mũ ngủ.",jx:"ゆうべ、空を飛ぶ夢を見た。",jv:"Tối qua mơ thấy mình bay trên trời."});
sp("baku",{k:"獏",r:"ばく",vi:"heo vòi",art:"baku",v:2,g:3,t:["shadow","light"],pv:"yume",b:[92,70,84,56],cr:.1,d:"Heo vòi lớn có tấm 'yên' trắng trên lưng. Một đám mây mơ màng lúc nào cũng bay theo nó.",jx:"動物園で獏を見た。",jv:"Đã xem heo vòi ở sở thú."});
sp("tsubomi",{k:"蕾",r:"つぼみ",vi:"nụ hoa",art:"snail",v:1,g:1,t:["plant"],nx:"ajisai",ev:18,b:[50,40,62,30],cr:.35,d:"Ốc sên mang vỏ là một nụ hoa khép kín. Chờ mưa đầu mùa để nở.",jx:"桜のつぼみがふくらんできた。",jv:"Nụ hoa anh đào đã căng lên."});
sp("ajisai",{k:"紫陽花",r:"あじさい",vi:"hoa cẩm tú cầu",art:"snail",v:2,g:3,t:["plant","water"],pv:"tsubomi",b:[88,64,100,40],cr:.1,d:"Vỏ nở thành chùm cẩm tú cầu đủ màu. Mùa mưa là mùa nó đẹp nhất.",jx:"梅雨になると、あじさいが咲く。",jv:"Vào mùa mưa, hoa cẩm tú cầu nở."});
sp("yuge",{k:"湯気",r:"ゆげ",vi:"hơi nước bốc lên",art:"capy",v:1,g:1,t:["earth"],nx:"onsen",ev:18,b:[60,44,56,32],cr:.35,d:"Chuột lang nước con đội quả yuzu. Ở đâu có hơi ấm là nó lim dim ngủ.",jx:"お茶から湯気が出ている。",jv:"Hơi nước bốc lên từ tách trà."});
sp("onsen",{k:"温泉",r:"おんせん",vi:"suối nước nóng",art:"capy",v:2,g:3,t:["earth","water"],pv:"yuge",b:[100,66,88,40],cr:.1,d:"Ngâm mình trong chậu gỗ, khăn vắt trên đầu. Ai ngồi cạnh cũng thấy thư thái.",jx:"週末に家族で温泉に行った。",jv:"Cuối tuần đã đi suối nước nóng cùng gia đình."});
sp("kasa",{k:"雨",r:"あめ",vi:"mưa",art:"kasa",v:1,g:1,t:["water"],nx:"karakasa",ev:18,b:[44,48,44,56],cr:.35,d:"Ếch con cầm lá khoai làm ô. Nghe tiếng mưa là nhảy ra hát.",jx:"雨が降ってきた。",jv:"Trời đổ mưa rồi."});
sp("karakasa",{k:"梅雨",r:"つゆ",vi:"mùa mưa",art:"kasa",v:2,g:3,t:["water","plant"],pv:"kasa",b:[72,82,66,90],cr:.1,d:"Ếch lớn đội lá sen như nón, kéo theo một đám mây nhỏ tưới mưa cho vườn.",jx:"梅雨は六月ごろに始まる。",jv:"Mùa mưa bắt đầu vào khoảng tháng Sáu."});
sp("kingyo",{k:"金魚",r:"きんぎょ",vi:"cá vàng",art:"fish",v:1,g:2,t:["water"],b:[60,58,58,66],cr:.25,d:"Cá vàng bơi trong không khí như bơi trong nước. Hay xuất hiện ở hội chợ mùa hè.",jx:"夏祭りで金魚すくいをした。",jv:"Đã chơi vớt cá vàng ở lễ hội mùa hè."});
sp("hotaru",{k:"蛍",r:"ほたる",vi:"đom đóm",art:"fly",v:1,g:1,t:["light","plant"],b:[46,46,46,70],cr:.25,d:"Đèn ở đuôi sáng lên mỗi khi nó vui. Một đàn bay lên là cả bờ sông lấp lánh.",jx:"川の近くで蛍が光っていた。",jv:"Đom đóm phát sáng gần bờ sông."});
sp("kirin",{k:"虹",r:"にじ",vi:"cầu vồng",art:"kirin",v:1,g:3,t:["light","air"],b:[95,100,90,100],cr:.03,leg:1,d:"Ngựa con bờm bảy sắc, bước trên những gợn mây. Chỉ hiện ra với người học chăm chỉ.",jx:"雨のあとで虹が出た。",jv:"Sau cơn mưa cầu vồng hiện ra."});
sp("ryuu",{k:"竜",r:"りゅう",vi:"rồng",art:"dragon",v:1,g:3,t:["water","air"],b:[105,105,95,90],cr:.03,leg:1,d:"Rồng ngọc ôm viên ngọc ước, ngồi trên mây. Chỉ gặp được người kiên trì đến cùng.",jx:"竜は雲の上に住んでいると言われる。",jv:"Người ta nói rồng sống trên những tầng mây."});
L.LIST=Object.keys(L.SP);


/* ================= PHONG CÁCH 2: dáng sinh vật kiểu game bắt quái (thân, tay chân, tư thế, đổ bóng hai tông) =================
   Vẽ nghiêng 3/4 nhìn sang trái; bên người chơi được lật lại để nhìn sang phải. */
const ART2={};
function X2(P){ const defs={}; const ol=c=>dk(c,.7);
  const cel=c=>{ const id="c"+P.u+"_"+c.replace("#",""); if(!defs[id]) defs[id]=`<linearGradient id="${id}" x1="0" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="${lt(c,.4)}"/><stop offset=".3" stop-color="${lt(c,.12)}"/><stop offset=".3" stop-color="${c}"/><stop offset=".66" stop-color="${c}"/><stop offset=".66" stop-color="${dk(c,.2)}"/><stop offset="1" stop-color="${dk(c,.24)}"/></linearGradient>`; return `url(#${id})` };
  const sh=(d,c,x,w)=>`<path d="${d}" fill="${cel(c)}" stroke="${ol(c)}" stroke-width="${w||2.2}" stroke-linejoin="round" stroke-linecap="round"${x||""}/>`;
  const fl=(d,c,x)=>`<path d="${d}" fill="${c}"${x||""}/>`;
  const ln=(d,c,w,x)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||1.6}" stroke-linecap="round" stroke-linejoin="round"${x||""}/>`;
  const el=(cx,cy,rx,ry,c,a,x)=>`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${cel(c)}" stroke="${ol(c)}" stroke-width="2.2"${a?rot(a,cx,cy):""}${x||""}/>`;
  /* ống cong thon dần: tay, chân, cổ, đuôi */
  const tube=(p0,p1,p2,w0,w1)=>{ const L=[],R=[]; const N=14; for(let i=0;i<=N;i++){ const t=i/N, a=(1-t)*(1-t), b=2*(1-t)*t, c=t*t; const x=a*p0[0]+b*p1[0]+c*p2[0], y=a*p0[1]+b*p1[1]+c*p2[1];
      const dx=2*(1-t)*(p1[0]-p0[0])+2*t*(p2[0]-p1[0]), dy=2*(1-t)*(p1[1]-p0[1])+2*t*(p2[1]-p1[1]); const l=Math.hypot(dx,dy)||1; const w=(w0+(w1-w0)*t)/2; L.push([x-dy/l*w,y+dx/l*w]); R.push([x+dy/l*w,y-dx/l*w]) }
    const e1=R[R.length-1], e0=L[0]; return "M"+L.map(q=>f(q[0])+","+f(q[1])).join("L")+`A${f(w1/2)},${f(w1/2)} 0 0 0 ${f(e1[0])},${f(e1[1])}L`+R.reverse().map(q=>f(q[0])+","+f(q[1])).join("L")+`A${f(w0/2)},${f(w0/2)} 0 0 0 ${f(e0[0])},${f(e0[1])}Z` };
  const ear=(b1,tip,b2,k)=>{ k=k||.35; const m1=[(b1[0]+tip[0])/2,(b1[1]+tip[1])/2], m2=[(b2[0]+tip[0])/2,(b2[1]+tip[1])/2]; const n=(a,b,s)=>{ const dx=b[0]-a[0], dy=b[1]-a[1]; return [-dy*s,dx*s] };
    const o1=n(b1,tip,-k), o2=n(tip,b2,-k); return `M${f(b1[0])},${f(b1[1])}Q${f(m1[0]+o1[0])},${f(m1[1]+o1[1])} ${f(tip[0])},${f(tip[1])}Q${f(m2[0]+o2[0])},${f(m2[1]+o2[1])} ${f(b2[0])},${f(b2[1])}Z` };
  /* mắt anime: tròng màu, con ngươi, hai đốm sáng; sharp = mí mắt xếch cho dạng cuối */
  const eye=(x,y,rx,ry,iris,o)=>{ o=o||{}; const lk=o.look||-.18; const yo=ry*1.02, yi=ry*.8, a1=o.flip?yi:yo, a2=o.flip?yo:yi;
    const lid=o.sharp?`<path d="M${f(x-rx-1.2)},${f(y-a1)}L${f(x+rx+1.2)},${f(y-a2)}L${f(x+rx+1.2)},${f(y-ry-1.6)}L${f(x-rx-1.2)},${f(y-ry-1.6)}Z" fill="${o.skin||"#fff"}"/><path d="M${f(x-rx-.6)},${f(y-a1+.2)}L${f(x+rx+.6)},${f(y-a2+.2)}" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>`:"";
    if(o.mood==="happy") return `<path d="M${f(x-rx)},${f(y+ry*.2)}Q${f(x)},${f(y-ry*1.1)} ${f(x+rx)},${f(y+ry*.2)}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
    if(o.mood==="ko") return `<path d="M${f(x-rx*.8)},${f(y-ry*.6)}L${f(x+rx*.8)},${f(y+ry*.6)}M${f(x+rx*.8)},${f(y-ry*.6)}L${f(x-rx*.8)},${f(y+ry*.6)}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
    if(o.mood==="hurt") return `<path d="M${f(x-rx)},${f(y-ry*.6)}L${f(x+rx*.6)},${f(y)}L${f(x-rx)},${f(y+ry*.6)}" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<g class="lt-eye"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${INK}"/><ellipse cx="${f(x+rx*lk*.6)}" cy="${f(y+ry*.16)}" rx="${f(rx*.78)}" ry="${f(ry*.74)}" fill="${iris}"/><ellipse cx="${f(x+rx*lk*.6)}" cy="${f(y+ry*.42)}" rx="${f(rx*.56)}" ry="${f(ry*.34)}" fill="${lt(iris,.35)}" opacity=".8"/><ellipse cx="${f(x+rx*lk)}" cy="${f(y+ry*.08)}" rx="${f(rx*.36)}" ry="${f(ry*.46)}" fill="#160d24"/><ellipse cx="${f(x-rx*.34)}" cy="${f(y-ry*.4)}" rx="${f(rx*.42)}" ry="${f(ry*.3)}" fill="#fff"/><circle cx="${f(x+rx*.34)}" cy="${f(y+ry*.38)}" r="${f(rx*.17)}" fill="#fff"/></g>${lid}` };
  const blushA=(x,y,r)=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r||3.6)}" ry="${f((r||3.6)*.55)}" fill="#ff7f9f" opacity=".55"/>`;
  const plume=(x0,y0,x1,y1,w,bend)=>{ const dx=x1-x0, dy=y1-y0, Lg=Math.hypot(dx,dy)||1, nx=-dy/Lg, ny=dx/Lg; bend=bend||0;
    const Pt=(t,k)=>{ const bb=bend*Math.sin(Math.PI*Math.min(t,1)); return f(x0+dx*t+nx*(k*w+bb))+","+f(y0+dy*t+ny*(k*w+bb)) };
    return `M${Pt(0,.2)}C${Pt(.28,.62)} ${Pt(.74,.6)} ${Pt(.95,.2)}Q${Pt(1.08,0)} ${Pt(.95,-.2)}C${Pt(.74,-.58)} ${Pt(.28,-.5)} ${Pt(0,-.2)}Z` };
  const tipOf=(x0,y0,x1,y1,bend)=>[x1,y1];
  const fluff=(cx,cy,rx,ry,n,amp)=>{ let d=""; for(let i=0;i<n;i++){ const a0=i/n*2*Math.PI, a1=(i+1)/n*2*Math.PI, am=(a0+a1)/2; const p0=[cx+Math.cos(a0)*rx,cy+Math.sin(a0)*ry], p1=[cx+Math.cos(a1)*rx,cy+Math.sin(a1)*ry], pm=[cx+Math.cos(am)*(rx+amp*1.9),cy+Math.sin(am)*(ry+amp*1.9)];
      d+=(i?"":`M${f(p0[0])},${f(p0[1])}`)+`Q${f(pm[0])},${f(pm[1])} ${f(p1[0])},${f(p1[1])}` } return d+"Z" };
  const rr=(x,y,w,h,r)=>`M${f(x+r)},${f(y)}H${f(x+w-r)}A${f(r)},${f(r)} 0 0 1 ${f(x+w)},${f(y+r)}V${f(y+h-r)}A${f(r)},${f(r)} 0 0 1 ${f(x+w-r)},${f(y+h)}H${f(x+r)}A${f(r)},${f(r)} 0 0 1 ${f(x)},${f(y+h-r)}V${f(y+r)}A${f(r)},${f(r)} 0 0 1 ${f(x+r)},${f(y)}Z`;
  const face=(cx,cy,sep,er,o)=>{ o=o||{}; let r=""; const ry=er*1.22;
    if(o.muz) r+=`<ellipse cx="${f(cx)}" cy="${f(cy+er*1.75)}" rx="${f(o.muz[0])}" ry="${f(o.muz[1])}" fill="${o.muz[2]}"/>`;
    r+=eye(cx-sep,cy,er,ry,o.iris||"#3a2a5a",{mood:o.mood,sharp:o.sharp,skin:o.skin})+eye(cx+sep,cy,er,ry,o.iris||"#3a2a5a",{mood:o.mood,sharp:o.sharp,flip:1,skin:o.skin});
    if(o.blush!==false) r+=blushA(cx-sep-er*1.25,cy+er*1.35,er*.78)+blushA(cx+sep+er*1.25,cy+er*1.35,er*.78);
    const ny=cy+er*1.3; let my=ny;
    if(o.nose!==false&&o.m!=="beak"){ r+=`<path d="M${f(cx-1.8)},${f(ny)}Q${f(cx)},${f(ny-1)} ${f(cx+1.8)},${f(ny)}L${f(cx)},${f(ny+1.9)}Z" fill="${o.nose||INK}"/>`; my=ny+1.9 }
    const m=o.mood==="ko"?"s":o.m||"w";
    if(m==="w") r+=ln(`M${f(cx)},${f(my)}Q${f(cx-1.5)},${f(my+2.4)} ${f(cx-3.3)},${f(my+1.5)}M${f(cx)},${f(my)}Q${f(cx+1.5)},${f(my+2.4)} ${f(cx+3.3)},${f(my+1.5)}`,INK,1.25);
    else if(m==="o") r+=`<path d="M${f(cx-3.2)},${f(my+.6)}Q${f(cx)},${f(my+6.2)} ${f(cx+3.2)},${f(my+.6)}Z" fill="#c2415a" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><ellipse cx="${f(cx)}" cy="${f(my+3)}" rx="1.7" ry="1.1" fill="#ff9db0"/>`;
    else if(m==="beak") r+=`<path d="M${f(cx-3.4)},${f(ny-.6)}Q${f(cx)},${f(ny-2.4)} ${f(cx+3.4)},${f(ny-.6)}L${f(cx)},${f(ny+3.6)}Z" fill="${o.beak||"#ffb347"}" stroke="${dk(o.beak||"#ffb347",.5)}" stroke-width="1.3" stroke-linejoin="round"/>`;
    else if(m==="wide") r+=`<path d="M${f(cx-o.w)},${f(my-.5)}Q${f(cx)},${f(my+o.w*.55)} ${f(cx+o.w)},${f(my-.5)}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`;
    else r+=ln(`M${f(cx-2.8)},${f(my+.4)}Q${f(cx)},${f(my+2.8)} ${f(cx+2.8)},${f(my+.4)}`,INK,1.4);
    return r };
  const chibi=(c,cr,o)=>{ o=o||{}; return el(41,88.5,7,3.8,o.feet||c,-6)+el(59,88.5,7,3.8,o.feet||c,6)+el(50,77,14.5,11,c)+(o.belly===false?"":fl("M41,79C41,74 45,71 50,71C55,71 59,74 59,79C58,84 42,84 41,79Z",cr))+el(36.5,76,3.8,5,o.arm||c,30)+el(63.5,76,3.8,5,o.arm||c,-30) };
  const headC=(c,w)=>{ w=w||22; return sh(`M${50-w},56C${50-w},44 ${50-w*.45},37 50,37C${50+w*.45},37 ${50+w},44 ${50+w},56C${50+w},66 ${50+w*.4},72 50,72C${50-w*.4},72 ${50-w},66 ${50-w},56Z`,c) };
  const quad=(c,cr,o)=>{ o=o||{}; const lw=o.lw||10.5, paw=o.paw||cr, lh=o.lh||19;
    return {back:sh(rr(44,90-lh-3,lw-1.5,lh,4.5),dk(c,.14))+sh(rr(70,90-lh-3,lw-1.5,lh,4.5),dk(c,.14)),
      body:el(57,64,o.bx||20,o.by||13.5,c)+el(70,66,11,11,c)+(o.belly?fl("M42,70C48,76 62,78 72,74C62,79 48,78 42,70Z",cr):""),
      front:sh(rr(35,90-lh-1,lw,lh,5),c)+el(35+lw/2,89.2,lw*.64,3,paw)+sh(rr(64,90-lh+1,lw,lh-2,5),c)+el(64+lw/2,89.2,lw*.64,3,paw)} };
  const headQ=(c,cx,cy,rx,ry)=>sh(`M${f(cx-rx)},${f(cy+1)}C${f(cx-rx)},${f(cy-ry*.75)} ${f(cx-rx*.55)},${f(cy-ry)} ${f(cx)},${f(cy-ry)}C${f(cx+rx*.55)},${f(cy-ry)} ${f(cx+rx)},${f(cy-ry*.75)} ${f(cx+rx)},${f(cy+1)}C${f(cx+rx)},${f(cy+ry*.7)} ${f(cx+rx*.55)},${f(cy+ry)} ${f(cx)},${f(cy+ry)}C${f(cx-rx*.55)},${f(cy+ry)} ${f(cx-rx)},${f(cy+ry*.7)} ${f(cx-rx)},${f(cy+1)}Z`,c);
  const glow=()=>`<circle cx="50" cy="50" r="46" fill="url(#gg${P.u})" class="lt-glow" opacity=".45"/>`;
  return {defs,cel,sh,fl,ln,el,tube,ear,eye,blushA,ol,plume,fluff,rr,face,chibi,headC,quad,headQ,glow} }

/* ---- Thỏ lá: 双葉 (bé đứng) → 若葉 (thỏ chiến binh đứng hai chân) → 木霊 (thỏ hươu thần rừng bốn chân) ---- */
ART2.bun=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,tube,ear,eye,blushA}=X; const b=P.b, cr=P.l, lf=P.a, pk=P.a2; let s="";
  const mood=o&&o.mood;
  if(v===1){
    s+=el(65,80,5.5,5,lt(b,.6))+el(42,88,7.5,4.2,b,-8)+el(58,88.5,7,4,b,8);
    s+=sh("M38,82C34,70 40,64 50,64C60,64 66,70 62,82C58,89 42,89 38,82Z",b)+fl("M43,80C42,73 46,70 50,70C55,70 58,73 57,80C55,85 45,85 43,80Z",cr);
    s+=el(37,76,4,5.5,b,30)+el(63,76,4,5.5,-30?b:b,-30);
    s+=sh(ear([38,44],[33,22],[46,40],.32),b)+fl(ear([39,41],[35,27],[44,39],.25),pk,' opacity=".85"');
    s+=sh(ear([53,40],[60,20],[62,44],.32),b)+fl(ear([55,40],[59.5,26],[60,42],.25),pk,' opacity=".85"');
    s+=sh("M30,56C30,42 40,36 50,36C61,36 70,43 70,56C70,66 62,70 50,70C38,70 30,66 30,56Z",b);
    s+=fl("M36,62C38,56 44,56 47,60C49,57 53,57 55,60C58,56 64,56 66,62C62,68 40,68 36,62Z",cr,' opacity=".9"');
    s+=ln("M50,37Q49,31 50,27",dk(lf,.35),2)+sh(leafP(50,28,40,23,4.6),lf)+sh(leafP(50,28,61,21,4.8),lf);
    s+=eye(42,54,4.3,5.4,P.e,{mood})+eye(57,54,4.3,5.4,P.e,{mood})+blushA(36,61)+blushA(64,61);
    s+=fl("M48.4,60.2L51.6,60.2L50,62Z","#ff8fa8")+ln("M50,62Q48.5,64.2 46.8,63.4M50,62Q51.5,64.2 53.2,63.4",INK,1.3);
  } else if(v===2){
    const {plume,fluff,rr}=X;
    s+=sh("M54,50C66,51 77,62 79,79C73,75 69,80 64,85C62,77 58,72 52,70Z",lf)+ln("M56,54Q66,62 70,76",dk(lf,.35),1.2);
    s+=el(34,87.5,10,4.6,b,-4)+el(61,88,10,4.6,b,4)+ln("M27,87L29,89.5M31,88L32.5,90",dk(b,.4),1)+ln("M66,88.5L67.5,90.5M70,87.5L71,90",dk(b,.4),1);
    s+=el(40,78,9.5,9.5,b)+el(58,79,9.5,9.5,b);
    s+=sh(tube([60,61],[67,67],[65,74],9.5,8.5),b)+el(65,75,5.2,5,b);
    s+=el(49,67,15.5,15,b)+fl("M39,70C39,62 43,58 48,58C54,58 57,62 57,70C56,77 40,77 39,70Z",cr);
    s+=sh(tube([38,60],[30,58],[27,52],9.5,8.5),b)+el(26,50.5,5.8,5.6,b)+ln("M23.5,49L27,48.6M23.4,52L27,51.6",dk(b,.4),1.1);
    s+=sh(leafP(38,55,58,56,4.6),lf,"",1.8)+sh(leafP(55,55,70,62,4.2),lf,"",1.8);
    s+=sh(leafP(42,28,49,1,8.6),lf)+ln("M42.5,27L47,9",dk(lf,.35),1.2)+sh(leafP(51,28,72,7,8.6),lf)+ln("M52,27L66,12",dk(lf,.35),1.2);
    s+=sh("M28,42C28,29 37,24 47,24C58,24 66,30 66,42C66,46 65,49 63,51L70,52L62,54C58,56 53,57 47,57C41,57 36,56 32,54L24,52L31,50C29,48 28,45 28,42Z",b);
    s+=fl("M33,48C35,44 40,44 43,47C45,44 50,44 52,47C55,44 60,44 62,48C58,55 37,55 33,48Z",cr,' opacity=".92"');
    s+=ln("M47,25Q46.5,22 47,20",dk(lf,.35),1.6)+sh(leafP(47,21,41,17,2.8),lf,"",1.4)+sh(leafP(47,21,53,16,2.8),lf,"",1.4);
    s+=eye(40,40,4.4,5.4,P.e,{mood})+eye(54,40,4.4,5.4,P.e,{mood})+blushA(34,47,3.2)+blushA(60,47,3.2);
    s+=fl("M45.6,46.2L48.4,46.2L47,47.8Z","#ff8fa8")+`<path d="M43,49.2Q47,53 51,49.2Z" fill="#c2415a" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`;
  } else {
    const {plume,fluff,rr}=X;
    s+=C(50,50,46,"url(#gg"+P.u+")",null,' class="lt-glow" opacity=".5"');
    s+=sh(plume(80,58,95,34,11,3),lf)+sh(plume(84,52,94,38,6,2),lt(lf,.3),"",1.2);
    s+=sh(rr(47,66,10,22,5),dk(b,.14))+sh(rr(74,66,10,22,5),dk(b,.14));
    s+=el(60,61,25,16.5,b)+el(74,64,13.5,13.5,b);
    s+=[[56,50,3.2],[66,48,2.6],[76,52,3]].map(([x,y,r])=>flower(x,y,r,pk)).join("");
    s+=[[52,62],[60,66],[68,60],[78,70]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?1.4:2}" fill="#f6ffb5" class="lt-tw" style="animation-delay:${i*.3}s"/>`).join("");
    s+=sh(rr(36,68,12,21,6),b)+el(42,89.6,7.5,3,dk("#8b5a3c",.1))+sh(rr(68,70,12,19,6),b)+el(74,89.6,7.5,3,dk("#8b5a3c",.1));
    s+=sh(fluff(37,55,14,13,9,2.2),lt(lf,.12));
    s+=sh(leafP(33,29,58,15,7.2),lf)+ln("M34,28.5L50,19",dk(lf,.35),1.1);
    s+=ln("M22,27Q18,15 12,9M18.5,17Q13,16.5 9,19.5M15,12Q15,7 18,4",dk("#8b5a3c",.1),4)+ln("M22,27Q18,15 12,9M18.5,17Q13,16.5 9,19.5M15,12Q15,7 18,4",lt("#8b5a3c",.25),1.6);
    s+=ln("M31,25Q33,13 39,7M34,15Q40,13 45,16M37,9Q36,5 37,2",dk("#8b5a3c",.1),4)+ln("M31,25Q33,13 39,7M34,15Q40,13 45,16M37,9Q36,5 37,2",lt("#8b5a3c",.25),1.6);
    s+=flower(12,8.5,4,pk)+flower(8.5,19.5,3.4,pk)+flower(18,3.5,3,pk)+flower(39.5,6.5,4,pk)+flower(45.5,16,3.4,pk)+flower(37,2.5,2.8,pk);
    s+=sh("M12,39C12,29 19,24 28,24C37,24 44,29 44,39C44,47 37,52 28,52C19,52 12,47 12,39Z",b);
    s+=fl("M21,46.5C21,43 24,41.5 28,41.5C32,41.5 35,43 35,46.5C35,50 32,51 28,51C24,51 21,50 21,46.5Z",cr);
    s+=eye(22,37,3.9,4.8,P.e,{mood,sharp:1,skin:b})+eye(34,37,3.9,4.8,P.e,{mood,sharp:1,flip:1,skin:b})+blushA(16.5,44,2.8)+blushA(39.5,44,2.8);
    s+=`<path d="M26.4,43.2Q28,42.4 29.6,43.2L28,44.8Z" fill="${INK}"/>`+ln("M28,44.8Q26.6,47 25,46.2M28,44.8Q29.4,47 31,46.2",INK,1.2)+ln("M14,41L17,40.6M42,41L39,40.6",lt(lf,.3),1.6);
  }
  return {s,defs:X.defs} };

/* ---- Cáo lửa  return {s,defs:X.defs} };

/* ---- Cáo lửa: 火の粉 (cáo con ngồi) → 狐火 (cáo hai đuôi đang chạy) → 焔 (hồ ly ba đuôi lửa) ---- */
ART2.fox=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,tube,ear,eye,blushA}=X; const b=P.b, cr=P.c||P.l, F1=P.a2, F2=P.a; let s=""; const mood=o&&o.mood;
  const fla=(x,y,h,w,a)=>`<g${rot(a||0,x,y)}>${flame(x,y,h,w,F1,F2)}</g>`;
  if(v===1){
    s+=sh(tube([64,82],[82,80],[80,58],12,9),b)+sh(tube([79,64],[80,58],[79,54],9,7),cr)+fla(79,54,12,9,8);
    s+=el(66,82,9,7,b)+el(70,89,6,3,dk(b,.1));
    s+=sh("M42,84C38,72 44,62 54,62C64,62 70,70 68,82C66,90 46,91 42,84Z",b)+fl("M46,82C44,74 48,68 53,68C58,68 61,74 60,81C58,86 48,86 46,82Z",cr);
    s+=sh(tube([48,74],[47,82],[46,88],6,5),b)+el(45,89.5,5,2.8,cr)+sh(tube([56,74],[57,82],[56,88],6,5),b)+el(56,89.5,5,2.8,cr);
    s+=sh(ear([30,46],[24,20],[42,36],.18),b)+fl(ear([31.5,42],[27,26],[39,36],.12),"#ffd8a8")+fl(ear([33,40],[29,31],[37,36],.1),F1,' opacity=".55"');
    s+=sh(ear([50,36],[62,14],[64,42],.18),b)+fl(ear([53,36],[61,21],[61,40],.12),"#ffd8a8")+fl(ear([55,37],[60,28],[60,39],.1),F1,' opacity=".55"');
    s+=sh("M26,56C24,44 34,36 46,36C58,36 66,44 66,54C66,60 63,64 58,66L64,70L54,69C50,71 42,71 38,69L28,70L32,65C28,63 26,60 26,56Z",b);
    s+=fl("M30,60C32,56 38,56 42,59L46,66C40,69 33,67 30,60Z",cr)+fl("M62,60C60,56 54,56 50,59L48,66C54,69 60,67 62,60Z",cr,' opacity=".9"');
    s+=fl("M44.5,59.5C45.5,58.6 48.5,58.6 49.5,59.5L47,61.8Z",INK)+ln("M47,61.8Q45.5,64 43.5,63.2M47,61.8Q48.5,64 50.5,63.2",INK,1.3);
    s+=eye(38,52,4.2,5.2,P.e,{mood})+eye(54,52,4.2,5.2,P.e,{mood})+blushA(33,59)+blushA(60,59);
    s+=fla(46,42,9,7)+ln("M34,56L29,55M60,56L65,55",dk(F1,.1),1.4);
  } else if(v===2){
    const {plume,fluff,rr}=X;
    const tl=(x0,y0,x1,y1,w,bd)=>{ const dx=x1-x0, dy=y1-y0, L2=Math.hypot(dx,dy); const a=Math.atan2(dy,dx)*180/Math.PI+90; return sh(plume(x0,y0,x1,y1,w,bd),b)+sh(plume(x0+dx*.62,y0+dy*.62,x1,y1,w*.62,bd*.3),cr,"",1.6)+`<g${rot(a,x1,y1)}>${flame(x1,y1+3,13,10,F1,F2)}</g>` };
    s+=tl(70,62,90,24,13,4)+tl(72,64,97,46,12,-3);
    s+=sh(rr(44,68,9,19,4.5),dk(b,.14))+sh(rr(70,68,9,19,4.5),dk(b,.14));
    s+=el(57,64,20,13.5,b)+el(70,66,11,11,b);
    s+=sh(rr(35,70,10.5,19,5),b)+el(40.2,89.2,6.6,3,cr)+sh(rr(64,72,10.5,17,5),b)+el(69.2,89.2,6.6,3,cr);
    s+=sh(fluff(40,60,9,10,7,1.6),cr);
    s+=sh(fluff(34,48,15,7,8,1.6),cr);
    s+=sh(ear([20,34],[13,8],[33,26],.16),b)+fl(ear([22,30],[16.5,14],[30,27],.1),"#ffd8a8")+fl(ear([24,29],[19,19],[29,27],.08),F1,' opacity=".5"');
    s+=sh(ear([36,27],[46,4],[50,32],.16),b)+fl(ear([38.5,27],[45.5,11],[47.5,30],.1),"#ffd8a8")+fl(ear([40.5,28],[45,17],[46,29],.08),F1,' opacity=".5"');
    s+=sh("M15,41C15,31 23,26 32,26C42,26 49,31 49,41C49,49 42,54 32,54C22,54 15,49 15,41Z",b);
    s+=fl("M24,48.5C24,44.5 27.5,43 32,43C36.5,43 40,44.5 40,48.5C40,52 36.5,53 32,53C27.5,53 24,52 24,48.5Z",cr);
    s+=eye(25,39,4.1,5.1,P.e,{mood})+eye(39,39,4.1,5.1,P.e,{mood})+blushA(19.5,46,2.8)+blushA(44.5,46,2.8);
    s+=`<path d="M30.2,45.2Q32,44.2 33.8,45.2L32,47Z" fill="${INK}"/>`+ln("M32,47Q30.4,49.4 28.6,48.6M32,47Q33.6,49.4 35.4,48.6",INK,1.2);
    s+=ln("M19,42L15.5,43.5M45,42L48.5,43.5",F1,1.8)+flame(32,30,8,6.5,F1,F2);
    s+=[[8,20],[58,14]].map(([x,y],i)=>`<g class="lt-fl" style="animation-delay:${i*.5}s">${flame(x,y,11,9,F1,"#fff4c2",op(.92))}</g>`).join("");
  } else {
    const {plume,fluff,rr}=X;
    const tl=(x0,y0,x1,y1,w,bd)=>{ const dx=x1-x0, dy=y1-y0; const a=Math.atan2(dy,dx)*180/Math.PI+90; return sh(plume(x0,y0,x1,y1,w,bd),b)+sh(plume(x0+dx*.6,y0+dy*.6,x1,y1,w*.62,bd*.3),cr,"",1.6)+`<g${rot(a,x1,y1)}>${flame(x1,y1+3,14,11,F1,F2)}</g>` };
    s+=C(52,48,46,"url(#gg"+P.u+")",null,' class="lt-glow" opacity=".45"');
    s+=tl(70,58,84,14,13,3)+tl(72,60,95,30,13,2)+tl(73,62,97,52,12,-3);
    s+=sh(rr(45,66,10,22,5),dk(b,.14))+sh(rr(72,66,10,22,5),dk(b,.14));
    s+=el(58,62,21,14,b)+el(72,64,12.5,12.5,b);
    s+=sh(rr(35,68,11.5,21,5.5),b)+el(40.8,89.4,7,3,cr)+sh(rr(65,70,11.5,19,5.5),b)+el(70.8,89.4,7,3,cr)+ln("M37,76L41,78M37,81L41,83M67,78L71,80",F1,1.8);
    for(let i=0;i<9;i++){ const a=(-200+i*28)*Math.PI/180; const x=36+Math.cos(a)*15, y=50+Math.sin(a)*14; s+=`<g${rot(i*28-200+90,x,y)}>${flame(x,y,12,9,F1,F2)}</g>` }
    s+=sh(fluff(37,52,14,12,9,2),cr);
    s+=sh(ear([16,26],[9,0],[29,19],.16),b)+fl(ear([18,22],[12.5,6],[26,19],.1),"#ffd8a8")+`<g${rot(-20,9,2)}>${flame(9,4,8,6,F1,F2)}</g>`;
    s+=sh(ear([32,20],[42,-2],[46,24],.16),b)+fl(ear([34.5,20],[41.5,5],[43.5,22],.1),"#ffd8a8")+`<g${rot(15,42,0)}>${flame(42,2,8,6,F1,F2)}</g>`;
    s+=sh("M11,34C11,24 19,19 28.5,19C38,19 46,24 46,34C46,42 39,47 28.5,47C18,47 11,42 11,34Z",b);
    s+=fl("M21,41.5C21,37.8 24.4,36.4 28.5,36.4C32.6,36.4 36,37.8 36,41.5C36,44.8 32.6,46 28.5,46C24.4,46 21,44.8 21,41.5Z",cr);
    s+=eye(21.5,32,4,4.8,"#ffb703",{mood,sharp:1,skin:b})+eye(35.5,32,4,4.8,"#ffb703",{mood,sharp:1,flip:1,skin:b});
    s+=`<path d="M26.8,38.2Q28.5,37.3 30.2,38.2L28.5,40Z" fill="${INK}"/>`+ln("M28.5,40Q27,42.2 25.3,41.4M28.5,40Q30,42.2 31.7,41.4",INK,1.2);
    s+=ln("M16,36L11.5,38M16.5,38.6L12.5,41.6M41,36L45.5,38M40.5,38.6L44.5,41.6",F1,1.9)+ln("M28.5,22.5L28.5,26.5M26,23.5L28.5,26.5L31,23.5",F1,1.9);
    s=`<g transform="translate(2,4) scale(.94)">${s}</g>`;
  }
  return {s,defs:X.defs} };

/* ---- Kỳ giông nước: 雫 (bé) → 波 (sóng) → 渦潮 (xoáy nước) ---- */
ART2.kappa=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,tube,ear,eye,blushA,plume,fluff,rr}=X; const b=P.b, cr=P.l, gl=P.a, gl2=P.a2; let s=""; const mood=o&&o.mood;
  const frond=(x0,y0,x1,y1,w,bd)=>sh(plume(x0,y0,x1,y1,w,bd),gl,"",1.8)+ln(`M${x0},${y0}Q${f((x0+x1)/2)},${f((y0+y1)/2+bd*.6)} ${f(x1-(x1-x0)*.12)},${f(y1-(y1-y0)*.12)}`,dk(gl,.25),1.1);
  const smile=(x,y,w)=>`<path d="M${f(x-w)},${f(y)}Q${f(x)},${f(y+w*.55)} ${f(x+w)},${f(y)}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
  if(v===1){
    s+=sh(plume(58,80,82,70,10,-3),b)+fl(plume(64,78,82,70,5,-2),lt(b,.45),' opacity=".8"');
    s+=el(40,88.5,6.4,3.6,b,-6)+el(58,88.5,6.4,3.6,b,6);
    s+=el(50,77,14.5,10.5,b)+fl("M41,79C41,74 45,72 50,72C55,72 59,74 59,79C58,84 42,84 41,79Z",cr);
    s+=el(36,77,3.6,4.8,b,30)+el(64,77,3.6,4.8,b,-30);
    s+=frond(30,52,15,42,5.5,-2)+frond(29,58,12,56,5.5,0)+frond(30,64,15,70,5.5,2)+frond(70,52,85,42,5.5,2)+frond(71,58,88,56,5.5,0)+frond(70,64,85,70,5.5,-2);
    s+=sh("M27,58C27,46 37,40 50,40C63,40 73,46 73,58C73,68 64,73 50,73C36,73 27,68 27,58Z",b)+fl("M33,64C36,60 44,60 50,62C56,60 64,60 67,64C63,71 37,71 33,64Z",cr,' opacity=".85"');
    s+=`<path d="M50,43C52,46 54,48 54,50A4,4 0 0 1 46,50C46,48 48,46 50,43Z" fill="${lt(b,.6)}" stroke="${dk(b,.45)}" stroke-width="1.2"/>`;
    s+=eye(39,56,3.6,4.4,P.e,{mood})+eye(61,56,3.6,4.4,P.e,{mood})+blushA(34,63,3.4)+blushA(66,63,3.4)+smile(50,63,7);
  } else if(v===2){
    s+=sh(plume(64,70,97,56,14,-7),b)+sh("M70,64Q76,56 80,62Q85,53 89,59Q94,52 96,56",lt(b,.35),"",1.4).replace('fill="url','fill="none" data-x="url');
    s+=sh(rr(40,70,8.5,14,4),dk(b,.14))+sh(rr(62,70,8.5,14,4),dk(b,.14));
    s+=el(53,70,20,11.5,b);
    s+=sh("M38,61Q43,54 48,59Q53,52 58,58Q63,52 67,58Q71,54 73,60",lt(b,.4),"",1.4).replace(/fill="url\([^)]*\)"/,'fill="none"');
    s+=[[46,70],[56,73],[64,68],[52,66]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?1.4:1.9}" fill="${lt(b,.55)}"/>`).join("");
    s+=sh(rr(33,72,10,15,5),b)+el(37,88.6,7,3,b)+ln("M33,89L32,91M37,89.6L37,91.6M41,89L42,91",dk(b,.4),1)+sh(rr(58,73,10,14,5),b)+el(62.5,88.6,7,3,b);
    s+=frond(38,44,56,30,6,-3)+frond(40,50,60,44,6,0)+frond(38,56,56,60,6,3)+frond(20,42,8,30,5,2)+frond(18,48,4,44,5,0);
    s+=sh("M12,52C12,42 21,36 31,36C42,36 49,42 49,51C49,60 41,65 30,65C20,65 12,60 12,52Z",b)+fl("M16,58C19,55 26,55 30,57C35,55 42,55 45,58C41,64 20,64 16,58Z",cr,' opacity=".85"');
    s+=eye(23,50,3.8,4.6,P.e,{mood})+eye(37,50,3.8,4.6,P.e,{mood})+blushA(18,56,3)+blushA(43,56,3)+smile(30,57,7);
  } else {
    s+=C(50,50,46,"url(#gg"+P.u+")",null,' class="lt-glow" opacity=".45"');
    s+=sh(plume(66,66,90,44,16,-6),b)+`<circle cx="88" cy="40" r="10" fill="${lt(b,.25)}" stroke="${dk(b,.55)}" stroke-width="2"/>`+ln("M88,40m-6,0a6,6 0 1 1 6,6a4,4 0 1 1 -4,-4a2,2 0 1 1 2,2",lt(b,.75),1.6);
    s+=sh(rr(42,66,10,19,5),dk(b,.14))+sh(rr(66,66,10,19,5),dk(b,.14));
    s+=el(55,64,22,14,b);
    s+=sh("M36,54Q41,44 47,51Q52,41 58,49Q63,41 68,49Q73,43 77,52",lt(b,.4),"",1.4).replace(/fill="url\([^)]*\)"/,'fill="none"');
    s+=ln("M50,66m-6,0a6,6 0 1 1 6,6a4,4 0 1 1 -4,-4",lt(b,.6),1.6)+ln("M66,62m-4,0a4,4 0 1 1 4,4a2.6,2.6 0 1 1 -2.6,-2.6",lt(b,.6),1.4);
    s+=sh(rr(34,68,12,21,6),b)+el(40,89.4,8,3.2,b)+ln("M35,90L34,92M40,90.6L40,92.6M45,90L46,92",dk(b,.4),1.1)+sh(rr(62,70,12,19,6),b)+el(68,89.4,8,3.2,b);
    s+=frond(36,34,56,12,7,-4)+frond(39,40,62,26,7,-2)+frond(40,46,64,40,7,1)+frond(38,52,58,56,6,3)+frond(18,32,6,14,6,3)+frond(15,38,1,28,5.5,2);
    s+=sh("M30,26C26,16 30,8 34,4C35,12 38,18 40,26Z",gl2,"",1.6);
    s+=sh("M8,44C8,33 18,26 29,26C41,26 48,33 48,43C48,53 40,58 28,58C17,58 8,53 8,44Z",b)+fl("M12,50C15,47 22,47 27,49C32,47 40,47 43,50C39,57 16,57 12,50Z",cr,' opacity=".85"');
    s+=eye(20,41,3.8,4.6,"#ffd166",{mood,sharp:1,skin:b})+eye(35,41,3.5,4.4,"#ffd166",{mood,sharp:1,flip:1,skin:b})+smile(27,49,8)+ln("M14,36Q17,33 20,34",lt(b,.6),1.4);
    s+=[[8,72],[92,70],[20,16]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${3-i*.5}" fill="${lt(b,.55)}" stroke="${dk(b,.4)}" stroke-width="1" class="lt-tw" style="animation-delay:${i*.4}s"/>`).join("");
  }
  return {s,defs:X.defs} };

/* ---- Chồn sấm: ぱちぱち → 稲妻 → 雷 ---- */
ART2.raiju=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,ear,fluff,face,chibi,headC,quad,headQ,glow}=X; const b=P.b, cr=P.c||"#fff", y=P.a; let s=""; const mood=o&&o.mood;
  const bolt=(x,yy,k,a)=>`<g${rot(a||0,x,yy)}>${sh(boltP(x,yy,k),y,"",1.8)}</g>`;
  if(v===1){ s+=bolt(70,66,1.5,20)+chibi(b,cr)+headC(b)+sh(ear([30,46],[28,30],[42,40],.5),b)+sh(ear([58,40],[72,30],[70,46],.5),b)+fl(ear([33,44],[31.5,34],[40,40],.4),cr)+fl(ear([60,40],[69,33],[67,44],.4),cr);
    s+=puff(50,80,5,"#fff",dk(b,.3))+sh(boltP(50,43,.6),y,"",1.2)+face(50,55,8.6,4.4,{mood,iris:P.e,m:"o"})+[[14,40],[86,34]].map(([x,yy],i)=>spark(x,yy,4.2,y,` class="lt-tw" style="animation-delay:${i*.4}s"`)).join("") }
  else { const Q=quad(b,cr,{lw:v===3?11.5:10.5,belly:1}); const big=v===3;
    if(big) s+=glow();
    s+=bolt(86,42,big?2.6:2.2,18)+Q.back+Q.body+Q.front;
    s+=sh("M50,56L56,52L54,58L62,55",y,"",1.4).replace(/fill="url\([^)]*\)"/,'fill="none"')+ln("M60,58L64,54L63,59L68,56",dk(y,.1),2.2);
    if(big) s+=sh(fluff(33,46,19,15,11,2.4),"#e8ecff");
    else s+=[0,1,2,3,4,5].map(i=>`<circle cx="${22+i*4.6}" cy="${54+Math.abs(i-2.5)*-.8}" r="4.2" fill="#fff" stroke="${dk(b,.3)}" stroke-width="1.4"/>`).join("");
    s+=sh(ear([20,34],[16,12],[30,28],.25),b)+sh(ear([34,28],[46,10],[46,34],.25),b)+fl(ear([19.5,22],[16.5,13],[24,19],.2),y)+fl(ear([40,18],[45.5,11],[45,20],.2),y);
    if(big) s+=bolt(20,22,1,-25)+bolt(45,20,1,25);
    s+=headQ(b,32,40,16,13.5)+sh(boltP(32,30,.55),y,"",1.2)+face(32,40,6.8,4,{mood,iris:P.e,m:big?"w":"o",sharp:big,skin:b});
    s+=[[8,30],[92,20],[60,14]].slice(0,big?3:2).map(([x,yy],i)=>spark(x,yy,4.4,y,` class="lt-tw" style="animation-delay:${i*.35}s"`)).join("") }
  return {s,defs:X.defs} };
/* ---- Gấu túi đá: 石 → 岩 → 山 ---- */
ART2.tanuki=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,rr,face,chibi,headC,quad,headQ,glow}=X; const b=P.b, cr=P.l, st=P.a, st2=dk(P.a,.2); let s=""; const mood=o&&o.mood;
  const rock=(d,c)=>sh(d,c||st)+ln(d.split("Z")[0].replace(/^M[^C]*C/,"M").slice(0,0),"#fff",1);
  const nose=(x,yy,w)=>`<rect x="${f(x-w/2)}" y="${f(yy)}" width="${f(w)}" height="${f(w*.62)}" rx="${f(w*.28)}" fill="${INK}"/><ellipse cx="${f(x-w*.18)}" cy="${f(yy+w*.18)}" rx="${f(w*.12)}" ry="${f(w*.08)}" fill="#fff" opacity=".6"/>`;
  if(v===1){ s+=chibi(b,cr,{belly:true})+headC(b,23)+sh("M30,46C32,36 42,31 50,31C58,31 68,36 70,46C62,42 38,42 30,46Z",st)+ln("M40,36L44,40M56,35L54,39",lt(st,.4),1.2);
    s+=el(30,46,4.6,4.4,b)+el(70,46,4.6,4.4,b)+fl("M41,64C41,59 45,57 50,57C55,57 59,59 59,64C59,68 55,70 50,70C45,70 41,68 41,64Z",cr)+face(50,56,9.4,3.8,{mood,iris:P.e,nose:false,m:"s"})+nose(50,59.6,6.4) }
  else { const big=v===3; const Q=quad(b,cr,{lw:13,lh:15,bx:23,by:14,paw:dk(b,.25)});
    if(big){ s+=glow()+sh("M44,52L58,14L66,26L72,18L88,52Z",st)+sh("M54,24L58,14L62,20L60,24L57,22Z","#ffffff","",1.6)+sh("M68,24L72,18L75,24Z","#ffffff","",1.4);
      s+=sh("M76,46L80,34L84,46Z","#5aa65a","",1.4)+sh("M74,46h12v3h-12Z","#5aa65a","",1.2)+sh("M48,48L52,38L56,48Z","#5aa65a","",1.4) }
    s+=Q.back+Q.body+[[48,52,9,5],[62,49,9,5.5],[76,52,8,5]].map(([x,yy,rx,ry])=>sh(`M${x-rx},${yy+ry*.4}C${x-rx},${yy-ry} ${x+rx},${yy-ry} ${x+rx},${yy+ry*.4}C${x+rx*.5},${yy+ry*.8} ${x-rx*.5},${yy+ry*.8} ${x-rx},${yy+ry*.4}Z`,st)).join("")+Q.front;
    s+=ln("M38,89.5L38,91.5M42,89.5L42,91.5M67,89.5L67,91.5M71,89.5L71,91.5",lt(dk(b,.25),.4),1.2);
    s+=headQ(b,30,46,17,14)+sh(`M15,40C17,32 24,29 30,29C36,29 43,32 45,40C38,37 22,37 15,40Z`,st)+el(15,39,4.6,4.4,b)+el(45,39,4.6,4.4,b);
    s+=fl("M21,54C21,49 25,47 30,47C35,47 39,49 39,54C39,58 35,60 30,60C25,60 21,58 21,54Z",cr)+face(30,46,8,3.8,{mood,iris:P.e,nose:false,m:"s",sharp:big,skin:b})+nose(30,49.6,6.4) }
  return {s,defs:X.defs} };
/* ---- Chim bão: そよ風 → 旋風 → 嵐 ---- */
ART2.bird=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,plume,face,chibi,headC,glow}=X; const b=P.b, cr=P.l, wg=P.a, bk=P.a2; let s=""; const mood=o&&o.mood;
  if(v===1){ s+=el(41,88.5,5,2.6,bk)+el(59,88.5,5,2.6,bk)+sh(plume(36,66,22,72,7,2),wg)+sh(plume(64,66,78,72,7,-2),wg);
    s+=sh("M28,62C28,46 38,38 50,38C62,38 72,46 72,62C72,78 62,87 50,87C38,87 28,78 28,62Z",b)+fl("M38,74C38,66 44,62 50,62C56,62 62,66 62,74C62,82 56,85 50,85C44,85 38,82 38,74Z",cr);
    s+=sh(plume(50,39,44,28,3.4,-1),b,"",1.6)+sh(plume(50,39,52,26,3.4,0),b,"",1.6)+sh(plume(50,39,58,29,3.4,1),b,"",1.6)+face(50,55,9,4.4,{mood,iris:P.e,m:"beak",beak:bk}) }
  else if(v===2){ s+=sh(plume(58,76,74,92,7,2),dk(b,.1))+sh(plume(56,76,66,94,6,-1),dk(b,.1));
    s+=el(42,89,5.4,2.6,bk)+el(56,89.5,5.4,2.6,bk)+ln("M44,84L42,88M54,84L56,88",dk(bk,.3),2.4);
    s+=sh(plume(64,58,90,72,12,-4),wg)+sh("M30,60C30,44 40,36 50,36C62,36 70,46 70,62C70,76 62,84 50,84C38,84 30,76 30,60Z",b)+fl("M38,70C38,62 44,58 50,58C56,58 62,62 62,70C62,78 56,82 50,82C44,82 38,78 38,70Z",cr);
    s+=sh(plume(36,58,12,70,11,4),wg);
    s+=sh("M50,37C44,26 52,16 60,20C66,24 60,32 56,28",lt(b,.2),"",1.6).replace(/fill="url\([^)]*\)"/,'fill="none" stroke-width="5"')+ln("M50,37C44,26 52,16 60,20C66,24 60,32 56,28",lt(b,.35),2.4);
    s+=face(50,50,8.6,4.4,{mood,iris:P.e,m:"beak",beak:bk})+[[12,40,1],[86,34,-1]].map(([x,yy,d])=>ln(`M${x-6*d},${yy}C${x},${yy-6} ${x+8*d},${yy-2} ${x+4*d},${yy+3}C${x+1*d},${yy+5} ${x-2*d},${yy+1} ${x+1*d},${yy-1}`,"#8fe3f0",1.8)).join("") }
  else { s+=glow();
    const wing=(d)=>{ const x0=50+d*14; return sh(`M${x0},52C${50+d*28},34 ${50+d*40},24 ${50+d*47},20C${50+d*44},30 ${50+d*46},34 ${50+d*42},40C${50+d*46},44 ${50+d*44},48 ${50+d*38},52C${50+d*40},58 ${50+d*36},62 ${50+d*30},62C${50+d*28},68 ${50+d*22},68 ${x0},66Z`,b)+[0,1,2].map(i=>`<ellipse cx="${50+d*(44-i*6)}" cy="${30+i*11}" rx="5" ry="3.4" fill="#fff" opacity=".9"/>`).join("") };
    s+=wing(-1)+wing(1)+sh(plume(50,78,40,96,9,-2),dk(b,.15))+sh(plume(52,78,62,96,9,2),dk(b,.15));
    s+=el(43,89,5.6,2.6,bk)+el(57,89,5.6,2.6,bk)+ln("M45,84L43,88M55,84L57,88",dk(bk,.3),2.6);
    s+=sh("M32,58C32,42 40,34 50,34C60,34 68,42 68,58C68,74 60,84 50,84C40,84 32,74 32,58Z",b)+fl("M40,68C40,60 45,56 50,56C55,56 60,60 60,68C60,77 55,81 50,81C45,81 40,77 40,68Z",cr);
    s+=sh(boltP(44,24,1.1),"#ffe14d","",1.4)+sh(boltP(56,22,1.2),"#ffe14d","",1.4)+sh(boltP(50,20,1.3),lt(b,.5),"",1.4);
    s+=face(50,47,8.4,4.2,{mood,iris:"#ffd166",m:"beak",beak:bk,sharp:1,skin:b})+[[16,70],[84,72],[26,12]].map(([x,yy],i)=>`<path d="M${x},${yy-4}Q${x+3},${yy} ${x},${yy+2.4}Q${x-3},${yy} ${x},${yy-4}Z" fill="#bfe7ff" stroke="${dk("#bfe7ff",.45)}" stroke-width="1.1" class="lt-tw" style="animation-delay:${i*.4}s"/>`).join("") }
  return {s,defs:X.defs} };
/* ---- Sói sao: 星 → 流れ星 ---- */
ART2.koma=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,ear,plume,fluff,face,chibi,headC,quad,headQ,glow}=X; const b=P.b, cr=P.l, gd=P.a, nv=P.a2; let s=""; const mood=o&&o.mood;
  const star=(x,yy,r,c,a)=>`<path d="${[0,1,2,3,4,5,6,7,8,9].map(i=>{ const rr=i%2?r*.45:r, an=(i*36-90+(a||0))*Math.PI/180; return (i?"L":"M")+f(x+Math.cos(an)*rr)+","+f(yy+Math.sin(an)*rr) }).join("")}Z" fill="${c}" stroke="${dk(c,.45)}" stroke-width="1.2" stroke-linejoin="round"/>`;
  if(v===1){ s+=sh(plume(62,80,78,62,8,-3),b)+star(78,61,6,gd)+chibi(b,cr)+headC(b);
    s+=sh(ear([30,48],[20,54],[34,40],.3),nv)+sh(ear([70,48],[80,54],[66,40],.3),nv)+star(50,43,4.6,gd)+face(50,56,8.6,4.4,{mood,iris:P.e,m:"o",muz:[8,5,cr]}) }
  else { s+=glow()+sh(plume(70,58,98,22,15,-4),lt(gd,.55))+sh(plume(70,58,96,26,8,-3),"#fff","",1.4)+[[86,14,3],[94,40,2.4],[78,10,2]].map(([x,yy,r],i)=>star(x,yy,r,gd,i*15)).join("");
    const Q=quad(b,cr,{lw:11,belly:1,paw:nv}); s+=Q.back+Q.body+Q.front+[[56,58],[64,62],[72,58]].map(([x,yy])=>`<circle cx="${x}" cy="${yy}" r="1.4" fill="${gd}"/>`).join("");
    s+=sh(fluff(32,52,15,10,9,2),cr)+sh(ear([18,34],[12,10],[30,28],.16),b)+sh(ear([34,28],[46,6],[48,34],.16),b)+fl(ear([20,30],[15,15],[27,27],.1),nv)+fl(ear([36.5,28],[44.5,12],[45.5,31],.1),nv);
    s+=headQ(b,32,40,16.5,14)+star(32,29,4.4,gd)+ln("M20,36L24,38M44,36L40,38",nv,1.8)+face(32,40,7,4,{mood,iris:"#4c6ef5",m:"w",muz:[7.4,4.6,cr],sharp:1,skin:b}) }
  return {s,defs:X.defs} };
/* ---- Mèo đêm: 夜 → 月夜 ---- */
ART2.cat=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,ear,tube,face,chibi,headC,quad,headQ,glow}=X; const b=P.b, cr=P.c||P.l, mn=P.a2; let s=""; const mood=o&&o.mood;
  const moon=(x,yy,r)=>`<path d="M${f(x-r*.2)},${f(yy-r)}A${f(r)},${f(r)} 0 1 0 ${f(x+r*.9)},${f(yy+r*.45)}A${f(r*.78)},${f(r*.78)} 0 1 1 ${f(x-r*.2)},${f(yy-r)}Z" fill="${mn}" stroke="${dk(mn,.45)}" stroke-width="1.2"/>`;
  if(v===1){ s+=sh(tube([62,82],[80,82],[78,64],6.5,5),b)+moon(78,60,5)+chibi(b,cr)+headC(b);
    s+=sh(ear([30,48],[28,30],[42,40],.15),b)+sh(ear([58,40],[72,30],[70,48],.15),b)+fl(ear([32.5,44],[31,34],[39.5,40],.1),"#ffb3c7")+fl(ear([60.5,40],[69,34],[67.5,44],.1),"#ffb3c7");
    s+=[[40,44],[60,44],[50,41]].map(([x,yy],i)=>spark(x,yy,i===2?2.4:1.8,lt(mn,.35))).join("")+face(50,56,8.8,4.5,{mood,iris:"#9ad8ff",m:"w",nose:"#ff8fa8"})+ln("M30,60L22,59M30,63L22,64M70,60L78,59M70,63L78,64",lt(b,.5),1.1) }
  else { s+=glow()+sh(tube([72,62],[94,60],[92,30],7,5.5),b)+moon(92,24,8);
    const Q=quad(b,cr,{lw:10.5,belly:1}); s+=Q.back+Q.body+Q.front+[[54,58],[62,62],[70,57],[48,64]].map(([x,yy])=>spark(x,yy,1.8,lt(mn,.3))).join("");
    s+=sh(ear([18,34],[14,12],[30,28],.12),b)+sh(ear([34,28],[46,8],[48,34],.12),b)+fl(ear([20,30],[17,17],[27,27],.08),"#ffb3c7")+fl(ear([36.5,28],[44.5,14],[45.5,31],.08),"#ffb3c7");
    s+=headQ(b,32,40,16,13.5)+spark(32,30,2.6,lt(mn,.35))+face(32,41,6.8,4,{mood,iris:"#9ad8ff",m:"w",nose:"#ff8fa8",sharp:1,skin:b})+ln("M17,44L9,43M17,47L9,48M47,44L55,43M47,47L55,48",lt(b,.5),1.1) }
  return {s,defs:X.defs} };
/* ---- Heo vòi mơ màng: 夢 → 獏 ---- */
ART2.baku=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,face,chibi,headC,quad,headQ,glow}=X; const b=P.b, cr=P.l, cap=P.a, stc=P.a2; let s=""; const mood=o&&o.mood;
  const trunk=(x,yy,w,h)=>sh(`M${x-w},${yy}L${x-w+.6},${yy+h-3}Q${x},${yy+h+2.4} ${x+w-.6},${yy+h-3}L${x+w},${yy}Z`,b)+`<ellipse cx="${x-1.8}" cy="${yy+h-2}" rx=".9" ry="1.2" fill="${INK}"/><ellipse cx="${x+1.8}" cy="${yy+h-2}" rx=".9" ry="1.2" fill="${INK}"/>`;
  if(v===1){ s+=chibi(b,cr)+headC(b)+[[-12,0],[0,-2],[12,0]].map(([dx,dy])=>ln(`M${50+dx-3},${42+dy}Q${50+dx},${52+dy} ${50+dx+3},${66+dy}`,lt(b,.5),2.4)).join("");
    s+=el(31,46,4.6,5.6,b,-25)+el(69,46,4.6,5.6,b,25)+sh(`M33,44Q38,24 64,30Q78,34 82,48Q72,40 66,42Q52,46 33,44Z`,cap)+ln("M33,44Q50,48 66,42",lt(cap,.5),3)+spark(82,48,4.6,stc);
    s+=face(50,55,9,4.4,{mood:mood||"sleep",iris:P.e,nose:false,m:"none"})+trunk(50,58,4.8,9)+`<g class="lt-tw"><text x="74" y="30" font-size="8" font-weight="800" fill="${dk(cap,.2)}">z</text><text x="80" y="22" font-size="6" font-weight="800" fill="${dk(cap,.2)}">z</text></g>` }
  else { s+=glow()+`<g class="lt-tw">${puff(78,22,8,"#fff",dk(b,.25))}${spark(78,20,3.6,stc)}</g>`;
    const Q=quad(b,cr,{lw:12,lh:17,bx:22,by:15}); s+=Q.back+Q.body+sh("M48,52C56,48 66,48 72,52C74,62 72,72 70,78C62,80 54,80 48,78C46,70 46,60 48,52Z","#fdfbff","",1.8)+Q.front;
    s+=[[58,62],[64,70],[54,72]].map(([x,yy])=>spark(x,yy,2,stc)).join("");
    s+=el(18,32,4.6,5.6,b,-25)+el(46,32,4.6,5.6,b,25)+headQ(b,32,42,16,14)+face(32,40,7,4,{mood,iris:P.e,nose:false,m:"none",sharp:1,skin:b})+trunk(32,44,5,12)+sh("M20,30Q30,22 44,30",cap,"",1.2).replace(/fill="url\([^)]*\)"/,'fill="none"') }
  return {s,defs:X.defs} };
/* ---- Ốc cẩm tú cầu: 蕾 → 紫陽花 ---- */
ART2.snail=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,face}=X; const b=P.b, cr=P.l; let s=""; const mood=o&&o.mood;
  if(v===1){ s+=sh("M50,24C62,30 66,44 62,56C58,64 42,64 38,56C34,44 38,30 50,24Z",P.a=="#7fa9ff"?"#8fd18a":"#8fd18a")+ln("M50,26C55,36 55,48 50,60",dk("#8fd18a",.3),1.3)+sh(leafP(42,58,30,52,4.6),"#7ccf72")+sh(leafP(58,58,70,52,4.6),"#7ccf72") }
  else { s+=C(50,40,26,"#86c97f",dk("#86c97f",.55)); const cols=[P.a,P.a2,P.a3,lt(P.a,.3)]; let k=0; for(let r=0;r<3;r++) for(let i=0;i<(r===0?1:r*6);i++){ const a=i/(r*6||1)*Math.PI*2+r*.5, rr=r*8.6; s+=floret(50+Math.cos(a)*rr,40+Math.sin(a)*rr*.95,7.4,cols[(k++)%4]) }
    s+=sh(leafP(70,52,88,60,5.6),"#7ccf72")+sh(leafP(30,52,12,58,5.4),"#7ccf72") }
  s+=sh("M24,80C24,70 34,62 50,62C66,62 76,70 76,80C76,87 68,90 50,90C32,90 24,87 24,80Z",b)+fl("M30,82C30,78 38,76 50,76C62,76 70,78 70,82C70,86 62,88 50,88C38,88 30,86 30,82Z",cr);
  s+=ln("M42,64Q38,54 34,48",dk(b,.55),4)+ln("M42,64Q38,54 34,48",b,2)+ln("M58,64Q62,54 66,48",dk(b,.55),4)+ln("M58,64Q62,54 66,48",b,2)+el(34,47,3.2,3.2,b)+el(66,47,3.2,3.2,b);
  if(v===2) s+=`<path d="M68,34Q71,39 68,41.5Q65,39 68,34Z" fill="#bfe7ff" stroke="${dk("#bfe7ff",.45)}" stroke-width="1.1" class="lt-tw"/>`;
  s+=face(50,73,9,4.2,{mood,iris:P.e,nose:false,m:"s"});
  return {s,defs:X.defs} };
/* ---- Chuột lang suối nóng: 湯気 → 温泉 ---- */
ART2.capy=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,face,chibi}=X; const b=P.b, cr=P.c||P.l; let s=""; const mood=o&&o.mood;
  const steam=(x,yy,i)=>`<path d="M${x},${yy}C${x-4},${yy-4} ${x+4},${yy-7} ${x},${yy-11}C${x-4},${yy-15} ${x+3},${yy-17} ${x},${yy-20}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" class="lt-tw" style="animation-delay:${i*.5}s" opacity=".85"/>`;
  const yuzu=(x,yy,r)=>`<circle cx="${x}" cy="${yy}" r="${r}" fill="${X.cel(P.a2)}" stroke="${dk(P.a2,.55)}" stroke-width="1.6"/>`+sh(leafP(x,yy-r+.5,x+r*1.2,yy-r*1.6,r*.4),"#6cc05c","",1.2);
  const head=sh("M28,58C28,44 36,38 50,38C64,38 72,44 72,58C72,68 64,72 50,72C36,72 28,68 28,58Z",b)+el(32,42,4,3.6,dk(b,.12))+el(68,42,4,3.6,dk(b,.12))+fl("M38,62C38,57 43,55 50,55C57,55 62,57 62,62C62,67 57,69 50,69C43,69 38,67 38,62Z",cr)+`<ellipse cx="46.5" cy="60" rx="1.3" ry="1.7" fill="${P.a}"/><ellipse cx="53.5" cy="60" rx="1.3" ry="1.7" fill="${P.a}"/>`+ln("M47,64.5Q50,66.6 53,64.5",P.a,1.4);
  if(v===1) s+=chibi(b,cr)+head+face(50,52,10,3.6,{mood:mood||"happy",iris:P.e,nose:false,m:"none",blush:true})+yuzu(50,36,5.4)+steam(16,48,0)+steam(84,44,1);
  else { s+=steam(14,40,0)+steam(86,34,1)+steam(24,22,2)+sh("M26,58C26,46 36,40 50,40C64,40 74,46 74,58L74,70L26,70Z",b)+head.replace("M28,58C28,44 36,38 50,38","M28,58C28,44 36,38 50,38");
    s+=sh("M33,38Q50,26 67,38L64,43Q50,35 36,43Z","#fff")+ln("M35,40Q50,31 65,40",'#6aa9ff',1.6)+face(50,52,10,3.6,{mood:mood||"happy",iris:P.e,nose:false,m:"none"});
    s+=sh("M18,70L22,90L78,90L82,70Z","#d9a066")+ln("M30,71L32,89M44,71L45,89M56,71L55,89M70,71L68,89",dk("#d9a066",.3),1.2)+ln("M20,80L80,80","#6b4a2b",2.6)+`<ellipse cx="50" cy="70" rx="33" ry="4.4" fill="#8fd6ff" stroke="${dk("#8fd6ff",.5)}" stroke-width="1.8"/>`+yuzu(66,68.5,4.6) }
  return {s,defs:X.defs} };
/* ---- Ếch mưa: 雨 → 梅雨 ---- */
ART2.kasa=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,face,chibi,headC,glow}=X; const b=P.b, cr=P.l, lf=P.a; let s=""; const mood=o&&o.mood;
  const drop=(x,yy,i)=>`<path d="M${x},${yy-4}Q${x+3},${yy} ${x},${yy+2.4}Q${x-3},${yy} ${x},${yy-4}Z" fill="#bfe7ff" stroke="${dk("#bfe7ff",.45)}" stroke-width="1.1" class="lt-tw" style="animation-delay:${i*.4}s"/>`;
  if(v===1){ s+=ln("M66,74Q70,46 72,24",dk("#6b8f3a",.2),2.4)+sh("M50,26C56,10 90,8 96,26C86,22 80,28 74,24C70,30 60,26 50,26Z",lf)+ln("M73,12L73,25M62,18L70,24M86,16L78,23",dk(lf,.35),1.1);
    s+=el(38,88.5,8,3.6,b,-10)+el(62,88.5,8,3.6,b,10)+sh("M28,70C28,58 38,52 50,52C62,52 72,58 72,70C72,82 62,88 50,88C38,88 28,82 28,70Z",b)+fl("M38,78C38,70 44,66 50,66C56,66 62,70 62,78C62,84 56,87 50,87C44,87 38,84 38,78Z",cr);
    s+=el(36,56,8,7.5,b)+el(64,56,8,7.5,b)+face(50,57,14,4.2,{mood,iris:P.e,nose:false,m:"wide",w:9})+el(66,72,4,3.4,b)+drop(14,40,0)+drop(26,54,1) }
  else { s+=`<g class="lt-tw">${puff(50,10,7,"#f2f6ff",dk("#c8d4ea",.4))}</g>`+drop(42,22,0)+drop(58,24,1)+drop(50,30,2);
    s+=el(30,88.5,11,4,b,-10)+el(70,88.5,11,4,b,10)+sh("M18,66C18,50 32,42 50,42C68,42 82,50 82,66C82,82 68,90 50,90C32,90 18,82 18,66Z",b)+fl("M32,76C32,66 40,61 50,61C60,61 68,66 68,76C68,84 60,88 50,88C40,88 32,84 32,76Z",cr);
    s+=el(30,46,10,9.5,b)+el(70,46,10,9.5,b)+sh("M20,40C26,26 74,26 80,40C70,34 60,36 50,36C40,36 30,34 20,40Z",lf)+ln("M50,30L50,37M36,32L40,37M64,32L60,37",dk(lf,.35),1.1)+flower(76,34,3.4,"#c39bff");
    s+=face(50,47,20,4.6,{mood,iris:P.e,nose:false,m:"wide",w:12,sharp:1,skin:b})+el(24,72,5,4,b)+el(76,72,5,4,b) }
  return {s,defs:X.defs} };
/* ---- Một dạng: cá vàng, đom đóm, ngựa cầu vồng, rồng ---- */
ART2.fish=(v,P,o)=>{ const X=X2(P); const {sh,fl,el,plume,face}=X; const b=P.b, cr=P.c||P.l, fn=P.a; let s=""; const mood=o&&o.mood;
  s+=`<g class="lt-fl">${sh(plume(60,66,92,58,12,-4),fn,' opacity=".9"')+sh(plume(60,70,90,86,12,4),fn,' opacity=".9"')}</g>`+sh(plume(50,36,56,16,7,2),fn,' opacity=".9"');
  s+=sh("M24,58C24,44 36,36 50,36C64,36 74,46 74,60C74,74 64,82 50,82C36,82 24,74 24,58Z",b)+fl("M34,68C34,60 42,56 50,56C58,56 66,60 66,68C66,76 58,80 50,80C42,80 34,76 34,68Z",cr)+sh(plume(30,64,16,74,6,2),fn,' opacity=".9"');
  s+=face(50,54,9,4.6,{mood,iris:P.e,nose:false,m:"o"})+[[16,30,3],[84,26,4],[82,46,2.4]].map(([x,yy,r],i)=>`<circle cx="${x}" cy="${yy}" r="${r}" fill="#e8f7ff" stroke="${dk("#9fd4ff",.35)}" stroke-width="1.2" class="lt-tw" style="animation-delay:${i*.4}s"/>`).join("");
  return {s,defs:X.defs} };
ART2.fly=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,face,chibi,headC}=X; const b=P.b, cr=P.l; let s=""; const mood=o&&o.mood;
  s+=`<ellipse cx="30" cy="50" rx="11" ry="16" fill="#fff" stroke="${dk(b,.35)}" stroke-width="1.4" opacity=".65"${rot(-35,30,50)}/><ellipse cx="70" cy="50" rx="11" ry="16" fill="#fff" stroke="${dk(b,.35)}" stroke-width="1.4" opacity=".65"${rot(35,70,50)}/>`;
  s+=`<circle cx="50" cy="80" r="15" fill="url(#gg${P.u})" class="lt-glow"/>`+el(50,80,12,9,P.a)+chibi(b,cr,{belly:false})+headC(b,20)+sh("M38,40C40,32 60,32 62,40C56,38 44,38 38,40Z",P.a2);
  s+=ln("M44,38Q40,26 34,22",dk(b,.55),1.8)+ln("M56,38Q60,26 66,22",dk(b,.55),1.8)+el(34,22,2.4,2.4,P.a)+el(66,22,2.4,2.4,P.a)+face(50,55,8.4,4.4,{mood,iris:P.e,nose:false,m:"s"});
  return {s,defs:X.defs} };
ART2.kirin=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,ear,plume,face,quad,headQ,glow}=X; const b=P.b, cr=P.l; let s=""; const mood=o&&o.mood; const rb=["#ff8fa3","#ffc078","#ffe066","#8ce99a","#74c0fc","#b197fc"];
  s+=glow(); rb.forEach((c,i)=>{ s+=sh(plume(70,56,96,30+i*5,9-i*.6,-3),c,"",1.4) });
  const Q=quad(b,cr,{lw:10,paw:"#fff"}); s+=Q.back+Q.body+Q.front+puff(40,90,5,"#fff",dk("#bfe7ff",.3))+puff(69,90,5,"#fff",dk("#bfe7ff",.3));
  rb.forEach((c,i)=>{ s+=sh(plume(36,30+i*3,56-i,40+i*4,7,2),c,"",1.3) });
  s+=sh(ear([20,32],[16,14],[30,28],.2),b)+sh(ear([34,28],[44,12],[46,34],.2),b)+headQ(b,32,42,15,13.5)+face(32,42,6.8,4.1,{mood,iris:"#7048e8",m:"s",muz:[7,4.4,cr]});
  s+=[[12,20],[88,14],[8,58]].map(([x,yy],i)=>spark(x,yy,3.6,"#ffe066",` class="lt-tw" style="animation-delay:${i*.35}s"`)).join("");
  return {s,defs:X.defs} };
ART2.dragon=(v,P,o)=>{ const X=X2(P); const {sh,fl,ln,el,tube,plume,face,glow}=X; const b=P.b, cr=P.c||P.l, gd=P.a2; let s=""; const mood=o&&o.mood;
  s+=glow()+puff(30,88,7,"#fff",dk("#bfe7ff",.3))+puff(70,88,7,"#fff",dk("#bfe7ff",.3))+puff(50,90,6,"#fff",dk("#bfe7ff",.3));
  s+=sh(tube([60,74],[94,70],[84,40],13,7),b)+sh(tube([84,46],[86,36],[80,30],7,3),b)+flame(80,30,9,7,P.a,lt(P.a,.5));
  s+=sh("M30,62C28,50 38,46 50,46C62,46 72,52 70,64C68,78 60,86 50,86C40,86 32,78 30,62Z",b)+fl("M40,70C40,62 44,58 50,58C56,58 60,62 60,70C60,78 56,83 50,83C44,83 40,78 40,70Z",cr)+ln("M42,64H58M41,70H59M42,76H58",dk(cr,.2),1);
  s+=el(36,86,6,3.4,dk(b,.1))+el(64,86,6,3.4,dk(b,.1));
  s+=ln("M38,30Q30,16 22,12M32,22Q28,16 30,10",gd,3.4)+ln("M62,30Q70,16 78,12M68,22Q72,16 70,10",gd,3.4);
  s+=sh("M28,40C28,28 38,22 50,22C62,22 72,28 72,40C72,50 62,55 50,55C38,55 28,50 28,40Z",b)+sh(plume(30,30,14,40,5,2),P.a,"",1.4)+sh(plume(70,30,86,40,5,-2),P.a,"",1.4);
  s+=ln("M40,47C30,48 22,44 16,50",gd,1.6)+ln("M60,47C70,48 78,44 84,50",gd,1.6)+face(50,38,8.6,4.3,{mood,iris:"#ffd166",m:"o",muz:[8,4.6,cr],sharp:1,skin:b});
  s+=`<circle cx="24" cy="66" r="7" fill="url(#gt${P.u})" stroke="${dk("#9fd4ff",.4)}" stroke-width="1.6"/><circle cx="22" cy="63.5" r="2" fill="#fff" opacity=".85"/>`+el(30,66,4.6,3.6,b);
  return {s,defs:X.defs} };

L.ART2=ART2;

/* ---------- vẽ ---------- */
L.draw=(id,o)=>{ o=o||{}; const S=L.SP[id]; if(!S) return ""; const u=++UID; const base=PAL[S.pal||S.art]; const pal=Object.assign({},base,o.shiny?base.sh:{}); delete pal.sh;
  const P=Object.assign({u},pal); P.o=dk(P.b,.55); P.e=P.e||dk(P.a||P.b,.3);
  const G=GEO[S.g];
  let s, extra="";
  if(ART2[S.art]&&!o.mochi){ const r=ART2[S.art](S.v,P,o); s=r.s; extra=Object.values(r.defs).join("") } else s=ART[S.art](S.v,P,G,o);
  const defs=`<defs><radialGradient id="gb${u}" cx=".38" cy=".3" r=".78"><stop offset="0" stop-color="${lt(P.b,.6)}"/><stop offset=".55" stop-color="${P.b}"/><stop offset="1" stop-color="${dk(P.b,.16)}"/></radialGradient>`
    +`<radialGradient id="ga${u}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${lt(P.a||P.b,.45)}"/><stop offset="1" stop-color="${P.a||P.b}"/></radialGradient>`
    +`<radialGradient id="gg${u}"><stop offset="0" stop-color="${P.a||"#fff"}" stop-opacity=".75"/><stop offset=".55" stop-color="${P.a||"#fff"}" stop-opacity=".22"/><stop offset="1" stop-color="${P.a||"#fff"}" stop-opacity="0"/></radialGradient>`
    +`<radialGradient id="gt${u}" cx=".35" cy=".3"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#a8e8ff"/><stop offset="1" stop-color="#53a9d6"/></radialGradient>`
    +`<linearGradient id="gk${u}" x1="0" x2="1"><stop offset="0" stop-color="#4b5263"/><stop offset=".35" stop-color="#7d8699"/><stop offset="1" stop-color="#3d4351"/></linearGradient>${extra}</defs>`;
  const sh=o.shiny?[[12,14],[88,20],[90,70]].map(([x,y],i)=>spark(x,y,4.6-i,"#ffe066",` class="lt-tw" style="animation-delay:${i*.3}s"`)).join(""):"";
  return `<svg class="lt-svg${ART2[S.art]&&!o.mochi?" s2":""}${o.cls?" "+o.cls:""}" viewBox="0 0 100 100" aria-hidden="true"><g class="lt-shadow">${E(50,92,S.g===1?20:26,3.6,"#000",null,op(.13))}</g>${defs}<g class="lt-b">${s}</g>${sh}</svg>` };
L.sil=id=>L.draw(id,{cls:"lt-sil"});
window.LTART=L;
})();
