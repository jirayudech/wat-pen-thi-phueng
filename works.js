"use strict";
(async () => {
 const $ = (id) => document.getElementById(id);
 const categories = $("category-list"), search = $("works-search"), type = $("works-type"), actor = $("works-actor"), path = $("works-path"), status = $("works-status"), list = $("works-list");
 const escape = (t) => String(t ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
 const sort = (rows) => [...new Set(rows)].sort((a,b)=>a.localeCompare(b,"th"));
 const option = (el,t) => el.append(new Option(t,t));
 let active = "";
 try {
   const response = await fetch("works-data.json");
   if (!response.ok) throw new Error("Data unavailable");
   const {records} = await response.json();
   const cats = sort(records.map(r=>r.category));
   for (const key of ["",...cats]) {
     const b = document.createElement("button");
     b.className = "w-button"; b.type = "button"; b.dataset.category = key;
     b.textContent = key || "ทั้งหมด";
     const count = document.createElement("strong"); count.textContent = String(records.filter(r=>!key||r.category===key).length);
     b.append(count); categories.append(b);
     b.onclick = () => { active = key; type.value=""; syncActors(""); render(); };
   }
   const base = () => records.filter(r=>(!active || r.category===active) && (!type.value || r.type===type.value));
   const syncActors = (value) => {
     actor.replaceChildren(new Option("ทุกผู้ดำเนินงาน",""));
     for (const name of sort(base().map(r=>r.actor))) option(actor,name);
     if ([...actor.options].some(o=>o.value===value)) actor.value=value;
   };
   const normalize = (s) => s.normalize("NFKC").toLowerCase();
   const render = () => {
     const query = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
     const shown = base().filter(r=>(!actor.value || r.actor===actor.value) && query.every(q=>normalize([r.title,r.actor,r.summary,r.result,r.category,r.type,r.period,...r.countries,...r.tradition_tags].join(" ")).includes(q)));
     for (const b of categories.children) b.setAttribute("aria-pressed",String(b.dataset.category===active));
     const steps=[active||"ทุกหมวด",type.value,actor.value].filter(Boolean);
     path.textContent = "กำลังดู: "+steps.join(" › ");
     status.textContent = shown.length ? "พบ "+shown.length+" จาก "+records.length+" ผลงานในคลัง" : "ไม่พบผลงาน ลองเปลี่ยนคำค้นหรือล้างตัวกรอง";
     list.innerHTML = shown.map(r=>{
       const id = "work-"+escape(r.id);
       const tags=r.tradition_tags.length?r.tradition_tags.map(t=>"<span>"+escape(t)+"</span>").join(""):"<small>ไม่ระบุสายพุทธหรือนิกาย</small>";
       const evidence=r.sources.filter(s=>s.url.startsWith("https://")).map(s=>{
       const meta=[s.format,s.publisher||s.type,s.scope].filter(Boolean).map(escape).join(" · ");
       const desc=[s.supports,s.locator?"ดูที่ "+s.locator:""].filter(Boolean).map(escape).join(" · ");
       return '<li><a href="'+escape(s.url)+'">'+escape(s.label)+'</a> <small>('+meta+')</small>'+(desc?'<br><small>'+desc+'</small>':'')+'</li>';
       }).join("");
       return '<details class="w-card" id="'+id+'"><summary>'+escape(r.title)+'</summary><p><small>'+escape(r.category)+' · '+escape(r.type)+' · '+escape(r.actor)+'</small></p><p><b>ผลที่รายงาน:</b> '+escape(r.result)+'</p><div><h3>ทำอะไร</h3><p>'+escape(r.summary)+'</p><p><b>ช่วงเวลา:</b> '+escape(r.period)+' · <b>พื้นที่:</b> '+escape(r.countries.join(", "))+'</p><div class="w-tags" aria-label="ป้ายสายพุทธและนิกาย">'+tags+'</div><h3>แฟ้มหลักฐานต้นฉบับ</h3><ul class="w-sources">'+evidence+'</ul><p class="w-notes"><small>'+escape(r.notes)+'</small></p><a class="w-share" href="#'+id+'">ลิงก์ตรงของผลงานนี้</a></div></details>';
     }).join("");
   };
   for (const key of ["พระ","วัด","คณะสงฆ์","องค์กรพุทธ"]) if(records.some(r=>r.type===key)) option(type,key);
   const reset = () => {active="";search.value="";type.value="";syncActors("");render();};
   const openHash = () => {
     if(!location.hash.startsWith("#work-"))return;
     let el = $(location.hash.slice(1));
     if(!el){reset();el=$(location.hash.slice(1));}
     if(el){el.open=true;el.scrollIntoView({block:"start"});}
   };
   search.addEventListener("input",render);
   type.addEventListener("change",()=>{syncActors("");render();});
   actor.addEventListener("change",render);
   $("works-reset").onclick = () => {if(location.hash.startsWith("#work-"))history.replaceState(null,"",location.pathname+location.search);reset();};
   window.addEventListener("hashchange",openHash);
   reset();openHash();
 } catch (error) {
   status.textContent = "เปิดข้อมูลไม่สำเร็จ ลองโหลดหน้าใหม่ หรือเปิดไฟล์ CSV / JSON ด้านบน";
 }
})();