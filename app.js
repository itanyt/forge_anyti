
/* ---------- menu mobile ---------- */
(function(){
  const b=document.getElementById('burger'), m=document.getElementById('mnu');
  if(!b||!m) return;
  const set=(o)=>{b.setAttribute('aria-expanded',o); m.classList.toggle('open',o)};
  b.addEventListener('click',()=>set(b.getAttribute('aria-expanded')!=='true'));
  m.addEventListener('click',e=>{if(e.target.tagName==='A') set(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape') set(false)});
  document.addEventListener('click',e=>{
    if(!m.contains(e.target)&&!b.contains(e.target)) set(false);
  });
  matchMedia('(min-width:881px)').addEventListener('change',e=>{if(e.matches) set(false)});
})();

// nav com borda ao rolar
const hd=document.getElementById('hd');
addEventListener('scroll',()=>hd.classList.toggle('stuck',scrollY>8),{passive:true});

// montagem do hero
addEventListener('load',()=>document.body.classList.add('go'));
document.body.classList.add('go');

// revelações no scroll
const io=new IntersectionObserver(es=>{
  es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})
},{threshold:.12,rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.rev').forEach(el=>io.observe(el));


/* ---------- grade cinética (canvas de fundo) ---------- */
(function(){
  const cv=document.querySelector('.kgrid'); if(!cv) return;
  const host=cv.parentElement, ctx=cv.getContext('2d',{alpha:false});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse=matchMedia('(pointer: coarse)').matches;

  const CELL=coarse?76:58, RADIUS=coarse?300:260, WARP=coarse?20:24, DOT=28, EASE=.08;
  const FPS=coarse?30:60, FRAME=1000/FPS;
  const BASE={r:255,g:255,b:255,a:.16};
  const ACTIVE={r:232,g:145,b:63,a:.95};
  const NODE={r:244,g:176,b:113,a:1};
  const GLOW='232,145,63';

  let W=0,H=0,dpr=1,raf=0,live=false,last=0,t0=performance.now(),nextPulse=t0+2600;
  const m={x:-9999,y:-9999};
  let pointer=null;                       // posição real do cursor, quando houver
  let ripples=[];

  const lp=(a,b,t)=>a+(b-a)*t;
  const col=(t)=>`rgba(${Math.round(lp(BASE.r,ACTIVE.r,t))},${Math.round(lp(BASE.g,ACTIVE.g,t))},${Math.round(lp(BASE.b,ACTIVE.b,t))},${lp(BASE.a,ACTIVE.a,t).toFixed(3)})`;

  // ponto que passeia sozinho — mantém a grade viva sem cursor
  function ambient(now){
    const s=(now-t0);
    return {x:W*(.5+.33*Math.sin(s*.00021)+.08*Math.sin(s*.00071)),
            y:H*(.5+.31*Math.sin(s*.00034+1.1)+.07*Math.cos(s*.00059))};
  }

  function size(){
    const r=host.getBoundingClientRect();
    dpr=Math.min(devicePixelRatio||1,2);
    W=Math.round(r.width); H=Math.round(r.height);
    cv.width=W*dpr; cv.height=H*dpr;
    cv.style.width=W+'px'; cv.style.height=H+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  function warp(gx,gy,c,r,cols,rows){
    const pin=(v,n)=>{const k=Math.min(v/1.5,(n-1-v)/1.5,1);return k*k};
    const p=pin(c,cols)*pin(r,rows);
    const dx=gx-m.x, dy=gy-m.y, d=Math.hypot(dx,dy);
    const prox=Math.max(0,1-d/RADIUS)*p;
    let ox=0,oy=0;
    for(const rp of ripples){
      const ddx=gx-rp.x, ddy=gy-rp.y, diff=Math.hypot(ddx,ddy)-rp.radius;
      if(Math.abs(diff)<60){
        const s=(1-Math.abs(diff)/60)*rp.opacity*17*p, a=Math.atan2(ddy,ddx), sg=diff<0?-1:1;
        ox-=Math.cos(a)*s*sg; oy-=Math.sin(a)*s*sg;
      }
    }
    if(d<RADIUS&&d>0&&p>0){
      const t=d/RADIUS, e=t<.01?0:(1-t)*(1-t)*Math.min(1,d/60), amt=e*WARP*p, a=Math.atan2(dy,dx);
      return {x:gx-Math.cos(a)*amt+ox, y:gy-Math.sin(a)*amt+oy, prox};
    }
    return {x:gx+ox, y:gy+oy, prox};
  }

  function draw(now){
    ctx.fillStyle='#141619'; ctx.fillRect(0,0,W,H);

    ctx.fillStyle='rgba(255,255,255,0.065)';
    for(let x=DOT/2;x<W;x+=DOT) for(let y=DOT/2;y<H;y+=DOT){
      ctx.beginPath(); ctx.arc(x,y,.7,0,6.2832); ctx.fill();
    }

    for(let i=ripples.length-1;i>=0;i--){
      const rp=ripples[i], age=(now-rp.born)/1000;
      rp.radius=Math.max(0,age*380); rp.opacity=Math.max(0,1-age*(rp.soft?.55:1.2));
      if(rp.opacity<=0) ripples.splice(i,1);
    }

    const cols=Math.max(2,Math.ceil(W/CELL))+1, rows=Math.max(2,Math.ceil(H/CELL))+1;
    const cw=W/(cols-1), ch=H/(rows-1);
    const P=[];
    for(let r=0;r<rows;r++){ P[r]=[]; for(let c=0;c<cols;c++) P[r][c]=warp(c*cw,r*ch,c,r,cols,rows); }

    const seg=(a,b)=>{
      const av=(a.prox+b.prox)/2, t=av*av*(3-2*av);
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
      ctx.strokeStyle=col(t); ctx.lineWidth=lp(.8,1.5,t); ctx.stroke();
    };
    for(let r=0;r<rows;r++) for(let c=0;c<cols-1;c++) seg(P[r][c],P[r][c+1]);
    for(let c=0;c<cols;c++) for(let r=0;r<rows-1;r++) seg(P[r][c],P[r+1][c]);

    for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
      const p=P[r][c], t=p.prox*p.prox*(3-2*p.prox), rad=lp(1.7,3.2,t);
      if(t>.25){
        const gr=rad+lp(0,8,(t-.25)/.75);
        const g=ctx.createRadialGradient(p.x,p.y,rad*.5,p.x,p.y,gr);
        g.addColorStop(0,`rgba(${GLOW},${(t*.36).toFixed(3)})`); g.addColorStop(1,`rgba(${GLOW},0)`);
        ctx.beginPath(); ctx.arc(p.x,p.y,gr,0,6.2832); ctx.fillStyle=g; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(p.x,p.y,rad,0,6.2832);
      ctx.fillStyle=`rgba(${Math.round(lp(255,NODE.r,t))},${Math.round(lp(255,NODE.g,t))},${Math.round(lp(255,NODE.b,t))},${lp(.22,1,t).toFixed(3)})`;
      ctx.fill();
    }

    for(const rp of ripples){
      ctx.beginPath(); ctx.arc(rp.x,rp.y,Math.max(0,rp.radius),0,6.2832);
      ctx.strokeStyle=`rgba(${GLOW},${(rp.opacity*(rp.soft?.16:.3)).toFixed(3)})`;
      ctx.lineWidth=1.4; ctx.stroke();
    }
  }

  function loop(now){
    raf=requestAnimationFrame(loop);
    if(now-last<FRAME) return;
    last=now;
    const tg=pointer||ambient(now);
    if(m.x===-9999){ m.x=tg.x; m.y=tg.y; }
    m.x=lp(m.x,tg.x,EASE); m.y=lp(m.y,tg.y,EASE);
    if(!pointer&&now>nextPulse){                 // pulso lento quando ninguém interage
      ripples.push({x:m.x,y:m.y,radius:0,opacity:1,born:now,soft:true});
      nextPulse=now+7000;
    }
    draw(now);
  }
  function start(){ if(live||reduce) return; live=true; last=0; raf=requestAnimationFrame(loop); }
  function stop(){ live=false; cancelAnimationFrame(raf); }

  size();
  const a0=ambient(performance.now()); m.x=a0.x; m.y=a0.y; draw(performance.now());
  addEventListener('resize',()=>{size(); if(!live) draw(performance.now())},{passive:true});

  if(!reduce){
    if(!coarse){
      host.addEventListener('pointermove',e=>{
        const r=host.getBoundingClientRect(); pointer={x:e.clientX-r.left,y:e.clientY-r.top};
      },{passive:true});
      host.addEventListener('pointerleave',()=>{pointer=null; nextPulse=performance.now()+3000},{passive:true});
      host.addEventListener('click',e=>{
        const r=host.getBoundingClientRect();
        ripples.push({x:e.clientX-r.left,y:e.clientY-r.top,radius:0,opacity:1,born:performance.now()});
      });
    }
    new IntersectionObserver(es=>es[0].isIntersecting?start():stop(),{threshold:.02}).observe(host);
    document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  }
})();

/* ---------- formulário → WhatsApp ---------- */
const WA="5535999408946";
let formOpened=0;
const ovl=document.getElementById('ovl'), sheet=document.getElementById('sheet');
let lastFocus=null;

function openForm(e){
  if(e) e.preventDefault();
  lastFocus=document.activeElement;
  ovl.hidden=false; ovl.classList.add('open');
  document.body.style.overflow='hidden';
  formOpened=Date.now();
  setTimeout(()=>document.getElementById('i-nome').focus(),60);
}
function closeForm(){
  ovl.classList.remove('open'); ovl.hidden=true;
  document.body.style.overflow='';
  if(lastFocus) lastFocus.focus();
}
document.querySelectorAll('a[href="#falar"], #fsend-open, .js-form').forEach(a=>{});
document.querySelectorAll('.btn-primary, .btn-light, .nav .cta').forEach(b=>b.addEventListener('click',openForm));
document.getElementById('fclose').addEventListener('click',closeForm);
ovl.addEventListener('click',e=>{if(e.target===ovl) closeForm()});
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!ovl.hidden) closeForm();
  if(e.key==='Tab'&&!ovl.hidden){
    const f=sheet.querySelectorAll('button,input,select,textarea');
    const a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
    else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  }
});

// máscara de telefone
const fone=document.getElementById('i-fone');
fone.addEventListener('input',()=>{
  let v=fone.value.replace(/\D/g,'').slice(0,11);
  if(v.length>10) v=v.replace(/(\d{2})(\d{5})(\d{0,4})/,'($1) $2-$3');
  else if(v.length>6) v=v.replace(/(\d{2})(\d{4})(\d{0,4})/,'($1) $2-$3');
  else if(v.length>2) v=v.replace(/(\d{2})(\d{0,5})/,'($1) $2');
  fone.value=v.trim().replace(/[-\s]$/,'');
});

['i-nome','i-fone','i-tipo'].forEach(id=>{
  const el=document.getElementById(id);
  ['input','change'].forEach(ev=>el.addEventListener(ev,()=>el.closest('.field').classList.remove('bad')));
});

function bad(id,cond){document.getElementById(id).classList.toggle('bad',cond);return cond}

document.getElementById('fsend').addEventListener('click',()=>{
  const nome=document.getElementById('i-nome').value.trim();
  const tel=document.getElementById('i-fone').value.replace(/\D/g,'');
  const emp=document.getElementById('i-emp').value.trim();
  const tipo=document.getElementById('i-tipo').value;
  const msg=document.getElementById('i-msg').value.trim();

  // anti-spam: campo isca + tempo mínimo de preenchimento
  if(document.getElementById('i-web').value !== '' || Date.now()-formOpened < 1500) return;

  let e=false;
  e = bad('f-nome', nome.length<2) || e;
  e = bad('f-fone', tel.length<10) || e;
  e = bad('f-tipo', !tipo) || e;
  if(e){ sheet.querySelector('.bad input, .bad select')?.focus(); return; }

  const p=new URLSearchParams(location.search);
  const origem=p.get('utm_source')||p.get('origem');

  const linhas=[
    'Olá! Vim pelo site da Forge.',
    '',
    'Nome: '+nome,
    'WhatsApp: '+document.getElementById('i-fone').value,
    emp ? 'Empresa: '+emp : null,
    'Preciso de: '+tipo,
    msg ? '' : null,
    msg ? msg.slice(0,600) : null,
    origem ? '' : null,
    origem ? '(origem: '+origem.replace(/[^\w .-]/g,'').slice(0,40)+')' : null
  ].filter(l=>l!==null);

  location.href='https://wa.me/'+WA+'?text='+encodeURIComponent(linhas.join('\n'));
});

