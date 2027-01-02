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
$$('.sheet input').forEach(i=>{i.checked=store.get(i.id)==='1';i.addEventListener('change',()=>store.set(i.id,i.checked?'1':'0'))});
const size=document.getElementById('size');
const big=v=>{root.classList.toggle('big',v);size.setAttribute('aria-pressed',v);size.textContent=v?'Smaller text':'Bigger text'};
big(store.get('big')==='1');
size.addEventListener('click',()=>{const v=!root.classList.contains('big');big(v);store.set('big',v?'1':'0')});
// visit counting (GoatCounter: no cookies). Runs on the live address only, and only once build.py has an account name
const GOAT='sixtyandsorted',counting=()=>GOAT&&location.hostname==='sixtyandsorted.com'&&store.get('nocount')!=='1';
const tally=what=>{if(counting()&&window.goatcounter&&goatcounter.count)goatcounter.count({path:what+'-'+location.pathname.replace(/\//g,''),title:{pdf:'Saved the PDF',print:'Printed the sheet',listen:'Listened to the guide'}[what],event:true})};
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
   a.className='btn';a.href='/sheets/'+g+'.pdf';a.textContent=i?'Save it as a PDF':'Save as PDF';a.addEventListener('click',()=>tally('pdf'));
   d.append(b,a)}
  const f=document.createElement('button'),m=document.createElement('p');
  f.className='f';f.dataset.fav=g;m.className='saved';m.setAttribute('role','status');
  f.addEventListener('click',()=>{const on=!favs().includes(g),ok=setFav(g,on);
   m.textContent=!ok?'Sorry, this browser won’t let us save favourites.':on?'Saved. Find it under Favourites at the top of any page.':'Removed from your favourites.'});
  d.append(f);const boxes=$$('.sheet input',sh);
  if(i&&boxes.length){const z=document.createElement('button');z.type='button';z.className='lnk';z.textContent='Reset ticks';
   z.addEventListener('click',()=>{boxes.forEach(x=>{x.checked=false;store.set(x.id,'0')});m.textContent='All ticks cleared.'});d.firstChild.after(z)}
  d.append(m);const s=i&&box.querySelector('.sheet');s?s.before(d):box.append(d)})});
drawFavs();
// search, all on the reader's own device: nothing typed is sent anywhere
const find=document.getElementById('find');
if(find&&location.protocol!=='file:'){find.hidden=false;const top=find.classList.contains('tfind');
 const q=document.getElementById('q'),out=document.getElementById('found'),hits=document.getElementById('hits');let data;
 const load=()=>data=data||fetch('/search.json').then(r=>r.json()).catch(()=>{data=null;return[]});
 const SKIP=new Set('a an and are at be by can do for from get help how i in is it me my of on or the to up what when who with your you need guide about im ive much over someone'.split(' '));
 const words=t=>t.toLowerCase().replace(/[’']/g,'').split(/[^a-z0-9]+/).filter(Boolean);
 const stem=w=>w.length>5?w.replace(/(ies|ing|ers|ed|es|s|y)$/,''):w.replace(/s$/,'');
 // how many letters differ, counting a swapped pair as one slip
 const slips=(a,b)=>{const d=[...Array(a.length+1)].map((_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}
  return d[a.length][b.length]};
 const near=(t,l)=>{let s=0;for(const w of l){if(w===t||stem(w)===stem(t))return 1;if(t.length>2&&w.startsWith(t))s=Math.max(s,.8);else if(t.length>3&&w.length>3&&w[0]===t[0]&&slips(t,w)<=(t.length>7?2:1))s=Math.max(s,.6)}return s};
 let vocab;
 const known=w=>vocab.has(w)||vocab.has(stem(w));
 const tidy=t=>{const o=[];for(let i=0;i<t.length;i++){const two=t[i]+(t[i+1]||'');if(t[i+1]&&known(two)){o.push(two);i++;continue}
   if(!known(t[i]))for(let n=2;n<=t[i].length-3;n++){const a=t[i].slice(0,n),b=t[i].slice(n);if(!SKIP.has(a)&&!SKIP.has(b)&&vocab.has(a)&&vocab.has(b)){o.push(a,b);break}if(n===t[i].length-3)o.push(t[i])}
   if(known(t[i])||t[i].length<5)o.push(t[i])}return o};
 const look=async()=>{const g=await load();vocab=vocab&&vocab.size?vocab:new Set(g.flatMap(x=>[...x.head,...x.key]).flatMap(w=>[w,stem(w)]));
  const all=words(q.value),keep=all.filter(w=>!SKIP.has(w)),t=tidy(keep.length?keep:all),hit=(w,l)=>t.length>1&&known(w)?+l.some(x=>x===w||stem(x)===stem(w)):near(w,l);
  if(!t.length||t.join('').length<2){out.textContent='';hits.replaceChildren();return}
  let l=g.map(x=>{let s=0,n=0;for(const w of t){const k=hit(w,x.head)*2+Math.max(hit(w,x.key)*3,x.body.some(b=>b===w||stem(b)===stem(w))?1:0);s+=k;n+=k>0}return {x,s,n}}).filter(e=>e.s);
  const most=Math.max(0,...l.map(e=>e.n));l=l.filter(e=>e.n===most).sort((a,b)=>b.s-a.s);
  l=l.filter(e=>e.s>=l[0].s*.5).slice(0,5);
  out.textContent=l.length?(l.length===1?'1 guide might help:':l.length+' guides might help:'):'Nothing on that yet. Try one plain word, or '+(top?'choose Guides at the top of the page.':'look through the sections below.');
  hits.replaceChildren(...l.map(({x})=>{const li=document.createElement('li'),a=document.createElement('a'),b=document.createElement('b');a.href=x.url;b.textContent=x.title;a.append(b,x.blurb);li.append(a);return li}))};
 q.addEventListener('focus',load);q.addEventListener('input',look);find.addEventListener('submit',e=>{e.preventDefault();look()})
 if(top){const shut=()=>{out.textContent='';hits.replaceChildren()};
  find.addEventListener('keydown',e=>{if(e.key==='Escape'){shut();q.focus()}});
  document.addEventListener('click',e=>{if(!find.contains(e.target))shut()});
  find.addEventListener('focusout',e=>{if(e.relatedTarget&&!find.contains(e.relatedTarget))shut()});
  q.addEventListener('focus',()=>{if(q.value&&!hits.children.length)look()})}}
// read aloud, using the voices built into the reader's own phone or computer. Left out where the browser has none
if('speechSynthesis' in window&&window.SpeechSynthesisUtterance)$$('.view').forEach(v=>{
 if(!v.querySelector('.shs'))return;
 const S=speechSynthesis,bar=document.createElement('section');bar.className='aloud';
 bar.innerHTML='<h2>Read this guide aloud</h2><div><button type="button">Play</button><button type="button">Pause</button><button type="button">Stop</button></div><div class="speed" role="group" aria-label="Reading speed"><b>Speed</b><button type="button" data-r=".75">Slower</button><button type="button" data-r=".9">Steady</button><button type="button" data-r="1.1">Faster</button></div><p role="status"></p>';
 v.querySelector('.body').prepend(bar);
 const [play,pause,stop]=$$('div:not(.speed) button',bar),speeds=$$('.speed button',bar),say=t=>bar.querySelector('p').textContent=t;
 // phone numbers are read digit by digit, and 3am as "3 AM"
 const digits=n=>n.split(' ').map(g=>g.split('').join(' ')).join(', ');
 const plain=t=>t.replace(/\s+/g,' ').trim().replace(/\+(44(?: \d{2,4}){2,3})\b/g,(m,a)=>'plus '+digits(a)).replace(/\b0\d{2,4}(?: \d{2,4}){1,2}\b/g,digits).replace(/(^|[^£\d.,])(7726|85095|60599|116 123|147[12]|157[12]|159|999|10[15]|11[129])(?![\d%]|[.,]\d)/g,(m,a,n)=>a+digits(n)).replace(/(\d)(am|pm)\b/g,(m,a,b)=>a+' '+b.toUpperCase());
 const script=()=>{
  const B='h1,h2,h3,p,li,dt,dd,.tip,.lead',out=[];
  $$('.gh h1,.gh .lead,.gh .eff>span:last-child,.body>section:not(.shs):not(.src):not(.aloud):not(.recap) :is('+B+')',v).forEach(e=>{
   if(e.querySelector(B)||e.closest('.toc,.next,.print,.rec,.rel,.share'))return;
   const c=e.cloneNode(true);$$('br',c).forEach(b=>b.replaceWith(' '));
   const li=/^H[23]$/.test(e.tagName)&&e.parentNode.matches('.steps>li')?e.parentNode:null;
   const t=(li?[...li.parentNode.children].indexOf(li)+1+'. ':'')+plain(c.textContent);
   t.replace(/([a-z\d%)][.!?][”’)]?) /gi,'$1\n').split('\n').forEach((x,i,l)=>/^\d+\.$/.test(x)?l[i+1]=x+' '+l[i+1]:x&&out.push(x))});
  return out.concat('That’s the end of the guide. There’s a one-page sheet to print or save at the bottom of the page.')};
 const voice=()=>{const l=S.getVoices().filter(x=>/^en[-_]GB/i.test(x.lang)&&!/^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i.test(x.name));
  return l.find(x=>x.default)||l.find(x=>/natural|premium|enhanced/i.test(x.name))||l.find(x=>x.localService)||l[0]};
 // One sentence at a time: long passages get cut off in some browsers, and pausing is unreliable on Android,
 // so Pause stops the voice and Play starts again from the same sentence.
 let lines=[],at=0,run=0,on=false,rate=.9,keep,slow;
 const halt=()=>{run++;on=false;clearTimeout(slow);S.cancel()};
 const fail=()=>{halt();say('This browser can’t read aloud. Open the page in Safari or Chrome and try again.')};
 const next=()=>{
  if(at>=lines.length){halt();at=0;play.textContent='Play';return say('Finished.')}
  const me=run,u=keep=new SpeechSynthesisUtterance(lines[at]),w=voice();
  u.lang='en-GB';if(w)u.voice=w;u.rate=rate;
  u.onstart=()=>{if(me===run)clearTimeout(slow)};
  u.onend=()=>{if(me===run){clearTimeout(slow);at++;next()}};
  u.onerror=()=>{if(me===run)fail()};
  clearTimeout(slow);slow=setTimeout(()=>{if(me===run)fail()},6000);
  S.speak(u)};
 const go=()=>{halt();on=true;say('Reading aloud.');next()};
 play.addEventListener('click',()=>{if(on)return;bar.classList.add('going');if(!at){lines=script();tally('listen')}play.textContent='Play';go()});
 pause.addEventListener('click',()=>{if(!on)return;halt();play.textContent='Carry on';say('Paused.')});
 stop.addEventListener('click',()=>{const was=on||at;halt();at=0;play.textContent='Play';if(was)say('Stopped.')});
 const speed=()=>speeds.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===rate));speed();
 speeds.forEach(b=>b.addEventListener('click',()=>{rate=+b.dataset.r;speed();if(on)go()}));
 S.getVoices();addEventListener('pagehide',halt);
});
// accounts: account.js talks to the page through this. It loads on the favourites page, and elsewhere only when signed in
const ACCT=true;
if(ACCT&&self===top){window.sas={store,favs,replace:l=>{store.set('favs',l.join(','));drawFavs()}};
 if(document.getElementById('acct')||store.get('acct')==='1'){const t=document.createElement('script');t.src='/account.js';document.head.append(t)}}
addEventListener('afterprint',()=>root.classList.remove('only'));
}

// share buttons. A phone opens its own share menu; anything else gets a short list
{const svg='<svg class="sv" viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="#1F2F4F" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M15 24 35 12M15 24l20 12" stroke-width="4"/><circle cx="13" cy="24" r="7" fill="#1F6F6B"/><circle cx="36" cy="11" r="6" fill="#E0A52B"/><circle cx="36" cy="37" r="6" fill="#B9482A"/></g></svg>',$$=(s,e=document)=>[...e.querySelectorAll(s)],link=(t,h,x)=>{const a=document.createElement('a');a.className='btn';a.textContent=t;a.href=h;if(x){a.target='_blank';a.rel='noopener'}return a};
 const wire=b=>{const {u,t,m}=b.dataset,box=document.createElement('div'),say=document.createElement('p'),copy=document.createElement('button'),E=encodeURIComponent;
  box.className='shp';box.hidden=true;box.setAttribute('role','group');box.setAttribute('aria-label','Ways to share');say.setAttribute('role','status');
  copy.type='button';copy.textContent='Copy the link';
  copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(u);say.textContent='Copied. Now paste it wherever you like.'}catch(e){say.textContent='Here it is to copy: '+u}});
  box.append(link('WhatsApp','https://wa.me/?text='+E(m+': '+u),1),link('Email','mailto:?subject='+E(t)+'&body='+E(m+': '+u)),link('Facebook','https://www.facebook.com/sharer/sharer.php?u='+E(u),1),copy,say);
  b.parentNode.after(box);b.setAttribute('aria-expanded','false');
  const list=()=>{box.hidden=!box.hidden;b.setAttribute('aria-expanded',!box.hidden)};
  b.addEventListener('click',()=>{if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:t,text:m,url:u}).catch(e=>{if(e.name!=='AbortError')list()});else list()})};
 $$('.view').forEach(v=>{const p=v.querySelector('.gh .print'),h=v.querySelector('h1');if(!p||!v.querySelector('.shs'))return;const b=document.createElement('button');
  b.type='button';b.className='shb';b.innerHTML=svg+'Share this guide';b.dataset.u='https://sixtyandsorted.com/'+v.id.slice(2)+'/';b.dataset.t=h.textContent;b.dataset.m=h.textContent+', a free guide from Sixty and Sorted';p.querySelector('.saved').before(b)});
 $$('.shb').forEach(wire);
 // films loop, so starting one stops the others
 const V=$$('.reels video');V.forEach(v=>v.addEventListener('play',()=>V.forEach(o=>o!==v&&o.pause())))}
