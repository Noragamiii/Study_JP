/* Sổ luyện N3 — v18 Game 2 「言葉の塔」 Tháp Bài (lối chơi kiểu Slay the Spire)
   Chọn N5 / N4 / N3 → bản đồ 13 phòng rẽ nhánh → đánh quái bằng lá bài tiếng Nhật (3 năng lượng, rút 5 lá,
   quái báo trước ý định) → nhận thẻ từ mới / bùa → điểm nghỉ để ôn → boss cuối chương. */
(function(){
"use strict";
const V=window.V18, A=window.V18ART; if(!V||!A) return;
const {$,$$,safe,pick,rnd,clamp,nf,shuf,bare,isKj,short}=V.util;
const M=V.M, SFX=V.sfx;
const LV={n5:{n:"N5",d:"Từ vựng N5 · mới bắt đầu",hp:70,boss:"kingslime",norm:["slime","shroom","bat","frog","wisp"],elite:["kappa","goblin"],bg:["forest","swamp"]},
          n4:{n:"N4",d:"Từ vựng N4 · trợ từ",hp:66,boss:"silverwolf",norm:["frog","kappa","wisp","wolf","goblin","hornet"],elite:["golem","spider"],bg:["swamp","plain"]},
          n3:{n:"N3",d:"1800 từ N3 · ngữ pháp N3",hp:62,boss:"dragon",norm:["wolf","goblin","hornet","spider","skeleton","scorpion","mummy","salamander"],elite:["darkknight","lavagolem","tengu"],bg:["cave","ruins","volcano"]}};
/* ---------- lá bài ---------- */
const CARD={
  strike:{n:"Chém",jp:"斬",ty:"atk",c:1,r:0,d:u=>`Gây ${u?9:6} sát thương`},
  twin:{n:"Song kiếm",jp:"双",ty:"atk",c:1,r:1,d:u=>`Gây ${u?5:4} sát thương 2 lần`},
  sweep:{n:"Quét lá",jp:"払",ty:"atk",c:1,r:1,d:u=>`Gây ${u?7:5} sát thương, rút 1 lá`},
  dart:{n:"Phi tiêu độc",jp:"毒",ty:"atk",c:1,r:1,d:u=>`Gây ${u?4:3} sát thương, ${u?4:3} Độc`},
  bash:{n:"Đập vỡ",jp:"砕",ty:"atk",c:2,r:0,d:u=>`Gây ${u?10:8} sát thương, Dễ vỡ ${u?3:2}`},
  heavy:{n:"Trảm mạnh",jp:"断",ty:"atk",c:2,r:2,d:u=>`Gây ${u?19:14} sát thương`},
  chain:{n:"Liên hoàn",jp:"連",ty:"atk",c:1,r:2,d:u=>`Gây ${u?4:3} × số lá đã ra đúng lượt này`},
  defend:{n:"Đỡ đòn",jp:"守",ty:"def",c:1,r:0,d:u=>`Được ${u?8:5} giáp`},
  wall:{n:"Tường sắt",jp:"壁",ty:"def",c:2,r:1,d:u=>`Được ${u?16:12} giáp`},
  parry:{n:"Phản đòn",jp:"返",ty:"def",c:1,r:1,d:u=>`Được ${u?6:4} giáp, gây ${u?6:4} sát thương`},
  study:{n:"Ôn bài",jp:"習",ty:"skl",c:1,r:0,d:u=>`Rút ${u?3:2} lá`},
  focus:{n:"Tập trung",jp:"集",ty:"skl",c:0,r:1,d:u=>`+1 năng lượng${u?", rút 1 lá":""}`},
  curse:{n:"Bùa yếu",jp:"弱",ty:"skl",c:1,r:1,d:u=>`Địch bị Yếu ${u?3:2} lượt (đánh −25%)`},
  bandage:{n:"Băng bó",jp:"癒",ty:"skl",c:1,r:1,d:u=>`Hồi ${u?8:5} máu · dùng xong bỏ khỏi trận`,ex:1},
  power:{n:"Sức mạnh",jp:"力",ty:"pow",c:1,r:2,g:1,d:u=>`+${u?3:2} Sức mạnh cả trận`},
  thorns:{n:"Giáp gai",jp:"棘",ty:"pow",c:1,r:2,g:1,d:u=>`Đầu mỗi lượt +${u?4:3} giáp`},
  zen:{n:"Thiền",jp:"禅",ty:"pow",c:2,r:2,g:1,d:u=>`Mỗi lượt +1 năng lượng${u?" (giá 1)":""}`}
};
const RELIC={
  lantern:{n:"Đèn lồng",jp:"提灯",em:"🏮",d:"+1 năng lượng ở lượt đầu mỗi trận"},
  frog:{n:"Ếch may mắn",jp:"蛙",em:"🐸",d:"+12 vàng sau mỗi trận"},
  bell:{n:"Chuông gió",jp:"風鈴",em:"🎐",d:"Hồi 5 máu sau mỗi trận"},
  tiger:{n:"Mắt hổ",jp:"虎の目",em:"🐯",d:"Đánh trúng điểm yếu ×2.5 (thay vì ×2)"},
  bamboo:{n:"Khiên tre",jp:"竹の盾",em:"🎋",d:"Bắt đầu mỗi trận với 8 giáp"},
  magatama:{n:"Ngọc Magatama",jp:"勾玉",em:"🟢",d:"+12 máu tối đa"},
  fan:{n:"Quạt giấy",jp:"扇",em:"🪭",d:"Mỗi lượt rút 6 lá"},
  daruma:{n:"Búp bê Daruma",jp:"だるま",em:"🔴",d:"Lần gục đầu tiên: đứng dậy với 30% máu"},
  taiko:{n:"Trống Taiko",jp:"太鼓",em:"🥁",d:"Mỗi 3 lá tấn công trong 1 lượt: +1 Sức mạnh"},
  scroll:{n:"Cuộn bí kíp",jp:"巻物",em:"📜",d:"Mỗi trận, câu trả lời sai đầu tiên vẫn tính là đúng"}
};
const POT={heal:{n:"Thuốc hồi máu",em:"🧪",d:"Hồi 15 máu"},energy:{n:"Thuốc năng lượng",em:"⚡",d:"+2 năng lượng lượt này"},draw:{n:"Thuốc trí nhớ",em:"🧠",d:"Rút 3 lá"},block:{n:"Thuốc giáp",em:"🛡️",d:"+12 giáp"}};
V.G2={CARD,RELIC,POT,LV,dbg:()=>({F,R})};

let R=null, F=null; // R: lượt chơi (lưu), F: trận đang đánh (không lưu)
const save=()=>{ const g=M(); g.g2.run=R; V.dirty() };
const uid=()=>Math.random().toString(36).slice(2,8);
function wmap(src){ const m={}; V.pool(src).forEach(x=>{ if(!m[x.w]) m[x.w]=x }); return m }
let WM={};
function wordOf(c){ if(String(c.w).startsWith("g:")){ const g=safe(()=>KX.G[+c.w.slice(2)],null); return g?{w:g.t,vi:short(g.vi,40),g:1}:{w:"?",vi:"?"} } return WM[c.w]||{w:c.w,r:"",vi:"?"} }
function freshWord(exclude){ const pool=V.pool(R.lv); const ws=S.ws||{}; const ex=new Set(exclude||R.deck.map(c=>c.w));
  const cand=pool.filter(x=>!ex.has(x.w)); const due=cand.filter(x=>{ const s=ws[x.w]; return s&&s.b<7&&s.d<=TODAY }); const wk=cand.filter(x=>M().wk[x.w]);
  const r=Math.random(); const x=(r<.25&&wk.length)?pick(wk):(r<.55&&due.length)?pick(due):pick(cand.slice(0,R.lv==="n3"?1800:700)); return x?x.w:pick(pool).w }
function freshGram(){ const G=safe(()=>KX.G,[])||[]; if(!G.length) return null; const have=new Set(R.deck.map(c=>c.w)); const g=pick(G.filter(x=>!have.has("g:"+x.i)).concat(G)); return "g:"+g.i }
function mkCard(t,w){ return {id:uid(),t,w:w||(CARD[t].g&&R.lv==="n3"?freshGram():null)||freshWord(),up:0} }

/* ---------- bản đồ ---------- */
const ROWS=13, COLS=4;
function genMap(){ const nodes={}, edges=new Set(); const key=(r,c)=>r+":"+c;
  for(let p=0;p<4;p++){ let c=p===0?0:p===1?COLS-1:Math.floor(Math.random()*COLS); for(let r=0;r<ROWS;r++){ nodes[key(r,c)]=nodes[key(r,c)]||{r,c,ty:""}; if(r<ROWS-1){ const nc=clamp(c+pick([-1,0,1]),0,COLS-1); edges.add(key(r,c)+">"+key(r+1,nc)); c=nc } } }
  Object.values(nodes).forEach(n=>{ const r=n.r; let ty;
    if(r===0) ty="fight"; else if(r===ROWS-1) ty="rest"; else if(r===8) ty="chest";
    else { const x=Math.random(); if(r>=4&&x<.14) ty="elite"; else if(r>=3&&x<.26) ty="rest"; else if(r>=2&&x<.38) ty="shop"; else if(x<.6) ty="event"; else ty="fight" }
    if(r===6&&ty!=="rest"&&Math.random()<.5) ty="rest"; n.ty=ty });
  return {nodes,edges:[...edges]} }
const ICON={fight:A.ic.sword,elite:A.ic.elite,rest:A.ic.rest,shop:A.ic.shop,event:A.ic.ask,chest:A.ic.chest,boss:A.ic.skull};
const TYN={fight:"Quái",elite:"Tinh anh",rest:"Điểm nghỉ · ôn tập",shop:"Cửa hàng",event:"Sự kiện",chest:"Rương báu",boss:"Boss"};
function nextNodes(){ if(R.cur) return [R.cur]; if(!R.pos) return Object.values(R.map.nodes).filter(n=>n.r===0).map(n=>n.r+":"+n.c); if(R.pos==="boss") return []; const n=R.map.nodes[R.pos]; if(n.r===ROWS-1) return ["boss"]; return R.map.edges.filter(e=>e.startsWith(R.pos+">")).map(e=>e.split(">")[1]) }

/* ---------- màn chính Game 2 ---------- */
V.screen("g2home",function(m){ V.title(`<span class="jp">言葉の塔</span> Tháp Bài`); const g=M(); R=g.g2.run||null; if(R) WM=wmap(R.lv);
  if(R) return V.show("g2map");
  m.innerHTML=`<div class="v18-wrap"><div class="v18-g2hero">${A.bg("cave")}<div class="v18-cards big"><span class="v18-mini atk jp">切る</span><span class="v18-mini def jp">守る</span><span class="v18-mini sk jp">覚える</span></div><div class="v18-gm">${A.mon("ninetail")}</div></div>
  <h2 class="v18-h2">Tháp Bài · chọn mục tiêu</h2><p class="v18-lead">Mỗi lá bài mang một từ tiếng Nhật. Ra lá thì trả lời nhanh nghĩa / cách đọc của từ đó: đúng thì lá có tác dụng đủ, sai thì chỉ còn một nửa. Quái có <b>điểm yếu</b> là nghĩa của một từ trên tay bạn — tìm đúng lá đó để gây ×2 sát thương.</p>
  <div class="v18-lvpick">${Object.entries(LV).map(([k,l])=>`<button type="button" class="v18-lvb" data-v18="g2new" data-k="${k}"><b>${l.n}</b><small>${l.d}</small><span>${A.mon(l.boss)}</span><i>Boss: ${A.SP[l.boss].n}${g.g2.best[k]?` · tốt nhất: ${g.g2.best[k]>=14?"đã thắng 🏆":"tầng "+g.g2.best[k]}`:""}</i></button>`).join("")}</div>
  <div class="v18-panel"><h4>Cách chơi</h4><ul class="small"><li>Mỗi lượt: <b>3 năng lượng</b>, rút <b>5 lá</b>. Số ở góc lá là giá năng lượng.</li><li>Trên đầu quái là <b>ý định</b> lượt tới: ⚔ tấn công (số sát thương), 🛡 phòng thủ, ✨ tăng sức, ☠ gây trạng thái xấu. Giáp chỉ giữ trong 1 lượt.</li><li>Xong trận: chọn 1 lá mới (mỗi lá kèm một từ mới để học). Tinh anh và rương cho <b>bùa</b>.</li><li><b>Điểm nghỉ</b>: nghỉ hồi máu, hoặc <b>ôn tập</b> các từ đã sai để nâng cấp lá.</li><li>Thắng boss tầng 14 để hoàn thành chương. Lượt chơi được lưu sau mỗi phòng.</li></ul><p class="small muted">Đã chơi ${g.g2.runs||0} lượt · thắng ${g.g2.wins||0}.</p></div></div>` });
V.act("g2new",b=>{ V.ready().then(()=>{ const k=b.dataset.k, L=LV[k]; const g=M(); WM=wmap(k);
  R={lv:k,hp:L.hp,max:L.hp,gold:60,deck:[],relics:[],pots:["heal"],map:genMap(),pos:null,done:[],wrong:[],learned:[],t0:Date.now(),st:{f:0,ok:0,ng:0},cls:g.cls||"knight"};
  ["strike","strike","strike","strike","strike","defend","defend","defend","defend","bash"].forEach(t=>R.deck.push(mkCard(t)));
  g.g2.runs=(g.g2.runs||0)+1; save(); SFX.ok(); V.show("g2map") }) });
V.act("g2quit",()=>{ if(!confirm("Bỏ lượt chơi này? Tiến độ của lượt sẽ mất (từ đã học vẫn giữ).")) return; const g=M(); g.g2.run=null; R=null; V.dirty(); V.show("g2home") });

V.screen("g2map",function(m){ if(!R) return V.show("g2home"); V.title(`<span class="jp">言葉の塔</span> ${LV[R.lv].n} · tầng ${R.done.length}/14`);
  const nx=nextNodes(); const H=ROWS+1;
  let lines="", nodes="";
  R.map.edges.forEach(e=>{ const [a,b]=e.split(">").map(k=>R.map.nodes[k]); const on=R.done.includes(a.r+":"+a.c)&&(R.done.includes(b.r+":"+b.c)||nx.includes(b.r+":"+b.c)); lines+=`<line x1="${(a.c+.5)*25}" y1="${(H-a.r-.5)*100/H}" x2="${(b.c+.5)*25}" y2="${(H-b.r-.5)*100/H}" class="${on?"on":""}"/>` });
  Object.values(R.map.nodes).filter(n=>n.r===ROWS-1).forEach(n=>{ lines+=`<line x1="${(n.c+.5)*25}" y1="${(H-n.r-.5)*100/H}" x2="50" y2="${50/H}" class="${R.done.includes(n.r+":"+n.c)?"on":""}"/>` });
  Object.values(R.map.nodes).forEach(n=>{ const k=n.r+":"+n.c, can=nx.includes(k), dn=R.done.includes(k), here=R.pos===k;
    nodes+=`<button type="button" class="v18-mn ${n.ty} ${can?"can":""} ${dn?"done":""} ${here?"here":""}" style="left:${(n.c+.5)*25}%;top:${(H-n.r-.5)*100/H}%" ${can?`data-v18="g2go" data-k="${k}"`:"disabled"} title="${TYN[n.ty]}">${ICON[n.ty]}</button>` });
  nodes+=`<button type="button" class="v18-mn boss ${nx.includes("boss")?"can":""}" style="left:50%;top:${50/H}%" ${nx.includes("boss")?`data-v18="g2go" data-k="boss"`:"disabled"}>${A.mon(LV[R.lv].boss)}</button>`;
  m.innerHTML=`<div class="v18-g2map"><div class="v18-runbar">${runBar()}</div>
    ${R.cur?`<p class="v18-note">Bạn đang dừng giữa một phòng — bấm vào phòng đang sáng để vào lại.</p>`:""}<div class="v18-legend">${Object.entries(TYN).filter(([k])=>k!=="boss").map(([k,l])=>`<span>${ICON[k]}${l}</span>`).join("")}</div>
    <div class="v18-mapbox" style="--rows:${H}"><svg class="v18-mapl" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}</div>
    <div class="v18-row"><button type="button" class="v18-btn2" data-v18="g2deck">Xem bộ bài (${R.deck.length})</button><button type="button" class="v18-btn2 ghost" data-v18="g2quit">Bỏ lượt chơi</button></div></div>`;
  requestAnimationFrame(()=>{ const mp=$("#v18main"), c=$(".v18-mn.can",m); if(mp&&c){ const r=c.getBoundingClientRect(), mr=mp.getBoundingClientRect(); mp.scrollTop+=r.top-mr.top-mr.height*.6 } }) });
function runBar(){ return `<span class="v18-rb hp">❤ ${R.hp}/${R.max}</span><span class="v18-rb gold">💰 ${R.gold}</span><span class="v18-rb">${R.pots.map(p=>`<button type="button" class="v18-pot" data-v18="g2pot" data-k="${p}" title="${esc(POT[p].n+": "+POT[p].d)}">${POT[p].em}</button>`).join("")}${R.pots.length<2?'<i class="v18-pot empty"></i>'.repeat(2-R.pots.length):""}</span><span class="v18-rb rel">${R.relics.map(k=>`<i title="${esc(RELIC[k].n+": "+RELIC[k].d)}">${RELIC[k].em}</i>`).join("")||'<small class="muted">chưa có bùa</small>'}</span>` }
V.screen("g2mapBack",()=>V.show("hub"));
V.act("g2go",b=>{ const k=b.dataset.k; R.cur=k; save(); const ty=k==="boss"?"boss":R.map.nodes[k].ty; enterRoom(ty) });
function roomDone(){ if(R.cur){ R.pos=R.cur; if(R.cur!=="boss"&&!R.done.includes(R.cur)) R.done.push(R.cur) } R.cur=null; save(); V.show("g2map") }
function enterRoom(ty){ if(ty==="fight"||ty==="elite"||ty==="boss") return startFight(ty); if(ty==="rest") return V.show("g2rest"); if(ty==="shop"){ R.shop=null; return V.show("g2shop") } if(ty==="event") return V.show("g2event"); if(ty==="chest") return V.show("g2chest") }
V.act("g2deck",()=>{ V.sheet(`<div class="v18-sh-top"><h3>Bộ bài · ${R.deck.length} lá</h3><button type="button" class="v18-x" data-v18x>✕</button></div><div class="v18-deck">${R.deck.slice().sort((a,b)=>a.t.localeCompare(b.t)).map(c=>cardHTML(c,{show:1})).join("")}</div>`) });

/* ---------- lá bài: HTML ---------- */
function cost(c){ const C=CARD[c.t]; return c.t==="zen"&&c.up?1:C.c }
function cardHTML(c,o){ o=o||{}; const C=CARD[c.t], w=wordOf(c); const weak=!!o.weak;
  return `<div class="v18-card2 ${C.ty} ${c.up?"up":""} ${weak?"weak":""} ${o.cls||""}" ${o.act?`data-v18="${o.act}" data-id="${c.id}"`:""} role="${o.act?"button":"img"}" tabindex="${o.act?0:-1}">
    <span class="v18-cost">${cost(c)}</span><div class="v18-ctit">${C.n}${c.up?"+":""} <span class="jp">${C.jp}</span></div>
    <div class="v18-cw jp ${String(w.w).length>5?"sm":""}">${esc(bare(w.w))}</div>${o.show?`<div class="v18-cm">${w.r&&w.r!==w.w?`<span class="jp">${esc(w.r)}</span> · `:""}${esc(w.vi)}</div>`:""}
    <div class="v18-cd">${C.d(c.up)}</div>${weak?`<div class="v18-wk">Điểm yếu ×2</div>`:""}${o.idx?`<i class="v18-ci">${o.idx}</i>`:""}</div>` }

/* ---------- trận đấu ---------- */
function enemyFor(ty){ const L=LV[R.lv], fl=R.done.length; let sp, hp, kind=ty;
  if(ty==="boss"){ sp=L.boss; hp={n5:150,n4:175,n3:200}[R.lv] }
  else if(ty==="elite"){ sp=pick(L.elite); hp=Math.round(rnd(68,82)+fl*1.5) }
  else { sp=pick(L.norm); hp=Math.round(rnd(26,36)+fl*1.6) }
  return {sp,el:A.SP[sp].el,hp,max:hp,blk:0,str:0,weak:0,vuln:0,poison:0,kind,turn:0,fl} }
function intent(e){ const fl=e.fl, base=e.kind==="boss"?12:e.kind==="elite"?9+Math.floor(fl/3):5+Math.floor(fl/2.5); const t=e.turn;
  if(e.kind==="boss"){ const cyc=[{a:base},{d:14,debuff:"weak"},{a:Math.round(base*.5),x:3},{buff:3},{a:base+8}]; return cyc[t%cyc.length] }
  if(e.kind==="elite"){ const cyc=[{a:base+2},{buff:2,d:6},{a:Math.round(base*.6),x:2},{a:base,debuff:"vuln"}]; return cyc[t%cyc.length] }
  const r=Math.random(); if(t===0) return {a:base}; if(r<.18) return {d:6+Math.floor(fl/2),a:Math.round(base*.6)}; if(r<.3) return {debuff:pick(["weak","vuln"]),a:Math.round(base*.5)}; if(r<.42) return {buff:1,d:4}; if(r<.55) return {a:Math.round(base*.55),x:2}; return {a:base+Math.floor(Math.random()*3)} }
function intentHTML(e){ const i=e.int; if(!i) return ""; const dmg=i.a!=null?Math.max(0,Math.round((i.a+e.str)*(e.weak?.75:1)*(F.p.vuln?1.5:1))):0; const p=[];
  if(i.a!=null) p.push(`<span class="atk">${A.ic.sword}${dmg}${i.x?"×"+i.x:""}</span>`); if(i.d) p.push(`<span class="def">${A.ic.shield}${i.d}</span>`); if(i.buff) p.push(`<span class="buf">✨+${i.buff}</span>`); if(i.debuff) p.push(`<span class="deb">☠ ${i.debuff==="weak"?"Yếu":"Dễ vỡ"}</span>`);
  return p.join("") }
function startFight(ty){ V.ready().then(()=>{ WM=Object.keys(WM).length?WM:wmap(R.lv); const e=enemyFor(ty);
  F={ty,e,p:{blk:R.relics.includes("bamboo")?8:0,str:0,weak:0,vuln:0,thorns:0,zen:0},draw:shuf(R.deck.map(c=>c.id)),hand:[],disc:[],exh:[],en:3,turn:0,played:0,okTurn:0,atkTurn:0,scrollUsed:0,live:true,ok:0,ng:0,wrong:[],weak:null,lock:false};
  V.show("g2fight"); startTurn() }) }
function cardById(id){ return R.deck.find(c=>c.id===id) }
function drawN(n){ for(let i=0;i<n;i++){ if(!F.draw.length){ if(!F.disc.length) break; F.draw=shuf(F.disc); F.disc=[] } if(F.hand.length>=10) break; F.hand.push(F.draw.pop()) } }
function startTurn(){ F.turn++; F.played=0; F.okTurn=0; F.atkTurn=0; F.p.blk=(F.turn===1&&R.relics.includes("bamboo"))?8:0; if(F.p.thorns) F.p.blk+=F.p.thorns;
  F.en=3+F.p.zen+(F.turn===1&&R.relics.includes("lantern")?1:0); drawN(R.relics.includes("fan")?6:5);
  F.e.int=intent(F.e); pickWeak(); paint(); }
function pickWeak(){ const atk=F.hand.map(cardById).filter(c=>c&&CARD[c.t].ty==="atk"&&!String(c.w).startsWith("g:")); F.weak=atk.length&&Math.random()<.85?pick(atk).id:null }
V.screen("g2fight",function(m){ if(!F) return V.show("g2map"); const e=F.e; V.title(`${TYN[F.ty]} · ${LV[R.lv].n} tầng ${R.done.length+1}`);
  m.innerHTML=`<div class="v18-bt g2"><div class="v18-scene sm" id="v18scene">${A.bg(F.ty==="boss"?"volcano":pick(LV[R.lv].bg))}
    <div class="v18-hud l"><div class="v18-nm">Bạn</div><div class="v18-hp"><i id="g2php"></i><b id="g2phpt"></b></div><div class="v18-st" id="g2pst"></div></div>
    <div class="v18-hud r"><div class="v18-nm">${esc(A.SP[e.sp].n)} ${A.elBadge(e.el,16)}</div><div class="v18-hp red"><i id="g2ehp"></i><b id="g2ehpt"></b></div><div class="v18-st" id="g2est"></div></div>
    <div class="v18-f hero" id="v18hero">${A.hero(R.cls,{wt:M().eq.w,at:M().eq.a,el:(A.HERO[R.cls]||A.HERO.knight).el})}</div>
    <div class="v18-f foe ${e.kind==="boss"?"boss":""}" id="v18foe">${A.mon(e.sp,{elite:e.kind==="elite"})}</div><div class="v18-intent" id="g2int"></div><div class="v18-weakb" id="g2weak"></div>
    <div class="v18-fx" id="v18fx"></div><div class="v18-banner" id="v18banner"></div></div>
  <div class="v18-g2mid"><div class="v18-orb" id="g2en"></div><span class="v18-pile" title="Chồng rút">🂠 <b id="g2dr"></b></span><span class="v18-pile" title="Chồng bỏ">♻ <b id="g2di"></b></span><span class="v18-g2pots" id="g2pots"></span><button type="button" class="v18-go sm" data-v18="g2end" id="g2endb">Kết thúc lượt (E)</button></div>
  <div class="v18-hand" id="g2hand"></div><div class="v18-quiz" id="g2quiz" hidden></div></div>` });
function paint(){ if(!F) return; const e=F.e, p=F.p; const set=(id,v,max)=>{ const a=$("#"+id), t=$("#"+id+"t"); if(a) a.style.width=clamp(100*v/max,0,100)+"%"; if(t) t.textContent=`${Math.max(0,v)}/${max}` };
  set("g2php",R.hp,R.max); set("g2ehp",e.hp,e.max);
  const st=(o)=>[o.blk?`<span class="blk">🛡${o.blk}</span>`:"",o.str?`<span>💪${o.str}</span>`:"",o.weak?`<span class="bad">Yếu ${o.weak}</span>`:"",o.vuln?`<span class="bad">Dễ vỡ ${o.vuln}</span>`:"",o.poison?`<span class="bad">☠ ${o.poison}</span>`:"",o.thorns?`<span>棘${o.thorns}</span>`:"",o.zen?`<span>禅${o.zen}</span>`:""].join("");
  const ps=$("#g2pst"); if(ps) ps.innerHTML=st(p); const es=$("#g2est"); if(es) es.innerHTML=st(e);
  const it=$("#g2int"); if(it) it.innerHTML=intentHTML(e);
  const wk=$("#g2weak"), wc=F.weak&&cardById(F.weak); if(wk) wk.innerHTML=wc&&F.hand.includes(F.weak)?`Điểm yếu: <b>${esc(wordOf(wc).vi)}</b>`:"";
  const en=$("#g2en"); if(en) en.innerHTML=`<b>${F.en}</b><small>/${3+F.p.zen}</small>`;
  const dr=$("#g2dr"), di=$("#g2di"); if(dr) dr.textContent=F.draw.length; if(di) di.textContent=F.disc.length;
  const pt=$("#g2pots"); if(pt) pt.innerHTML=R.pots.map(k=>`<button type="button" class="v18-pot" data-v18="g2pot" data-k="${k}" title="${esc(POT[k].n+": "+POT[k].d)}">${POT[k].em}</button>`).join("");
  const h=$("#g2hand"); if(h) h.innerHTML=F.hand.map((id,i)=>{ const c=cardById(id); if(!c) return ""; return cardHTML(c,{act:"g2play",idx:i+1,cls:cost(c)>F.en?"dim":""}) }).join("")||`<p class="small muted" style="margin:auto">Hết bài trên tay — bấm Kết thúc lượt.</p>`;
  const eb=$("#g2endb"); if(eb) eb.disabled=F.lock }
V.act("g2play",b=>{ if(!F||F.lock||!F.live) return; const id=b.dataset.id, c=cardById(id); if(!c) return; if(cost(c)>F.en){ V.fx.banner("Không đủ năng lượng","sm"); SFX.bad(); return } play(c) });
function play(c){ F.lock=true; SFX.card();
  if(F.weak===c.id){ return resolve(c,true,true) }
  const q=cardQ(c); if(!q) return resolve(c,true,false);
  const box=$("#g2quiz"); box.hidden=false; F.q={q,c};
  box.innerHTML=`<div class="v18-qz"><div class="v18-qzc">${cardHTML(c)}</div><div class="v18-qzb"><div class="v18-qzh">${esc(q.label)}</div><div class="v18-qzp jp">${q.prompt}</div><div class="v18-qzo">${q.opts.map((o,i)=>`<button type="button" class="v18-opt" data-v18="g2ans" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${o}</span></button>`).join("")}</div><button type="button" class="v18-link" data-v18="g2cancel">Huỷ, chọn lá khác</button></div></div>` }
function cardQ(c){ const w=wordOf(c);
  if(w.g){ const G=KX.G; const g=G[+c.w.slice(2)]; const others=shuf(G.filter(x=>x!==g&&short(x.vi,40)!==short(g.vi,40))).slice(0,2); const o=shuf([g].concat(others)); return {label:"Mẫu ngữ pháp này nghĩa là?",prompt:esc(g.t),opts:o.map(x=>esc(short(x.vi,40))),ans:o.indexOf(g),key:c.w,info:`<b class="jp">${esc(g.t)}</b> · ${esc(g.vi)}`} }
  const pool=V.pool(R.lv); const useRead=isKj(w.w)&&w.r&&w.r!==w.w&&Math.random()<.4;
  if(useRead){ const r=w.r.split(/[\/／・（(]/)[0]; const others=shuf(pool.filter(x=>x.r&&x.r!==r&&Math.abs(x.r.length-r.length)<=1)).slice(0,2).map(x=>x.r); const o=shuf([r].concat(others)); if(o.length<3) return null; return {label:"Chọn cách đọc",prompt:esc(w.w),opts:o.map(x=>`<span class="jp">${esc(x)}</span>`),ans:o.indexOf(r),key:w.w,info:`<b class="jp">${esc(w.w)}</b>（${esc(w.r)}）· ${esc(w.vi)}`} }
  const others=[]; for(const x of shuf(pool)){ if(others.length>=2) break; if(x.w!==w.w&&x.vi!==w.vi&&!others.includes(x.vi)) others.push(x.vi) } const o=shuf([w.vi].concat(others));
  return {label:"Từ này nghĩa là?",prompt:esc(bare(w.w)),opts:o.map(x=>esc(x)),ans:o.indexOf(w.vi),key:w.w,info:`<b class="jp">${esc(w.w)}</b>${w.r&&w.r!==w.w?`（${esc(w.r)}）`:""} · ${esc(w.vi)}`} }
V.act("g2cancel",()=>{ if(!F||!F.q) return; F.q=null; $("#g2quiz").hidden=true; F.lock=false; paint() });
V.act("g2ans",b=>{ if(!F||!F.q||F.q.done) return; const k=+b.dataset.k; g2answer(k) });
function g2answer(k){ const {q,c}=F.q; F.q.done=1; let ok=k===q.ans; const real=ok;
  $$("#g2quiz .v18-opt").forEach((el,i)=>{ el.disabled=true; if(i===q.ans) el.classList.add("right"); else if(i===k) el.classList.add("wrong") });
  V.gradeQ(q,real); if(real){ F.ok++; R.st.ok++; SFX.ok(); safe(()=>V13.onAnswer({ok:true,combo:F.ok,mood:"happy"})) } else { F.ng++; R.st.ng++; SFX.bad(); if(!R.wrong.includes(q.key)) R.wrong.push(q.key); F.wrong.push(q); safe(()=>V13.onAnswer({ok:false,combo:0})) }
  if(!ok&&R.relics.includes("scroll")&&!F.scrollUsed){ F.scrollUsed=1; ok=true; V.fx.banner("Cuộn bí kíp: vẫn tính là đúng!","gold") }
  const box=$("#g2quiz .v18-qzb"); if(box) box.insertAdjacentHTML("beforeend",`<div class="v18-fb ${real?"ok":"ng"}"><div class="v18-fbh">${real?"Đúng — lá ra đủ sức":"Sai — lá chỉ còn ½ tác dụng"}</div><div class="v18-fbi">${q.info}</div>${real?"":V.memoBtn(q.key)}</div>`);
  setTimeout(()=>{ if(!F) return; $("#g2quiz").hidden=true; F.q=null; resolve(c,ok,false) },real?650:1700) }
function dealToE(d,o){ const e=F.e; o=o||{}; d=Math.round((d+F.p.str)*(F.p.weak?.75:1)*(e.vuln?1.5:1)*(o.mult||1)*(o.half?.5:1)); d=Math.max(0,d); const blocked=Math.min(e.blk,d); e.blk-=blocked; const real=d-blocked; e.hp-=real;
  V.anim.impact($("#v18foe"),o.weak?"#FFC93C":A.EL[(A.HERO[R.cls]||A.HERO.knight).el].c,{big:!!o.weak||d>=14,arc:!o.noArc}); V.fx.dmgNum("foe",`${o.weak?'<small>Điểm yếu!</small>':""}${real}${blocked?`<small>🛡${blocked}</small>`:""}`,o.weak?"crit":""); o.weak?SFX.crit():SFX.hit(); if(o.weak) V.fx.shake(); return real }
function resolve(c,ok,weak){ const C=CARD[c.t], u=c.up, half=!ok, e=F.e, p=F.p; F.en-=cost(c); F.played++; if(ok) F.okTurn++;
  const hero=$("#v18hero"), foe=$("#v18foe");
  const mult=weak?(R.relics.includes("tiger")?2.5:2):1; const O={half,mult,weak};
  const n=v=>half?Math.floor(v/2):v;
  const run=()=>{ if(!F) return;
    switch(c.t){
      case "strike": dealToE(u?9:6,O); break;
      case "twin": dealToE(u?5:4,O); setTimeout(()=>{ if(F&&F.e.hp>0){ dealToE(u?5:4,Object.assign({},O,{noArc:false})); paint() } },160); break;
      case "sweep": dealToE(u?7:5,O); if(ok) drawN(1); break;
      case "dart": dealToE(u?4:3,O); e.poison+=n(u?4:3); break;
      case "bash": dealToE(u?10:8,O); e.vuln+=n(u?3:2); break;
      case "heavy": dealToE(u?19:14,O); break;
      case "chain": dealToE((u?4:3)*Math.max(1,F.okTurn),O); break;
      case "defend": p.blk+=n(u?8:5); SFX.block(); V.anim.shieldFx(hero); break;
      case "wall": p.blk+=n(u?16:12); SFX.block(); V.anim.shieldFx(hero); break;
      case "parry": p.blk+=n(u?6:4); dealToE(u?6:4,O); break;
      case "study": drawN(n(u?3:2)||1); break;
      case "focus": F.en+=1; if(u&&ok) drawN(1); break;
      case "curse": e.weak+=n(u?3:2); break;
      case "bandage": { const h=Math.min(R.max-R.hp,n(u?8:5)); R.hp+=h; V.fx.dmgNum("hero","+"+h,"heal"); SFX.heal(); V.anim.healFx(hero); break }
      case "power": p.str+=n(u?3:2)||1; V.anim.healFx(hero,"#FF8A3D"); break;
      case "thorns": p.thorns+=n(u?4:3)||1; break;
      case "zen": p.zen+=1; F.en+=1; break }
    if(C.ty==="atk"){ F.atkTurn++; if(R.relics.includes("taiko")&&F.atkTurn%3===0){ p.str++; V.fx.banner("🥁 Trống Taiko: +1 Sức mạnh","sm") } }
    F.hand=F.hand.filter(id=>id!==c.id); if(C.ex||C.ty==="pow") F.exh.push(c.id); else F.disc.push(c.id); if(F.weak===c.id) F.weak=null;
    if(e.hp<=0){ F.lock=true; return win() } paint() };
  if(C.ty==="atk"){ const D=(c.t==="heavy"||c.t==="bash")?slamOr(hero,foe,run):V.anim.strike(hero,foe,{dur:weak?720:620},run); setTimeout(()=>{ if(F&&F.live){ F.lock=false; paint() } },(D||640)+40) }
  else if(c.t==="parry"){ const D=V.anim.strike(hero,foe,{dur:560},run); setTimeout(()=>{ if(F&&F.live){ F.lock=false; paint() } },D+40) }
  else { setTimeout(()=>{ run(); if(F&&F.live){ F.lock=false; paint() } },120) } }
function slamOr(h,f,run){ V.anim.slam(h,f,"#FFC93C",run); return 900 }
V.act("g2end",()=>{ if(!F||F.lock||!F.live) return; endTurn() });
function endTurn(){ F.lock=true; F.disc.push(...F.hand); F.hand=[]; F.weak=null; const e=F.e, p=F.p; ["weak","vuln"].forEach(k=>{ if(p[k]>0) p[k]-- }); paint();
  setTimeout(()=>{ if(!F) return;
    if(e.poison>0){ e.hp-=e.poison; V.fx.dmgNum("foe","☠"+e.poison,"burn"); e.poison--; if(e.hp<=0) return win() }
    e.blk=0; const i=e.int||{}; const foe=$("#v18foe");
    if(i.d) e.blk+=i.d; if(i.buff) e.str+=i.buff; if(i.debuff){ p[i.debuff]=(p[i.debuff]||0)+2 }
    const hits=i.a!=null?(i.x||1):0; let k=0;
    const hit=()=>{ if(!F) return; if(k>=hits) return afterEnemy(); k++;
      V.anim.strike(foe,$("#v18hero"),{dur:e.kind==="boss"?720:600},()=>{ if(!F) return; let d=Math.round((i.a+e.str)*(e.weak?.75:1)*(p.vuln?1.5:1)); const bl=Math.min(p.blk,d); p.blk-=bl; d-=bl; R.hp-=d;
        const hb=V.anim.box($("#v18hero")); if(d>0){ if(hb) V.anim.claws(hb.cx,hb.y+hb.h*.5,hb.w*.9); V.anim.knock($("#v18hero"),-1,d>=12); V.fx.shake(); SFX.hurt(); V.fx.dmgNum("hero","-"+d,"hurt") } else { SFX.block(); V.anim.shieldFx($("#v18hero")); V.fx.dmgNum("hero","Chặn!","block") }
        paint(); if(R.hp<=0){ if(R.relics.includes("daruma")&&!R.darumaUsed){ R.darumaUsed=1; R.hp=Math.round(R.max*.3); V.fx.banner("だるま Daruma đứng dậy!","gold"); SFX.heal(); paint() } else return lose() }
        setTimeout(hit,420) }) };
    if(i.buff||i.d||i.debuff) V.fx.banner([i.d?`🛡 ${A.SP[e.sp].n} thủ ${i.d}`:"",i.buff?`✨ +${i.buff} sức mạnh`:"",i.debuff?`☠ Bạn bị ${i.debuff==="weak"?"Yếu":"Dễ vỡ"}`:""].filter(Boolean).join(" · "),"sm");
    setTimeout(hit,hits?150:500) },350) }
function afterEnemy(){ const e=F.e; ["weak","vuln"].forEach(k=>{ if(e[k]>0) e[k]-- }); e.turn++; F.lock=false; startTurn() }
function win(){ const e=F.e; F.live=false; F.lock=true; const foe=$("#v18foe"); if(foe){ V.anim.dieFx(foe,A.SP[e.sp].p.a); setTimeout(()=>foe.classList.add("die"),120) } V.fx.banner(`<span class="jp">撃破!</span> Hạ ${esc(A.SP[e.sp].n)}`,"gold"); SFX.win();
  const g=M(); g.kill[e.sp]=(g.kill[e.sp]||0)+1; R.st.f++;
  let gold=F.ty==="boss"?100:F.ty==="elite"?Math.round(rnd(30,42)):Math.round(rnd(12,20)); if(R.relics.includes("frog")) gold+=12; R.gold+=gold;
  if(R.relics.includes("bell")) R.hp=Math.min(R.max,R.hp+5);
  const rew={gold,cards:cardChoices(F.ty==="elite"||F.ty==="boss"?1:0),relic:F.ty==="elite"?randRelic():null,pot:Math.random()<(F.ty==="elite"?.6:.3)&&R.pots.length<2?pick(Object.keys(POT)):null};
  R.rew=rew; R.lastWrong=F.wrong.map(q=>({key:q.key,info:q.info})); save();
  setTimeout(()=>{ F=null; if(rew.relic&&!R.relics.includes(rew.relic)) addRelic(rew.relic); if(rew.pot) R.pots.push(rew.pot); save(); if(R.cur==="boss") return finishRun(true); V.show("g2reward") },1100) }
function lose(){ F.live=false; F.lock=true; SFX.lose(); setTimeout(()=>{ F=null; finishRun(false) },900) }
function cardChoices(rare){ const ks=Object.keys(CARD).filter(k=>k!=="strike"&&k!=="defend"); const w=k=>{ const r=CARD[k].r; return r===0?3:r===1?(rare?3:4):(rare?3:1.2) };
  const out=[]; while(out.length<3){ const tot=ks.reduce((a,k)=>a+(out.includes(k)?0:w(k)),0); let x=Math.random()*tot; for(const k of ks){ if(out.includes(k)) continue; x-=w(k); if(x<=0){ out.push(k); break } } }
  const used=R.deck.map(c=>c.w); return out.map(t=>{ const c=mkCard(t); used.push(c.w); return c }) }
function randRelic(){ const left=Object.keys(RELIC).filter(k=>!R.relics.includes(k)); return left.length?pick(left):null }
function addRelic(k){ if(!k||R.relics.includes(k)) return; R.relics.push(k); if(k==="magatama"){ R.max+=12; R.hp+=12 } }
V.screen("g2reward",function(m){ V.title("Phần thưởng"); const w=R.rew||{cards:[]};
  m.innerHTML=`<div class="v18-wrap"><div class="v18-panel"><h3>Thắng trận! <small>+${w.gold} vàng</small></h3>${w.relic?`<p>Nhận bùa: <b>${RELIC[w.relic].em} ${RELIC[w.relic].n}</b> — ${RELIC[w.relic].d}</p>`:""}${w.pot?`<p>Nhặt được ${POT[w.pot].em} ${POT[w.pot].n}</p>`:""}
  <h4>Chọn 1 lá mới · mỗi lá mang một từ mới để học</h4><div class="v18-pick3">${w.cards.map(c=>`<div class="v18-pk">${cardHTML(c,{show:1,act:"g2take"})}<button type="button" class="v18-memo" data-v18="g2say" data-w="${esc(c.w)}">🔊</button>${V.memoBtn(c.w)}</div>`).join("")}</div>
  <button type="button" class="v18-btn2 ghost" data-v18="g2skip">Bỏ qua (giữ bộ bài gọn)</button>
  ${R.lastWrong&&R.lastWrong.length?`<div class="v18-wr"><b>Từ trả lời sai trong trận</b>${R.lastWrong.map(x=>`<div class="v18-wri">${x.info}${V.memoBtn(x.key)}</div>`).join("")}</div>`:""}</div></div>` });
V.act("g2take",b=>{ const c=(R.rew&&R.rew.cards||[]).find(x=>x.id===b.dataset.id); if(!c) return; R.deck.push(c); if(!String(c.w).startsWith("g:")) R.learned.push(c.w); R.rew=null; SFX.ok(); roomDone() });
V.act("g2skip",()=>{ R.rew=null; roomDone() });
V.act("g2say",b=>{ const w=WM[b.dataset.w]; V.say(w&&w.r||b.dataset.w) });
V.act("g2pot",b=>{ const k=b.dataset.k; const i=R.pots.indexOf(k); if(i<0) return;
  if(!F||!F.live){ if(k==="heal"){ R.pots.splice(i,1); R.hp=Math.min(R.max,R.hp+15); save(); SFX.heal(); return V.show(V.UI.scr) } return toast("Dùng trong trận") }
  if(F.lock) return; R.pots.splice(i,1); if(k==="heal"){ R.hp=Math.min(R.max,R.hp+15); V.fx.dmgNum("hero","+15","heal") } else if(k==="energy") F.en+=2; else if(k==="draw") drawN(3); else if(k==="block") F.p.blk+=12; SFX.heal(); save(); paint() });

/* ---------- điểm nghỉ: nghỉ hoặc ôn tập ---------- */
V.screen("g2rest",function(m){ V.title("Điểm nghỉ · ôn tập"); const heal=Math.round(R.max*.3);
  m.innerHTML=`<div class="v18-wrap"><div class="v18-rest">${A.ic.rest}</div><div class="v18-panel"><h3>Lửa trại</h3><p>Chọn một việc:</p>
  <div class="v18-restc"><button type="button" class="v18-lvb" data-v18="g2heal"><b>😴 Nghỉ ngơi</b><small>Hồi ${heal} máu (${R.hp}/${R.max})</small></button>
  <button type="button" class="v18-lvb" data-v18="g2review"><b>📖 Ôn tập</b><small>Trả lời 5 câu về ${R.wrong.length?`các từ bạn từng sai (${R.wrong.length})`:"các từ trong bộ bài"}. Mỗi câu đúng nâng cấp 1 lá (+).</small></button></div></div></div>` });
V.act("g2heal",()=>{ R.hp=Math.min(R.max,R.hp+Math.round(R.max*.3)); SFX.heal(); roomDone() });
V.act("g2review",()=>{ const keys=shuf(R.wrong.filter(k=>!String(k).startsWith("g:")&&WM[k])).concat(shuf(R.deck.map(c=>c.w).filter(k=>WM[k]))); const uniq=[...new Set(keys)].slice(0,5); R.rv={keys:uniq,i:0,ok:0,ups:[]}; V.show("g2rv") });
V.screen("g2rv",function(m){ const rv=R.rv; if(!rv) return roomDone(); if(rv.i>=rv.keys.length){ R.wrong=R.wrong.filter(k=>!rv.okKeys||!rv.okKeys.includes(k)); const ups=rv.ups.map(id=>R.deck.find(c=>c.id===id)).filter(Boolean);
    m.innerHTML=`<div class="v18-wrap"><div class="v18-panel"><h3>Ôn xong: đúng ${rv.ok}/${rv.keys.length}</h3>${ups.length?`<p>Đã nâng cấp ${ups.length} lá:</p><div class="v18-deck">${ups.map(c=>cardHTML(c,{show:1})).join("")}</div>`:`<p>Chưa nâng cấp được lá nào — lần sau nhé!</p>`}<button type="button" class="v18-go" data-v18="g2rvdone">Tiếp tục</button></div></div>`; return }
  const k=rv.keys[rv.i], w=WM[k]; const pool=V.pool(R.lv); const others=[]; for(const x of shuf(pool)){ if(others.length>=3) break; if(x.w!==w.w&&x.vi!==w.vi&&!others.includes(x.vi)) others.push(x.vi) } const o=shuf([w.vi].concat(others)); rv.q={key:k,ans:o.indexOf(w.vi),info:`<b class="jp">${esc(w.w)}</b>${w.r&&w.r!==w.w?`（${esc(w.r)}）`:""} · ${esc(w.vi)}`};
  m.innerHTML=`<div class="v18-wrap"><div class="v18-panel v18-rvq"><div class="v18-cardhd"><span>Ôn tập</span><span>${rv.i+1}/${rv.keys.length}</span></div><div class="v18-qw jp">${esc(bare(w.w))}</div><div class="v18-opts">${o.map((x,i)=>`<button type="button" class="v18-opt" data-v18="g2rvans" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${esc(x)}</span></button>`).join("")}</div><div id="g2rvfb"></div></div></div>` });
V.act("g2rvans",b=>{ const rv=R.rv; if(!rv||rv.q.done) return; rv.q.done=1; const k=+b.dataset.k, ok=k===rv.q.ans; $$(".v18-rvq .v18-opt").forEach((el,i)=>{ el.disabled=true; if(i===rv.q.ans) el.classList.add("right"); else if(i===k) el.classList.add("wrong") });
  V.gradeQ({key:rv.q.key},ok); if(ok){ rv.ok++; (rv.okKeys=rv.okKeys||[]).push(rv.q.key); const c=shuf(R.deck.filter(c=>!c.up))[0]; if(c){ c.up=1; rv.ups.push(c.id) } SFX.ok() } else SFX.bad();
  $("#g2rvfb").innerHTML=`<div class="v18-fb ${ok?"ok":"ng"}"><div class="v18-fbh">${ok?"Đúng":"Chưa đúng"}</div><div class="v18-fbi">${rv.q.info}</div>${V.memoBtn(rv.q.key)}<button type="button" class="v18-next" data-v18="g2rvnext">Tiếp (Enter)</button></div>` });
V.act("g2rvnext",()=>{ if(!R.rv) return; R.rv.i++; V.show("g2rv") });
V.act("g2rvdone",()=>{ R.rv=null; roomDone() });

/* ---------- cửa hàng ---------- */
V.screen("g2shop",function(m){ V.title("Cửa hàng"); if(!R.shop){ R.shop={cards:cardChoices(1).concat(cardChoices(0).slice(0,2)).map(c=>({c,p:CARD[c.t].r===2?Math.round(rnd(85,110)):CARD[c.t].r===1?Math.round(rnd(55,70)):Math.round(rnd(42,52))})),relic:randRelic(),rp:Math.round(rnd(140,170)),pots:shuf(Object.keys(POT)).slice(0,2).map(k=>({k,p:Math.round(rnd(30,45))})),rm:75}; save() }
  const s=R.shop;
  m.innerHTML=`<div class="v18-wrap"><div class="v18-runbar">${runBar()}</div><div class="v18-panel"><h3>Cửa hàng của Tanuki <span class="jp">狸の店</span></h3>
  <h4>Lá bài</h4><div class="v18-pick3">${s.cards.map((x,i)=>x.sold?`<div class="v18-pk sold">Đã bán</div>`:`<div class="v18-pk">${cardHTML(x.c,{show:1})}<button type="button" class="v18-btn2 buy" data-v18="g2buyc" data-i="${i}" ${R.gold<x.p?"disabled":""}>💰 ${x.p}</button></div>`).join("")}</div>
  <h4>Bùa &amp; thuốc</h4><div class="v18-shopl">${s.relic&&!s.relicSold?`<div class="v18-si"><div class="v18-sic em">${RELIC[s.relic].em}</div><div class="v18-sx"><b>${RELIC[s.relic].n} <span class="jp">${RELIC[s.relic].jp}</span></b><small>${RELIC[s.relic].d}</small></div><div class="v18-sb"><button type="button" class="v18-btn2 buy" data-v18="g2buyr" ${R.gold<s.rp?"disabled":""}>💰 ${s.rp}</button></div></div>`:""}
  ${s.pots.map((x,i)=>x.sold?"":`<div class="v18-si"><div class="v18-sic em">${POT[x.k].em}</div><div class="v18-sx"><b>${POT[x.k].n}</b><small>${POT[x.k].d}</small></div><div class="v18-sb"><button type="button" class="v18-btn2 buy" data-v18="g2buyp" data-i="${i}" ${R.gold<x.p||R.pots.length>=2?"disabled":""}>💰 ${x.p}</button></div></div>`).join("")}
  <div class="v18-si"><div class="v18-sic em">✂️</div><div class="v18-sx"><b>Bỏ 1 lá khỏi bộ bài</b><small>Bộ bài gọn thì rút được lá mạnh thường hơn</small></div><div class="v18-sb"><button type="button" class="v18-btn2 buy" data-v18="g2rm" ${R.gold<s.rm||s.rmUsed?"disabled":""}>${s.rmUsed?"Đã dùng":"💰 "+s.rm}</button></div></div></div>
  <button type="button" class="v18-go" data-v18="g2leave">Rời cửa hàng</button></div></div>` });
V.act("g2buyc",b=>{ const x=R.shop.cards[+b.dataset.i]; if(!x||x.sold||R.gold<x.p) return; R.gold-=x.p; x.sold=1; R.deck.push(x.c); if(!String(x.c.w).startsWith("g:")) R.learned.push(x.c.w); SFX.coin(); save(); V.show("g2shop") });
V.act("g2buyr",()=>{ const s=R.shop; if(!s.relic||s.relicSold||R.gold<s.rp) return; R.gold-=s.rp; s.relicSold=1; addRelic(s.relic); SFX.coin(); save(); V.show("g2shop") });
V.act("g2buyp",b=>{ const x=R.shop.pots[+b.dataset.i]; if(!x||x.sold||R.gold<x.p||R.pots.length>=2) return; R.gold-=x.p; x.sold=1; R.pots.push(x.k); SFX.coin(); save(); V.show("g2shop") });
V.act("g2rm",()=>{ const s=R.shop; if(s.rmUsed||R.gold<s.rm) return; V.sheet(`<div class="v18-sh-top"><h3>Chọn lá muốn bỏ</h3><button type="button" class="v18-x" data-v18x>✕</button></div><div class="v18-deck">${R.deck.map(c=>cardHTML(c,{show:1,act:"g2rmc"})).join("")}</div>`) });
V.act("g2rmc",b=>{ const s=R.shop; if(s.rmUsed||R.gold<s.rm||R.deck.length<=5) return; R.deck=R.deck.filter(c=>c.id!==b.dataset.id); R.gold-=s.rm; s.rmUsed=1; const sh=$("#v18sheet"); if(sh) sh.remove(); save(); V.show("g2shop") });
V.act("g2leave",()=>{ R.shop=null; roomDone() });

/* ---------- rương ---------- */
V.screen("g2chest",function(m){ V.title("Rương báu"); const k=R.chest||(R.chest=randRelic()); const gold=Math.round(rnd(25,40));
  m.innerHTML=`<div class="v18-wrap"><div class="v18-panel v18-chest"><div class="v18-chestic">${A.ic.chest}</div><h3>Mở rương!</h3>${k?`<p>Bùa: <b>${RELIC[k].em} ${RELIC[k].n}</b> — ${RELIC[k].d}</p>`:""}<p>+${gold} vàng</p><button type="button" class="v18-go" data-v18="g2chestok" data-g="${gold}">Nhận</button></div></div>` });
V.act("g2chestok",b=>{ if(R.chest) addRelic(R.chest); R.chest=null; R.gold+=+b.dataset.g||0; SFX.coin(); roomDone() });

/* ---------- sự kiện ---------- */
const EVENTS=[
  {id:"sign",n:"Biển chỉ đường cổ",d:"Một lữ khách nhờ bạn đọc tấm biển. Đọc đúng, họ cảm ơn bằng vàng.",q:3,reward:"gold"},
  {id:"shrine",n:"Đền nhỏ ven đường",d:"Thần đền ra 3 câu đố chữ. Mỗi câu đúng hồi 6 máu.",q:3,reward:"heal"},
  {id:"library",n:"Thư viện bỏ hoang",d:"Trên kệ còn một cuộn sách. Trả lời đúng 2/3 câu để nhận một lá hiếm.",q:3,reward:"card"},
  {id:"ramen",n:"Quầy ramen của bác Tanuki",d:"Bát ramen nóng giá 20 vàng: hồi 18 máu. Hoặc giúp bác đọc thực đơn (3 câu) để được ăn miễn phí."}
];
V.screen("g2event",function(m){ V.title("Sự kiện"); if(!R.ev){ R.ev={id:pick(EVENTS).id,i:0,ok:0}; save() } const ev=EVENTS.find(e=>e.id===R.ev.id);
  if(R.ev.stage==="q"){ const q=R.ev.q||(R.ev.q=makeEvQ()); if(!q){ R.ev.stage="end"; return V.show("g2event") }
    m.innerHTML=`<div class="v18-wrap"><div class="v18-panel v18-rvq"><div class="v18-cardhd"><span>${esc(ev.n)}</span><span>${R.ev.i+1}/3</span></div><div class="v18-cardhd"><span>${esc(q.label)}</span></div><div class="v18-prompt">${q.prompt}</div><div class="v18-opts">${q.opts.map((o,i)=>`<button type="button" class="v18-opt" data-v18="g2evans" data-k="${i}"><span class="bub">${i+1}</span><span class="tx">${o}</span></button>`).join("")}</div><div id="g2evfb"></div></div></div>`; return }
  if(R.ev.stage==="end"){ const ok=R.ev.ok; let res="";
    if(ev.reward==="gold"){ const g=ok*15; R.gold+=g; res=`Đúng ${ok}/3 · +${g} vàng` } else if(ev.reward==="heal"){ const h=Math.min(R.max-R.hp,ok*6); R.hp+=h; res=`Đúng ${ok}/3 · hồi ${h} máu` } else if(ev.reward==="card"){ if(ok>=2){ const c=mkCard(pick(Object.keys(CARD).filter(k=>CARD[k].r===2))); R.deck.push(c); res=`Đúng ${ok}/3 · nhận lá <b>${CARD[c.t].n}</b> mang từ <b class="jp">${esc(wordOf(c).w)}</b> (${esc(wordOf(c).vi)})` } else res=`Đúng ${ok}/3 · cuộn sách mục nát mất rồi…` } else if(ev.id==="ramen"){ if(ok>=2){ const h=Math.min(R.max-R.hp,18); R.hp+=h; res=`Đúng ${ok}/3 · được ăn miễn phí, hồi ${h} máu` } else res=`Đúng ${ok}/3 · bác Tanuki cười xoà, lần sau nhé` }
    R.ev.stage="done"; R.ev.res=res; save() }
  if(R.ev.stage==="done"){ m.innerHTML=`<div class="v18-wrap"><div class="v18-panel"><h3>${esc(ev.n)}</h3><p>${R.ev.res}</p><button type="button" class="v18-go" data-v18="g2evdone">Tiếp tục</button></div></div>`; return }
  m.innerHTML=`<div class="v18-wrap"><div class="v18-panel"><div class="v18-evic">${A.ic.ask}</div><h3>${esc(ev.n)}</h3><p>${esc(ev.d)}</p><div class="v18-row">${ev.id==="ramen"?`<button type="button" class="v18-go" data-v18="g2ramen" ${R.gold<20?"disabled":""}>Mua bát ramen (20 vàng)</button><button type="button" class="v18-go alt" data-v18="g2evq">Đọc thực đơn giúp bác</button>`:`<button type="button" class="v18-go" data-v18="g2evq">Thử sức</button>`}<button type="button" class="v18-btn2 ghost" data-v18="g2evdone">Đi tiếp</button></div></div></div>` });
function makeEvQ(){ const kinds=R.lv==="n3"?[["read",3],["mean",2],["part",2],["gpat",1]]:[["read",3],["mean",2],["word",2],["part",1]]; return V.makeQAny(kinds,R.lv) }
V.act("g2evq",()=>{ R.ev.stage="q"; R.ev.i=0; R.ev.ok=0; R.ev.q=null; V.show("g2event") });
V.act("g2ramen",()=>{ if(R.gold<20) return; R.gold-=20; const h=Math.min(R.max-R.hp,18); R.hp+=h; R.ev.stage="done"; R.ev.res=`Ngon tuyệt! Hồi ${h} máu.`; SFX.heal(); save(); V.show("g2event") });
V.act("g2evans",b=>{ const q=R.ev.q; if(!q||q.done) return; q.done=1; const k=+b.dataset.k, ok=k===q.ans; $$(".v18-rvq .v18-opt").forEach((el,i)=>{ el.disabled=true; if(i===q.ans) el.classList.add("right"); else if(i===k) el.classList.add("wrong") }); V.gradeQ(q,ok); if(ok){ R.ev.ok++; SFX.ok() } else { SFX.bad(); if(q.key&&!R.wrong.includes(q.key)) R.wrong.push(q.key) }
  $("#g2evfb").innerHTML=`<div class="v18-fb ${ok?"ok":"ng"}"><div class="v18-fbh">${ok?"Đúng":"Chưa đúng"}</div><div class="v18-fbi">${q.info||""}</div>${V.memoBtn(q.key)}<button type="button" class="v18-next" data-v18="g2evnext">Tiếp (Enter)</button></div>` });
V.act("g2evnext",()=>{ R.ev.i++; R.ev.q=null; if(R.ev.i>=3) R.ev.stage="end"; save(); V.show("g2event") });
V.act("g2evdone",()=>{ R.ev=null; roomDone() });

/* ---------- kết thúc lượt chơi ---------- */
function finishRun(won){ const g=M(); const fl=won?14:R.done.length+1; g.g2.best[R.lv]=Math.max(g.g2.best[R.lv]||0,fl); if(won) g.g2.wins=(g.g2.wins||0)+1;
  const xu=Math.round((won?80:15)+R.st.f*6+R.st.ok*.4); const got=V.earn(xu,"game"); const learned=[...new Set(R.learned)].slice(0,24), wrong=[...new Set(R.wrong)].slice(0,24);
  const res={won,fl,xu:got,ok:R.st.ok,ng:R.st.ng,f:R.st.f,learned,wrong,lv:R.lv,min:Math.round((Date.now()-R.t0)/60000)};
  g.g2.run=null; g.g2.last=res; R=null; V.dirty(); won?SFX.win():SFX.lose(); V.show("g2end") }
V.screen("g2end",function(m){ const r=M().g2.last; if(!r) return V.show("g2home"); V.title("Kết thúc lượt chơi"); const acc=r.ok+r.ng?Math.round(100*r.ok/(r.ok+r.ng)):0;
  const info=k=>{ if(String(k).startsWith("g:")){ const g=safe(()=>KX.G[+k.slice(2)],null); return g?`<b class="jp">${esc(g.t)}</b> · ${esc(g.vi)}`:"" } const w=WM[k]||{w:k,vi:""}; return `<b class="jp">${esc(w.w)}</b>${w.r&&w.r!==w.w?`（${esc(w.r)}）`:""} · ${esc(w.vi)}` };
  m.innerHTML=`<div class="v18-wrap"><div class="v18-end ${r.won?"win":"lose"}"><div class="v18-endh jp">${r.won?"制覇":"敗北"}</div><h3>${r.won?`Chinh phục Tháp Bài ${LV[r.lv].n}!`:`Dừng ở tầng ${r.fl} · ${LV[r.lv].n}`}</h3>
  <div class="v18-endst"><div><b>${r.f}</b><small>trận thắng</small></div><div><b>${acc}%</b><small>lá đúng</small></div><div><b>${r.min}′</b><small>thời gian</small></div><div><b>+${r.xu}</b><small>xu của sổ</small></div></div>
  ${r.learned.length?`<div class="v18-wr"><b>Từ mới đã nhặt (${r.learned.length})</b>${r.learned.map(k=>`<div class="v18-wri">${info(k)}${V.memoBtn(k)}</div>`).join("")}</div>`:""}
  ${r.wrong.length?`<div class="v18-wr"><b>Từ đã trả lời sai (${r.wrong.length})</b>${r.wrong.map(k=>`<div class="v18-wri">${info(k)}${V.memoBtn(k)}</div>`).join("")}<button type="button" class="v18-btn2" data-v18="g2toreview">Đưa từ sai vào ôn tập của sổ</button></div>`:""}
  <div class="v18-endbtn"><button type="button" class="v18-go" data-v18="g2again" data-k="${r.lv}">Chơi lượt mới</button><button type="button" class="v18-go ghost" data-v18="g2homeb">Về sảnh Tháp Bài</button></div></div></div>` });
V.act("g2toreview",b=>{ const r=M().g2.last; const n=V.addToReview(r&&r.wrong||[]); b.disabled=true; b.textContent=n?`Đã thêm ${n} từ vào ôn tập`:"Các từ này đã có trong ôn tập" });
V.act("g2again",b=>{ M().g2.last=null; V.show("g2home") });
V.act("g2homeb",()=>{ M().g2.last=null; V.show("g2home") });
["g2rest","g2rv","g2shop","g2chest","g2event","g2reward","g2fight"].forEach(s=>V.screen(s+"Back",()=>{ if(s==="g2fight"&&F&&F.live&&!confirm("Rời trận? Khi quay lại, trận này bắt đầu lại từ đầu.")) return; F=null; V.show("g2map") }));
V.screen("g2endBack",()=>V.show("g2home"));
V.screen("g2homeBack",()=>V.show("hub"));

/* ---------- bàn phím ---------- */
V.onKey=function(e){ const s=V.UI.scr; const n=+e.key;
  if(s==="g2fight"&&F){ if(F.q&&!F.q.done&&n>=1&&n<=3){ e.preventDefault(); g2answer(n-1); return true } if(F.q) return true; if(F.lock) return true;
    if(e.key==="e"||e.key==="E"){ e.preventDefault(); endTurn(); return true } if(n>=1&&n<=9){ const id=F.hand[n-1]; const c=id&&cardById(id); if(c){ e.preventDefault(); if(cost(c)>F.en){ V.fx.banner("Không đủ năng lượng","sm"); return true } play(c) } return true } }
  if((s==="g2rv"||s==="g2event")&&(e.key==="Enter"||e.key===" ")){ const b=$("#v18 .v18-next"); if(b){ e.preventDefault(); b.click(); return true } }
  if((s==="g2rv"||s==="g2event")&&n>=1&&n<=4){ const b=$$("#v18 .v18-opt")[n-1]; if(b&&!b.disabled){ e.preventDefault(); b.click(); return true } }
  return false };
})();
