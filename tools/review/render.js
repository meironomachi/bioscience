const { chromium } = require("playwright");
const path = require("path");
(async()=>{
  const inp = process.argv[2], outp = process.argv[3];
  const b = await chromium.launch(); const p = await b.newPage();
  await p.route(/fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr/, r=>r.abort());
  await p.goto("file://"+inp,{waitUntil:"load"});
  await p.addStyleTag({content:".hero .wrap{padding:0}.wrap{max-width:none}"});
  await p.evaluate(()=>document.fonts.ready);
  const scale = parseFloat(process.argv[4]||"0.92");
  const mg = (process.argv[5]||"12")+"mm";
  await p.pdf({path:outp,format:"A4",printBackground:true,scale,
    margin:{top:mg,bottom:mg,left:mg,right:mg}});
  await b.close(); console.log("rendered");
})();
