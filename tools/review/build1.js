const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const WK = "/home/user/bioscience/weeks";
const OUT = "/home/user/bioscience/review/review1.html";

const order = [
  ["2","week02_cell_communication","세포는 어떻게 소통할까"],
  ["3","week03_genetic_variation","유전 변이와 유전질환"],
  ["4","week04_cancer","암과 암세포의 특징"],
  ["5","week05_immunity_allergy","면역과 알레르기"],
  ["6","week06_homeostasis_memory_self","항상성·기억과 자아"],
  ["7","week07_genome_acquired_change","유전체 정보의 후천적 변화"],
  ["9","week09_mrna_therapeutics","mRNA 치료제와 전달 시스템"],
  ["10","week10_nanoparticles_biomaterials","나노입자와 생체재료"],
  ["11","week11_artificial_organs","인공장기"],
  ["12","week12_pandemic_immunology","팬데믹 면역학과 첨단 바이오 기술"],
  ["13","week13_stem_cells","줄기세포와 재생의학"],
  ["14","week14_plant_biotechnology","식량위기와 식물 생명공학"],
  ["15","week15_microbiome","휴먼 마이크로바이옴"],
];

// 교안 CSS (week15에서 추출)
const w15 = fs.readFileSync(path.join(WK,"week15_microbiome.html"),"utf8");
const styles = (w15.match(/<style>[\s\S]*?<\/style>/g)||[]).join("\n");

const extra = `<style>
  body{font-size:13.5px;line-height:1.46}
  .wrap{max-width:none;padding:0 16px 40px}
  table{font-size:11.6px}th,td{padding:3px 6px}
  ul.pt{margin:4px 0 7px}ul.pt li{margin:1px 0}
  h4{margin:9px 0 3px}
  .eval{padding:6px 10px;margin:8px 0;font-size:13px}
  .key{padding:10px 14px;margin:10px 0}
  .rvbody .part{margin-top:22px}.rvbody section.topic{margin-top:15px}
  .rvbody section.topic h3{font-size:17px}
  .rvbody .part-head h2{font-size:19px}
  .rvtop{background:linear-gradient(135deg,var(--g800),var(--g600));color:#fff;padding:40px 20px 30px}
  .rvtop .wrap{padding:0}
  .rvtop .kicker{display:inline-block;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);padding:3px 12px;border-radius:999px;font-size:12.5px}
  .rvtop h1{font-size:30px;margin:12px 0 6px;font-weight:800}.rvtop p{margin:0;opacity:.92;font-size:14px}
  .rvwk{margin:40px 0 0;background:var(--g700);color:#fff;border-radius:10px 10px 0 0;padding:12px 18px;display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;-webkit-print-color-adjust:exact;print-color-adjust:exact;break-after:avoid}
  .rvwk b{font-size:21px;font-weight:800}.rvwk span{font-size:16px;font-weight:700}
  .rvbody{border:1px solid var(--line);border-top:0;border-radius:0 0 10px 10px;padding:4px 18px 18px}
  .rvbody .part{margin-top:30px}.rvbody .part:first-child{margin-top:12px}
  .rvbody section.topic{margin-top:22px}
  .rvbody .part-head h2{font-size:20px}
  .rvbody .hero,.rvbody nav.toc,.rvbody figure,.rvbody .sup,.rvbody nav.pager,.rvbody footer,.rvbody .quiz,.rvbody .err{display:none!important}
  @media print{.rvwk,table,.key,.eval{break-inside:avoid}.rvtop{background:var(--g800)!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style>`;

(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  await p.route(/fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr/, r=>r.abort());
  let sections = "";
  for(const [num,file,title] of order){
    await p.goto("file://"+path.join(WK,file+".html"),{waitUntil:"load"});
    const html = await p.evaluate(()=>{
      const wraps = document.querySelectorAll(".wrap");
      const w = wraps[wraps.length-1].cloneNode(true);
      w.querySelectorAll("nav.toc,figure,.sup,nav.pager,footer,.quiz,.err").forEach(e=>e.remove());
      // 용어 정리 파트와 그 이후(용어 표 등) 제거 → 1차에서는 생략
      const parts=[...w.querySelectorAll(".part")];
      const ui=parts.find(pt=>/용어/.test((pt.querySelector(".no")||{}).textContent||""));
      if(ui){ let n=ui; const rm=[]; while(n){rm.push(n); n=n.nextElementSibling;} rm.forEach(e=>e.remove()); }
      return w.innerHTML;
    });
    sections += `\n<div class="rvwk"><b>${num}주차</b><span>${title}</span></div>\n<div class="rvbody">${html}</div>\n`;
  }
  await b.close();
  const doc = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>생명과학의 세계 · 기말 1차 압축 정리 (2~15주차)</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
${styles}
${extra}
</head><body>
<div class="rvtop"><div class="wrap"><span class="kicker">생명과학의 세계 · 2026-2학기 · 고려대학교</span>
<h1>기말 1차 압축 정리 · 2~15주차</h1>
<p>각 주차 교안에서 그림·보충 설명을 덜어내고 핵심 개념·표·정리·용어만 모은 1차 요약입니다.</p></div></div>
<div class="wrap">
${sections}
<footer style="margin-top:40px;border-top:1px solid var(--line);padding-top:14px;font-size:12px;color:var(--muted)">자료 기준: 「생명과학의 세계」(고려대학교) 2~15주차 교안 요약본. 그림·보충은 생략했으므로 원 교안과 함께 볼 것. · bioscience.meiro.kr</footer>
</div></body></html>`;
  fs.writeFileSync(OUT, doc);
  console.log("review1 written", doc.length, "chars");
})();
