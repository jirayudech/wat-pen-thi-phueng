"use strict";
(async () => {
 const $ = (id) => document.getElementById(id);
 const categories = $("category-list"), search = $("works-search"), type = $("works-type"), actor = $("works-actor"), path = $("works-path"), status = $("works-status"), list = $("works-list");
 const escape = (t) => String(t ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
 const sort = (rows) => [...new Set(rows)].sort((a,b)=>a.localeCompare(b,"th"));
 const option = (el,t) => el.append(new Option(t,t));
 const dimensionDefs = [
   {key:"delivery",label:"สิ่งของและบริการที่ส่งมอบ",detail:"ดูผลตามหน่วยของแต่ละงาน เช่น ถุงยังชีพ 400 ชุด หรือบ้าน 3 หลัง",ids:["singburi-homes","watpho-flood","hualien-homes","tzuchi-maryland-food","tzuchi-la-fire-2025","tzuchi-sandy-2012","chulamanee-flood-kitchen","honokaa-community-meals","pathom-chedi-scholarships-2569","lotus-world-siem-reap","bitgoeul-scholarships","bogwangsa-education-fund","cuhk-buddhist-dictionary","srisudaram-relief","jogyesa-winter-kimchi","tay-ninh-rural-bridges","tzuchi-manila-eye-center","alhambra-food-recovery"]},
   {key:"people",label:"จำนวนคนที่ยืนยันได้",detail:"นับเฉพาะจำนวนคนที่หลักฐานระบุ ไม่ใช้ยอดสิ่งของหรือยอดดูแทน"},
   {key:"groups",label:"กลุ่มที่ได้รับประโยชน์",detail:"เช่น ผู้ประสบภัย ครู และนักบวชหญิง ตามที่แหล่งข้อมูลระบุ",ids:["singburi-homes","watpho-flood","hualien-homes","wake-up-schools","kopan-education"]},
   {key:"community",label:"ชุมชนและการช่วยเหลือ",detail:"ตัวอย่าง: ส่งมอบถุงยังชีพ 400 ชุด จำนวนชุดไม่ใช่จำนวนคน",ids:["singburi-homes","watpho-flood","hualien-homes","thanh-hoa-volunteers","ngoc-chau-volunteers","srisudaram-relief","jogyesa-winter-kimchi","tay-ninh-rural-bridges","alhambra-food-recovery","tzuchi-manila-eye-center"]},
   {key:"society",label:"สังคมและประเทศ",detail:"ตัวอย่าง: ทองคำที่ ธปท. รายงานว่ารับมอบ ไม่ใช่การวัดผลต่อเศรษฐกิจ",ids:["phapa-national"]},
   {key:"environment",label:"สิ่งแวดล้อม",detail:"เช่น การนำขวดกลับมาใช้และการดูแลป่าชุมชน ไม่รวมตัวเลขต่างหน่วยเข้าด้วยกัน"},
   {key:"knowledge",label:"ความรู้และวัฒนธรรม",detail:"ตัวอย่าง: จารึกวัดโพธิ์ 1,431 จารึกในชุดที่ขึ้นทะเบียน",ids:["watpho-inscriptions","shechen-texts","buddhadhamma","wat-metta-translations"]},
   {key:"learning",label:"การศึกษาและการเข้าถึงธรรมะ",detail:"ตัวอย่าง: การอบรมครูและสื่อธรรมะเปิดอ่านฟรี ยังไม่เท่ากับผลการเรียนรู้",ids:["wake-up-schools","kopan-education","buddhadhamma","wat-metta-translations"]}
 ];
 const validPeople = (r) => {
   const m = r.impact?.people_reached;
   return m && Number.isSafeInteger(m.count) && m.count>=0 && m.unit==="unique_people"
     && typeof m.period==="string" && Boolean(m.period.trim())
     && r.sources.some(s=>s.url===m.source_url && s.url.startsWith("https://"));
 };
 const hasDimension = (r,d) => d.key==="people" ? Boolean(validPeople(r)) :
   Boolean(d.ids?.includes(r.id) || (Array.isArray(r.impact?.dimensions) && r.impact.dimensions.includes(d.key)));
 let active = "", dimension = "";
 try {
   const response = await fetch("works-data.json");
   if (!response.ok) throw new Error("Data unavailable");
   const {records} = await response.json();
   const cats = sort(records.map(r=>r.category));
   const dimensionButtons = new Map();
   for (const d of dimensionDefs) {
     const b = document.createElement("button"); b.className="w-button"; b.type="button";
     const label=document.createElement("strong"); label.textContent=d.label;
     const n=document.createElement("b"), detail=document.createElement("small"); detail.textContent=d.detail;
     b.append(label,n,detail); $("impact-dimensions").append(b); dimensionButtons.set(d.key,{b,n});
     b.onclick=()=>{dimension=dimension===d.key?"":d.key;active="";type.value="";syncActors("");render();};
   }
   const channels = document.createElement("p");
   channels.className = "w-note";
   channels.innerHTML = '<strong>ฐานผู้ติดตามงานเผยแผ่ธรรมะออนไลน์</strong> · ดูยอดผู้ติดตาม YouTube และวันที่ตรวจในโปรไฟล์ <a href="teachers/chaiwat.html">ครูบาชัยวัฒน์</a> · <a href="teachers/sinsap.html">หลวงตาสินทรัพย์</a> · <a href="teachers/tawan.html">พระอาจารย์ตะวัน</a> ยอดเป็นของแต่ละช่อง รวมผู้สอนทุกท่านในช่องนั้น แสดงแยกจากจำนวนผู้รับบริการโดยตรงและไม่บวกข้ามช่อง';
   $("impact-dimensions").after(channels);
   const bars = new Map();
   for (const key of cats) {
     const b = document.createElement("button");
     b.className = "w-button w-bar-row"; b.type = "button";
     const label = document.createElement("span"); label.className = "w-bar-label"; label.textContent = key;
     const bar = document.createElement("progress"); bar.className = "w-bar-track"; bar.setAttribute("aria-hidden","true");
     const count = document.createElement("b"); count.className = "w-bar-count";
     b.append(label,bar,count); categories.append(b); bars.set(key,{b,bar,count});
     b.onclick = () => { active = key; const previous = actor.value; syncActors(previous); render(); };
   }
   const currentDimension = () => dimensionDefs.find(d=>d.key===dimension);
   const withinDimension = r => !dimension || hasDimension(r,currentDimension());
   const base = () => records.filter(r=>withinDimension(r) && (!active || r.category===active) && (!type.value || r.type===type.value));
   const syncActors = (value) => {
     actor.replaceChildren(new Option("ทุกผู้ดำเนินงาน",""));
     for (const name of sort(base().map(r=>r.actor))) option(actor,name);
     if ([...actor.options].some(o=>o.value===value)) actor.value=value;
   };
   const normalize = (s) => s.normalize("NFKC").toLowerCase();
   const render = () => {
     const query = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
     for (const d of dimensionDefs) {
       const {b,n}=dimensionButtons.get(d.key);
       const count=records.filter(r=>hasDimension(r,d)).length;
       n.textContent=count ? count+" ผลงานที่มีข้อมูล" : "ยังไม่มีผลงานที่ยืนยันมิตินี้";
       b.setAttribute("aria-pressed",String(dimension===d.key));
     }
     const matching = records.filter(withinDimension).filter(r=>(!type.value || r.type===type.value) && (!actor.value || r.actor===actor.value) && query.every(q=>normalize([r.title,r.actor,r.summary,r.result,r.category,r.type,r.period,...r.countries,...r.tradition_tags].join(" ")).includes(q)));
     const shown = matching.filter(r=>!active || r.category===active);
     const counts = new Map(cats.map(c=>[c,0]));
     for (const r of matching) counts.set(r.category,counts.get(r.category)+1);
     const max = Math.max(1,...counts.values());
     for (const [key,{b,bar,count}] of bars) {
       const n = counts.get(key); bar.max = max; bar.value = n; count.textContent = String(n);
       b.setAttribute("aria-label",key+" "+n+" รายการ");
       b.setAttribute("aria-pressed",String(key===active));
     }
     $("chart-all").setAttribute("aria-pressed",String(!active&&!dimension));
     $("impact-total").textContent = matching.length+" ผลงานตามตัวกรอง · ทั้งคลัง "+records.length+" ผลงาน";
     const steps=[currentDimension()?.label,active||"ทุกหมวด",type.value,actor.value].filter(Boolean);
     path.textContent = "กำลังดู: "+steps.join(" › ");
     status.textContent = shown.length ? "พบ "+shown.length+" จาก "+records.length+" ผลงานในคลัง" : dimension==="people" && !records.some(validPeople) ? "ยังไม่มีจำนวนคนที่ยืนยันได้ในชุดข้อมูลนี้ ไม่ได้หมายความว่าไม่มีผู้ได้รับประโยชน์" : "ไม่พบผลงาน ลองเปลี่ยนคำค้นหรือล้างตัวกรอง";
     list.innerHTML = shown.map(r=>{
       const id = "work-"+escape(r.id);
       const tags=r.tradition_tags.length?r.tradition_tags.map(t=>"<span>"+escape(t)+"</span>").join(""):"<small>ไม่ระบุสายพุทธหรือนิกาย</small>";
       const evidence=r.sources.filter(s=>s.url.startsWith("https://")).map(s=>{
       const meta=[s.format,s.publisher||s.type,s.scope].filter(Boolean).map(escape).join(" · ");
       const desc=[s.supports,s.locator?"ดูที่ "+s.locator:""].filter(Boolean).map(escape).join(" · ");
       return '<li><a href="'+escape(s.url)+'">'+escape(s.label)+'</a> <small>('+meta+')</small>'+(desc?'<br><small>'+desc+'</small>':'')+'</li>';
       }).join("");
       const people = validPeople(r) ? '<p><b>จำนวนคนที่รายงาน:</b> '+escape(r.impact.people_reached.count.toLocaleString("th"))+' คน ('+escape(r.impact.people_reached.period)+')</p>' : "";
       const profile = typeof r.profile==="string" && /^teachers\/[a-z0-9-]+\.html$/.test(r.profile) ? '<p><a href="'+escape(r.profile)+'">ดูโปรไฟล์และติดตามฟังธรรม</a></p>' : "";
       return '<details class="w-card" id="'+id+'"><summary>'+escape(r.title)+'</summary><p><small>'+escape(r.category)+' · '+escape(r.type)+' · '+escape(r.actor)+'</small></p><p><b>'+ (dimension==="delivery" ? "ของหรือบริการที่ส่งมอบ" : "ผลที่รายงาน") +'</b> '+escape(r.result)+'</p>'+people+profile+'<div><h3>ทำอะไร</h3><p>'+escape(r.summary)+'</p><p><b>ช่วงเวลา:</b> '+escape(r.period)+' · <b>พื้นที่:</b> '+escape(r.countries.join(", "))+'</p><div class="w-tags" aria-label="ป้ายสายพุทธและนิกาย">'+tags+'</div><h3>แฟ้มหลักฐานต้นฉบับ</h3><ul class="w-sources">'+evidence+'</ul><p class="w-notes"><small>'+escape(r.notes)+'</small></p><a class="w-share" href="#'+id+'">ลิงก์ตรงของผลงานนี้</a></div></details>';
     }).join("");
   };
   for (const key of ["พระ","วัด","คณะสงฆ์","องค์กรพุทธ"]) if(records.some(r=>r.type===key)) option(type,key);
   const reset = () => {active="";dimension="";search.value="";type.value="";syncActors("");render();};
   const openHash = () => {
     if(!location.hash.startsWith("#work-"))return;
     let el = $(location.hash.slice(1));
     if(!el){reset();el=$(location.hash.slice(1));}
     if(el){el.open=true;el.scrollIntoView({block:"start"});}
   };
   $("chart-all").onclick = () => {const previous=actor.value;active="";dimension="";syncActors(previous);render();};
   search.addEventListener("input",render);
   type.addEventListener("change",()=>{syncActors("");render();});
   actor.addEventListener("change",render);
   $("works-reset").onclick = () => {if(location.hash.startsWith("#work-"))history.replaceState(null,"",location.pathname+location.search);reset();};
   window.addEventListener("hashchange",openHash);
   reset();openHash();
 } catch (error) {
   status.textContent = "เปิดข้อมูลไม่สำเร็จ ลองโหลดหน้าใหม่ หรือเปิดไฟล์ CSV / JSON ท้ายหน้า";
   $("impact-total").textContent = "เปิดข้อมูลกราฟไม่สำเร็จ";
 }
})();