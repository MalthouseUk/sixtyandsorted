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
// visit counting (GoatCounter: no cookies). Runs on the live address only, and only once build.py has an account name
const GOAT='sixtyandsorted',counting=()=>GOAT&&location.hostname==='sixtyandsorted.com'&&store.get('nocount')!=='1';
const tally=what=>{if(counting()&&window.goatcounter&&goatcounter.count)goatcounter.count({path:what+'-'+location.pathname.replace(/\//g,''),title:what==='pdf'?'Saved the PDF':'Printed the sheet',event:true})};
if(counting()){const t=document.createElement('script');t.async=true;t.src='https://gc.zgo.at/count.js';t.dataset.goatcounter=`https://${GOAT}.goatcounter.com/count`;document.head.append(t)}
const nc=document.getElementById('nocount');
if(nc){const say=()=>{const off=store.get('nocount')==='1';nc.setAttribute('aria-pressed',off);nc.textContent=off?'Not counting you. Count my visits again':'Don’t count my visits'};say();nc.addEventListener('click',()=>{store.set('nocount',store.get('nocount')==='1'?'0':'1');say()})}
// favourites: guide names kept on this device only
const favs=()=>(store.get('favs')||'').split(',').filter(Boolean);
const setFav=(g,on)=>{const l=favs().filter(x=>x!==g);if(on)l.push(g);store.set('favs',l.join(','));drawFavs();dispatchEvent(new CustomEvent('sas-fav',{detail:{g,on}}));return favs().includes(g)===on};
const drawFavs=()=>{const l=favs();document.getElementById('favn').textContent=l.length?`\u00a0(${l.length})`:'';
 $$('.fv').forEach(e=>e.hidden=!l.includes(e.dataset.g));const n=document.getElementById('nofav');if(n)n.hidden=l.length>0;
 $$('[data-fav]').forEach(b=>b.textContent=l.includes(b.dataset.fav)?'Remove from favourites':'Save to favourites')};
$$('.fv button').forEach(b=>b.addEventListener('click',()=>{setFav(b.parentNode.dataset.g,false);b.closest('.view').querySelector('h1').focus()}));
// buttons at the top of each guide and under its sheet. Print and PDF are for the live site only, not a preview frame
$$('.view').forEach(v=>{
 const sh=v.querySelector('.shs'),g=v.id.slice(2);if(!sh)return;
 [v.querySelector('.gh>div'),sh].forEach((box,i)=>{
  const d=document.createElement('div');d.className='print';
  if(self===top){
   const b=document.createElement('button'),a=document.createElement('a');
   b.id='print-'+sh.id+(i?'':'-top');b.textContent='Print the one-page sheet';
   b.addEventListener('click',()=>{tally('print');root.classList.add('only');print()});
   a.className='btn';a.href='/sheets/'+g+'.pdf';a.textContent='Save it as a PDF';a.addEventListener('click',()=>tally('pdf'));
   d.append(b,a)}
  const f=document.createElement('button'),m=document.createElement('p');
  f.className='f';f.dataset.fav=g;m.className='saved';m.setAttribute('role','status');
  f.addEventListener('click',()=>{const on=!favs().includes(g),ok=setFav(g,on);
   m.textContent=!ok?'Sorry, this browser won’t let us save favourites.':on?'Saved. Find it under Favourites at the top of any page.':'Removed from your favourites.'});
  d.append(f,m);box.append(d)})});
drawFavs();
// accounts: account.js talks to the page through this. It loads on the favourites page, and elsewhere only when signed in
const ACCT=false;
if(ACCT&&self===top){window.sas={store,favs,replace:l=>{store.set('favs',l.join(','));drawFavs()}};
 if(document.getElementById('acct')||store.get('acct')==='1'){const t=document.createElement('script');t.src='/account.js';document.head.append(t)}}
addEventListener('afterprint',()=>root.classList.remove('only'));
}
