/* Sổ luyện N3 — v20: Phiêu lưu 言葉の冒険 thêm phần đánh nhau
   1. Tuyệt chiêu riêng từng nhân vật (kỹ năng 必殺技), mỗi chiêu một hoạt cảnh và một hiệu ứng phụ:
      Hiệp sĩ 聖剣 Thánh kiếm (+1 khiên) · Chiến binh 大地割り Chẻ đất (quái choáng) · Cung thủ 流星雨 Mưa sao băng (hoàn 2 ⚡) · Pháp sư 元素の嵐 Bão nguyên tố (bỏng 3 lượt).
   2. Đòn liên hoàn: cứ 5 câu đúng liên tiếp, đòn thường thành chiêu riêng của nhân vật (×1.5).
   3. Mỗi loài quái có một chiêu riêng (tên tiếng Nhật), tụ lực trước một lượt nên bạn kịp dựng khiên.
   4. Độ khó: Dễ / Thường / Khó / Ác mộng; quái tinh anh mang thêm đặc tính (硬 Giáp đá, 狂 Cuồng bạo, 癒 Tự lành, 速 Thần tốc). Khó hơn thì thưởng nhiều hơn. */
(function(){
"use strict";
const V=window.V18, A=window.V18ART; if(!V||!A||!V.anim) return;
const {$,safe,rnd,pick}=V.util; const N=V.anim, FX=V.fx, SFX=V.sfx;
const box=N.box;
function layer(){ return $("#v18fx") }
function el(html,x,y,cls){ const L=layer(); if(!L) return null; const d=document.createElement("div"); d.className="v20-fx "+(cls||""); d.style.left=x+"px"; d.style.top=y+"px"; d.innerHTML=html||""; L.appendChild(d); return d }
const play=(e,k,o)=>{ try{ return e&&e.animate?e.animate(k,o):null }catch(err){ return null } };
const once=f=>{ let done=false; return ()=>{ if(done) return; done=true; try{ f() }catch(e){ console.error("[v20 adv]",e) } } };
const banner=(t,c)=>safe(()=>FX.banner(t,c));

/* ================= độ khó ================= */
const DIFF={easy:{n:"Dễ",hp:.8,atk:.8,rw:.85},normal:{n:"Thường",hp:1,atk:1,rw:1},hard:{n:"Khó",hp:1.35,atk:1.25,rw:1.35},nightmare:{n:"Ác mộng",hp:1.75,atk:1.5,rw:1.8}};
function dset(){ let m=S.m20; if(!m||typeof m!=="object") m=S.m20={}; if(!DIFF[m.df]) m.df="normal"; return m }
function diff(){ return DIFF[dset().df] }
const AFX={hard:{n:"硬",vi:"Giáp đá",d:"+40% máu"},rage:{n:"狂",vi:"Cuồng bạo",d:"+25% sức đánh"},heal:{n:"癒",vi:"Tự lành",d:"hồi 5% máu mỗi lượt đánh"},fast:{n:"速",vi:"Thần tốc",d:"tung chiêu riêng thường hơn"}};
function onSpawn(mo,B){ mo.sc=0; mo.af=[]; const k=dset().df; const roll=mo.kind==="elite"?1:mo.kind==="boss"?(k==="hard"||k==="nightmare"?1:0):k==="nightmare"&&Math.random()<.3?1:0;
  for(let i=0;i<roll+(k==="nightmare"&&mo.kind==="boss"?1:0);i++){ const a=pick(Object.keys(AFX).filter(x=>!mo.af.includes(x))); if(!a) break; mo.af.push(a); if(a==="hard"){ mo.max=Math.round(mo.max*1.4); mo.hp=mo.max } if(a==="rage") mo.atk=Math.round(mo.atk*1.25) }
  if(mo.af.length) setTimeout(()=>{ banner(`Quái tinh anh: ${mo.af.map(a=>`<span class="jp">${AFX[a].n}</span> ${AFX[a].vi}`).join(" · ")}`,"sk"); tagFoe(mo) },700);
  const F=$("#v18foe"); if(F) F.classList.remove("v20-charge") }
function tagFoe(mo){ const F=$("#v18foe"); if(!F||!mo.af||!mo.af.length) return; let t=F.querySelector(".v20-af"); if(!t){ t=document.createElement("div"); t.className="v20-af"; F.appendChild(t) } t.innerHTML=mo.af.map(a=>`<b class="jp" title="${AFX[a].vi}: ${AFX[a].d}">${AFX[a].n}</b>`).join("") }

/* ================= tuyệt chiêu từng nhân vật ================= */
const ULT={knight:{jp:"聖剣",r:"せいけん",vi:"Thánh kiếm",x:"+1 khiên chặn đòn"},warrior:{jp:"大地割り",r:"だいちわり",vi:"Chẻ đất",x:"quái choáng 1 lượt"},archer:{jp:"流星雨",r:"りゅうせいう",vi:"Mưa sao băng",x:"hoàn lại 2 ⚡"},mage:{jp:"元素の嵐",r:"げんそのあらし",vi:"Bão nguyên tố",x:"quái bỏng 3 lượt"}};
function intro(cls){ const u=ULT[cls]; N.dim(1700); N.splash(`<span class="jp">${u.jp}</span><small class="v20-spl">${u.r} · ${u.vi}</small>`,"#FFE066") }
const ult={};
ult.knight=(att,tgt,col,onImpact)=>{ const go=once(onImpact); intro("knight"); SFX.skill();
  setTimeout(()=>{ const t=box(tgt); if(!t) return go(); const w=Math.max(40,t.w*.42), h=w*3.4;
    const sw=el(`<svg viewBox="0 0 40 136" width="${w}" height="${h}"><defs><linearGradient id="v20bl" x1="0" x2="1"><stop offset="0" stop-color="#e9f4ff"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#9cc3e6"/></linearGradient></defs><path d="M20,134L12,44L28,44Z" fill="url(#v20bl)" stroke="#5c7fa8" stroke-width="2"/><path d="M20,128L20,46" stroke="#cfe6ff" stroke-width="1.6"/><rect x="3" y="36" width="34" height="8" rx="3" fill="#ffd43b" stroke="#a87b12" stroke-width="2"/><rect x="16" y="8" width="8" height="28" rx="3" fill="#8d5524" stroke="#5c3412" stroke-width="2"/><circle cx="20" cy="40" r="4" fill="#4dabf7" stroke="#1c5d99" stroke-width="1.4"/><circle cx="20" cy="6" r="5" fill="#ffd43b" stroke="#a87b12" stroke-width="2"/></svg>`,t.cx,t.y+t.h*.62,"v20-sword");
    if(!sw) return go(); sw.style.filter="drop-shadow(0 0 14px #fff3a0)";
    play(sw,[{transform:`translate(-50%,-100%) translateY(${-t.y-t.h-60}px)`,opacity:.3},{transform:"translate(-50%,-100%)",opacity:1,offset:.8},{transform:"translate(-50%,-100%) translateY(6px)",opacity:1}],{duration:460,easing:"cubic-bezier(.6,0,.9,.4)",fill:"forwards"});
    setTimeout(()=>{ const x=t.cx, y=t.y+t.h*.55; N.boom(x,y,"#FFE066",true); N.flashScene("#FFF8D0",.75); for(let i=0;i<4;i++){ const r=el("",x,y,"v20-ray"); if(r){ r.style.transform=`translate(-50%,-50%) rotate(${i*45}deg)`; play(r,[{width:"0px",opacity:1},{width:`${t.w*2.6}px`,opacity:0}],{duration:520,fill:"forwards"}); setTimeout(()=>r.remove(),560) } }
      N.knock(tgt,1,true); SFX.crit(); go(); setTimeout(()=>{ play(sw,[{opacity:1},{opacity:0}],{duration:300,fill:"forwards"}); setTimeout(()=>sw.remove(),320) },380) },450) },420) };
ult.warrior=(att,tgt,col,onImpact)=>{ const go=once(onImpact); intro("warrior"); SFX.skill();
  setTimeout(()=>N.slam(att,tgt,"#E8590C",()=>{ const t=box(tgt); if(t){ const gx=t.cx, gy=t.y+t.h*.95;
      const cr=el(`<svg viewBox="0 0 200 40" width="${t.w*2.6}" height="${t.w*.5}"><path d="M100,20L70,8L52,22L28,10L6,24M100,20L128,6L150,24L172,12L196,26M100,20L90,36M100,20L114,38" stroke="#3b2a1a" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M100,20L70,8L52,22L28,10L6,24M100,20L128,6L150,24L172,12L196,26" stroke="#ff922b" stroke-width="1.6" fill="none"/></svg>`,gx,gy,"v20-crack");
      if(cr){ play(cr,[{transform:"translate(-50%,-50%) scaleX(.1)",opacity:1},{transform:"translate(-50%,-50%) scaleX(1)",opacity:1,offset:.3},{transform:"translate(-50%,-50%) scaleX(1)",opacity:0}],{duration:1100,fill:"forwards"}); setTimeout(()=>cr.remove(),1150) }
      [-.42,0,.42].forEach((dx,i)=>{ const sp=el(`<svg viewBox="0 0 30 60" width="${t.w*.34}" height="${t.w*.7}"><path d="M15,0L30,60L0,60Z" fill="#a0785a" stroke="#4a3520" stroke-width="2.4" stroke-linejoin="round"/><path d="M15,6L20,60" stroke="#c9a27a" stroke-width="2"/></svg>`,gx+dx*t.w,gy,"v20-spike"); if(sp){ play(sp,[{transform:"translate(-50%,-100%) scaleY(0)"},{transform:"translate(-50%,-100%) scaleY(1.15)",offset:.35},{transform:"translate(-50%,-100%) scaleY(1)",offset:.7},{transform:"translate(-50%,-100%) scaleY(0)"}],{duration:1000,delay:i*80,fill:"forwards"}); setTimeout(()=>sp.remove(),1150) } });
      for(let i=0;i<4;i++) setTimeout(()=>N.sparks(gx+rnd(-t.w*.6,t.w*.6),gy,"#C9A27A",6,60),i*70) }
    SFX.crit(); go() }),420) };
ult.archer=(att,tgt,col,onImpact)=>{ const go=once(onImpact); intro("archer"); SFX.skill(); const a=box(att);
  play(att,[{transform:"translate(0,0)"},{transform:"translate(-16px,-34px) rotate(-8deg)",offset:.4},{transform:"translate(0,0)"}],{duration:700});
  if(a){ const up=el("",a.cx+a.w*.2,a.y+a.h*.3,"v20-streak up"); if(up){ play(up,[{transform:"translate(-50%,-50%) rotate(-80deg) scaleX(.4)",opacity:1},{transform:`translate(-50%,-50%) translate(40px,${-a.y-80}px) rotate(-80deg) scaleX(1)`,opacity:0}],{duration:420,fill:"forwards"}); setTimeout(()=>up.remove(),440) } }
  setTimeout(()=>{ const t=box(tgt); if(!t) return go(); let n=0; const K=10;
    for(let i=0;i<K;i++) setTimeout(()=>{ const x1=t.cx+rnd(-t.w*.5,t.w*.5), y1=t.y+t.h*rnd(.25,.85), x0=x1-140, y0=-30; const s=el("",x0,y0,"v20-streak"); if(!s) return; const ang=Math.atan2(y1-y0,x1-x0)*180/Math.PI;
      play(s,[{transform:`translate(-50%,-50%) rotate(${ang}deg)`},{transform:`translate(-50%,-50%) translate(${x1-x0}px,${y1-y0}px) rotate(${ang}deg)`}],{duration:300,easing:"ease-in",fill:"forwards"});
      setTimeout(()=>{ s.remove(); N.sparks(x1,y1,"#9AD8FF",6,40); N.ring(x1,y1,"#FFE066",50); SFX.hit(); n++; if(n===K){ N.boom(t.cx,t.y+t.h*.5,"#74C0FC",true); N.knock(tgt,1,true); go() } },300) },i*80);
    setTimeout(go,2200) },650) };
ult.mage=(att,tgt,col,onImpact)=>{ const go=once(onImpact); intro("mage"); SFX.skill();
  setTimeout(()=>{ const t=box(tgt); if(!t) return go(); const cx=t.cx, cy=t.y+t.h*.55, R=t.w*.75;
    const mc=el(`<svg viewBox="0 0 100 100" width="${R*2.2}" height="${R*2.2}"><circle cx="50" cy="50" r="46" fill="none" stroke="#b197fc" stroke-width="2.4"/><circle cx="50" cy="50" r="38" fill="none" stroke="#e5dbff" stroke-width="1.2" stroke-dasharray="4 3"/><path d="M50,8L62,72L14,32L86,32L38,72Z" fill="none" stroke="#d0bfff" stroke-width="2"/></svg>`,cx,t.y+t.h*.92,"v20-circle");
    if(mc) play(mc,[{transform:"translate(-50%,-50%) scale(.2,.08) rotate(0)",opacity:0},{transform:"translate(-50%,-50%) scale(1,.35) rotate(180deg)",opacity:1,offset:.3},{transform:"translate(-50%,-50%) scale(1,.35) rotate(540deg)",opacity:1,offset:.85},{transform:"translate(-50%,-50%) scale(1.3,.45) rotate(600deg)",opacity:0}],{duration:1500,fill:"forwards"});
    const cols=["#FF6B3D","#4DABF7","#FFE76A"]; const orbs=cols.map((c,i)=>{ const o=el("",cx,cy,"v20-orb"); if(o){ o.style.setProperty("--c",c); const a0=i*120; const k=[]; for(let s=0;s<=8;s++){ const a=(a0+s*60)*Math.PI/180, r=R*(1-s/10); k.push({transform:`translate(-50%,-50%) translate(${Math.cos(a)*r}px,${Math.sin(a)*r*.6}px)`}) } k.push({transform:"translate(-50%,-50%) scale(1.6)"}); play(o,k,{duration:1000,easing:"ease-in",fill:"forwards"}) } return o });
    setTimeout(()=>{ orbs.forEach(o=>o&&o.remove()); N.bolt(tgt); N.boom(cx,cy,"#FFFFFF",true); setTimeout(()=>{ N.boom(cx,cy,"#FF6B3D",false); N.boom(cx,cy,"#4DABF7",false) },90); N.knock(tgt,1,true); SFX.crit(); go(); setTimeout(()=>mc&&mc.remove(),500) },1050) },420) };
function ultAfter(cls,B){ if(!B||!B.live) return; const u=ULT[cls]; if(!u) return;
  if(cls==="knight"){ B.buff.shield=(B.buff.shield||0)+1; safe(()=>N.shieldFx($("#v18hero"))) }
  else if(cls==="warrior"&&B.mon&&B.mon.hp>0) B.mon.stun=Math.max(B.mon.stun||0,1);
  else if(cls==="archer") B.hero.en=Math.min(10,(B.hero.en||0)+2);
  else if(cls==="mage"&&B.mon&&B.mon.hp>0) B.mon.burn=Math.max(B.mon.burn||0,3);
  setTimeout(()=>banner(`<span class="jp">${u.jp}</span>: ${u.x}`,"sk"),300) }

/* ================= đòn liên hoàn (5 câu đúng liên tiếp) ================= */
const combo={};
const cbn=(cls,t)=>{ banner(`<span class="jp">連撃</span> Liên hoàn ×5 · ${t}`,"sk") };
combo.knight=(att,tgt,col,hit)=>{ const go=once(hit); cbn("knight","Song kiếm chữ thập"); N.strike(att,tgt,{dur:700},()=>{ const t=box(tgt); if(t){ const x=t.cx, y=t.y+t.h*.5; N.arc(x,y,col,-45,t.w*1.5); setTimeout(()=>N.arc(x,y,"#fff",45,t.w*1.5,true),90); N.sparks(x,y,col,14,80) } go() }) };
combo.warrior=(att,tgt,col,hit)=>{ const go=once(hit); cbn("warrior","Lốc xoáy rìu"); play(att.querySelector(".v18-wpn")||att,[{transform:"rotate(0)"},{transform:"rotate(720deg)"}],{duration:700}); N.strike(att,tgt,{dur:760},()=>{ const t=box(tgt); if(t){ for(let i=0;i<4;i++) setTimeout(()=>N.arc(t.cx,t.y+t.h*.5,i%2?"#fff":col,i*90,t.w*1.3),i*60); N.ring(t.cx,t.y+t.h*.5,col,t.w*1.8) } go() }) };
combo.archer=(att,tgt,col,hit)=>{ const go=once(hit); cbn("archer","Ba mũi tên"); let n=0; [0,140,280].forEach(d=>setTimeout(()=>N.shoot(att,tgt,{kind:"arrow",col,dur:220},()=>{ n++; const t=box(tgt); if(t) N.sparks(t.cx,t.y+t.h*rnd(.3,.7),col,6,40); SFX.hit(); if(n===3) go() }),d)); setTimeout(go,1500) };
combo.mage=(att,tgt,col,hit)=>{ const go=once(hit); cbn("mage","Sét dây chuyền"); N.shoot(att,tgt,{kind:"spark",col:"#FFE76A",dur:160},()=>{}); setTimeout(()=>{ N.bolt(tgt); setTimeout(()=>N.bolt(tgt),120); const t=box(tgt); if(t) N.boom(t.cx,t.y+t.h*.5,"#FFE76A"); go() },380) };

/* ================= chiêu riêng của từng loài quái ================= */
/* kind: anim · k: hệ số sát thương · st: hút ⚡ · pr: xuyên khiên · hl: tự hồi · rg: nổi giận */
const MS={
  slime:{jp:"ぷるぷる",vi:"Nhảy đè nhũn",kind:"bounce",k:1.3},shroom:{jp:"胞子",vi:"Bào tử buồn ngủ",kind:"spore",k:.8,st:1},bat:{jp:"超音波",vi:"Sóng siêu âm",kind:"sonic",k:1.2},
  frog:{jp:"長い舌",vi:"Lưỡi dài cuốn ⚡",kind:"tongue",k:.9,st:1},kappa:{jp:"水鉄砲",vi:"Súng nước",kind:"orbs",n:3,k:1.25,c:"#4DABF7"},wisp:{jp:"鬼火",vi:"Lửa ma",kind:"orbs",n:3,k:1.3,c:"#9775FA"},
  wolf:{jp:"噛み裂き",vi:"Cắn xé",kind:"multi",n:2,k:1.35},goblin:{jp:"石投げ",vi:"Ném đá",kind:"orbs",n:2,k:1.3,c:"#A0785A",pr:1},hornet:{jp:"毒針",vi:"Kim độc ba lần",kind:"multi",n:3,k:1.4},
  golem:{jp:"岩拳",vi:"Quyền đá",kind:"slam",k:1.6},spider:{jp:"蜘蛛の糸",vi:"Tơ nhện trói",kind:"web",k:.9,st:1},cbat:{jp:"水晶波",vi:"Sóng pha lê",kind:"sonic",k:1.35},
  skeleton:{jp:"骨の剣",vi:"Kiếm xương",kind:"multi",n:2,k:1.35},scorpion:{jp:"毒尾",vi:"Đuôi độc",kind:"multi",n:1,k:1.5,pr:1},mummy:{jp:"包帯",vi:"Băng quấn",kind:"web",k:1,st:1},
  oni:{jp:"金棒",vi:"Chùy sắt",kind:"slam",k:1.7},salamander:{jp:"火炎放射",vi:"Phun lửa",kind:"breath",k:1.45,c:"#FF6B3D"},lavagolem:{jp:"溶岩",vi:"Dung nham",kind:"slam",k:1.7,c:"#FF6B3D"},
  tengu:{jp:"天狗風",vi:"Gió thiên cẩu",kind:"orbs",n:4,k:1.4,c:"#99E9F2"},kitsune:{jp:"狐火",vi:"Hồ hỏa",kind:"orbs",n:3,k:1.45,c:"#FFA94D"},darkknight:{jp:"闇の剣",vi:"Kiếm bóng tối",kind:"multi",n:2,k:1.5,pr:1},
  kingslime:{jp:"王の重圧",vi:"Đè bẹp + hồi máu",kind:"bounce",k:1.5,hl:.08},kappalord:{jp:"水龍",vi:"Thủy long",kind:"breath",k:1.6,c:"#4DABF7"},silverwolf:{jp:"遠吠え",vi:"Tru trăng nổi giận",kind:"roar",k:1.3,rg:1},
  crystalgolem:{jp:"水晶砕き",vi:"Pha lê vỡ",kind:"slam",k:1.7,pr:1},gashadokuro:{jp:"骨の手",vi:"Bàn tay xương hút ⚡",kind:"web",k:1.5,st:2},oniking:{jp:"雷金棒",vi:"Lôi chùy",kind:"slam",k:1.85,c:"#FFE76A"},
  ninetail:{jp:"九尾の炎",vi:"Cửu vĩ hỏa",kind:"orbs",n:5,k:1.75,c:"#FF922B"},dragon:{jp:"竜の息吹",vi:"Hơi thở rồng",kind:"breath",k:2,c:"#FF6B3D",pr:1}};
function period(mo){ return Math.max(2,(mo.kind==="boss"||mo.kind==="elite"?2:3)-((mo.af||[]).includes("fast")?1:0)) }
function monSig(mo,B,F,H,col,land){ const S0=MS[mo.sp]; if(!S0||B.mode==="arena") return false;
  if((mo.af||[]).includes("heal")&&mo.hp<mo.max){ const h=Math.round(mo.max*.05); mo.hp=Math.min(mo.max,mo.hp+h); safe(()=>FX.dmgNum("foe","+"+h,"heal")) }
  mo.sc=(mo.sc||0)+1; const P=period(mo);
  if(mo.sc%P!==0){ if((mo.sc+1)%P===0) setTimeout(()=>{ if(B.live&&F&&F.isConnected){ F.classList.add("v20-charge"); banner(`⚠ ${esc2(A.SP[mo.sp].n)} đang tụ lực: <span class="jp">${S0.jp}</span> ${S0.vi}`,"sm") } },900); return false }
  F&&F.classList.remove("v20-charge"); const c=S0.c||col; banner(`<span class="jp">${S0.jp}</span> ${S0.vi}`,"sk"); SFX.skill();
  B.sigMul=S0.k||1; B.sigPierce=S0.pr?1:0;
  const fin=once(()=>{ if(S0.st&&B.hero){ B.hero.en=Math.max(0,(B.hero.en||0)-S0.st); safe(()=>FX.dmgNum("hero",`-${S0.st}⚡`,"hurt")) } if(S0.hl){ const h=Math.round(mo.max*S0.hl); mo.hp=Math.min(mo.max,mo.hp+h); safe(()=>FX.dmgNum("foe","+"+h,"heal")) } if(S0.rg) mo.rage=1; land() });
  const t=box(H);
  if(S0.kind==="bounce"){ const a=box(F); const dx=t&&a?(t.cx-a.cx)*.85:-120; play(F,[{transform:"translate(0,0)"},{transform:"translate(0,6px) scale(1.15,.85)",offset:.15},{transform:`translate(${dx*.5}px,-90px) scale(.9,1.1)`,offset:.45},{transform:`translate(${dx}px,0) scale(1.25,.75)`,offset:.65},{transform:`translate(${dx}px,0) scale(1)`,offset:.75},{transform:"translate(0,0)"}],{duration:900,easing:"ease-in-out"}); setTimeout(()=>{ if(t){ N.ring(t.cx,t.y+t.h*.9,c,t.w*1.7); N.sparks(t.cx,t.y+t.h*.6,c,14,70) } N.flashScene(c,.3); fin() },585); return true }
  if(S0.kind==="slam"){ N.slam(F,H,c,fin); return true }
  if(S0.kind==="multi"){ const n=S0.n||2; let k=0; const step=()=>{ N.strike(F,H,{dur:430},()=>{ k++; if(t){ N.claws(t.cx+rnd(-10,10),t.y+t.h*.5,t.w*.8); N.sparks(t.cx,t.y+t.h*.5,c,6,50) } SFX.hit(); if(k>=n) fin(); else setTimeout(step,140) }) }; step(); return true }
  if(S0.kind==="orbs"){ const n=S0.n||3; let k=0; for(let i=0;i<n;i++) setTimeout(()=>N.shoot(F,H,{kind:"orb",col:c,dur:260},()=>{ k++; if(t) N.sparks(t.cx,t.y+t.h*rnd(.3,.7),c,5,40); if(k>=n) fin() }),i*150); setTimeout(fin,2600); return true }
  if(S0.kind==="breath"){ N.roar(F); const a=box(F); let k=0; for(let i=0;i<10;i++) setTimeout(()=>{ if(!a||!t) return; const p=el("",a.x+a.w*.15,a.y+a.h*.45,"v20-orb"); if(!p) return; p.style.setProperty("--c",c); play(p,[{transform:"translate(-50%,-50%) scale(.6)"},{transform:`translate(-50%,-50%) translate(${t.cx-a.x-a.w*.15}px,${t.y+t.h*rnd(.2,.8)-a.y-a.h*.45}px) scale(1.4)`,opacity:.6}],{duration:340,easing:"ease-in",fill:"forwards"}); setTimeout(()=>p.remove(),360) },300+i*55); setTimeout(()=>{ if(t) N.boom(t.cx,t.y+t.h*.5,c,true); fin() },300+10*55+300); return true }
  if(S0.kind==="roar"){ N.roar(F); const a=box(F); if(a){ N.ring(a.cx,a.cy,"#E7F5FF",a.w*2); setTimeout(()=>N.ring(a.cx,a.cy,"#fff",a.w*2.6),150) } setTimeout(()=>N.strike(F,H,{dur:560},()=>{ if(t) N.claws(t.cx,t.y+t.h*.5,t.w); fin() }),420); return true }
  if(S0.kind==="sonic"){ const a=box(F); for(let i=0;i<4;i++) setTimeout(()=>{ if(!a||!t) return; const r=el("",a.cx,a.cy,"v20-wave"); if(!r) return; r.style.borderColor=c; play(r,[{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:`translate(-50%,-50%) translate(${t.cx-a.cx}px,${t.cy-a.cy}px) scale(1.4)`,opacity:.2}],{duration:420,fill:"forwards"}); setTimeout(()=>r.remove(),440) },i*110); setTimeout(()=>{ if(t) N.sparks(t.cx,t.cy,c,10,60); fin() },4*110+400); return true }
  if(S0.kind==="spore"||S0.kind==="web"||S0.kind==="tongue"){ N.shoot(F,H,{kind:S0.kind==="tongue"?"arrow":"spark",col:S0.kind==="spore"?"#C0EB75":"#F1F3F5",dur:300},()=>{ if(t){ const w=el(S0.kind==="web"?`<svg viewBox="0 0 100 100" width="${t.w*1.2}" height="${t.w*1.2}"><g stroke="#f1f3f5" stroke-width="2" fill="none" opacity=".9"><path d="M50,0V100M0,50H100M15,15L85,85M85,15L15,85"/><circle cx="50" cy="50" r="16"/><circle cx="50" cy="50" r="32"/><circle cx="50" cy="50" r="46"/></g></svg>`:"",t.cx,t.y+t.h*.5,"v20-net"); if(w){ play(w,[{transform:"translate(-50%,-50%) scale(.3)",opacity:0},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.3},{transform:"translate(-50%,-50%) scale(1)",opacity:0}],{duration:900,fill:"forwards"}); setTimeout(()=>w.remove(),920) } N.sparks(t.cx,t.y+t.h*.5,S0.kind==="spore"?"#C0EB75":"#ffffff",12,60) } fin() }); return true }
  return false }
const esc2=s=>safe(()=>esc(s),String(s||""));

/* ================= chọn độ khó (tab Bản đồ của Phiêu lưu) ================= */
function diffBar(){ const k=dset().df; return `<div class="v20-diff"><b>Độ khó</b>${Object.entries(DIFF).map(([id,d])=>`<button type="button" data-v18="v20df" data-k="${id}" aria-pressed="${id===k}">${d.n}${d.rw!==1?` <small>xu ×${d.rw}</small>`:""}</button>`).join("")}<small class="muted">${k==="nightmare"?"Quái nào cũng có thể mang đặc tính, boss mang hai.":k==="hard"?"Boss và quái tinh anh mang đặc tính.":"Quái tinh anh mang một đặc tính."} Quái tung chiêu riêng sau khi tụ lực (viền đỏ): kịp thì dựng khiên.</small></div>` }
V.act("v20df",b=>{ dset().df=b.dataset.k; S.m20.t=Date.now(); safe(()=>markDirty()); document.querySelectorAll(".v20-diff").forEach(x=>{ x.outerHTML=diffBar() }) });
function inject(){ const sh=$("#v18sheet .v18-sheet"); if(sh&&$("[data-v18=fight]",sh)&&!$(".v20-diff",sh)){ const f=$("[data-v18=fight]",sh); f.insertAdjacentHTML("beforebegin",diffBar()) }
  if(safe(()=>V.UI.scr,"")!=="g1") return; const m=$("#v18main"); if(!m||$(".v20-diff",m)) return; const t=$(".v18-g1 .v18-tabs",m); if(t) t.insertAdjacentHTML("afterend",diffBar()) }
safe(()=>new MutationObserver(()=>safe(inject)).observe(document.body,{childList:true,subtree:true}));
/* ghi chú cho kỹ năng 必殺技 */
safe(()=>{ const SK=V.G1.SKILL; SK.ult.d="×7 sát thương + tuyệt chiêu riêng: Hiệp sĩ 聖剣 (+1 khiên) · Chiến binh 大地割り (quái choáng) · Cung thủ 流星雨 (hoàn 2⚡) · Pháp sư 元素の嵐 (bỏng 3 lượt)" });
window.V20ADV={ult,combo,ultAfter,monSig,onSpawn,diff,MS,ULT};
})();
