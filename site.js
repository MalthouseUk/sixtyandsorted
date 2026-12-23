{
const $$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const store={get(k){try{return localStorage.getItem('sas-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('sas-'+k,v)}catch(e){}}};
// cup and saucer rating, out of five
$$('.cups').forEach(e=>{e.innerHTML=[1,2,3,4,5].map(i=>`<svg viewBox="0 0 100 76" aria-hidden="true"><use href="#cup${i<=e.dataset.n?'':'0'}"/></svg>`).join('')});
// closed-eye diagrams
const eye=k=>{
 const n='stroke="#1F2F4F"',a='stroke="#B9482A"',m='marker-end="url(#ar)"',b='marker-start="url(#ar)" '+m;
 let s='';
 if(k==='breath')s=`<path ${a} d="M12 24H70a10 10 0 1 0-10-10M12 36H96a10 10 0 1 1-10 10M12 48H56"/>`;
 else{
  for(const x of[30,90]){
   const d=k==='updown'?(x===30?36:84):x;
   s+=`<path ${n} d="M${d-17} 25Q${d} 41 ${d+17} 25M${d-10} 33l-3 6M${d} 35v7M${d+10} 33l3 6"/>`;
   if(k==='side')s+=`<path ${a} d="M${x-15} 55H${x+15}" ${b}/>`;
   if(k==='ccw')s+=`<path ${a} d="M${x+13} 14A22 22 0 1 0 ${x+21} 37" ${m}/>`;
   if(k==='cw')s+=`<path ${a} d="M${x-13} 14A22 22 0 1 1 ${x-21} 37" ${m}/>`;
  }
  if(k==='updown')s+=`<path ${a} d="M60 12V54" ${b}/>`;
  if(k==='nose')s+=`<path ${a} d="M20 55H48" ${m}/><path ${a} d="M100 55H72" ${m}/>`;
 }
 return `<svg viewBox="0 0 120 66" aria-hidden="true"><g fill="none" stroke-width="3" stroke-linecap="round">${s}</g></svg>`;
};
$$('[data-eye]').forEach(e=>e.innerHTML=eye(e.dataset.eye));
// ticks and text size are remembered on this device only
$$('.ticks input').forEach(i=>{i.checked=store.get(i.id)==='1';i.addEventListener('change',()=>store.set(i.id,i.checked?'1':'0'))});
const size=document.getElementById('size');
const big=v=>{root.classList.toggle('big',v);size.setAttribute('aria-pressed',v);size.textContent=v?'Smaller text':'Bigger text'};
big(store.get('big')==='1');
size.addEventListener('click',()=>{const v=!root.classList.contains('big');big(v);store.set('big',v?'1':'0')});
// print and save buttons, at the top of each guide and under its sheet (live site only, not in a preview frame)
if(self===top)$$('.view').forEach(v=>{
 const sh=v.querySelector('.shs');if(!sh)return;
 [v.querySelector('.gh>div'),sh].forEach((box,i)=>{
  const d=document.createElement('div'),b=document.createElement('button'),a=document.createElement('a');
  d.className='print';b.id='print-'+sh.id+(i?'':'-top');b.textContent='Print the one-page sheet';
  b.addEventListener('click',()=>{root.classList.add('only');print()});
  a.className='btn';a.href='/sheets/'+v.id.slice(2)+'.pdf';a.textContent='Save it as a PDF';
  d.append(b,a);box.append(d)})});
addEventListener('afterprint',()=>root.classList.remove('only'));
}
