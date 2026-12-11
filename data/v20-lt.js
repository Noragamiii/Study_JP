/* Sổ luyện N3 — v20: Rừng Linh thú 言霊の森（ことだまのもり）
   Hai chế độ dùng chung một kiểu đánh:
   · Hành trình: 7 vùng, gặp linh thú hoang → đánh → ném bùa bắt; thắng người giữ đền để lấy huy hiệu.
   · Vượt Vũ Môn 登竜門: chạy theo lượt 50 đợt, sau mỗi đợt chọn 1 trong 3 phần thưởng, 10 đợt một boss.
   Mỗi đòn đánh, mỗi lần ném bùa đều phải trả lời một câu tiếng Nhật; chiêu càng mạnh câu càng khó. */
(function(){
"use strict";
const V=window.V18, A=window.LTART; if(!V||!A){ console.warn("[v20 lt] thiếu V18 hoặc LTART"); return }
const {$,$$,safe,pick,rnd,clamp,nf,shuf}=V.util; const SFX=V.sfx;
const H=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ri=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const today=()=>safe(()=>TODAY,new Date().toISOString().slice(0,10));

/* ================= dữ liệu lưu: S.m18.lt ================= */
const LDEF=()=>({vil:{a:{},acc:{},t:0,bo:0},st:"",tm:[],box:[],dex:{},shd:{},bag:{fuda:5,suzu:0,kin:0,kusuri:3,mizu:1,ame:0},bd:{},stk:0,best:0,bw:0,win:0,cat:0,day:"",run:null,t:0});
function LS(){ const m=V.M(); let l=m.lt; if(!l||typeof l!=="object"||Array.isArray(l)) l=m.lt=LDEF(); const d=LDEF();
  for(const k in d){ if(k==="run") continue; if(l[k]==null||typeof l[k]!==typeof d[k]||Array.isArray(l[k])!==Array.isArray(d[k])) l[k]=d[k] }
  for(const k in d.bag) if(typeof l.bag[k]!=="number") l.bag[k]=0; if(l.run===undefined) l.run=null; return l }
function save(){ LS().t=Date.now(); V.dirty() }
function mergeLT(x){ if(!x||typeof x!=="object") return; const l=LS();
  Object.entries(x.dex||{}).forEach(([k,v])=>{ l.dex[k]=Math.max(l.dex[k]||0,+v||0) }); Object.entries(x.shd||{}).forEach(([k,v])=>{ if(v) l.shd[k]=1 }); Object.entries(x.bd||{}).forEach(([k,v])=>{ if(v) l.bd[k]=1 });
  l.best=Math.max(l.best||0,x.best||0); l.bw=Math.max(l.bw||0,x.bw||0);
  if((x.t||0)>(l.t||0)){ ["st","tm","box","bag","stk","win","cat","day","run","vil"].forEach(k=>{ if(x[k]!==undefined) l[k]=x[k] }); l.t=x.t } }
const _ms=window.mergeState;
if(typeof _ms==="function") window.mergeState=function(inc){ const r=_ms.apply(this,arguments); try{ mergeLT(inc&&inc.m18&&inc.m18.lt) }catch(e){ console.error("[v20 lt]",e) } return r };

/* ================= tính cách (cũng là từ vựng) ================= */
const PE={genki:{k:"元気",r:"げんき",n:"Hăng hái",m:[1,1.1,.92,1]},nonbiri:{k:"のんびり",r:"のんびり",n:"Thong thả",m:[1.1,1,1,.9]},majime:{k:"真面目",r:"まじめ",n:"Nghiêm túc",m:[1,1,1,1]},
  sekkachi:{k:"せっかち",r:"せっかち",n:"Hấp tấp",m:[1,1,.92,1.1]},ganko:{k:"頑固",r:"がんこ",n:"Bướng bỉnh",m:[1,1,1.1,.92]},yasashii:{k:"優しい",r:"やさしい",n:"Hiền lành",m:[1.08,.94,1.04,1]},itazura:{k:"いたずら",r:"いたずら",n:"Nghịch ngợm",m:[.94,1.06,1,1.06]}};

/* ================= chiêu thức (mỗi chiêu là một từ) =================
   e: burn bỏng · stun tê · sleep ngủ · atkDn/defDn/spdDn hạ chỉ số đối thủ · atkUp tăng công mình · heal hồi máu · drain hút máu
      shield chắn nửa đòn tới · cure hồi máu + giải trạng thái · first ra đòn trước · dream ×2 khi đối thủ đang ngủ */
const MV={};
const mv=(id,k,r,vi,t,p,e,x)=>{ MV[id]={id,k,r,vi,t,p,e:e||"",x:x||0} };
mv("butsukaru","ぶつかる","ぶつかる","va chạm","none",40); mv("hikkaku","引っかく","ひっかく","cào","none",40); mv("kamitsuku","噛みつく","かみつく","cắn","none",60);
mv("hoeru","吠える","ほえる","sủa, gầm","none",0,"atkDn",1); mv("kakureru","隠れる","かくれる","ẩn nấp","none",0,"shield",1); mv("hirune","昼寝","ひるね","ngủ trưa","none",0,"heal",.5); mv("sumou","相撲","すもう","đấu vật sumo","none",70);
mv("happa","葉っぱ","はっぱ","lá cây","plant",40); mv("tsuru","蔓","つる","dây leo","plant",55,"drain",.5); mv("kougousei","光合成","こうごうせい","quang hợp","plant",0,"heal",.5);
mv("shinrinyoku","森林浴","しんりんよく","tắm rừng","plant",0,"cure",.35); mv("hanafubuki","花吹雪","はなふぶき","mưa hoa","plant",85); mv("kodamagaeshi","森の怒り","もりのいかり","cơn giận của rừng","plant",110);
mv("hibana","火花","ひばな","tia lửa","fire",40,"burn",.1); mv("takibi","焚き火","たきび","lửa trại","fire",60,"burn",.1); mv("kitsunebi_m","狐火","きつねび","lửa cáo","fire",75,"burn",.3);
mv("hanabi","花火","はなび","pháo hoa","fire",90); mv("homuranomai","焔の舞","ほむらのまい","vũ điệu ngọn lửa","fire",110,"burn",.2); mv("chagama","大地","だいち","sức mạnh đất mẹ","earth",110,"defDn",.2);
mv("mizushibuki","水しぶき","みずしぶき","bọt nước bắn","water",40); mv("awa","泡","あわ","bong bóng","water",50,"spdDn",.3); mv("niwakaame","にわか雨","にわかあめ","mưa rào","water",65);
mv("uzu","渦","うず","xoáy nước","water",80); mv("takinobori","滝登り","たきのぼり","vượt thác","water",100,"atkUp",.3); mv("amanogawa","天の川","あまのがわ","dải Ngân Hà","water",110);
mv("seidenki","静電気","せいでんき","tĩnh điện","elec",40,"stun",.3); mv("inazuma_m","稲妻","いなずま","tia chớp","elec",70,"stun",.2); mv("raimei","雷鳴","らいめい","sấm rền","elec",90);
mv("kaminaridaiko","落雷","らくらい","sét đánh","elec",110,"stun",.3); mv("raikou","七色","なないろ","bảy sắc cầu vồng","light",105,"stun",.2);
mv("dorodango","泥団子","どろだんご","viên bùn","earth",40,"spdDn",.3); mv("ishikoro","石ころ","いしころ","hòn sỏi","earth",55); mv("bakeru","丸まる","まるまる","cuộn tròn","earth",0,"shield",1);
mv("harazutsumi","踏ん張る","ふんばる","trụ vững","earth",0,"atkUp",1); mv("yamakuzure","山崩れ","やまくずれ","lở núi","earth",95);
mv("soyokaze_m","そよ風","そよかぜ","gió nhẹ","air",40); mv("habataki","羽ばたき","はばたき","vỗ cánh","air",55); mv("tsumujikaze_m","旋風","つむじかぜ","gió xoáy","air",70,"defDn",.2);
mv("tatsumaki","竜巻","たつまき","vòi rồng","air",100); mv("uchiwa","嵐の翼","あらしのつばさ","đôi cánh bão","air",105,"first",1);
mv("hikari","光","ひかり","tia sáng","light",45); mv("suzunone","鈴の音","すずのね","tiếng chuông","light",0,"cure",.35); mv("omamori","お守り","おまもり","bùa hộ mệnh","light",0,"shield",1);
mv("niji","虹","にじ","cầu vồng","light",80); mv("hinode","日の出","ひので","bình minh","light",95); mv("shishimai","星屑","ほしくず","bụi sao","light",100,"atkUp",.5);
mv("odokasu","脅かす","おどかす","hù dọa","shadow",50,"atkDn",.5); mv("yokaze","夜風","よかぜ","gió đêm","shadow",60); mv("komoriuta","子守唄","こもりうた","bài hát ru","shadow",0,"sleep",.75);
mv("tsukiakari","月明かり","つきあかり","ánh trăng","shadow",0,"heal",.4); mv("akumu","悪夢","あくむ","ác mộng","shadow",80,"dream",1); mv("bakeneko","三日月","みかづき","trăng lưỡi liềm","shadow",105); mv("yumekui","夢うつつ","ゆめうつつ","mơ màng","shadow",95,"drain",.5);
/* chiêu đặc trưng của dạng cuối — có hoạt cảnh tuyệt chiêu riêng */
const SIG=new Set(["kodamagaeshi","homuranomai","takinobori","kaminaridaiko","chagama","uchiwa","shishimai","bakeneko","yumekui","raikou","amanogawa"]);
/* học chiêu theo cấp: [cấp, chiêu, cần ít nhất dạng thứ mấy] */
const LSET={
  bun:[[1,"butsukaru"],[1,"happa"],[7,"kougousei"],[10,"tsuru"],[15,"kakureru"],[20,"hanafubuki"],[27,"shinrinyoku"],[32,"kodamagaeshi",3],[36,"hikari",3]],
  fox:[[1,"hikkaku"],[1,"hibana"],[6,"hoeru"],[10,"takibi"],[15,"kitsunebi_m",2],[21,"kamitsuku"],[25,"hanabi"],[32,"homuranomai",3]],
  kappa:[[1,"butsukaru"],[1,"mizushibuki"],[6,"awa"],[10,"kamitsuku"],[15,"niwakaame"],[21,"uzu"],[28,"kakureru",3],[32,"takinobori",3]],
  raiju:[[1,"hikkaku"],[1,"seidenki"],[7,"hoeru"],[11,"kamitsuku"],[15,"inazuma_m"],[22,"raimei"],[28,"tsumujikaze_m",3],[33,"kaminaridaiko",3]],
  tanuki:[[1,"butsukaru"],[1,"dorodango"],[6,"bakeru"],[11,"ishikoro"],[16,"harazutsumi"],[22,"yamakuzure"],[28,"tsuru",3],[33,"chagama",3]],
  bird:[[1,"butsukaru"],[1,"soyokaze_m"],[6,"kakureru"],[11,"habataki"],[16,"tsumujikaze_m"],[22,"tatsumaki"],[28,"niwakaame",3],[33,"uchiwa",3]],
  koma:[[1,"butsukaru"],[1,"hikari"],[6,"hoeru"],[11,"suzunone"],[15,"ishikoro"],[19,"omamori"],[24,"shishimai",2],[30,"hinode"]],
  cat:[[1,"hikkaku"],[1,"odokasu"],[6,"yokaze"],[11,"kamitsuku"],[16,"tsukiakari"],[22,"bakeneko",2],[28,"akumu"]],
  baku:[[1,"butsukaru"],[1,"komoriuta"],[6,"yokaze"],[11,"hirune"],[16,"akumu"],[22,"yumekui",2],[28,"hikari",2]],
  snail:[[1,"butsukaru"],[1,"happa"],[6,"kakureru"],[11,"awa"],[16,"kougousei"],[22,"niwakaame"],[28,"hanafubuki"]],
  capy:[[1,"butsukaru"],[1,"dorodango"],[6,"hirune"],[11,"mizushibuki"],[16,"ishikoro"],[22,"uzu",2],[28,"yamakuzure"]],
  kasa:[[1,"butsukaru"],[1,"mizushibuki"],[6,"awa"],[11,"kamitsuku"],[16,"niwakaame"],[22,"tsuru",2],[28,"uzu"]],
  fish:[[1,"butsukaru"],[1,"mizushibuki"],[8,"awa"],[14,"niwakaame"],[20,"uzu"],[26,"hanabi"]],
  fly:[[1,"hikari"],[1,"happa"],[8,"kakureru"],[14,"tsuru"],[20,"suzunone"],[26,"hinode"]],
  kirin:[[1,"hikari"],[1,"tatsumaki"],[1,"suzunone"],[1,"raikou"],[45,"hinode"]],
  dragon:[[1,"uzu"],[1,"tatsumaki"],[1,"takinobori"],[1,"amanogawa"]]};

/* ================= vùng đất (Hành trình) ================= */
const AREA=[
  {k:"satoyama",jp:"里山",r:"さとやま",n:"Làng chân núi",src:"n5",L:[3,7],w:{donguri:25,soyo:25,yuge:18,tsubomi:12,futaba:4,hinoko:4,shizuku:4,hotaru:6},nt:{hotaru:18,koneko:6},g:{t:"庭師",r:"にわし",vi:"thợ làm vườn",n:"Ông Kenji",tm:[["donguri",7],["tsubomi",8],["soyo",9]]},bd:"芽"},
  {k:"kawabe",jp:"川辺",r:"かわべ",n:"Bờ sông",src:"n5",L:[7,12],w:{kingyo:20,kasa:20,tsubomi:16,yuge:14,shizuku:8,hotaru:8,kappa:3},nt:{hotaru:22,yume:8},g:{t:"船頭",r:"せんどう",vi:"người lái đò",n:"Chị Mizuki",tm:[["kingyo",12],["kasa",13],["kappa",14]]},bd:"水"},
  {k:"jinja",jp:"神社",r:"じんじゃ",n:"Đền thần",src:"n4",L:[11,17],w:{komainu:24,koneko:16,kasa:14,yume:14,tanuki:10,hinoko:8,donguri:8},nt:{koneko:20,yume:20},g:{t:"巫女",r:"みこ",vi:"người giữ đền",n:"Cô Sakura",tm:[["komainu",16],["koneko",17],["shishi",19]]},bd:"鈴"},
  {k:"yoru",jp:"夜の町",r:"よるのまち",n:"Phố đêm",src:"n4",L:[16,23],w:{koneko:16,yume:16,kitsunebi:10,karakasa:12,tanuki:14,kingyo:14,hotaru:10,nekomata:3},nt:{nekomata:6,baku:4},g:{t:"店主",r:"てんしゅ",vi:"chủ quán",n:"Bác Taro",tm:[["karakasa",21],["baku",22],["nekomata",24]]},bd:"月"},
  {k:"kaminari",jp:"雷山",r:"かみなりやま",n:"Núi Sấm",src:"n3",L:[22,30],w:{pachi:16,inazuma:12,tsumuji:16,tanuki:14,onsen:10,kitsunebi:10,shishi:6,wakaba:8,kappa:8},nt:{nekomata:6},g:{t:"山伏",r:"やまぶし",vi:"người tu trên núi",n:"Thầy Gen",tm:[["inazuma",27],["onsen",28],["tengu",30]]},bd:"雷"},
  {k:"kumo",jp:"雲の上",r:"くものうえ",n:"Trên mây",src:"n3",L:[30,40],w:{tsumuji:14,inazuma:12,karakasa:12,kitsunebi:10,wakaba:10,kappa:10,shishi:8,baku:8,raijuu:3,tengu:3},nt:{},g:{t:"風神",r:"ふうじん",vi:"thần gió",n:"Phong Thần",tm:[["raijuu",36],["homura",37],["taki",38]]},bd:"風"},
  {k:"ryuu",jp:"竜の滝",r:"りゅうのたき",n:"Thác Rồng",src:"n3",L:[38,48],w:{taki:12,homura:10,kodama:10,raijuu:10,tengu:10,bunbuku:10,nekomata:12,ajisai:12,onsen:12},nt:{},g:{t:"長老",r:"ちょうろう",vi:"trưởng lão",n:"Trưởng lão Rồng",tm:[["kodama",44],["bunbuku",44],["ajisai",45],["nekomata",45],["ryuu",48]]},bd:"竜"}];
/* dạng câu hỏi theo vùng và độ khó: e dễ (chiêu ≤ 50) · m vừa (55–80, ném bùa) · h khó (≥ 85) */
const KQ=[
  {e:[["mean",3],["word",2]],m:[["read",2],["mean",2],["listen",1]],h:[["read",2],["listen",2],["word",1]]},
  {e:[["mean",3],["word",2]],m:[["read",2],["listen",2],["word",1]],h:[["read",2],["listen",2],["part",1]]},
  {e:[["mean",3],["word",2]],m:[["read",2],["listen",1],["mean",1]],h:[["read",2],["part",2],["listen",1]]},
  {e:[["mean",2],["word",2],["read",1]],m:[["read",2],["listen",2],["part",1]],h:[["cloze",2],["part",2],["read",1]]},
  {e:[["mean",2],["word",2]],m:[["read",2],["hv",2],["listen",1]],h:[["cloze",2],["part",2],["read",1]]},
  {e:[["mean",2],["word",1],["hv",1]],m:[["read",2],["hv",1],["gmean",1]],h:[["cloze",2],["gcloze",2],["gpat",1],["part",1]]},
  {e:[["mean",1],["read",1],["hv",1]],m:[["read",2],["gmean",1],["gpat",1]],h:[["cloze",2],["gcloze",2],["part",1],["gpat",1]]}];
const TIER={e:"câu dễ",m:"câu vừa",h:"câu khó"};
const tierOf=m=>!m.p?"e":m.p<=50?"e":m.p<=80?"m":"h";

/* ================= túi đồ ================= */
const ITEM={fuda:{k:"お札",r:"おふだ",n:"Bùa giấy",m:1,p:15,d:"Ném để bắt linh thú. Tỉ lệ ×1."},suzu:{k:"鈴",r:"すず",n:"Bùa chuông",m:1.6,p:45,d:"Tỉ lệ bắt ×1.6."},kin:{k:"金のお札",r:"きんのおふだ",n:"Bùa vàng",m:2.6,p:120,d:"Tỉ lệ bắt ×2.6."},
  kusuri:{k:"薬",r:"くすり",n:"Thuốc",p:25,d:"Hồi 50% máu cho 1 linh thú."},mizu:{k:"湧き水",r:"わきみず",n:"Nước suối thiêng",p:50,d:"Hồi sinh 1 linh thú đã kiệt sức (50% máu)."},
  ame:{k:"飴",r:"あめ",n:"Kẹo chữ",d:"+1 cấp cho 1 linh thú. Nhận khi xong nhiệm vụ học mỗi ngày và khi thắng người giữ đền. (飴 あめ: kẹo — đồng âm với 雨 あめ: mưa)"}};
const CHARMS=["fuda","suzu","kin"];

/* ================= linh thú: chỉ số, cấp, chiêu ================= */
const SPc=c=>A.SP[c.sp];
const bst=sp=>A.SP[sp].b.reduce((a,b)=>a+b,0);
function stat(c){ const S=SPc(c), b=S.b, iv=c.iv||[8,8,8,8], pm=(PE[c.pe]||PE.majime).m, L=c.lv;
  const hp=Math.floor((Math.floor((2*b[0]+iv[0])*L/100)+L+10)*pm[0]*(c.bm||1)*1.4);
  const o=[1,2,3].map(i=>Math.floor((Math.floor((2*b[i]+iv[i])*L/100)+5)*pm[i]));
  return {hp,atk:o[0],def:o[1],spd:o[2]} }
const mx=c=>stat(c).hp;
const need=L=>Math.floor(L*L*1.2+16);
function movesFor(sp,lv){ const S=A.SP[sp]; return (LSET[S.art]||[]).filter(x=>x[0]<=lv&&(!x[2]||S.v>=x[2])).map(x=>x[1]) }
function learn(c,init){ const all=movesFor(c.sp,c.lv); if(init){ c.mv=all.slice(-4); c.kn=all.slice(0,-4); return [] }
  c.kn=c.kn||[]; const has=new Set(c.mv.concat(c.kn)); const fresh=all.filter(m=>!has.has(m)); fresh.forEach(m=>{ if(c.mv.length<4) c.mv.push(m); else c.kn.push(m) }); return fresh }
function evoFor(sp,lv){ let s=sp; for(let i=0;i<3;i++){ const S=A.SP[s]; if(S.nx&&lv>=S.ev) s=S.nx; else break } return s }
function newMon(sp,lv,o){ o=o||{}; const c={u:"m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),sp,lv,xp:0,iv:[0,0,0,0].map(()=>ri(0,15)),pe:pick(Object.keys(PE)),sh:o.sh?1:0,mv:[],kn:[]};
  if(o.bm) c.bm=o.bm; learn(c,true); c.hp=mx(c); return c }
function gainXP(c,g){ const out={up:0,learned:[],evo:null}; if(c.hp<=0) return out; c.xp=(c.xp||0)+g;
  while(c.xp>=need(c.lv)&&c.lv<60){ const m0=mx(c); c.xp-=need(c.lv); c.lv++; out.up++; c.hp=Math.min(mx(c),c.hp+(mx(c)-m0)); out.learned.push(...learn(c)) }
  const S=SPc(c); if(S.nx&&c.lv>=S.ev) out.evo=S.nx; return out }
function evolve(c){ const S=SPc(c); if(!S.nx) return null; const r=mx(c)?c.hp/mx(c):1; const from=c.sp; c.sp=S.nx; c.hp=Math.max(1,Math.round(mx(c)*r)); const lr=learn(c); const l=LS(); l.dex[c.sp]=2; if(c.sh) l.shd[c.sp]=1; return {from,to:c.sp,learned:lr} }
function nm(c,plain){ const S=SPc(c); return plain?S.k:`<b class="jp">${H(S.k)}</b>${c.sh?' <span class="lt-shiny" title="Màu hiếm">✦</span>':""}` }
function art(c,o){ return A.draw(c.sp,Object.assign({shiny:!!c.sh},o||{})) }
function tyBadges(sp,sz){ return A.SP[sp].t.map(t=>A.badge(t,sz)).join("") }
function hpCls(r){ return r>.5?"":r>.2?" mid":" low" }

/* ================= phong cảnh từng vùng ================= */
const isNight=()=>{ const h=new Date().getHours(); return h>=18||h<5 };
const month=()=>new Date().getMonth()+1;
function bgArea(k,night){
  const P={satoyama:["#bfe6ff","#fff5d6","#a5dc8f","#6fbf62","#8cc56f"],kawabe:["#c6ecff","#effbff","#a9dfa0","#7cc4c9","#9bd28c"],jinja:["#ffcfb8","#fff0db","#c8d9a6","#e7c79a","#d8c08f"],
    yoru:["#1d2350","#3d2f6e","#2c2f5a","#3a3d6b","#454a78"],kaminari:["#5d6a99","#aab6dc","#7a84a6","#8d97b5","#9aa3bd"],kumo:["#ffe6f4","#d8ecff","#ffffff","#f1f6ff","#e9f2ff"],ryuu:["#0f5a63","#5fc6c0","#2f7f6e","#3f9a83","#4aa58c"]}[k]||["#bfe6ff","#fff","#9c9","#6a6","#8b8"];
  let sky0=P[0],sky1=P[1]; if(night&&!["yoru","ryuu"].includes(k)){ sky0="#1b2552"; sky1="#4a4a86" }
  let s=`<svg class="lt-bg" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="lts${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky0}"/><stop offset="1" stop-color="${sky1}"/></linearGradient></defs><rect width="160" height="100" fill="url(#lts${k})"/>`;
  const dark=night||k==="yoru";
  if(dark){ s+=`<circle cx="128" cy="16" r="8" fill="#fff6cf"/><circle cx="131" cy="14" r="7" fill="${sky0}"/>`; for(let i=0;i<14;i++) s+=`<circle cx="${(i*37)%160}" cy="${(i*23)%40+3}" r="${i%3?0.5:0.9}" fill="#fff" opacity=".8"/>` }
  else if(k!=="kaminari") s+=`<circle cx="130" cy="18" r="9" fill="#fff3b0" opacity=".9"/>`;
  const hill=(y,c,a)=>`<path d="M0,${y} Q20,${y-a} 40,${y-2} T80,${y-1} T120,${y-3} T160,${y} V100 H0Z" fill="${c}"/>`;
  if(k==="kaminari") s+=`<path d="M0,62 L18,30 L32,48 L50,20 L70,52 L88,28 L104,46 L122,18 L140,44 L160,30 V100 H0Z" fill="#6c7697"/><path d="M96,10 L90,24 L96,24 L88,40" fill="none" stroke="#ffe14d" stroke-width="2.2"/>`;
  if(k==="ryuu") s+=`<path d="M0,20 L40,24 L44,100 L0,100Z" fill="#245f57"/><path d="M160,18 L118,24 L114,100 L160,100Z" fill="#245f57"/><rect x="62" y="0" width="34" height="100" fill="#d9f6ff" opacity=".9"/><path d="M64,0 V100 M72,0 V100 M80,0 V100 M88,0 V100" stroke="#9fdcef" stroke-width="1.2"/>`;
  if(k==="kumo"){ s+=`<path d="M10,60 A60,60 0 0 1 150,60" fill="none" stroke="#ff9db5" stroke-width="2.4" opacity=".7"/><path d="M14,60 A56,56 0 0 1 146,60" fill="none" stroke="#ffd66b" stroke-width="2.4" opacity=".7"/><path d="M18,60 A52,52 0 0 1 142,60" fill="none" stroke="#8fe08f" stroke-width="2.4" opacity=".7"/><path d="M22,60 A48,48 0 0 1 138,60" fill="none" stroke="#8fc7ff" stroke-width="2.4" opacity=".7"/>` }
  if(!["kaminari","ryuu","kumo"].includes(k)) s+=hill(46,dark?"#2d3566":P[2],10);
  if(k==="jinja") s+=`<g fill="#e5484d" stroke="#8a1f24" stroke-width=".8"><rect x="18" y="20" width="4" height="34"/><rect x="44" y="20" width="4" height="34"/><path d="M10,18 Q33,13 56,18 L56,22 L10,22Z"/><rect x="14" y="27" width="38" height="3"/></g>`;
  if(k==="yoru"){ for(let i=0;i<7;i++){ const x=i*24-4, h=18+((i*7)%14); s+=`<rect x="${x}" y="${50-h}" width="20" height="${h}" fill="#262a52"/>`; for(let j=0;j<3;j++) s+=`<rect x="${x+3+j*6}" y="${54-h}" width="3" height="3" fill="#ffd97a" opacity="${(i+j)%3?.9:.35}"/>` }
    s+=`<path d="M0,22 Q80,34 160,22" fill="none" stroke="#333" stroke-width=".5"/>`; for(let i=0;i<8;i++){ const x=10+i*20, y=24+Math.sin(i/7*Math.PI)*5; s+=`<ellipse cx="${x}" cy="${y+3}" rx="3" ry="4" fill="#ff5a5a"/><rect x="${x-2}" y="${y-1.2}" width="4" height="1.4" fill="#222"/>` } }
  if(k==="satoyama") s+=`<path d="M108,40 L120,30 L132,40Z" fill="#b8874f"/><rect x="111" y="40" width="18" height="10" fill="#f3e3c3"/><rect x="118" y="43" width="4" height="7" fill="#7a5233"/>`;
  s+=k==="kumo"?`<path d="M0,64 Q10,54 22,60 Q30,50 44,58 Q56,50 68,58 Q80,48 94,58 Q108,50 120,58 Q134,50 146,58 Q156,54 160,60 V100 H0Z" fill="#fff"/>`:hill(66,dark&&k!=="yoru"?"#2a3a55":P[3],6);
  if(k==="kawabe") s+=`<path d="M0,70 Q40,64 80,72 T160,68 V84 Q120,80 80,86 T0,82Z" fill="#7cc7ef"/><path d="M14,74 h10 M60,78 h12 M110,74 h10 M136,79 h8" stroke="#fff" stroke-width="1" opacity=".8"/>`;
  if(k==="ryuu") s+=`<ellipse cx="79" cy="66" rx="40" ry="6" fill="#e9fbff" opacity=".8"/>`;
  s+=`<path d="M0,76 Q80,70 160,76 V100 H0Z" fill="${dark&&k!=="yoru"?"#26334d":P[4]}"/>`;
  s+=`<ellipse cx="118" cy="53" rx="25" ry="5.4" fill="#000" opacity=".12"/><ellipse cx="118" cy="52" rx="24" ry="5" fill="#fff" opacity=".22"/><ellipse cx="40" cy="92" rx="30" ry="6" fill="#000" opacity=".12"/><ellipse cx="40" cy="91" rx="29" ry="5.6" fill="#fff" opacity=".2"/>`;
  return s+`</svg>` }

/* ================= phần chung giao diện ================= */
const T=t=>V.title(`<span class="jp">言霊の森</span> ${t||"Rừng Linh thú"}`);
let MODAL=null;
function modal(html,cls){ closeModal(); const r=$("#v18"); if(!r) return null; const w=document.createElement("div"); w.className="lt-modal "+(cls||""); w.innerHTML=`<div class="lt-mbox">${html}<button type="button" class="lt-mx" data-v18="ltmx" aria-label="Đóng">✕</button></div>`; w.addEventListener("click",e=>{ if(e.target===w) closeModal() }); r.appendChild(w); MODAL=w; return w }
function closeModal(){ if(MODAL){ MODAL.remove(); MODAL=null } }
V.act("ltmx",()=>closeModal());
function teamStrip(arr){ return `<div class="lt-strip">${[0,1,2,3,4,5].map(i=>{ const c=arr[i]; if(!c) return `<span class="lt-slot empty"></span>`; const r=c.hp/mx(c); return `<span class="lt-slot${c.hp<=0?" ko":""}">${art(c,c.hp<=0?{mood:"ko"}:{})}<small>Lv ${c.lv}</small><i class="lt-hpb${hpCls(r)}"><b style="width:${Math.round(100*clamp(r,0,1))}%"></b></i></span>` }).join("")}</div>` }
function sayBtn(t){ return `<button type="button" class="lt-say" data-v18="ltsay" data-t="${H(t)}" aria-label="Nghe">🔊</button>` }
V.act("ltsay",b=>V.say(b.dataset.t));
function dailyGift(){ const l=LS(); if(!l.st||l.day===today()) return; const all=safe(()=>misProgress(misToday()).all,false); if(!all) return; l.day=today(); l.bag.ame+=2; l.bag.fuda+=3; save(); setTimeout(()=>safe(()=>toast("Xong nhiệm vụ học hôm nay: +2 飴 kẹo chữ, +3 お札 bùa giấy")),300) }

/* ================= màn chính ================= */
const STARTERS=["futaba","hinoko","shizuku"];
V.screen("lt",function(m){ T(); const l=LS(); dailyGift(); safe(vilTick);
  if(!l.st){ m.innerHTML=`<div class="v18-wrap lt-wrap"><div class="lt-intro"><div class="jp lt-big">言霊の森へようこそ</div><p>Mỗi từ tiếng Nhật có một linh hồn, gọi là <b class="jp">言霊（ことだま）</b>. Trong khu rừng này, linh hồn của từ ngữ hiện hình thành những linh thú. Trả lời đúng tiếng Nhật thì linh thú của bạn ra đòn, ném bùa trúng thì kết bạn được với linh thú hoang.</p>
    <p class="small muted">Tên mỗi linh thú là một từ tiếng Nhật thật. Bắt được con nào là học thêm một từ, kèm câu ví dụ.</p></div>
    <h3>Chọn bạn đồng hành đầu tiên</h3><div class="lt-starters">${STARTERS.map(sp=>{ const S=A.SP[sp]; return `<button type="button" class="lt-scard" data-v18="ltstart" data-sp="${sp}">${A.draw(sp)}<div class="jp lt-nm">${S.k}<small>${S.r}</small></div><div>${tyBadges(sp)}</div><p class="small">${H(S.d)}</p><span class="v18-btn2 buy">Chọn ${S.k}</span></button>` }).join("")}</div>
    <p class="small muted lt-tri">Ba hệ khắc nhau thành vòng: <b class="jp">草</b> thắng <b class="jp">水</b>, <b class="jp">水</b> thắng <b class="jp">火</b>, <b class="jp">火</b> thắng <b class="jp">草</b>. Con nào cũng gặp lại được trong rừng, nên chọn con bạn thấy dễ thương nhất.</p></div>`; return }
  const caught=A.LIST.filter(id=>l.dex[id]===2).length, seen=A.LIST.filter(id=>l.dex[id]).length; const run=l.run;
  const th=safe(()=>window.V20TH.cur(),null);
  m.innerHTML=`<div class="v18-wrap lt-wrap">${th?`<div class="lt-thb">${V20TH.mascot(th)}<div><b>${H(th.n)}</b> <span class="jp">${H(th.jp)}</span><div class="small">${H(th.msg)}</div></div></div>`:""}
  <div class="lt-top"><div>${teamStrip(l.tm)}</div><div class="lt-stats"><span>Sổ linh thú <b>${caught}</b>/${A.LIST.length} <small>(đã gặp ${seen})</small></span><span>Chuỗi đúng <b>${l.stk}</b> <small>(cao nhất ${l.best})</small></span><span><b class="jp">飴</b> ${l.bag.ame} · <b class="jp">お札</b> ${l.bag.fuda}</span></div>
    <div class="lt-badges">${AREA.map((a,i)=>`<span class="lt-bdg${l.bd[i]?" on":""}" title="Huy hiệu ${a.n}"><b class="jp">${a.bd}</b></span>`).join("")}</div></div>
  <div class="lt-modes">
    <div class="lt-mode"><h3><span class="jp">旅</span> Hành trình <small>${Object.keys(l.bd).length}/7 huy hiệu</small></h3><p class="small muted">Đi từng vùng, gặp linh thú hoang, bắt và nuôi lớn. Thắng người giữ đền để mở vùng tiếp theo. Ban đêm (sau 18 giờ) có linh thú khác xuất hiện.</p>
      <div class="lt-areas">${AREA.map((a,i)=>{ const open=i===0||l.bd[i-1]; return `<button type="button" class="lt-area${open?"":" lock"}" data-v18="ltarea" data-i="${i}" ${open?"":"disabled"}><div class="lt-athumb">${bgArea(a.k,false)}</div><div class="lt-atx"><b class="jp">${a.jp}</b> <small class="jp">${a.r}</small><span>${a.n} · Lv ${a.L[0]}–${a.L[1]}</span><small>${open?(l.bd[i]?`Đã có huy hiệu <b class="jp">${a.bd}</b>`:`Người giữ: ${a.g.n} (<span class="jp">${a.g.t}</span>)`):"🔒 Thắng vùng trước để mở"}</small></div></button>` }).join("")}</div></div>
    <div class="lt-mode run"><h3><span class="jp">登竜門</span> Vượt Vũ Môn <small>kỷ lục: đợt ${l.bw||0}/50</small></h3><p class="small muted">Cá chép vượt vũ môn hoá rồng. Mỗi lượt chơi đánh liên tiếp 50 đợt, sau mỗi đợt chọn 1 trong 3 phần thưởng, cứ 10 đợt có boss. Linh thú khởi đầu chọn từ những con đã bắt (tối đa 10 điểm). Con nào bắt được trong lượt cũng vào sổ và kho của bạn.</p>
      <button type="button" class="v18-btn2 buy" data-v18="ltrun">${run?`Chơi tiếp đợt ${run.w}`:"Bắt đầu lượt mới"}</button></div>
  </div>
  <div class="lt-nav"><button type="button" class="v18-btn2${vilReady()?" buy":""}" data-v18="ltgo" data-s="ltvil">🏡 Làng linh thú${vilReady()?" · có đồ thu hoạch":""}</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltteam">👥 Đội & kho (${l.tm.length+l.box.length})</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltdex">📖 Sổ linh thú</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="ltshop">🛍 Cửa hàng</button><button type="button" class="v18-btn2" data-v18="ltgo" data-s="lthelp">❓ Cách chơi & bảng hệ</button></div></div>` });
V.screen("ltBack",()=>V.show("hub"));
V.act("ltgo",b=>V.show(b.dataset.s));
["ltteam","ltdex","ltshop","lthelp","ltarea","ltrun"].forEach(s=>V.screen(s+"Back",()=>V.show("lt")));
V.act("ltstart",b=>{ const l=LS(); if(l.st) return; const sp=b.dataset.sp; const c=newMon(sp,5); l.st=sp; l.tm=[c]; l.dex[sp]=2; save(); SFX.win();
  modal(`<div class="lt-got">${art(c,{mood:"happy"})}<h3>Chào bạn mới: <span class="jp">${A.SP[sp].k}</span>!</h3><p><b class="jp">${A.SP[sp].k}（${A.SP[sp].r}）</b>: ${H(A.SP[sp].vi)}</p><p class="small">Túi đồ đã có 5 <b class="jp">お札</b> bùa giấy và 3 <b class="jp">薬</b> thuốc. Vào <b>里山 Làng chân núi</b> để gặp linh thú đầu tiên nhé.</p><button type="button" class="v18-btn2 buy" data-v18="ltmx">Lên đường</button></div>`); V.show("lt") });

/* ================= màn vùng đất ================= */
let CUR_AREA=0;
function spawnTable(ai,night){ const a=AREA[ai]; const w=Object.assign({},a.w); if(night) Object.entries(a.nt||{}).forEach(([k,v])=>w[k]=(w[k]||0)+v);
  const mo=month(); if(mo===6||mo===7) ["tsubomi","ajisai","kasa","karakasa"].forEach(k=>{ if(w[k]) w[k]*=2 }); if(mo===7||mo===8) ["kingyo","hotaru"].forEach(k=>{ if(w[k]) w[k]*=2 });
  return w }
function wpick(w){ const e=Object.entries(w); const t=e.reduce((a,x)=>a+x[1],0); let r=Math.random()*t; for(const [k,v] of e){ r-=v; if(r<=0) return k } return e[0][0] }
V.screen("ltarea",function(m,i){ if(i!=null) CUR_AREA=+i; const ai=CUR_AREA, a=AREA[ai], l=LS(); const night=isNight(); T(a.n);
  const w=spawnTable(ai,night); const list=[...new Set(Object.keys(a.w).concat(Object.keys(a.nt||{})))];
  const lead=l.tm.find(c=>c.hp>0); const g=a.g;
  m.innerHTML=`<div class="v18-wrap lt-wrap"><div class="lt-hero">${bgArea(a.k,night)}<div class="lt-heroTx"><div class="jp lt-big">${a.jp}</div><b>${a.n}</b><small>Linh thú Lv ${a.L[0]}–${a.L[1]} · ${night?"🌙 Đang là ban đêm":"☀ Ban ngày"}</small></div></div>
  ${teamStrip(l.tm)}
  <div class="lt-acts"><button type="button" class="v18-btn2 buy" data-v18="ltwild" ${lead?"":"disabled"}>🌿 Tìm linh thú hoang</button>
  <button type="button" class="v18-btn2" data-v18="ltguard" ${lead?"":"disabled"}>⛩ ${l.bd[ai]?"Đấu lại":"Thách đấu"} <span class="jp">${g.t}</span> ${H(g.n)}</button>
  <button type="button" class="v18-btn2" data-v18="ltheal">♨ Nghỉ ở suối nước nóng</button></div>
  ${lead?"":`<p class="lt-warn">Cả đội đã kiệt sức. Nghỉ ở suối nước nóng để hồi đầy máu rồi đi tiếp.</p>`}
  <p class="small muted"><span class="jp">${g.t}（${g.r}）</span>: ${H(g.vi)}. ${l.bd[ai]?`Đấu lại thì người giữ đền mang đội mạnh hơn đội bạn 2 cấp, thắng được nhiều xu hơn.`:`Thắng để nhận huy hiệu <b class="jp">${a.bd}</b>, 2 kẹo chữ, 1 bùa chuông và mở vùng tiếp theo.`}</p>
  <h4>Linh thú ở vùng này</h4><div class="lt-seen">${list.map(sp=>{ const d=l.dex[sp]||0; const S=A.SP[sp]; const nt=(a.nt||{})[sp]&&!a.w[sp]; return `<button type="button" class="lt-mini${d?"":" un"}" data-v18="ltdexd" data-sp="${sp}" ${d?"":"disabled"}>${d?A.draw(sp):A.sil(sp)}<small class="jp">${d?S.k:"？？？"}</small>${d===2?'<i class="lt-caught" title="Đã bắt"></i>':""}${nt?'<em>đêm</em>':""}</button>` }).join("")}${ai===5?`<button type="button" class="lt-mini un" disabled>${A.sil("kirin")}<small>chuỗi ≥ 15</small></button>`:""}${ai===6?`<button type="button" class="lt-mini un" disabled>${A.sil("ryuu")}<small>sau trưởng lão</small></button>`:""}</div>
  <p class="small muted">Mùa mưa (tháng 6–7) gặp nhiều ốc cẩm tú cầu và ô giấy hơn. Mùa hè (tháng 7–8) nhiều cá vàng và đom đóm. Trả lời đúng liên tiếp càng nhiều thì càng dễ gặp linh thú màu hiếm ✦.</p></div>` });
V.act("ltarea",b=>V.show("ltarea",b.dataset.i));
V.act("ltheal",()=>{ const l=LS(); l.tm.forEach(c=>c.hp=mx(c)); save(); SFX.heal(); safe(()=>toast("♨ Cả đội đã hồi đầy máu")); V.show("ltarea") });
function shinyRoll(){ const l=LS(); return Math.random()<(1/80)*(1+Math.min(l.stk,30)/10) }
function wildMon(ai,lvl){ const l=LS(); const a=AREA[ai]; let sp=wpick(spawnTable(ai,isNight()));
  if(ai===5&&l.stk>=15&&Math.random()<.05) sp="kirin"; if(ai===6&&l.bd[6]&&Math.random()<.04) sp="ryuu";
  let lv=lvl||ri(a.L[0],a.L[1]); const top=Math.max(1,...l.tm.map(c=>c.lv)); if(!lvl&&top>a.L[1]) lv+=Math.floor((top-a.L[1])/3);
  if(A.SP[sp].leg) lv=Math.max(lv,a.L[1]); sp=evoFor(sp,lv); return newMon(sp,lv,{sh:shinyRoll()}) }
V.act("ltwild",()=>{ const l=LS(); const f=wildMon(CUR_AREA); begin({kind:"wild",ai:CUR_AREA,team:l.tm,foes:[f],bag:l.bag,back:"ltarea"}) });
V.act("ltguard",()=>{ const l=LS(), a=AREA[CUR_AREA]; const top=Math.max(...l.tm.map(c=>c.lv)); const again=!!l.bd[CUR_AREA];
  const foes=a.g.tm.map(([sp,lv],i)=>{ const L=again?Math.max(lv,top+2+(i===a.g.tm.length-1?1:0)):lv; return newMon(again?evoFor(sp,L):sp,L) });
  begin({kind:"guard",ai:CUR_AREA,team:l.tm,foes,bag:l.bag,back:"ltarea",again,boss:a.g}) });

/* ================= TRẬN ĐẤU ================= */
let B=null;
const side=()=>({st:"",sn:0,stg:{atk:0,def:0,spd:0},sh:0});
const cur=()=>B.team[B.me], foe=()=>B.foes[B.fi];
const stg=n=>n>=0?1+.3*n:1/(1+.3*-n);
function begin(o){ closeModal(); B=Object.assign({fi:0,turn:0,busy:false,wrong:[],ok:0,n:0,xp:{},evo:[],coins:0,ms:side(),fs:side(),buff:{a:0,d:0}},o);
  B.me=B.team.findIndex(c=>c.hp>0); if(B.me<0){ safe(()=>toast("Cả đội đã kiệt sức — nghỉ ở suối nước nóng trước đã")); return }
  B.team.forEach(c=>B.xp[c.u]=0); seen(foe()); V.show("ltb"); setTimeout(()=>intro(),60) }
function seen(c){ const l=LS(); if(!l.dex[c.sp]){ l.dex[c.sp]=1; save() } }
async function intro(){ if(!B) return; const f=foe(), S=SPc(f);
  if(B.kind==="guard") msg(`<b>${H(B.boss.n)}</b> (<span class="jp">${B.boss.t}</span>) thách đấu! Ra trận đầu tiên: ${nm(f)} Lv ${f.lv}.`);
  else if(B.kind==="run"&&B.bossWave) msg(`Đợt ${B.wave} — <b>boss</b> ${nm(f)} Lv ${f.lv} chắn đường!`);
  else msg(`${f.sh?"✦ Linh thú <b>màu hiếm</b>! ":""}Một ${nm(f)} <span class="jp small">（${S.r}）</span> hoang xuất hiện!${B.kind==="run"?` · Đợt ${B.wave}/50`:""}`);
  if(f.sh) SFX.lvl(); el("foe")&&el("foe").animate([{transform:"translateX(40%)",opacity:0},{transform:"none",opacity:1}],{duration:420,easing:"ease-out"});
  await wait(500); nextTurn() }
function pickIntent(){ const f=foe(), me=cur(); const sc=f.mv.map(id=>{ const m=MV[id]; let s; if(m.p){ s=m.p*A.mult(m.t,SPc(me).t)*(SPc(f).t.includes(m.t)?1.25:1) } else { s=m.e==="heal"&&f.hp<mx(f)*.5?90:m.e==="sleep"&&!B.ms.st?70:m.e==="shield"&&!B.fs.sh?45:m.e==="atkUp"&&B.fs.stg.atk<2?50:m.e==="atkDn"&&B.ms.stg.atk>-2?40:m.e==="cure"&&(B.fs.st||f.hp<mx(f)*.6)?70:10 } return [id,s*rnd(.7,1.3)] });
  sc.sort((a,b)=>b[1]-a[1]); return Math.random()<.2?pick(f.mv):sc[0][0] }
function nextTurn(){ if(!B) return; B.turn++; B.busy=false; B.intent=pickIntent(); paint(); panel("menu") }

/* ---------- vẽ màn trận ---------- */
function hud(who){ const c=who==="me"?cur():foe(); if(!c) return ""; const s=who==="me"?B.ms:B.fs; const r=clamp(c.hp/mx(c),0,1);
  const st=s.st?`<span class="lt-st ${s.st}">${{burn:"Bỏng",stun:"Tê",sleep:"Ngủ"}[s.st]}</span>`:""; const sh=s.sh?'<span class="lt-st sh">Chắn</span>':"";
  const sg=Object.entries(s.stg).filter(([k,v])=>v).map(([k,v])=>`<span class="lt-st sg">${{atk:"Công",def:"Thủ",spd:"Tốc"}[k]}${v>0?"↑".repeat(v):"↓".repeat(-v)}</span>`).join("");
  let intent=""; if(who==="foe"&&B.intent){ const m=MV[B.intent]; const e=m.p?A.mult(m.t,SPc(cur()).t):1; intent=`<div class="lt-intent">Sắp dùng: <b class="jp">${m.k}</b> ${A.badge(m.t,10)}${m.p?` ${m.p}`:""}${e>1?' <em class="hot">×'+e+' với bạn!</em>':e<1?' <em>×'+e+'</em>':""}</div>` }
  return `<div class="lt-hud ${who}"><div class="lt-hn">${nm(c)} <small class="jp">${SPc(c).r}</small><span class="lt-lv">Lv ${c.lv}</span></div><div class="lt-hty">${tyBadges(c.sp,10)}${st}${sh}${sg}</div><div class="lt-hpb big${hpCls(r)}"><b style="width:${Math.round(r*100)}%"></b></div>${who==="me"?`<div class="lt-hpn">${Math.max(0,c.hp)}/${mx(c)}<i class="lt-xpb"><b style="width:${Math.round(100*(c.xp||0)/need(c.lv))}%"></b></i></div>`:""}${intent}${who==="foe"&&B.kind==="guard"?`<div class="lt-left">${B.foes.map((x,i)=>`<i class="${x.hp<=0?"ko":i===B.fi?"on":""}"></i>`).join("")}</div>`:""}</div>` }
V.screen("ltb",function(m){ if(!B) return V.show("lt"); T(B.kind==="guard"?"Thách đấu":B.kind==="run"?`Vượt Vũ Môn · đợt ${B.wave}`:"Linh thú hoang"); const k=B.kind==="run"?AREA[B.ai].k:AREA[B.ai].k;
  m.innerHTML=`<div class="lt-bt"><div class="lt-scene" id="ltscene">${bgArea(k,B.kind!=="run"&&isNight())}<div class="lt-mon foe" id="ltfoe"></div><div class="lt-mon me" id="ltme"></div><div id="lthf"></div><div id="lthm"></div><div class="lt-fx" id="ltfx"></div></div>
  <div class="lt-msg" id="ltmsg"></div><div class="lt-panel" id="ltpanel"></div></div>`; paint() });
V.screen("ltbBack",()=>{ if(!B) return V.show("lt");
  if(B.kind==="guard"&&!confirm("Bỏ cuộc trận thách đấu?")) return; if(B.kind==="run"){ saveRun(); const b=B; B=null; stopTimer(); return V.show("ltrun") }
  const back=B.back; B=null; stopTimer(); V.show(back||"lt") });
function paint(){ if(!B) return; const f=$("#ltfoe"), me=$("#ltme"); if(!f) return;
  if(f.dataset.u!==foe().u||f.dataset.sp!==foe().sp){ f.innerHTML=art(foe()); f.dataset.u=foe().u; f.dataset.sp=foe().sp; f.style.opacity=foe().hp>0?1:0 }
  if(me.dataset.u!==cur().u||me.dataset.sp!==cur().sp){ me.innerHTML=art(cur()); me.dataset.u=cur().u; me.dataset.sp=cur().sp; me.style.opacity=1 }
  $("#lthf").innerHTML=hud("foe"); $("#lthm").innerHTML=hud("me") }
function msg(h){ const e=$("#ltmsg"); if(e) e.innerHTML=h }
function panel(k,arg){ const p=$("#ltpanel"); if(!p||!B) return; B.pn=k; const c=cur(), f=foe(); const wild=B.kind!=="guard";
  if(k==="menu"){ p.innerHTML=`<div class="lt-menu"><button type="button" class="lt-big1" data-v18="ltp" data-p="mv">⚔ Chiêu thức</button><button type="button" data-v18="ltp" data-p="catch" ${wild?"":"disabled"} title="${wild?"":"Không bắt được linh thú của người khác"}">🎴 Ném bùa</button><button type="button" data-v18="ltp" data-p="sw">🔁 Đổi</button><button type="button" data-v18="ltp" data-p="bag">🎒 Túi</button>${B.kind==="wild"?`<button type="button" data-v18="ltflee">🏃 Chạy</button>`:""}</div>`; return }
  if(k==="mv"){ p.innerHTML=`<div class="lt-moves">${c.mv.map((id,i)=>{ const m=MV[id]; const e=m.p?A.mult(m.t,SPc(f).t):1; const ti=tierOf(m); return `<button type="button" class="lt-mvb" style="--c:${A.TY[m.t].c}" data-v18="ltmv" data-i="${i}"><b class="jp">${m.k}</b><small class="jp">${m.r}</small><span>${H(m.vi)}</span><em>${A.TY[m.t].k} · ${m.p?`sức ${m.p}`:effTxt(m)} · ${TIER[ti]}</em>${e>1?'<i class="up">×'+e+"</i>":e<1?'<i class="dn">×'+e+"</i>":""}${SIG.has(id)?'<i class="sig">tuyệt chiêu</i>':""}</button>` }).join("")}</div><button type="button" class="v18-btn2 ghost" data-v18="ltp" data-p="menu">← Quay lại</button>`; return }
  if(k==="catch"){ const r=Math.round(100*catchP(f,"fuda",false)); p.innerHTML=`<p class="small">Ném bùa cũng phải trả lời đúng một câu <b>vừa</b>. Máu linh thú hoang càng thấp, nó đang ngủ hoặc bị tê thì càng dễ bắt. Ước tính với bùa giấy: <b>${r}%</b>.</p><div class="lt-items">${CHARMS.map(id=>{ const I=ITEM[id], n=B.bag[id]||0; return `<button type="button" class="lt-itb" data-v18="ltcatch" data-c="${id}" ${n?"":"disabled"}><b class="jp">${I.k}</b><small>${I.n} ×${I.m}</small><em>còn ${n}</em></button>` }).join("")}</div><button type="button" class="v18-btn2 ghost" data-v18="ltp" data-p="menu">← Quay lại</button>`; return }
  if(k==="sw"||k==="force"){ p.innerHTML=`${k==="force"?`<p><b>${nm(cur())} đã kiệt sức.</b> Chọn linh thú ra trận tiếp:</p>`:`<p class="small">Đổi linh thú mất lượt này, đối thủ vẫn ra đòn.</p>`}<div class="lt-swl">${B.team.map((x,i)=>`<button type="button" class="lt-swb" data-v18="ltsw" data-i="${i}" ${x.hp<=0||i===B.me?"disabled":""}>${art(x,x.hp<=0?{mood:"ko"}:{})}<b>${nm(x)} Lv ${x.lv}</b><small>${tyBadges(x.sp,9)}</small><i class="lt-hpb${hpCls(x.hp/mx(x))}"><b style="width:${Math.round(100*clamp(x.hp/mx(x),0,1))}%"></b></i></button>`).join("")}</div>${k==="sw"?`<button type="button" class="v18-btn2 ghost" data-v18="ltp" data-p="menu">← Quay lại</button>`:""}`; return }
  if(k==="bag"){ p.innerHTML=`<div class="lt-items">${["kusuri","mizu","ame"].map(id=>{ const I=ITEM[id], n=B.bag[id]||0; return `<button type="button" class="lt-itb" data-v18="ltp" data-p="target" data-it="${id}" ${n?"":"disabled"}><b class="jp">${I.k}</b><small>${I.n}</small><em>còn ${n}</em></button>` }).join("")}</div><p class="small muted">Dùng đồ không cần trả lời câu hỏi nhưng mất lượt.</p><button type="button" class="v18-btn2 ghost" data-v18="ltp" data-p="menu">← Quay lại</button>`; return }
  if(k==="target"){ const it=arg; B.it=it; p.innerHTML=`<p class="small">Dùng <b class="jp">${ITEM[it].k}</b> cho:</p><div class="lt-swl">${B.team.map((x,i)=>{ const ok=it==="mizu"?x.hp<=0:x.hp>0&&(it==="ame"||x.hp<mx(x)); return `<button type="button" class="lt-swb" data-v18="ltuse" data-i="${i}" ${ok?"":"disabled"}>${art(x,x.hp<=0?{mood:"ko"}:{})}<b>${nm(x)} Lv ${x.lv}</b><i class="lt-hpb${hpCls(x.hp/mx(x))}"><b style="width:${Math.round(100*clamp(x.hp/mx(x),0,1))}%"></b></i></button>` }).join("")}</div><button type="button" class="v18-btn2 ghost" data-v18="ltp" data-p="bag">← Quay lại</button>`; return }
  if(k==="wait"){ p.innerHTML=`<div class="lt-wait"><i></i><i></i><i></i></div>` } }
function effTxt(m){ return {heal:`hồi ${Math.round(m.x*100)}% máu`,cure:`hồi máu + giải trạng thái`,shield:"chắn nửa đòn tới",atkUp:"tăng công",atkDn:"hạ công đối thủ",sleep:"ru ngủ"}[m.e]||"hỗ trợ" }
V.act("ltp",b=>{ if(!B||B.busy) return; SFX.card(); panel(b.dataset.p,b.dataset.it) });

/* ---------- câu hỏi ---------- */
let QT=null;
function stopTimer(){ if(QT){ cancelAnimationFrame(QT.raf); QT=null } }
function ask(tier,cb){ const ai=B.ai||0; const kinds=KQ[ai][tier]; const src=AREA[ai].src;
  let q=null; for(let i=0;i<4&&!q;i++){ q=V.makeQAny(kinds,src); if(q&&q.kind==="order") q=null } if(!q) q=V.makeQ("mean","n5"); if(!q){ cb(true,false,null); return }
  B.q=q; B.qcb=cb; const secs=(tier==="h"?18:tier==="m"?15:12)+(q.extra||0);
  const p=$("#ltpanel"); p.innerHTML=`<div class="lt-q"><div class="lt-ql">${H(q.label)} <span class="lt-tier ${tier}">${TIER[tier]}</span></div><div class="lt-qp">${String(q.prompt).replace(/data-v18="say"/g,'data-v18="ltqsay"')}</div><div class="lt-qo">${q.opts.map((o,i)=>`<button type="button" data-v18="ltans" data-i="${i}"><kbd>${i+1}</kbd><span>${o}</span></button>`).join("")}</div><div class="lt-timer"><i id="ltbar"></i></div></div>`;
  if(q.auto) setTimeout(()=>V.say(q.say),250);
  const t0=performance.now(); QT={t0,secs}; const tick=()=>{ if(!QT) return; const r=(performance.now()-t0)/1000/secs; const bar=$("#ltbar"); if(bar) bar.style.width=Math.max(0,100-r*100)+"%"; if(r>=1){ answer(-1); return } QT.raf=requestAnimationFrame(tick) }; QT.raf=requestAnimationFrame(tick) }
V.act("ltqsay",()=>{ if(B&&B.q) V.say(B.q.say) });
V.act("ltans",b=>answer(+b.dataset.i));
function answer(i){ if(!B||!B.q||!QT) return; const used=(performance.now()-QT.t0)/1000/QT.secs; stopTimer(); const q=B.q, ok=i===q.ans, fast=ok&&used<.35; const cb=B.qcb; B.q=null; B.n++;
  $$("#ltpanel .lt-qo button").forEach((x,j)=>{ x.disabled=true; if(j===q.ans) x.classList.add("ok"); else if(j===i) x.classList.add("bad") });
  V.gradeQ(q,ok); const l=LS(); if(ok){ B.ok++; l.stk++; if(l.stk>l.best) l.best=l.stk; SFX.ok() } else { l.stk=0; SFX.bad(); if(q.key) B.wrong.push(q.key) }
  const box=document.createElement("div"); box.className="lt-qi "+(ok?"ok":"bad"); box.innerHTML=`<b>${ok?(fast?"Đúng và nhanh! Chí mạng ×1.4":"Đúng!"):i<0?"Hết giờ!":"Chưa đúng."}</b> ${q.info||""} ${V.memoBtn(q.key)}${ok?"":`<button type="button" class="v18-btn2 buy" data-v18="ltnext">Tiếp tục</button>`}`;
  $("#ltpanel .lt-q").appendChild(box); if(q.say&&!q.auto&&ok) safe(()=>V.say(q.say));
  B.after=()=>cb(ok,fast); if(ok) setTimeout(()=>{ if(B&&B.after){ const f=B.after; B.after=null; f() } },950) }
V.act("ltnext",()=>{ if(B&&B.after){ const f=B.after; B.after=null; f() } });
const prevKey=V.onKey;
V.onKey=function(e){ if(V.UI.scr==="ltb"&&B){ const n=+e.key; if(QT&&n>=1&&n<=4){ answer(n-1); return true } if(B.after&&(e.key==="Enter"||e.key===" ")){ const f=B.after; B.after=null; f(); return true } }
  return typeof prevKey==="function"?prevKey(e):false };

/* ---------- hành động của người chơi ---------- */
V.act("ltmv",b=>{ if(!B||B.busy) return; const id=cur().mv[+b.dataset.i]; if(!id) return; B.busy=true; const m=MV[id];
  msg(`${nm(cur())} chuẩn bị dùng <b class="jp">${m.k}</b>（${m.r}）. Trả lời đúng để ra đòn!`); ask(tierOf(m),(ok,fast)=>resolve({k:"mv",m:id,ok,fast})) });
V.act("ltcatch",b=>{ if(!B||B.busy||B.kind==="guard") return; const c=b.dataset.c; if(!(B.bag[c]>0)) return; B.busy=true; msg(`Chuẩn bị ném <b class="jp">${ITEM[c].k}</b>. Trả lời đúng để ném trúng!`); ask("m",ok=>resolve({k:"catch",c,ok})) });
V.act("ltsw",b=>{ if(!B||(B.busy&&B.pn!=="force")) return; const i=+b.dataset.i; if(B.team[i].hp<=0) return;
  if(B.pn==="force"){ B.me=i; B.ms=side(); appear(); paint(); msg(`${nm(cur())}, ra trận!`); B.busy=false; setTimeout(nextTurn,500); return }
  B.busy=true; resolve({k:"sw",i}) });
V.act("ltuse",b=>{ if(!B||B.busy) return; B.busy=true; resolve({k:"it",it:B.it,i:+b.dataset.i}) });
V.act("ltflee",()=>{ if(!B||B.busy||B.kind!=="wild") return; msg("Đã rút lui an toàn."); SFX.card(); const back=B.back; B=null; save(); setTimeout(()=>V.show(back||"lt"),500) });

function spdOf(c,s){ return stat(c).spd*stg(s.stg.spd)*(s.st==="stun"?.5:1) }
async function resolve(act){ panel("wait"); const fm=MV[B.intent]; let first=true;
  if(act.k==="mv"){ const m=MV[act.m]; first=m.e==="first"||(fm.e!=="first"&&spdOf(cur(),B.ms)>=spdOf(foe(),B.fs)) }
  const mine=async()=>{ if(act.k==="sw"){ msg(`Về đi ${nm(cur())}!`); await leave(); B.me=act.i; B.ms=side(); appear(); paint(); msg(`${nm(cur())}, ra trận!`); await wait(550); return }
    if(act.k==="it") return useItem(act.it,act.i);
    if(act.k==="catch") return doCatch(act.c,act.ok);
    return useMove("me",act.m,act) };
  const theirs=async()=>{ if(foe().hp<=0||cur().hp<=0) return; const fs=B.fs;
    if(fs.st==="sleep"){ msg(`${nm(foe())} đang ngủ say… zZ`); await wait(700); return }
    if(fs.st==="stun"&&Math.random()<.35){ msg(`${nm(foe())} bị tê, không cử động được!`); await wait(700); return }
    return useMove("foe",B.intent,{ok:true}) };
  for(const step of first?[mine,theirs]:[theirs,mine]){ if(!B) return; const r=await step(); if(r==="caught"||!B) return; if(await faints()) return }
  await endTurn() }
async function faints(){ if(!B) return true; const f=foe(), c=cur();
  if(f.hp<=0){ await faintFx("foe"); msg(`${nm(f)} đã kiệt sức!`); await wait(500); await giveXP(f); if(!B) return true;
    if(B.fi<B.foes.length-1){ B.fi++; B.fs=side(); seen(foe()); paint(); appearFoe(); msg(`${B.kind==="guard"?H(B.boss.n)+" gọi ra":"Tiếp theo:"} ${nm(foe())} Lv ${foe().lv}!`); await wait(800); if(c.hp<=0) return forceSwitch(); nextTurn(); return true }
    finish("win"); return true }
  if(c.hp<=0){ await faintFx("me"); msg(`${nm(c)} đã kiệt sức…`); await wait(600); return forceSwitch() }
  return false }
function forceSwitch(){ if(B.team.some(x=>x.hp>0)){ B.busy=false; panel("force"); return true } finish("lose"); return true }
async function endTurn(){ if(!B) return; for(const who of ["me","foe"]){ const s=who==="me"?B.ms:B.fs, c=who==="me"?cur():foe(); if(c.hp<=0) continue;
    if(s.st==="burn"){ const d=Math.max(1,Math.round(mx(c)/12)); c.hp=Math.max(0,c.hp-d); popNum(who,"-"+d,"burn"); msg(`${nm(c)} bị bỏng, mất ${d} máu.`); paint(); await wait(500) }
    if(s.st){ s.sn--; if(s.sn<=0){ msg(`${nm(c)} đã hết ${{burn:"bỏng",stun:"tê",sleep:"ngủ"}[s.st]}.`); s.st=""; paint(); await wait(400) } } }
  if(await faints()) return; nextTurn() }

/* ---------- ra đòn ---------- */
async function useMove(who,id,o){ const m=MV[id]; const U=who==="me"?cur():foe(), Tg=who==="me"?foe():cur(); const us=who==="me"?B.ms:B.fs, ts=who==="me"?B.fs:B.ms; const tw=who==="me"?"foe":"me";
  if(who==="me"){ if(!o.ok){ msg(`${nm(U)} dùng <b class="jp">${m.k}</b> nhưng trượt mất!`); await missFx("me"); return }
    if(us.st==="sleep"){ us.st=""; us.sn=0; msg(`Trả lời đúng đã đánh thức ${nm(U)}!`); paint(); await wait(500) } }
  const sig=SIG.has(id); msg(`${nm(U)} dùng <b class="jp">${m.k}</b>（${m.r}）— ${H(m.vi)}!`);
  if(sig) await ultFx(who,m); else await atkFx(who,m);
  if(m.p>0){ const r=dmg(U,Tg,us,ts,m,!!o.fast,who); let d=r.d; if(ts.sh){ d=Math.max(1,Math.round(d/2)); ts.sh=0 } Tg.hp=Math.max(0,Tg.hp-d);
    await hitFx(tw,r.tm,o.fast); popNum(tw,"-"+d,o.fast?"crit":r.tm>1?"sup":""); paint();
    let t=r.tm>1?" Hiệu quả lắm!":r.tm<1?" Không hiệu quả lắm…":""; if(o.fast) t=" Chí mạng!"+t; if(t) msg(`<b class="jp">${m.k}</b> trúng ${nm(Tg)}.${t}`);
    if(m.e==="drain"){ const h=Math.round(d*m.x); U.hp=Math.min(mx(U),U.hp+h); popNum(who,"+"+h,"heal"); paint() }
    if(Tg.hp>0&&m.e&&Math.random()<m.x) await effect(m.e,U,Tg,us,ts,who);
    await wait(r.tm!==1||o.fast?650:420) }
  else await effect(m.e,U,Tg,us,ts,who,m) }
function dmg(U,Tg,us,ts,m,crit,who){ const a=stat(U), b=stat(Tg); const bf=B.buff||{a:0,d:0};
  const atk=a.atk*stg(us.stg.atk)*(us.st==="burn"?.8:1)*(who==="me"?1+.1*bf.a:1), def=b.def*stg(ts.stg.def)*(who==="foe"?1+.1*bf.d:1);
  const base=((2*U.lv/5+2)*m.p*atk/Math.max(1,def))/50+2; const stab=SPc(U).t.includes(m.t)?1.25:1; const tm=A.mult(m.t,SPc(Tg).t);
  return {d:Math.max(1,Math.round(base*stab*tm*(crit?1.4:1)*rnd(.88,1)*(m.e==="dream"&&ts.st==="sleep"?2:1))),tm} }
async function effect(e,U,Tg,us,ts,who,m){ const tw=who==="me"?"foe":"me";
  if(e==="burn"&&!ts.st){ ts.st="burn"; ts.sn=4; msg(`${nm(Tg)} bị bỏng!`) }
  else if(e==="stun"&&!ts.st){ ts.st="stun"; ts.sn=3; msg(`${nm(Tg)} bị tê liệt!`) }
  else if(e==="sleep"){ if(!ts.st&&Math.random()<(m?m.x:1)){ ts.st="sleep"; ts.sn=ri(1,2); msg(`${nm(Tg)} ngủ thiếp đi… zZ`) } else msg(`${nm(Tg)} không chịu ngủ!`) }
  else if(e==="atkDn"){ ts.stg.atk=Math.max(-2,ts.stg.atk-1); msg(`Công của ${nm(Tg)} giảm!`) }
  else if(e==="defDn"){ ts.stg.def=Math.max(-2,ts.stg.def-1); msg(`Thủ của ${nm(Tg)} giảm!`) }
  else if(e==="spdDn"){ ts.stg.spd=Math.max(-2,ts.stg.spd-1); msg(`Tốc độ của ${nm(Tg)} giảm!`) }
  else if(e==="atkUp"){ us.stg.atk=Math.min(2,us.stg.atk+1); msg(`Công của ${nm(U)} tăng!`); buffFx(who) }
  else if(e==="shield"){ us.sh=1; msg(`${nm(U)} dựng thế phòng thủ — đòn tới chỉ còn một nửa.`); buffFx(who) }
  else if(e==="heal"||e==="cure"){ const h=Math.round(mx(U)*(m?m.x:.35)); U.hp=Math.min(mx(U),U.hp+h); if(e==="cure"){ us.st=""; us.sn=0 } popNum(who,"+"+h,"heal"); SFX.heal(); msg(`${nm(U)} hồi ${h} máu${e==="cure"?" và hết mọi trạng thái xấu":""}.`); healFx(who) }
  paint(); await wait(600) }

/* ---------- túi đồ trong trận ---------- */
async function useItem(it,i){ const c=B.team[i]; if(!(B.bag[it]>0)) return; B.bag[it]--;
  if(it==="kusuri"){ const h=Math.round(mx(c)*.5); c.hp=Math.min(mx(c),c.hp+h); msg(`Dùng <b class="jp">薬</b>: ${nm(c)} hồi ${h} máu.`); if(i===B.me) popNum("me","+"+h,"heal") }
  else if(it==="mizu"){ c.hp=Math.round(mx(c)*.5); msg(`Dùng <b class="jp">湧き水</b>: ${nm(c)} tỉnh lại!`) }
  else if(it==="ame"){ const r=gainXP(c,need(c.lv)-(c.xp||0)); msg(`${nm(c)} ăn <b class="jp">飴</b>, lên Lv ${c.lv}!`); SFX.lvl(); if(r.evo&&!B.evo.includes(c)) B.evo.push(c); r.learned.forEach(x=>safe(()=>toast(`${SPc(c).k} học được ${MV[x].k}（${MV[x].r}）`))) }
  SFX.heal(); paint(); save(); await wait(700) }

/* ---------- ném bùa bắt ---------- */
function catchP(f,c,boss){ const S=SPc(f); const st=B.fs.st; let p=S.cr*(1-.66*f.hp/mx(f))*ITEM[c].m*(st==="sleep"?2:st==="stun"?1.5:st==="burn"?1.3:1)*(f.bm?.6:1);
  if(S.leg) p=Math.max(p,.05*ITEM[c].m*(1-.66*f.hp/mx(f))); return clamp(p,.03,.96) }
async function doCatch(c,ok){ const f=foe(); B.bag[c]--; save();
  const sc=$("#ltscene"); const t=document.createElement("div"); t.className="lt-charm "+c; t.innerHTML=`<span class="jp">縁</span>`; sc.appendChild(t);
  if(!ok){ await t.animate([{left:"22%",top:"78%",transform:"translate(-50%,-50%) rotate(0)"},{left:"60%",top:"6%",transform:"translate(-50%,-50%) rotate(400deg)"},{left:"96%",top:"20%",opacity:0,transform:"translate(-50%,-50%) rotate(700deg)"}],{duration:700,easing:"ease-out"}).finished.catch(()=>{}); t.remove(); msg(`Bùa bay trượt mất rồi…`); await wait(500); return }
  await t.animate([{left:"22%",top:"78%",transform:"translate(-50%,-50%) rotate(0) scale(.8)"},{left:"50%",top:"6%",transform:"translate(-50%,-50%) rotate(360deg) scale(1)"},{left:"74%",top:"30%",transform:"translate(-50%,-50%) rotate(720deg) scale(1.1)"}],{duration:650,easing:"ease-in-out"}).finished.catch(()=>{});
  const fe=el("foe"); flash("#fff"); await fe.animate([{transform:"none",filter:"none",opacity:1},{transform:"translateY(-6%) scale(.2)",filter:"brightness(3)",opacity:0}],{duration:420,fill:"forwards"}).finished.catch(()=>{});
  await t.animate([{top:"30%"},{top:"46%"}],{duration:300,easing:"cubic-bezier(.3,1.6,.6,1)",fill:"forwards"}).finished.catch(()=>{});
  const p=catchP(f,c); const s3=Math.cbrt(p); let k=0; while(k<3&&Math.random()<s3) k++;
  for(let i=0;i<Math.min(k,3);i++){ msg("."+".".repeat(i)); SFX.block(); await t.animate([{transform:"translate(-50%,-50%) rotate(0)"},{transform:"translate(-50%,-50%) rotate(-22deg)"},{transform:"translate(-50%,-50%) rotate(18deg)"},{transform:"translate(-50%,-50%) rotate(0)"}],{duration:520}).finished.catch(()=>{}); await wait(260) }
  if(k>=3){ t.classList.add("got"); SFX.win(); burst([74,46],"light",14); msg(`Kết bạn thành công với ${nm(f)}!`); await wait(900); t.remove(); caught(f); return "caught" }
  t.remove(); fe.animate([{transform:"scale(.2)",opacity:0,filter:"brightness(3)"},{transform:"none",opacity:1,filter:"none"}],{duration:380,fill:"forwards"}); SFX.bad();
  msg(k===2?"Suýt nữa thì được!":k===1?"Nó thoát ra rồi!":"Nó vùng ra ngay lập tức!"); await wait(700); return }
function caught(f){ const l=LS(); l.dex[f.sp]=2; if(f.sh) l.shd[f.sp]=1; l.cat++; delete f.bm; f.hp=Math.max(1,Math.min(f.hp,mx(f)));
  let where; if(B.kind==="run"){ const copy=JSON.parse(JSON.stringify(f)); copy.u+="k"; copy.hp=mx(copy); l.box.push(copy); if(B.team.length<6){ B.team.push(f); where="vào đội của lượt chơi này (và một bản sao đã vào kho của bạn)" } else where="vào kho của bạn" }
  else if(l.tm.length<6){ l.tm.push(f); where="vào đội" } else { l.box.push(f); where="vào kho (đội đã đủ 6)" }
  B.caughtMsg=where; save(); finish("caught") }

/* ---------- kinh nghiệm, tiến hoá ---------- */
async function giveXP(f){ const g=Math.max(4,Math.round(bst(f.sp)/4*f.lv/5*(B.kind==="wild"?1:1.4)*(f.bm?1.3:1))); const act=cur(); const out=[];
  B.team.forEach(c=>{ if(c.hp<=0) return; const x=c===act?g:Math.round(g/2); B.xp[c.u]=(B.xp[c.u]||0)+x; const r=gainXP(c,x); if(r.up) out.push([c,r]); if(r.evo&&!B.evo.includes(c)) B.evo.push(c) });
  msg(`${nm(act)} nhận ${g} kinh nghiệm.`); paint(); await wait(450);
  for(const [c,r] of out){ SFX.lvl(); msg(`${nm(c)} lên <b>Lv ${c.lv}</b>!${r.learned.length?` Học được ${r.learned.map(x=>`<b class="jp">${MV[x].k}</b>（${MV[x].r}）`).join(", ")}.`:""}`); paint(); await wait(800) }
  save() }
function evoScene(list,done){ const c=list.shift(); if(!c){ done(); return } const S=SPc(c); if(!S.nx||c.lv<S.ev){ evoScene(list,done); return }
  const from=c.sp, to=S.nx; const w=modal(`<div class="lt-evo"><p>Ơ kìa… <b class="jp">${A.SP[from].k}</b> đang phát sáng!</p><div class="lt-evst"><div class="a">${art(c)}</div><div class="b">${A.draw(to,{shiny:!!c.sh})}</div></div><div class="lt-evtx"></div></div>`,"evo"); const a=w.querySelector(".a"), b=w.querySelector(".b");
  SFX.skill(); let i=0; const steps=[520,440,360,300,240,200,170,140,120,110]; const tick=()=>{ if(i>=steps.length){ const r=evolve(c); save(); a.style.opacity=0; b.style.opacity=1; b.classList.remove("wh"); b.animate([{transform:"scale(1.3)",filter:"brightness(3)"},{transform:"none",filter:"none"}],{duration:600}); SFX.win();
      const N=A.SP[to]; w.querySelector(".lt-evtx").innerHTML=`<h3>${A.SP[from].k} đã tiến hoá thành <span class="jp">${N.k}</span>!</h3><p><b class="jp">${N.k}（${N.r}）</b>: ${H(N.vi)} ${sayBtn(N.r)}</p><p class="jp small">${H(N.jx)}</p><p class="small muted">${H(N.jv)}</p>${r&&r.learned.length?`<p class="small">Học được: ${r.learned.map(x=>`<b class="jp">${MV[x].k}</b>（${MV[x].r}）`).join(", ")}</p>`:""}<button type="button" class="v18-btn2 buy" data-v18="ltevok">Tuyệt quá!</button>`; V.say(N.r); return }
    const on=i%2===0; a.classList.add("wh"); b.classList.add("wh"); a.style.opacity=on?0:1; b.style.opacity=on?1:0; i++; setTimeout(tick,steps[i-1]) };
  setTimeout(tick,700); EVO_NEXT=()=>{ closeModal(); evoScene(list,done) } }
let EVO_NEXT=null; V.act("ltevok",()=>{ const f=EVO_NEXT; EVO_NEXT=null; if(f) f() });

/* ---------- kết thúc trận ---------- */
function finish(res){ const b=B; stopTimer(); const l=LS(); if(!b) return; b.busy=true;
  b.team.forEach(c=>{ delete c._st }); let coins=0, extra="";
  if(res==="win"||res==="caught"){ l.win++; coins=b.kind==="guard"?(b.again?25:40):b.kind==="run"?(b.bossWave?15:3):3+Math.floor(foe().lv/4) }
  if(res==="win"&&b.kind==="guard"&&!b.again){ l.bd[b.ai]=1; l.bag.ame+=2; l.bag.suzu+=1; extra=`<p class="lt-badgeWin"><span class="lt-bdg on big"><b class="jp">${AREA[b.ai].bd}</b></span> Nhận huy hiệu <b class="jp">${AREA[b.ai].bd}</b>, 2 <b class="jp">飴</b> kẹo chữ và 1 <b class="jp">鈴</b> bùa chuông!${b.ai<6?` Vùng <b class="jp">${AREA[b.ai+1].jp}</b> ${AREA[b.ai+1].n} đã mở.`:" Bạn đã là nhà vô địch của 言霊の森! Rồng 竜 giờ có thể xuất hiện ở Thác Rồng."}</p>` }
  if(coins){ const tb=safe(()=>window.V20TH.bonus(),1)||1; coins=Math.round(coins*tb); V.earn(coins,"linh thú") }
  if(b.kind==="run") return runAfter(res,coins);
  if(res==="lose"){ l.tm.forEach(c=>c.hp=mx(c)); extra=`<p>Cả đội đã kiệt sức và được đưa về suối nước nóng hồi phục. Ôn lại các từ sai rồi thử lại nhé!</p>` }
  save(); const f=foe(); const xp=b.team.filter(c=>b.xp[c.u]).map(c=>`${nm(c)} +${b.xp[c.u]} KN`).join(" · ");
  const wr=[...new Set(b.wrong)];
  const head=res==="caught"?`<div class="lt-got">${art(f,{mood:"happy"})}<h3>Đã kết bạn với <span class="jp">${SPc(f).k}</span>!</h3><p><b class="jp">${SPc(f).k}（${SPc(f).r}）</b>: ${H(SPc(f).vi)} ${sayBtn(SPc(f).r)}</p><p class="jp small">${H(SPc(f).jx)}</p><p class="small muted">${H(SPc(f).jv)}</p><p class="small">Đã đưa ${b.caughtMsg}.</p></div>`
    :res==="win"?`<h3>Thắng rồi!</h3>`:`<h3>Thua mất rồi…</h3>`;
  const body=`${head}${extra}<p class="small">${b.ok}/${b.n} câu đúng${coins?` · +${coins} xu`:""}${xp?`<br>${xp}`:""}</p>${wr.length?`<p class="small">Từ trả lời sai: ${wr.map(k=>`<span class="jp">${H(String(k).startsWith("g:")?"(ngữ pháp)":k)}</span>`).join("、")}</p><button type="button" class="v18-btn2" data-v18="ltrev">Đưa ${wr.length} từ sai vào ôn tập</button>`:""}<button type="button" class="v18-btn2 buy" data-v18="ltdone">Tiếp tục</button>`;
  DONE={wr,back:b.back}; const evo=b.evo.slice(); B=null;
  const showSum=()=>modal(`<div class="lt-sum">${body}</div>`,"sum"); if(evo.length) evoScene(evo,showSum); else showSum() }
let DONE=null;
V.act("ltrev",b=>{ if(!DONE) return; const n=V.addToReview(DONE.wr); b.disabled=true; b.textContent=n?`Đã thêm ${n} từ vào ôn tập`:"Các từ này đã có trong lịch ôn" });
V.act("ltdone",()=>{ closeModal(); const d=DONE; DONE=null; V.show(d&&d.back||"lt") });

/* ---------- hiệu ứng ---------- */
function el(who){ return $(who==="me"?"#ltme":"#ltfoe") }
const POS={me:[26,68],foe:[74,30]};
const PROJ={fire:'<svg viewBox="0 0 40 40"><path d="M20,2C24,12 34,14 30,26C28,34 12,36 10,26C8,18 16,14 20,2Z" fill="#ff6b3d"/><path d="M20,14C22,20 26,22 24,28C22,32 16,32 16,27C15,23 19,20 20,14Z" fill="#ffe066"/></svg>',
  water:'<svg viewBox="0 0 40 40"><path d="M20,3C26,14 32,20 32,27A12,12 0 0 1 8,27C8,20 14,14 20,3Z" fill="#5ab4ff" stroke="#fff" stroke-width="2"/></svg>',
  plant:'<svg viewBox="0 0 40 40"><path d="M6,34C6,14 22,4 36,4C36,20 24,34 6,34Z" fill="#4cbb5c" stroke="#fff" stroke-width="2"/><path d="M8,32L30,10" stroke="#2f7a3a" stroke-width="1.6"/></svg>',
  elec:'<svg viewBox="0 0 40 40"><path d="M23,2L8,22H18L14,38L32,16H22Z" fill="#ffe14d" stroke="#7b6cff" stroke-width="2"/></svg>',
  earth:'<svg viewBox="0 0 40 40"><path d="M6,24L12,8L28,6L36,20L28,34L12,34Z" fill="#b5793e" stroke="#6e4d3d" stroke-width="2"/></svg>',
  air:'<svg viewBox="0 0 40 40"><path d="M6,20C6,10 30,6 32,18C33,26 18,28 18,20C18,15 26,15 25,20" fill="none" stroke="#2fb8c9" stroke-width="4" stroke-linecap="round"/></svg>',
  light:'<svg viewBox="0 0 40 40"><path d="M20,2L24,16L38,20L24,24L20,38L16,24L2,20L16,16Z" fill="#ffd34a" stroke="#fff" stroke-width="2"/></svg>',
  shadow:'<svg viewBox="0 0 40 40"><path d="M26,4A16,16 0 1 0 36,28A13,13 0 1 1 26,4Z" fill="#8a5cc4" stroke="#e6d6ff" stroke-width="2"/></svg>',
  none:'<svg viewBox="0 0 40 40"><path d="M20,2L25,14L38,14L28,22L32,36L20,28L8,36L12,22L2,14L15,14Z" fill="#fff" stroke="#8d8a99" stroke-width="2"/></svg>'};
function fxL(){ return $("#ltfx") }
function popNum(who,txt,cls){ const L=fxL(); if(!L) return; const d=document.createElement("div"); d.className="lt-num "+(cls||""); d.textContent=txt; const [x,y]=POS[who]; d.style.left=x+rnd(-6,6)+"%"; d.style.top=y-8+"%"; L.appendChild(d); setTimeout(()=>d.remove(),1100) }
function flash(c){ const L=fxL(); if(!L) return; const d=document.createElement("div"); d.className="lt-flash"; d.style.background=c||"#fff"; L.appendChild(d); d.animate([{opacity:.85},{opacity:0}],{duration:380}).finished.then(()=>d.remove()).catch(()=>d.remove()) }
function burst(pos,t,n){ const L=fxL(); if(!L) return; const c=A.TY[t]?A.TY[t].c:"#fff"; n=n||9;
  const ring=document.createElement("div"); ring.className="lt-ring"; ring.style.cssText=`left:${pos[0]}%;top:${pos[1]}%;border-color:${c}`; L.appendChild(ring); ring.animate([{transform:"translate(-50%,-50%) scale(.2)",opacity:1},{transform:"translate(-50%,-50%) scale(2.2)",opacity:0}],{duration:480}).finished.then(()=>ring.remove()).catch(()=>ring.remove());
  for(let i=0;i<n;i++){ const p=document.createElement("i"); p.className="lt-pt"; p.style.cssText=`left:${pos[0]}%;top:${pos[1]}%;background:${c}`; L.appendChild(p); const a=Math.random()*Math.PI*2, r=rnd(30,80);
    p.animate([{transform:"translate(-50%,-50%) scale(1)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(.2)`,opacity:0}],{duration:rnd(380,620),easing:"ease-out"}).finished.then(()=>p.remove()).catch(()=>p.remove()) } }
async function atkFx(who,m){ const e=el(who); if(!e) return; const dir=who==="me"?1:-1;
  if(!m.p){ buffFx(who); await wait(300); return }
  if(m.t==="none"||m.p<=55&&m.t!=="elec"){ await e.animate([{transform:"none"},{transform:`translate(${28*dir}%,${-20*dir}%) scale(1.06)`},{transform:"none"}],{duration:380,easing:"ease-in-out"}).finished.catch(()=>{}); return }
  e.animate([{transform:"none"},{transform:`translate(${-6*dir}%,${3*dir}%) scale(1.04,.96)`},{transform:"none"}],{duration:260});
  const L=fxL(); const p=document.createElement("div"); p.className="lt-proj"; p.innerHTML=PROJ[m.t]||PROJ.none; L.appendChild(p); const [x0,y0]=POS[who], [x1,y1]=POS[who==="me"?"foe":"me"];
  const n=m.p>=80?3:1; for(let i=1;i<n;i++){ const q=p.cloneNode(true); L.appendChild(q); q.animate([{left:x0+"%",top:y0+"%",transform:"translate(-50%,-50%) scale(.5)"},{left:x1+rnd(-6,6)+"%",top:y1+rnd(-6,6)+"%",transform:"translate(-50%,-50%) scale(1.1) rotate(200deg)"}],{duration:420+i*90,easing:"ease-in"}).finished.then(()=>q.remove()).catch(()=>q.remove()) }
  await p.animate([{left:x0+"%",top:y0+"%",transform:"translate(-50%,-50%) scale(.5) rotate(0)"},{left:(x0+x1)/2+"%",top:Math.min(y0,y1)-10+"%",transform:"translate(-50%,-50%) scale(1) rotate(180deg)"},{left:x1+"%",top:y1+"%",transform:"translate(-50%,-50%) scale(1.25) rotate(360deg)"}],{duration:460,easing:"ease-in"}).finished.catch(()=>{}); p.remove() }
async function ultFx(who,m){ const L=fxL(); const e=el(who); const c=A.TY[m.t].c;
  const ban=document.createElement("div"); ban.className="lt-ult"; ban.style.setProperty("--c",c); ban.innerHTML=`<div class="jp">${m.k}</div><small>${m.r} · ${H(m.vi)}</small>`; L.appendChild(ban);
  ban.animate([{transform:"translateX(-60%) skewX(-12deg)",opacity:0},{transform:"translateX(0) skewX(-12deg)",opacity:1,offset:.2},{transform:"translateX(0) skewX(-12deg)",opacity:1,offset:.8},{transform:"translateX(60%) skewX(-12deg)",opacity:0}],{duration:1200}).finished.then(()=>ban.remove()).catch(()=>ban.remove());
  SFX.skill(); e&&e.animate([{filter:"none",transform:"none"},{filter:`drop-shadow(0 0 14px ${c}) brightness(1.4)`,transform:"scale(1.12)"},{filter:"none",transform:"none"}],{duration:900});
  await wait(700); const tgt=POS[who==="me"?"foe":"me"];
  for(let i=0;i<5;i++){ const p=document.createElement("div"); p.className="lt-proj big"; p.innerHTML=PROJ[m.t]||PROJ.none; L.appendChild(p); const sx=tgt[0]+rnd(-22,22);
    p.animate([{left:sx+"%",top:"-12%",transform:"translate(-50%,-50%) scale(.6) rotate(0)"},{left:tgt[0]+rnd(-6,6)+"%",top:tgt[1]+rnd(-4,6)+"%",transform:"translate(-50%,-50%) scale(1.3) rotate(300deg)"}],{duration:380+i*70,easing:"ease-in",delay:i*70}).finished.then(()=>{ p.remove(); burst(tgt,m.t,6) }).catch(()=>p.remove()) }
  await wait(760); flash(c) }
async function hitFx(who,tm,crit){ const e=el(who); if(!e) return; if(tm>1||crit){ flash(crit?"#fff":A.TY.fire.c+"55") }
  SFX[crit?"crit":"hit"](); burst(POS[who],"none",crit?12:6); const s=$("#ltscene"); if(crit&&s) s.animate([{transform:"none"},{transform:"translate(3px,-2px)"},{transform:"translate(-3px,2px)"},{transform:"none"}],{duration:260});
  await e.animate([{transform:"none",filter:"none"},{transform:"translateX(-7%) rotate(-4deg)",filter:"brightness(2.4) saturate(.3)"},{transform:"translateX(6%) rotate(3deg)",filter:"brightness(1.6)"},{transform:"none",filter:"none"}],{duration:360}).finished.catch(()=>{});
  const svg=e.querySelector("svg"); if(svg&&tm>=1){ const c=who==="me"?cur():foe(); if(c){ e.innerHTML=art(c,{mood:"hurt"}); setTimeout(()=>{ if(B&&e.isConnected&&c.hp>0) e.innerHTML=art(c) },520) } } }
async function missFx(who){ const t=el(who==="me"?"foe":"me"); SFX.bad(); popNum(who==="me"?"foe":"me","Trượt","miss"); if(t) await t.animate([{transform:"none"},{transform:"translateX(14%)"},{transform:"none"}],{duration:320}).finished.catch(()=>{}); await wait(300) }
function buffFx(who){ const e=el(who); if(!e) return; e.animate([{filter:"none"},{filter:"drop-shadow(0 0 12px #ffe066) brightness(1.3)"},{filter:"none"}],{duration:700}); burst(POS[who],"light",6) }
function healFx(who){ const e=el(who); if(!e) return; e.animate([{filter:"none"},{filter:"drop-shadow(0 0 14px #69db7c) brightness(1.25)"},{filter:"none"}],{duration:700}); burst(POS[who],"plant",8) }
async function faintFx(who){ const e=el(who); if(!e) return; const c=who==="me"?cur():foe(); if(c) e.innerHTML=art(c,{mood:"ko"}); SFX.hurt();
  await e.animate([{transform:"none",opacity:1},{transform:"translateY(18%) scale(.9,.7)",opacity:0}],{duration:600,fill:"forwards"}).finished.catch(()=>{}) }
async function leave(){ const e=el("me"); if(e) await e.animate([{transform:"none",opacity:1},{transform:"translateX(-30%) scale(.5)",opacity:0}],{duration:320,fill:"forwards"}).finished.catch(()=>{}) }
function appear(){ const e=el("me"); if(!e) return; e.dataset.u=""; paint(); e.style.opacity=1; e.animate([{transform:"scale(.3)",opacity:0,filter:"brightness(3)"},{transform:"none",opacity:1,filter:"none"}],{duration:420}) }
function appearFoe(){ const e=el("foe"); if(!e) return; e.style.opacity=1; e.getAnimations().forEach(a=>a.cancel()); e.animate([{transform:"translateX(40%)",opacity:0},{transform:"none",opacity:1}],{duration:420}) }

/* ================= VƯỢT VŨ MÔN (chạy theo lượt) ================= */
const cost=sp=>A.SP[sp].leg?8:clamp(Math.round((bst(sp)-160)/30)+1,1,7);
const RW=[ {k:"fuda",n:"3 お札 bùa giấy",w:20,f:r=>r.bag.fuda+=3}, {k:"suzu",n:"1 鈴 bùa chuông",w:12,f:r=>r.bag.suzu+=1}, {k:"kin",n:"1 金のお札 bùa vàng",w:4,f:r=>r.bag.kin+=1},
  {k:"kusuri",n:"2 薬 thuốc",w:16,f:r=>r.bag.kusuri+=2}, {k:"mizu",n:"1 湧き水 nước suối thiêng",w:8,f:r=>r.bag.mizu+=1}, {k:"heal",n:"♨ Hồi đầy máu cả đội",w:10,f:r=>r.tm.forEach(c=>c.hp=mx(c))},
  {k:"ame",n:"飴 Kẹo chữ: cả đội +1 cấp",w:8,f:r=>r.tm.forEach(c=>{ const x=gainXP(c,need(c.lv)-(c.xp||0)); if(x.evo) RUNEVO.push(c) })},
  {k:"atk",n:"力のお守り Bùa sức mạnh: cả đội +10% sát thương (cộng dồn)",w:8,f:r=>r.buff.a++}, {k:"def",n:"守りのお守り Bùa hộ thân: nhận ít hơn 10% sát thương (cộng dồn)",w:8,f:r=>r.buff.d++},
  {k:"coin",n:"+20 xu",w:6,f:()=>V.earn(20,"linh thú")}];
let RUNEVO=[];
function saveRun(){ const l=LS(); if(B&&B.kind==="run"&&l.run){ l.run.tm=B.team; l.run.bag=B.bag } save() }
let PICK=[];
V.screen("ltrun",function(m){ T("Vượt Vũ Môn"); const l=LS(); const r=l.run;
  if(r){ m.innerHTML=`<div class="v18-wrap lt-wrap"><div class="lt-hero">${bgArea(AREA[biome(r.w)].k,false)}<div class="lt-heroTx"><div class="jp lt-big">登竜門</div><b>Đợt ${r.w}/50 · ${AREA[biome(r.w)].n}</b><small>${r.w%10===0?"Đợt boss!":`Boss tiếp theo ở đợt ${Math.ceil(r.w/10)*10}`}</small></div></div>${teamStrip(r.tm)}
    <p class="small">Túi: ${["fuda","suzu","kin","kusuri","mizu"].map(k=>`<b class="jp">${ITEM[k].k}</b> ${r.bag[k]||0}`).join(" · ")} · Bùa sức mạnh ×${r.buff.a} · Bùa hộ thân ×${r.buff.d}</p>
    <div class="lt-acts"><button type="button" class="v18-btn2 buy" data-v18="ltwave">Vào đợt ${r.w}</button><button type="button" class="v18-btn2 ghost" data-v18="ltquit">Bỏ lượt chơi này</button></div></div>`; return }
  const cand=A.LIST.filter(sp=>l.dex[sp]===2); PICK=PICK.filter(sp=>cand.includes(sp)); const used=PICK.reduce((a,sp)=>a+cost(sp),0);
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3><span class="jp">登竜門（とうりゅうもん）</span> Vượt Vũ Môn</h3><p class="small">Chọn linh thú khởi đầu cho lượt chơi, tổng tối đa <b>10 điểm</b>. Con càng mạnh càng tốn điểm, và tất cả đều bắt đầu ở <b>Lv 5</b>. Cấp lên trong lượt chơi chỉ dùng cho lượt đó. Con bắt được thì vào sổ và kho của bạn mãi mãi. Kỷ lục: đợt <b>${l.bw||0}</b>.</p>
  <div class="lt-budget"><b>${used}</b>/10 điểm · ${PICK.length}/6 con</div>
  <div class="lt-pick">${cand.map(sp=>{ const on=PICK.includes(sp), c=cost(sp); const can=on||(used+c<=10&&PICK.length<6); return `<button type="button" class="lt-mini${on?" on":""}" data-v18="ltpk" data-sp="${sp}" ${can?"":"disabled"}>${A.draw(sp,{shiny:!!l.shd[sp]})}<small class="jp">${A.SP[sp].k}</small><em>${c} điểm</em></button>` }).join("")}</div>
  <button type="button" class="v18-btn2 buy" data-v18="ltgorun" ${PICK.length?"":"disabled"}>Bắt đầu với ${PICK.length} linh thú</button></div>` });
V.act("ltrun",()=>V.show("ltrun"));
V.act("ltpk",b=>{ const sp=b.dataset.sp; const i=PICK.indexOf(sp); if(i>=0) PICK.splice(i,1); else PICK.push(sp); SFX.card(); V.show("ltrun") });
V.act("ltgorun",()=>{ const l=LS(); if(!PICK.length) return; l.run={w:1,tm:PICK.map(sp=>{ const c=newMon(sp,5,{sh:!!l.shd[sp]}); return c }),bag:{fuda:5,suzu:1,kin:0,kusuri:2,mizu:1,ame:0},buff:{a:0,d:0}}; PICK=[]; save(); V.show("ltrun") });
V.act("ltquit",()=>{ if(!confirm("Bỏ lượt chơi này? Linh thú đã bắt vẫn ở trong kho.")) return; const l=LS(); l.run=null; save(); V.show("ltrun") });
const biome=w=>w>=50?6:Math.min(4,Math.floor((w-1)/10));
V.act("ltwave",()=>{ const l=LS(), r=l.run; if(!r) return; if(!r.tm.some(c=>c.hp>0)){ r.tm.forEach(c=>c.hp=Math.round(mx(c)*.5)) }
  const ai=biome(r.w), wl=4+Math.floor(r.w*.92); let foes, boss=false;
  if(r.w>=50){ foes=[newMon("ryuu",54,{bm:1.6,sh:shinyRoll()})]; boss=true }
  else if(r.w%10===0){ boss=true; const g=AREA[ai].g.tm; const [sp]=g[g.length-1]; foes=[newMon(evoFor(sp,wl+3),wl+3,{bm:1.6})] }
  else { let sp=wpick(AREA[ai].w); if(r.w>40&&l.stk>=15&&Math.random()<.05) sp="kirin"; const lv=wl+ri(-1,1); foes=[newMon(evoFor(sp,lv),lv,{sh:shinyRoll()})] }
  begin({kind:"run",ai,team:r.tm,foes,bag:r.bag,buff:r.buff,wave:r.w,bossWave:boss,back:"ltrun"}) });
function runAfter(res,coins){ const l=LS(), r=l.run; const b=B; B=null; if(!r){ V.show("ltrun"); return } r.tm=b.team; r.bag=b.bag;
  const wr=[...new Set(b.wrong)]; const evo=b.evo.slice();
  if(res==="lose"){ const w=r.w; l.bw=Math.max(l.bw||0,w-1); l.run=null; save(); DONE={wr,back:"ltrun"};
    const body=`<h3>Lượt chơi kết thúc ở đợt ${w}</h3><p>Kỷ lục của bạn: đợt <b>${l.bw}</b>. Linh thú đã bắt vẫn ở trong sổ và kho.</p><p class="small">${b.ok}/${b.n} câu đúng ở trận cuối.</p>${wr.length?`<button type="button" class="v18-btn2" data-v18="ltrev">Đưa ${wr.length} từ sai vào ôn tập</button>`:""}<button type="button" class="v18-btn2 buy" data-v18="ltdone">Về sảnh</button>`;
    modal(`<div class="lt-sum">${body}</div>`,"sum"); return }
  const was=r.w; l.bw=Math.max(l.bw||0,was);
  if(was>=50&&(res==="win"||res==="caught")){ l.run=null; l.bag.ame+=5; l.bag.kin+=1; save(); DONE={wr,back:"lt"}; const go=()=>modal(`<div class="lt-sum"><div class="lt-got">${A.draw("ryuu",{mood:"happy"})}<h3>Cá chép đã hoá rồng!</h3><p>Bạn đã vượt đủ 50 đợt của <b class="jp">登竜門</b>.${res==="caught"?" Rồng <b class=\"jp\">竜</b> đã thành bạn đồng hành của bạn!":""} Thưởng: 5 <b class="jp">飴</b> và 1 <b class="jp">金のお札</b>.</p><p class="jp small">この試験は医者になるための登竜門だ。</p><p class="small muted">Kỳ thi này là cửa ải để trở thành bác sĩ.</p></div><button type="button" class="v18-btn2 buy" data-v18="ltdone">Tuyệt vời!</button></div>`,"sum"); if(evo.length) evoScene(evo,go); else go(); return }
  r.w++; save(); const opts=[]; const pool=RW.slice(); while(opts.length<3&&pool.length){ const t=pool.reduce((a,x)=>a+x.w,0); let x=Math.random()*t; let k=0; for(;k<pool.length;k++){ x-=pool[k].w; if(x<=0) break } opts.push(pool.splice(Math.min(k,pool.length-1),1)[0]) }
  RWO=opts; DONE={wr,back:"ltrun"};
  const show=()=>modal(`<div class="lt-sum"><h3>${res==="caught"?`Đã bắt ${SPc(b.foes[b.fi]).k}!`:"Qua đợt "+was+"!"} ${coins?`<small>+${coins} xu</small>`:""}</h3>${res==="caught"?`<p class="small">${H(SPc(b.foes[b.fi]).k)}（${SPc(b.foes[b.fi]).r}）: ${H(SPc(b.foes[b.fi]).vi)} — đã đưa ${b.caughtMsg}.</p>`:""}<p>Chọn một phần thưởng:</p><div class="lt-rw">${opts.map((o,i)=>`<button type="button" class="lt-rwb" data-v18="ltrw" data-i="${i}">${H(o.n)}</button>`).join("")}</div>${wr.length?`<button type="button" class="v18-btn2" data-v18="ltrev">Đưa ${wr.length} từ sai vào ôn tập</button>`:""}</div>`,"sum");
  if(evo.length) evoScene(evo,show); else show() }
let RWO=[];
V.act("ltrw",b=>{ const l=LS(), r=l.run; const o=RWO[+b.dataset.i]; if(!r||!o) return; RUNEVO=[]; o.f(r); RWO=[]; save(); SFX.coin(); closeModal(); const ev=RUNEVO.slice(); RUNEVO=[]; if(ev.length) evoScene(ev,()=>{ closeModal(); V.show("ltrun") }); else V.show("ltrun") });

/* ================= ĐỘI & KHO ================= */
V.screen("ltteam",function(m){ T("Đội & kho"); const l=LS(); const card=(c,where,i)=>{ const S=SPc(c), r=clamp(c.hp/mx(c),0,1); return `<button type="button" class="lt-tc" data-v18="ltmon" data-w="${where}" data-i="${i}">${art(c,c.hp<=0?{mood:"ko"}:{})}<div><b>${nm(c)}</b> <small class="jp">${S.r}</small><span>Lv ${c.lv} · ${tyBadges(c.sp,10)}</span><i class="lt-hpb${hpCls(r)}"><b style="width:${Math.round(r*100)}%"></b></i><i class="lt-xpb"><b style="width:${Math.round(100*(c.xp||0)/need(c.lv))}%"></b></i></div></button>` };
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3>Đội <small>${l.tm.length}/6 · con đầu tiên ra trận trước</small></h3><div class="lt-team">${l.tm.map((c,i)=>card(c,"tm",i)).join("")}</div>
  <h3>Kho <small>${l.box.length} con</small></h3>${l.box.length?`<div class="lt-team">${l.box.map((c,i)=>card(c,"box",i)).join("")}</div>`:`<p class="small muted">Khi đội đủ 6 con, linh thú mới bắt sẽ vào kho.</p>`}
  <p class="small muted">Túi: ${Object.keys(ITEM).map(k=>`<b class="jp">${ITEM[k].k}</b> ${l.bag[k]||0}`).join(" · ")}</p></div>` });
V.act("ltmon",b=>monDetail(b.dataset.w,+b.dataset.i));
function monDetail(w,i){ const l=LS(); const c=l[w][i]; if(!c) return; const S=SPc(c), st=stat(c), P=PE[c.pe]||PE.majime;
  const nxt=S.nx?`Tiến hoá thành <b class="jp">${A.SP[S.nx].k}</b> ở Lv ${S.ev}${c.lv>=S.ev?" (đã đủ cấp)":""}.`:"Dạng cuối.";
  modal(`<div class="lt-det"><div class="lt-detA">${art(c)}<div class="jp lt-nm">${S.k}<small>${S.r}</small></div><div>${tyBadges(c.sp)}</div></div><div class="lt-detB">
    <p><b class="jp">${S.k}（${S.r}）</b>: ${H(S.vi)} ${sayBtn(S.r)}</p><p class="small">Lv ${c.lv} · KN ${c.xp||0}/${need(c.lv)} · Tính cách <b class="jp">${P.k}</b>（${P.r}）${H(P.n)}</p>
    <div class="lt-statg"><span>Máu <b>${Math.max(0,c.hp)}/${st.hp}</b></span><span>Công <b>${st.atk}</b></span><span>Thủ <b>${st.def}</b></span><span>Tốc <b>${st.spd}</b></span></div><p class="small">${nxt}</p>
    <h4>Chiêu đang dùng <small>(bấm chiêu đã học bên dưới để thay)</small></h4><div class="lt-mvl">${c.mv.map((id,j)=>mvChip(id,`data-v18="ltmvsel" data-w="${w}" data-i="${i}" data-j="${j}"`,SWAP&&SWAP.j===j&&SWAP.c===c.u)).join("")}</div>
    ${(c.kn||[]).length?`<h4>Chiêu đã học</h4><div class="lt-mvl">${c.kn.map((id,j)=>mvChip(id,`data-v18="ltmvkn" data-w="${w}" data-i="${i}" data-j="${j}"`)).join("")}</div>`:""}
    <div class="lt-acts">${w==="tm"&&i>0?`<button type="button" class="v18-btn2" data-v18="ltlead" data-i="${i}">Đưa lên đầu</button>`:""}${w==="tm"&&l.tm.length>1?`<button type="button" class="v18-btn2" data-v18="ltmove" data-w="tm" data-i="${i}">Cất vào kho</button>`:""}${w==="box"&&l.tm.length<6?`<button type="button" class="v18-btn2" data-v18="ltmove" data-w="box" data-i="${i}">Đưa vào đội</button>`:""}
    <button type="button" class="v18-btn2" data-v18="ltcandy" data-w="${w}" data-i="${i}" ${l.bag.ame>0?"":"disabled"}>Cho ăn <span class="jp">飴</span> (${l.bag.ame})</button>${S.nx&&c.lv>=S.ev?`<button type="button" class="v18-btn2 buy" data-v18="ltevonow" data-w="${w}" data-i="${i}">Tiến hoá ngay</button>`:""}
    ${l.tm.length+l.box.length>1?`<button type="button" class="v18-btn2 ghost" data-v18="ltfree" data-w="${w}" data-i="${i}">Thả về rừng</button>`:""}</div>
    <p class="jp small">${H(S.jx)}</p><p class="small muted">${H(S.jv)}</p></div></div>`,"det") }
function mvChip(id,attr,on){ const m=MV[id]; return `<button type="button" class="lt-mvc${on?" on":""}" style="--c:${A.TY[m.t].c}" ${attr}><b class="jp">${m.k}</b><small class="jp">${m.r}</small><span>${H(m.vi)} · ${A.TY[m.t].k} ${m.p?m.p:effTxt(m)}</span></button>` }
let SWAP=null;
V.act("ltmvsel",b=>{ const l=LS(); const c=l[b.dataset.w][+b.dataset.i]; SWAP={c:c.u,j:+b.dataset.j}; monDetail(b.dataset.w,+b.dataset.i) });
V.act("ltmvkn",b=>{ const l=LS(); const w=b.dataset.w, i=+b.dataset.i; const c=l[w][i]; const j=+b.dataset.j; const slot=SWAP&&SWAP.c===c.u?SWAP.j:(c.mv.length<4?c.mv.length:c.mv.length-1);
  const nw=c.kn[j]; if(slot<c.mv.length){ const old=c.mv[slot]; c.mv[slot]=nw; c.kn[j]=old } else { c.mv.push(nw); c.kn.splice(j,1) } SWAP=null; save(); SFX.card(); monDetail(w,i) });
V.act("ltlead",b=>{ const l=LS(); const i=+b.dataset.i; const c=l.tm.splice(i,1)[0]; l.tm.unshift(c); save(); closeModal(); V.show("ltteam") });
V.act("ltmove",b=>{ const l=LS(); const w=b.dataset.w, i=+b.dataset.i; if(w==="tm"){ if(l.tm.length<=1) return; l.box.push(l.tm.splice(i,1)[0]) } else { if(l.tm.length>=6) return; l.tm.push(l.box.splice(i,1)[0]) } save(); closeModal(); V.show("ltteam") });
V.act("ltcandy",b=>{ const l=LS(); if(l.bag.ame<=0) return; const w=b.dataset.w, i=+b.dataset.i; const c=l[w][i]; l.bag.ame--; const r=gainXP(c,need(c.lv)-(c.xp||0)); SFX.lvl(); save(); r.learned.forEach(x=>safe(()=>toast(`${SPc(c).k} học được ${MV[x].k}（${MV[x].r}）`)));
  if(r.evo) evoScene([c],()=>{ closeModal(); V.show("ltteam") }); else monDetail(w,i) });
V.act("ltevonow",b=>{ const l=LS(); const c=l[b.dataset.w][+b.dataset.i]; evoScene([c],()=>{ closeModal(); V.show("ltteam") }) });
V.act("ltfree",b=>{ const l=LS(); const w=b.dataset.w, i=+b.dataset.i; const c=l[w][i]; if(!confirm(`Thả ${SPc(c).k} về rừng? Không lấy lại được.`)) return; l[w].splice(i,1); if(!l.tm.length&&l.box.length) l.tm.push(l.box.shift()); save(); closeModal(); V.show("ltteam") });

/* ================= SỔ LINH THÚ ================= */
V.screen("ltdex",function(m){ T("Sổ linh thú"); const l=LS(); const caught=A.LIST.filter(id=>l.dex[id]===2).length;
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3><span class="jp">図鑑（ずかん）</span> Sổ linh thú <small>đã bắt ${caught}/${A.LIST.length} · màu hiếm ${Object.keys(l.shd).length}</small></h3><p class="small muted">Mỗi linh thú là một từ. Bấm vào con đã gặp để nghe cách đọc, xem nghĩa và câu ví dụ.</p>
  <div class="lt-dex">${A.LIST.map((id,i)=>{ const d=l.dex[id]||0, S=A.SP[id]; return `<button type="button" class="lt-mini${d?"":" un"}" data-v18="ltdexd" data-sp="${id}" ${d?"":"disabled"}><em class="no">${String(i+1).padStart(3,"0")}</em>${d?A.draw(id,{shiny:!!l.shd[id]}):A.sil(id)}<small class="jp">${d?S.k:"？？？"}</small>${d===2?'<i class="lt-caught"></i>':""}</button>` }).join("")}</div></div>` });
V.act("ltdexd",b=>{ const sp=b.dataset.sp, S=A.SP[sp], l=LS(); if(!l.dex[sp]) return; const where=AREA.filter(a=>a.w[sp]||(a.nt||{})[sp]).map(a=>`<span class="jp">${a.jp}</span> ${a.n}${!a.w[sp]?" (đêm)":""}`).join(", ")||(sp==="kirin"?"Trên mây, khi chuỗi đúng ≥ 15":sp==="ryuu"?"Thác Rồng sau khi thắng trưởng lão; đợt 50 Vượt Vũ Môn":"Tiến hoá từ dạng trước");
  const chain=[]; let s=sp; while(A.SP[s].pv) s=A.SP[s].pv; for(let k=0;k<3&&s;k++){ chain.push(s); s=A.SP[s].nx }
  modal(`<div class="lt-det"><div class="lt-detA">${A.draw(sp,{shiny:!!l.shd[sp]})}<div class="jp lt-nm">${S.k}<small>${S.r}</small></div><div>${tyBadges(sp)}</div>${l.dex[sp]===2?'<p class="small">✔ Đã bắt</p>':'<p class="small muted">Mới gặp, chưa bắt</p>'}</div><div class="lt-detB">
   <p><b class="jp">${S.k}（${S.r}）</b>: ${H(S.vi)} ${sayBtn(S.r)}</p><p>${H(S.d)}</p><p class="jp">${H(S.jx)} ${sayBtn(S.jx)}</p><p class="small muted">${H(S.jv)}</p>
   <p class="small">Gặp ở: ${where}</p>${chain.length>1?`<div class="lt-chain">${chain.map(x=>`<span>${l.dex[x]?A.draw(x):A.sil(x)}<small class="jp">${l.dex[x]?A.SP[x].k:"？"}</small>${A.SP[x].ev&&A.SP[x].nx?`<em>Lv ${A.SP[x].ev}</em>`:""}</span>`).join("<b>›</b>")}</div>`:""}
   <p class="small">Chỉ số gốc: Máu ${S.b[0]} · Công ${S.b[1]} · Thủ ${S.b[2]} · Tốc ${S.b[3]}</p></div></div>`,"det") });

/* ================= CỬA HÀNG & HƯỚNG DẪN ================= */
V.screen("ltshop",function(m){ T("Cửa hàng"); const l=LS();
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3><span class="jp">お店（おみせ）</span> Cửa hàng <small>dùng xu của sổ</small></h3><div class="lt-shop">${["fuda","suzu","kin","kusuri","mizu"].map(k=>{ const I=ITEM[k]; return `<div class="lt-shi"><b class="jp">${I.k}</b><small class="jp">${I.r}</small><span>${H(I.n)}</span><p class="small muted">${H(I.d)}</p><span>Đang có: ${l.bag[k]||0}</span><button type="button" class="v18-btn2 buy" data-v18="ltbuy" data-k="${k}" ${V.coins()>=I.p?"":"disabled"}>Mua · ${I.p} xu</button></div>` }).join("")}</div>
  <p class="small muted"><b class="jp">飴</b> kẹo chữ không bán: nhận 2 viên mỗi ngày khi xong nhiệm vụ học trong sổ, và khi thắng người giữ đền.</p></div>` });
V.act("ltbuy",b=>{ const k=b.dataset.k, I=ITEM[k]; if(!V.spend(I.p)) return safe(()=>toast("Chưa đủ xu — làm bài trong sổ để kiếm thêm")); LS().bag[k]++; save(); V.show("ltshop") });
V.screen("lthelp",function(m){ T("Cách chơi"); const ts=Object.keys(A.TY).filter(t=>t!=="none");
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3>Cách chơi</h3><ul class="lt-help">
  <li><b>Ra đòn = trả lời câu hỏi.</b> Chọn chiêu xong sẽ hiện một câu tiếng Nhật. Đúng thì đòn trúng, đúng trong 35% thời gian đầu thì <b>chí mạng ×1.4</b>, sai thì trượt và bạn thấy ngay đáp án.</li>
  <li><b>Chiêu càng mạnh, câu càng khó.</b> Chiêu sức ≤ 50 hỏi câu dễ (nghĩa, từ). Chiêu 55–80 hỏi câu vừa (cách đọc, nghe). Chiêu ≥ 85 hỏi câu khó (điền từ, trợ từ, ngữ pháp).</li>
  <li><b>Xem ý định của đối thủ.</b> Dòng "Sắp dùng" cho biết chiêu tiếp theo của nó. Thấy ×2 thì nên đổi sang linh thú chịu được hệ đó.</li>
  <li><b>Bắt linh thú:</b> đánh cho yếu, ru ngủ hoặc làm tê, rồi ném bùa và trả lời đúng một câu vừa. Bùa chuông và bùa vàng dễ bắt hơn.</li>
  <li><b>Bị ngủ hay bị tê?</b> Linh thú của bạn vẫn ra đòn được nếu bạn trả lời đúng, và trả lời đúng sẽ đánh thức nó.</li>
  <li><b>Lên cấp → học chiêu mới → tiến hoá.</b> Chuỗi 3 dạng tiến hoá ở Lv 12 và 26, chuỗi 2 dạng ở Lv 18. Chiêu đặc trưng của dạng cuối có hoạt cảnh tuyệt chiêu riêng.</li>
  <li><b>Màu hiếm ✦:</b> trung bình 1/80. Chuỗi trả lời đúng càng dài, cơ hội càng cao (tối đa gấp 4 lần).</li>
  <li><b>Từ trả lời sai</b> được ghi lại. Cuối trận bấm "Đưa vào ôn tập" để chúng quay lại trong lịch ôn của sổ.</li></ul>
  <h3>Bảng hệ <small>hàng = hệ của chiêu, cột = hệ của linh thú bị đánh</small></h3><div class="lt-chart"><table><tr><th></th>${ts.map(t=>`<th>${A.badge(t,11)}</th>`).join("")}</tr>${ts.map(a=>`<tr><th>${A.badge(a,11)}</th>${ts.map(d=>{ const v=A.mult(a,[d]); return `<td class="${v>1?"up":v<1?"dn":""}">${v>1?"×2":v<1?"½":""}</td>` }).join("")}</tr>`).join("")}</table></div>
  <p class="small muted">Linh thú hai hệ thì nhân cả hai: chiêu ×2 vào cả hai hệ thành ×4. Chiêu cùng hệ với linh thú dùng nó mạnh thêm 25%.</p></div>` });


/* ================= LÀNG LINH THÚ 里（さと）— linh thú trong kho làm việc ================= */
const STN=[{k:"hatake",jp:"畑",r:"はたけ",n:"Ruộng",t:["plant","earth"],out:"kusuri",per:1,d:"Hệ 草 / 土 trồng thảo dược → 薬 thuốc",c:"#5FA85A"},
  {k:"ido",jp:"井戸",r:"いど",n:"Giếng",t:["water"],out:"mizu",per:.5,d:"Hệ 水 múc nước → 湧き水 nước suối thiêng (2 phần ra 1 chai)",c:"#3D9BFF"},
  {k:"koubou",jp:"工房",r:"こうぼう",n:"Xưởng",t:["fire","elec"],out:"fuda",per:1,d:"Hệ 火 / 雷 viết bùa → お札, thỉnh thoảng ra 鈴",c:"#E8590C"},
  {k:"mihari",jp:"見張り台",r:"みはりだい",n:"Chòi canh",t:["air","light","shadow"],out:"coin",per:6,d:"Hệ 風 / 光 / 影 đi tuần nhặt xu (mỗi phần 6 xu)",c:"#7B6CFF"}];
const CAP=12;
const rate=c=>.5+c.lv/20;
function vilTick(){ const l=LS(), v=l.vil; if(!v.a) v.a={}; if(!v.acc) v.acc={}; const now=Date.now(); if(!v.t){ v.t=now; return }
  const ids=new Set(l.box.map(c=>c.u)); Object.keys(v.a).forEach(u=>{ if(!ids.has(u)) delete v.a[u] });
  let h=Math.min(12,(now-v.t)/3.6e6)+(v.bo||0)/60; v.bo=0; v.t=now; if(h<=0) return;
  STN.forEach(st=>{ const ws=l.box.filter(c=>v.a[c.u]===st.k); const r=ws.reduce((a,c)=>a+rate(c),0); v.acc[st.k]=Math.min(CAP,(v.acc[st.k]||0)+r*h) }) }
function vilReady(){ const v=LS().vil; return STN.some(st=>(v.acc&&v.acc[st.k]||0)>=1) }
V.screen("ltvil",function(m){ T("Làng linh thú"); vilTick(); save(); const l=LS(), v=l.vil;
  m.innerHTML=`<div class="v18-wrap lt-wrap"><h3><span class="jp">里（さと）</span> Làng linh thú</h3><p class="small muted">Linh thú trong <b>kho</b> được giao việc theo hệ. Đồ làm ra tự tích theo thời gian thật (tối đa ${CAP} phần mỗi chỗ, khoảng nửa ngày). Mỗi câu trả lời đúng khi học trong sổ cho cả làng thêm 3 phút làm việc${v.bo?` · đang dồn <b>${Math.round(v.bo)} phút</b>`:""}.</p>
  <div class="lt-vil">${STN.map(st=>{ const ws=l.box.filter(c=>v.a[c.u]===st.k); const acc=v.acc[st.k]||0; const r=ws.reduce((a,c)=>a+rate(c),0);
    return `<div class="lt-stn" style="--c:${st.c}"><div class="lt-stnh"><b class="jp">${st.jp}</b><small class="jp">${st.r}</small><span>${st.n}</span></div><p class="small">${st.d}</p>
      <div class="lt-wk">${ws.map(c=>`<button type="button" class="lt-wkm" data-v18="ltunwork" data-u="${c.u}" title="Cho nghỉ">${art(c)}<small>Lv ${c.lv}</small></button>`).join("")}${ws.length<3?`<button type="button" class="lt-wkm add" data-v18="ltwork" data-k="${st.k}">＋<small>giao việc</small></button>`:""}</div>
      <div class="lt-hpb big"><b style="width:${Math.round(100*acc/CAP)}%;background:${st.c}"></b></div><div class="small">${acc.toFixed(1)}/${CAP} phần · ${r?`${r.toFixed(1)} phần/giờ`:"chưa có ai làm"}</div>
      <button type="button" class="v18-btn2 buy" data-v18="lthv" data-k="${st.k}" ${acc>=1?"":"disabled"}>Thu hoạch ${Math.floor(acc*(st.out==="mizu"?.5:1)*(st.out==="coin"?6:1))||""} ${st.out==="coin"?"xu":ITEM[st.out].k}</button></div>` }).join("")}</div>
  ${l.box.length?"":`<p class="lt-warn">Kho đang trống. Khi đội đủ 6 con, linh thú mới bắt sẽ vào kho, hoặc bạn tự cất bớt ở màn Đội & kho, rồi quay lại giao việc.</p>`}</div>` });
V.screen("ltvilBack",()=>V.show("lt"));
V.act("ltwork",b=>{ const l=LS(), st=STN.find(x=>x.k===b.dataset.k); const ok=l.box.filter(c=>!l.vil.a[c.u]&&SPc(c).t.some(t=>st.t.includes(t)));
  modal(`<h3>Giao việc ở <span class="jp">${st.jp}</span> ${st.n}</h3><p class="small muted">Chỉ linh thú hệ ${st.t.map(t=>A.TY[t].k).join(" / ")} đang ở kho làm được việc này. Cấp càng cao làm càng nhanh.</p>${ok.length?`<div class="lt-swl">${ok.map(c=>`<button type="button" class="lt-swb" data-v18="ltdowork" data-u="${c.u}" data-k="${st.k}">${art(c)}<b>${nm(c)} Lv ${c.lv}</b><small>${tyBadges(c.sp,9)}</small><small>${rate(c).toFixed(2)} phần/giờ</small></button>`).join("")}</div>`:`<p>Chưa có linh thú hợp hệ trong kho.</p>`}`) });
V.act("ltdowork",b=>{ vilTick(); const l=LS(); l.vil.a[b.dataset.u]=b.dataset.k; save(); closeModal(); SFX.card(); V.show("ltvil") });
V.act("ltunwork",b=>{ vilTick(); const l=LS(); delete l.vil.a[b.dataset.u]; save(); V.show("ltvil") });
V.act("lthv",b=>{ vilTick(); const l=LS(), st=STN.find(x=>x.k===b.dataset.k); const acc=l.vil.acc[st.k]||0; const n=Math.floor(acc); if(n<1) return;
  let got; if(st.out==="coin"){ const x=n*st.per; V.earn(x,"làng linh thú"); got=`${x} xu` } else if(st.out==="mizu"){ const x=Math.floor(n*st.per); if(x<1) return; l.bag.mizu+=x; l.vil.acc[st.k]=acc-x/st.per; got=`${x} 湧き水`; save(); SFX.coin(); safe(()=>toast("Thu hoạch: "+got)); return V.show("ltvil") }
  else { l.bag[st.out]+=n; got=`${n} ${ITEM[st.out].k}`; if(st.out==="fuda"){ const s2=[...Array(n)].filter(()=>Math.random()<.12).length; if(s2){ l.bag.suzu+=s2; got+=` + ${s2} 鈴` } } }
  l.vil.acc[st.k]=acc-n; save(); SFX.coin(); safe(()=>toast("Thu hoạch: "+got)); V.show("ltvil") });
safe(()=>{ const _oa=V13.onAnswer; if(typeof _oa!=="function") return; V13.onAnswer=function(fb){ const r=_oa.apply(this,arguments); try{ const ov=$("#v18"); if(fb&&fb.ok&&!(ov&&!ov.hidden)){ const l=LS(); if(l.st){ l.vil.bo=Math.min(240,(l.vil.bo||0)+3) } } }catch(e){} return r } });

/* ================= gắn vào sảnh trò chơi và trang Hôm nay ================= */
function hubCard(){ const l=LS(); const caught=A.LIST.filter(id=>l.dex[id]===2).length; const lead=l.tm[0];
  return `<button type="button" class="v18-gcard lt-gcard" data-v18="ltopen"><div class="v18-gart lt-gart">${bgArea("satoyama",false)}<div class="lt-gmons">${A.draw(lead?lead.sp:"futaba",{shiny:lead&&!!lead.sh})}${A.draw(lead?"komainu":"hinoko")}${A.draw(lead?"kasa":"shizuku")}</div></div>
    <div class="v18-gtx"><div class="jp v18-gjp">言霊の森</div><h3>Rừng Linh thú (bắt & nuôi linh thú)</h3><p>34 linh thú tự thiết kế, tên mỗi con là một từ tiếng Nhật. Trả lời đúng để ra đòn, ném bùa để bắt, nuôi lên cấp cho tiến hoá, thắng người giữ đền. Có thêm chế độ Vượt Vũ Môn 50 đợt.</p>
    <div class="v18-gst">${l.st?`Sổ linh thú ${caught}/${A.LIST.length} · ${Object.keys(l.bd).length}/7 huy hiệu · kỷ lục đợt ${l.bw||0}`:"Chưa bắt đầu · chọn bạn đồng hành đầu tiên"}</div></div></button>` }
V.act("ltopen",()=>V.show("lt"));
function inject(){ const g=$("#v18main .v18-games"); if(g&&!$(".lt-gcard",g)){ g.insertAdjacentHTML("beforeend",hubCard()) }
  const pr=$(".v18-promo:not(.lt-promo)"); if(pr&&!$(".lt-promo")) pr.insertAdjacentHTML("beforebegin",promoHTML()) }
safe(()=>{ new MutationObserver(()=>safe(inject)).observe(document.body,{childList:true,subtree:true}) });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-v18open]"); if(!b||b.dataset.v18open!=="lt") return; setTimeout(()=>safe(()=>V.show("lt")),0) });
function promoHTML(){ const l=LS(); const caught=A.LIST.filter(id=>l.dex[id]===2).length; const lead=l.tm[0];
  const trio=lead?[lead.sp,(l.tm[1]||{}).sp||"komainu",(l.tm[2]||{}).sp||"kasa"]:["futaba","hinoko","shizuku"];
  return `<section class="sheet v18-promo lt-promo"><div class="v18-pra">${bgArea("satoyama",isNight())}<div class="lt-gmons">${trio.map((sp,i)=>A.draw(sp,{shiny:i===0&&lead&&!!lead.sh})).join("")}</div></div>
  <div class="v18-prt"><div class="eyebrow">Mới · v20 · trò chơi thứ ba</div><h3 style="margin:2px 0 6px">🌸 Rừng Linh thú <span class="jp">言霊の森</span></h3>
  <p class="small muted" style="margin:0 0 8px">Bắt và nuôi 34 linh thú, tên mỗi con là một từ tiếng Nhật. Mỗi đòn đánh, mỗi lần ném bùa là một câu hỏi; lên cấp thì tiến hoá. Có Hành trình 7 vùng, Vượt Vũ Môn 50 đợt và Làng linh thú.</p>
  <div class="small lt-pstat">${l.st?`<span>Sổ linh thú <b>${caught}/${A.LIST.length}</b></span><span>Huy hiệu <b>${Object.keys(l.bd).length}/7</b></span><span>Kỷ lục Vượt Vũ Môn <b>đợt ${l.bw||0}</b></span>`:`<span>Chưa bắt đầu: vào để chọn bạn đồng hành đầu tiên.</span>`}</div>
  <div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-v18open="lt">🌸 Vào Rừng Linh thú</button></div></div></section>` }
const _render=window.render;
if(typeof _render==="function") window.render=function(){ const r=_render.apply(this,arguments); safe(()=>{ const pr=$("#main .v18-promo:not(.lt-promo)"); if(pr&&!$("#main .lt-promo")) pr.insertAdjacentHTML("beforebegin",promoHTML()) }); safe(()=>{ if(typeof view!=="undefined"&&view==="today"){ const t=$("#main .v18-today"); if(t&&!$("[data-v18open='lt']",t)){ const l=LS(); t.insertAdjacentHTML("beforeend",`<button type="button" data-v18open="lt"><span>🌸</span><b>Rừng Linh thú</b><small>${l.st?`sổ ${A.LIST.filter(id=>l.dex[id]===2).length}/${A.LIST.length}`:"bắt & nuôi linh thú"}</small></button>`) } } }); return r };
window.LTGAME={LS,MV,AREA,newMon,stat,gainXP,evolve,begin,cost,bt:()=>B};
})();
