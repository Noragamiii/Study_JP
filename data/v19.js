/* Sổ luyện N3 — v19
   1. Điện thoại: khi đang chơi Pikachu / Candy / Kanji rơi thì ẩn nhân vật, bong bóng và hàng tab phụ,
      khung Kanji rơi tự co theo chiều cao màn hình để 4 đáp án luôn nằm trên thanh điều hướng.
   2. Trang Hôm nay: thẻ mốc mở N1 (cùng kiểu thẻ N2).
   (Cân bằng độ khó Phiêu lưu sửa trực tiếp trong data/v18.js.) */
(function(){
"use strict";
const $=(s,r)=>(r||document).querySelector(s); const safe=(f,d)=>{try{const v=f();return v==null?d:v}catch(e){return d}};
const root=document.documentElement; let was=false;
function sync(){ const on=!!$("#main .gmplay"); if(on!==was){ was=on; root.classList.toggle("m19-play",on); if(on) safe(()=>window.scrollTo({top:0})) } }
const main=$("#main"); if(main) new MutationObserver(sync).observe(main,{childList:true,subtree:true}); sync();
function n1Card(){
  if(typeof view==="undefined"||view!=="today") return; const m=$("#main"); if(!m||$(".m19-n1",m)) return;
  if(safe(()=>S.m17&&S.m17.n1,false)) return;
  const n2=safe(()=>V13N2.open(),false); const L=safe(()=>levelStats(2),{known:0,total:0}); const pct=L.total?Math.round(100*L.known/L.total):0; const prog=Math.min(100,Math.round(pct/60*100));
  const sec=document.createElement("section"); sec.className="sheet m19-n1";
  sec.innerHTML=`<div class="tag">N1</div><div style="min-width:0;flex:1"><b>🔒 Chặng sau nữa: N1</b><div class="small muted">${n2?`N1 mở khi bạn thuộc 60% từ N2. Hiện thuộc ${pct}% (${L.known}/${L.total} từ).`:`N1 xếp sau N2: mở N2 trước (sẵn sàng N3 đạt 75%), rồi thuộc 60% từ N2.`}</div><div class="bar"><i style="width:${prog}%"></i></div><div class="small muted">Tiến tới mốc mở N1: <b>${prog}%</b> · <button type="button" class="btn ghost small" data-m17="method">Xem đường dài N3 → N1</button></div></div>`;
  const a=$(".v13-n2card",m); if(a) a.after(sec); else { const b=$(".m17-today",m); if(b) b.after(sec) } }
/* v19c: chưa ôn xong từ đến hạn thì nhắc ôn trước khi vào game (mỗi ngày nhắc một lần) */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-v18open]"); if(!b||b.dataset.m19go) return;
  const due=safe(()=>vocabToday().due.length,0); const key="so-luyen-n3-m19-skip"; if(!due||safe(()=>localStorage.getItem(key)===String(TODAY),false)) return;
  e.preventDefault(); e.stopPropagation();
  const body=kxModal(`<div class="v13-pop"><div class="eyebrow">Ôn trước, chơi sau</div><h2>Hôm nay còn ${due} từ đến hạn ôn</h2><p>Ôn xong rồi chơi thì game sẽ ưu tiên đúng những từ bạn vừa ôn, và bạn có thêm ⚡ dự trữ mang vào trận. Mất khoảng ${Math.max(2,Math.round(due/6))} phút.</p><div class="row"><button class="btn primary" data-m19="rev">Ôn ${due} từ trước</button><button class="btn ghost" data-m19="play">Vẫn chơi ngay</button></div></div>`,"v13-dlg");
  body.addEventListener("click",ev=>{ const x=ev.target.closest("[data-m19]"); if(!x) return; safe(()=>kxClose());
    if(x.dataset.m19==="rev") return safe(()=>vsStart());
    safe(()=>localStorage.setItem(key,String(TODAY))); b.dataset.m19go="1"; b.click(); delete b.dataset.m19go }) },true);
const _r=window.render; if(typeof _r==="function") window.render=function(){ const out=_r.apply(this,arguments); safe(()=>n1Card()); safe(()=>sync()); return out };
safe(()=>n1Card());
})();
