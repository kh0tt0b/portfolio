'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const AR=document.documentElement.lang==='ar',ROOT=document.body.dataset.root,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* theme: remembered on every page */
const setTheme=t=>{document.documentElement.dataset.theme=t;try{localStorage.setItem('theme',t)}catch(e){}};
$('#theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');

/* phone menu */
const burger=$('#burger'),menu=$('#menu');
const openMenu=on=>{menu.classList.toggle('on',on);burger.setAttribute('aria-expanded',on)};
burger.onclick=()=>openMenu(!menu.classList.contains('on'));
menu.addEventListener('click',e=>e.target.closest('a')&&openMenu(false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('on')){openMenu(false);burger.focus()}});

/* links to the old one-page site still land in the right place */
if($('#services')){
  const old={'#resume':AR?'about.html':'about.html','#about':'about.html','#portfolio':'#work'}[location.hash.toLowerCase()];
  if(old)location.replace(old);
}

/* project filter */
$$('.fl button').forEach(b=>b.onclick=()=>{
  $$('.fl button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$('.wk article').forEach(a=>a.hidden=b.dataset.f!=='all'&&a.dataset.cat!==b.dataset.f);
});

/* screenshot gallery */
const box=$('#gallery');
if(box){
  const track=$('.tr',box),thumbs=$('.th',box),count=$('output',box);let at=0;
  const show=(i,smooth)=>{const n=track.children.length;at=(i+n)%n;track.children[at].scrollIntoView({behavior:smooth&&!calm?'smooth':'instant',inline:'center',block:'nearest'});mark()};
  const mark=()=>{count.textContent=(at+1)+' / '+track.children.length;[...thumbs.children].forEach((t,i)=>i===at?t.setAttribute('aria-current','true'):t.removeAttribute('aria-current'));const t=thumbs.children[at];if(t)thumbs.scrollTo({left:t.offsetLeft-thumbs.clientWidth/2+37,behavior:calm?'instant':'smooth'})};
  const open=k=>{
    const g=GALLERIES[k],src=f=>ROOT+'assets/images/screenshots/'+f;
    $('h2',box).textContent=g.title;$('.gb p',box).textContent=g.blurb;
    $('.gb ul',box).replaceChildren(...g.stack.map(s=>Object.assign(document.createElement('li'),{textContent:s})));
    track.replaceChildren(...g.shots.map(([f,c],i)=>{const fig=document.createElement('figure'),im=new Image,cap=document.createElement('figcaption');im.loading=i<2?'eager':'lazy';im.src=src(f);im.alt=c;cap.textContent=c;fig.append(im,cap);return fig}));
    thumbs.replaceChildren(...g.shots.map(([f,c],i)=>{const b=document.createElement('button'),im=new Image;b.type='button';b.setAttribute('aria-label',c);im.src=src(f);im.alt='';im.loading='lazy';b.append(im);b.onclick=()=>show(i,true);return b}));
    box.showModal();box.scrollTop=0;show(0);
  };
  $$('[data-g]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();open(b.dataset.g)}));
  $('.prev',box).onclick=()=>show(at-1,true);$('.next',box).onclick=()=>show(at+1,true);
  box.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();show(at+(AR?-d:d),true)}});
  let t;track.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{const i=Math.round(Math.abs(track.scrollLeft)/track.clientWidth);if(i!==at){at=i;mark()}},90)},{passive:true});
}
$$('dialog').forEach(d=>{d.addEventListener('click',e=>e.target===d&&d.close());$('.x',d).onclick=()=>d.close()});

/* contact form: Web3Forms delivers to the studio inbox. The key is public by design. */
const form=$('#form');
if(form){
  const T=AR?{busy:'جارٍ الإرسال…',ok:'وصلت رسالتك. سنرد عليك على ',bad:'لم تُرسل الرسالة. راسلنا مباشرة على khattabafas@gmail.com أو واتساب.'}:{busy:'Sending…',ok:'Your message arrived. We will reply to ',bad:'The message was not sent. Email khattabafas@gmail.com or message us on WhatsApp.'};
  const say=(c,t)=>{const s=$('.fs',form);s.className='fs '+c;s.textContent=t};
  form.addEventListener('submit',async e=>{
    e.preventDefault();const btn=$('button',form);
    if(document.body.dataset.preview){say('',AR?'هذه نسخة معاينة. الإرسال يعمل في الموقع المنشور.':'This is a preview. Sending works on the live site.');return}
    if(form.botcheck.checked){say('ok',T.ok+form.email.value);form.reset();return}
    btn.disabled=true;say('',T.busy);
    try{
      const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:'417bd966-36eb-48ba-9d64-01982216a016',subject:'New message from khatwacode.net',from_name:'Khatwa Code contact form',name:form.fullname.value,email:form.email.value,message:form.message.value})});
      const j=await r.json();if(!j.success)throw 0;
      say('ok',T.ok+form.email.value);form.reset();
    }catch(_){say('bad',T.bad)}finally{btn.disabled=false}
  });
}

/* price estimator */
const es=$('#estimate');
if(es){
  const f=n=>Math.round(n).toLocaleString('en-US'),cur=AR?' فرنك':' RWF';
  const calc=()=>{
    const o=$('#plan').selectedOptions[0],d=o.dataset;let full=+d.full,now=+d.now,mon=+d.mon,items=[o.textContent.trim()];
    $$('[data-one],[data-mon]',es).forEach(i=>{const q=i.type==='checkbox'?+i.checked:Math.min(200,Math.max(0,Math.floor(+i.value||0)));if(!q)return;
      if(i.dataset.one){full+=q*i.dataset.one;now+=q*i.dataset.one*.6}else mon+=q*i.dataset.mon;
      items.push(i.dataset.n+(i.type==='number'?' × '+q:''))});
    if($('#rush').checked)items.push($('#rush').dataset.n);
    $('#oNow').textContent=f(now)+cur;$('#oFull').textContent=f(full)+cur;$('#oMon').textContent=f(mon)+cur;
    $('#rushNote').hidden=!$('#rush').checked;
    const m=AR?'السلام عليكم خطوة كود، أريد عرض سعر لـ:\n- '+items.join('\n- ')+'\nالتقدير: '+f(now)+' فرنك مرة واحدة، '+f(mon)+' شهرياً':'Hello Khatwa Code, I would like a quote for:\n- '+items.join('\n- ')+'\nEstimate: '+f(now)+' RWF one-time, '+f(mon)+' RWF a month';
    $('#oSend').href='https://wa.me/250795461456?text='+encodeURIComponent(m);
  };
  es.addEventListener('input',calc);calc();
}

/* drifting code glyphs in the footer: they move away from the pointer and burst on click */
(()=>{
  const nav=$('.ft'),cv=$('.ft canvas');if(calm||!cv)return;const c=cv.getContext('2d');
  const G=['{ }','</>','01','=>','( )','[ ]',';','#','fn','&&','0x','//','!=','++'],r=(a,b)=>a+Math.random()*(b-a);
  let w=0,h=0,p=[],b=[],m=null,raf=0,vis=false;
  new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,2);w=nav.clientWidth;h=nav.clientHeight;cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);const n=Math.max(12,Math.min(44,w*h/3600|0));while(p.length<n)p.push({g:G[Math.random()*G.length|0],x:r(0,w),y:r(0,h),vx:0,vy:0,s:r(12,17),a:r(.2,.42),k:0});p.length=n}).observe(nav);
  const go=()=>{if(!raf&&vis&&!document.hidden)raf=requestAnimationFrame(tick)};
  function tick(){raf=0;c.clearRect(0,0,w,h);c.fillStyle='#FF5A1F';c.textAlign='center';
    for(const q of p){if(m){const x=q.x-m.x,y=q.y-m.y,d=Math.hypot(x,y);if(d<90&&d>.1){const f=(1-d/90)*.6;q.vx+=x/d*f;q.vy+=y/d*f;q.k=Math.min(1,q.k+.18)}}
      q.k*=.93;q.vx=q.vx*.97+r(-.004,.0055);q.vy=q.vy*.97+r(-.003,.003);q.x=(q.x+q.vx+w+40)%(w+40);q.y=(q.y+q.vy+h+20)%(h+20);
      c.globalAlpha=Math.min(.95,q.a+q.k*.6);c.font=q.s+'px ui-monospace,Menlo,Consolas,monospace';c.fillText(q.g,q.x-20,q.y-10)}
    b=b.filter(q=>(q.life-=.022)>0);for(const q of b){q.x+=q.vx*=.95;q.y+=q.vy*=.95;c.globalAlpha=q.life;c.font='bold 16px monospace';c.fillText(q.g,q.x,q.y)}go()}
  const at=e=>{const o=nav.getBoundingClientRect();return{x:e.clientX-o.left,y:e.clientY-o.top}};
  nav.addEventListener('pointermove',e=>m=at(e),{passive:true});nav.addEventListener('pointerleave',()=>m=null);
  nav.addEventListener('pointerdown',e=>{const o=at(e);for(let i=0;i<12;i++){const a=i/12*6.28,s=r(1.5,4);b.push({g:'{}<>/;01=*#'[Math.random()*11|0],...o,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1})}});
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;go()}).observe(nav);document.addEventListener('visibilitychange',go);
})();

/* terminal */
(()=>{
  const dlg=$('#terminal'),body=$('.tb',dlg),input=$('input',dlg),past=[];let pi=0,boot=false;
  const PAGES={home:'',services:'#services',work:'#work',portfolio:'#work',contact:'#contact',about:'about.html',resume:'about.html#experience',pricing:'pricing.html',pos:'restaurant-pos/'+(document.body.dataset.ix||'')};
  const print=(t,k='out')=>{const d=document.createElement('div');d.className='term-line term-line-'+k;d.textContent=t;body.append(d);body.scrollTop=body.scrollHeight};
  const C={
    help:()=>['Available commands:','  about              short bio','  skills             what I actually work with','  projects           list of things I\'ve shipped','  open <page>        '+Object.keys(PAGES).join(' | '),'  contact            how to reach me','  whoami             guess','  theme <dark|light> switch the site theme','  date               current date and time','  echo <text>        repeats text back','  clear              clear the screen','  exit               close this terminal'].forEach(l=>print(l)),
    about:()=>['Khattab Afifi, founder of Khatwa Code, a small software studio in Kigali, Rwanda.','Full-stack: fintech, e-commerce and point-of-sale systems, web and mobile.',"Type 'open about' to read the full page."].forEach(l=>print(l)),
    skills:()=>['Backend (Laravel, NestJS)','Frontend (React)','Mobile (React Native, Flutter)','Databases and PostgreSQL','Mobile phone repair','Data analysis'].forEach(s=>print('  * '+s)),
    projects:()=>{[['restaurant-pos','Restaurant POS'],['amisam','AMISAM, savings and microfinance'],['soko','SOKO, multi-vendor marketplace'],['sijil','Sijil, offline POS and billing'],['rwanda-id-scanner','Rwanda ID Scanner']].forEach(([a,b])=>print('  '+a.padEnd(20)+b,'accent'));print("Type 'open work' to see them with screenshots.",'dim')},
    open:a=>{const k=a.toLowerCase();if(!(k in PAGES))return print('Usage: open <'+Object.keys(PAGES).join('|')+'>','err');print('Opening '+k+'…');setTimeout(()=>{dlg.close();const home=document.body.dataset.home,t=PAGES[k];if(t[0]==='#'&&$('#services'))location.hash=t;else location.href=t[0]==='#'||!t?home+t:document.body.dataset.base+t},350)},
    contact:()=>['Email:    khattabafas@gmail.com','Phone:    +250 795-461-456','LinkedIn: linkedin.com/in/khattab-mohamed-8b2550388','Social:   @khatwacode on Facebook, Instagram, TikTok and X',"Type 'open contact' to use the contact form."].forEach(l=>print(l)),
    whoami:()=>print("A visitor with good taste, checking a founder's terminal for fun. Respect.",'accent'),
    sudo:()=>{print('Permission denied: you are not root here.','err');print("But I'll happily grant you my email instead: khattabafas@gmail.com")},
    theme:a=>/^(dark|light)$/i.test(a)?(setTheme(a.toLowerCase()),print('Theme set to '+a+'.')):print('Usage: theme <dark|light>','err'),
    date:()=>print(new Date().toString()),echo:a=>print(a),
    hire:()=>print("Let's talk. Type 'open contact' or email khattabafas@gmail.com directly.",'accent'),
    clear:()=>body.replaceChildren(),exit:()=>dlg.close()};
  C.ls=C.projects;C.cls=C.clear;
  $('#term').onclick=()=>{dlg.showModal();if(!boot){boot=true;print('Khatwa Code terminal v2.0','dim');print("Type 'help' to see what this does.",'dim')}input.focus()};
  body.onclick=()=>input.focus();
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'){const v=input.value.trim();input.value='';if(!v)return;print(v,'cmd');past.push(v);pi=past.length;const[c,...a]=v.split(/\s+/),k=c.toLowerCase();Object.hasOwn(C,k)?C[k](a.join(' ')):print('command not found: '+c+", type 'help'",'err')}
    else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();pi=Math.max(0,Math.min(past.length,pi+(e.key==='ArrowUp'?-1:1)));input.value=past[pi]||''}});
})();
