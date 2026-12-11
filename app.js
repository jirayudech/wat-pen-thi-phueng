'use strict';
const box = document.querySelector('.tools');
const field = document.querySelector('#q');
const buttons = Array.from(document.querySelectorAll('.filters button'));
const articles = Array.from(document.querySelectorAll('.grid article'));
const status = document.querySelector('#count');
let selected = 'all';
function show(){
  const terms = field.value.trim().normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);
  let n = 0;
  for (const item of articles){
    const text = item.textContent.normalize('NFC').toLowerCase();
    item.hidden = !((selected === 'all' || selected === item.dataset.group) && terms.every(term => text.includes(term)));
    if(!item.hidden) n++;
  }
  status.textContent = n ? 'พบ '+n+' จาก '+articles.length+' โจทย์' : 'ไม่พบโจทย์ ลองใช้คำค้นอื่นหรือเลือก “ทั้งหมด”';
}
box.hidden = false;
field.addEventListener('input',show);
for(const b of buttons) b.addEventListener('click',()=>{
  selected=b.dataset.group;
  for(const c of buttons) c.setAttribute('aria-pressed',String(b===c));
  show();
});
show();
