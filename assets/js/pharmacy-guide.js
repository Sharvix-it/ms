(function(){
'use strict';
const get = id => document.getElementById(id);
const boxes = Array.from(document.querySelectorAll('.check input[type="checkbox"]'));
if (!boxes.length || !get('selector')) return;
const kind = get('kind'), work = get('work'), reset = get('clear');
const redraw = () => {
  const missing = boxes.filter(b=>!b.checked).map(b=>b.value);
  const count = boxes.length - missing.length;
  get('count').textContent = count+' of '+boxes.length+' items checked. '+(missing.length ? 'Review the unticked items with your developer.' : 'Now test a stock change on a second phone.')+' Use this checklist for planning only.';
  const items = missing.slice();
  if(kind.selectedIndex===1) items.push('hospital medicine price disclosures');
  if(kind.selectedIndex===2) items.push('separate branch information');
  const needs = items.length > 1 ? items.slice(0,-1).join(', ')+' and '+items[items.length-1] : items[0];
  const extra = items.length ? ' I need help with '+needs+'.' : ' Please review the update process and handover.';
  const msg = 'Hi Mangat, I run '+kind.value+' in Uttar Pradesh. I would like a quote for '+work.value+'.'+extra+' What details do you need from me?';
  get('message').textContent = msg;
  get('chat').href = 'https://wa.me/918360631515?text='+encodeURIComponent(msg);
};
[...boxes,kind,work].forEach(e=>e.addEventListener('change',redraw));
reset.addEventListener('click',()=>{boxes.forEach(c=>c.checked=false);kind.selectedIndex=0;work.selectedIndex=0;redraw()});
get('existing').addEventListener('click',()=>{work.selectedIndex=1;redraw()});
get('new').addEventListener('click',()=>{work.selectedIndex=0;redraw()});
get('use').addEventListener('click',()=>{work.selectedIndex=1;redraw()});
get('selector').hidden=false;
get('use').hidden=false;
reset.hidden=false;
redraw();
})();
