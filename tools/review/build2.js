const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const WK = "/home/user/bioscience/weeks";
const OUT = "/home/user/bioscience/review/review2.html";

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

const w15 = fs.readFileSync(path.join(WK,"week15_microbiome.html"),"utf8");
const styles = (w15.match(/<style>[\s\S]*?<\/style>/g)||[]).join("\n");

const extra = `<style>
  body{font-size:12.6px;line-height:1.4}
  .wrap{max-width:none;padding:0 14px 36px}
  table{font-size:10.8px}th,td{padding:2.5px 6px}
  .rvtop{background:linear-gradient(135deg,var(--g800),var(--g600));color:#fff;padding:36px 20px 26px}
  .rvtop .wrap{padding:0}
  .rvtop .kicker{display:inline-block;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);padding:3px 12px;border-radius:999px;font-size:12px}
  .rvtop h1{font-size:27px;margin:10px 0 6px;font-weight:800}.rvtop p{margin:0;opacity:.92;font-size:13px}
  .rvwk{margin:26px 0 0;background:var(--g700);color:#fff;border-radius:9px 9px 0 0;padding:9px 16px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;-webkit-print-color-adjust:exact;print-color-adjust:exact;break-after:avoid}
  .rvwk b{font-size:18px;font-weight:800}.rvwk span.t{font-size:14px;font-weight:700}.rvwk span.sub{font-size:11.5px;opacity:.85}
  .rvbody{border:1px solid var(--line);border-top:0;border-radius:0 0 9px 9px;padding:8px 16px 14px}
  .rvbody .part{margin-top:0}
  .rvbody .ph{font-size:13px;font-weight:800;color:var(--g800);margin:12px 0 4px;border-bottom:2px solid var(--g500);padding-bottom:2px}
  .rvbody .ph:first-child{margin-top:2px}
  .eval{margin:5px 0;padding:5px 9px;font-size:12.3px}
  .key{padding:8px 12px;margin:7px 0}
  .key .label{margin-bottom:4px}
  .terms{font-size:11.2px}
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
      // 그림·보충·도식·내용표 제거, 용어표(헤더 영문)는 유지 → 불릿·정리·학습정리·용어만 남김
      w.querySelectorAll("nav.toc,figure,.sup,nav.pager,footer,.quiz,.err,.flow,.grid2,.tl,h4").forEach(e=>e.remove());
      // 세부 불릿은 빼되, 학습정리(.key) 안의 목록은 보존
      w.querySelectorAll("ul.pt").forEach(u=>{ if(!u.closest(".key")) u.remove(); });
      // 내용표는 빼고 용어표(헤더 영문)만 유지
      for(const box of w.querySelectorAll(".tbl")){ const th=(box.querySelector("thead th")||{}).textContent||""; if(!/영문/.test(th)) box.remove(); }
      // 빈 topic 섹션 정리
      w.querySelectorAll("section.topic").forEach(s=>{ if(!s.textContent.trim()) s.remove(); });
      return w.innerHTML;
    });
    sections += `\n<div class="rvwk"><b>${num}주차</b><span class="t">${title}</span></div>\n<div class="rvbody">${html}</div>\n`;
  }
  await b.close();
  const doc = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>생명과학의 세계 · 기말 2차 압축 (시험 직전 속성 복습)</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
${styles}
${extra}
</head><body>
<div class="rvtop"><div class="wrap"><span class="kicker">생명과학의 세계 · 2026-2학기 · 고려대학교</span>
<h1>기말 2차 압축 · 시험 직전 속성 복습</h1>
<p>차시별 학습정리 + 핵심 정리 + 핵심 용어만 추렸습니다. 시험 들어가기 직전 훑어보는 용도.</p></div></div>
<div class="wrap">
${sections}
<footer style="margin-top:36px;border-top:1px solid var(--line);padding-top:12px;font-size:11.5px;color:var(--muted)">자료 기준: 「생명과학의 세계」(고려대학교) 2~15주차 교안. 자세한 설명·표·그림은 1차 압축본 또는 원 교안을 볼 것. · bioscience.meiro.kr</footer>
</div></body></html>`;
  fs.writeFileSync(OUT, doc);
  console.log("review2 written", doc.length, "chars");
})();
