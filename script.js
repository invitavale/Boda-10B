{
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
const app=$('#app'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,fecha=new Date(document.body.dataset.ivFecha);
const audio=$('#audio'),mus=$('#musica'),limita=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

const sonar=()=>{audio.volume=.55;audio.play().then(()=>mus.setAttribute('aria-pressed','true')).catch(()=>{})};
const suave=x=>x*x*(3-2*x);

/* cortina: la tela cerrada se recoge fila por fila hasta coincidir con la cortina ilustrada.
   FILAS = [altura, borde izquierdo, borde derecho] de la columna de tela en img/cortina.webp */
const FILAS=[[0.198,0.055,0.529],[0.223,0.057,0.523],[0.249,0.06,0.516],[0.275,0.062,0.505],[0.3,0.065,0.495],[0.326,0.068,0.482],[0.352,0.07,0.466],[0.377,0.076,0.451],[0.403,0.081,0.43],[0.429,0.089,0.409],[0.455,0.096,0.383],[0.48,0.112,0.352],[0.506,0.125,0.312],[0.532,0.112,0.289],[0.557,0.102,0.294],[0.583,0.094,0.305],[0.609,0.083,0.315],[0.634,0.076,0.326],[0.66,0.065,0.333],[0.686,0.057,0.344],[0.711,0.049,0.354],[0.737,0.042,0.362],[0.763,0.036,0.37],[0.789,0.031,0.375],[0.814,0.026,0.385],[0.84,0.023,0.396],[0.866,0.018,0.406],[0.891,0.016,0.414],[0.917,0.016,0.438],[0.943,0.0,0.487],[0.968,0.0,0.565]];
const tela=new Image();tela.src='img/tela.jpg';
const fila=v=>{let k=1;while(k<FILAS.length-1&&FILAS[k][0]<v)k++;const a=FILAS[k-1],b=FILAS[k],f=limita((v-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]};
const Cortina=(caja,x0)=>{const an=.62;
  caja.innerHTML='<canvas></canvas>'+[0,1].map(d=>['cortina|c','cenefa|c z','ramo|r'].map(t=>{const[n,k]=t.split('|'),lado=d?'right':'left',es=d?'transform:scaleX(-1);':'';return`<img class="${k}" src="img/${n}.webp" alt="" style="${es}${lado}:${k==='r'?0:x0*100}%;${k==='r'?'':`width:${an*100}%`}">`}).join('')).join('');
  const cv=$('canvas',caja),g=cv.getContext('2d'),reales=$$('.c:not(.z)',caja),ramos=$$('.r',caja);let ult=-1,W=0,H=0;
  const pinta=p=>{
    const w=caja.clientWidth,h=caja.clientHeight;if(p===ult&&w===W&&h===H)return;ult=p;
    const d=Math.min(2,devicePixelRatio||1);if(w!==W||h!==H){W=w;H=h;cv.width=w*d;cv.height=h*d}
    const real=limita((p-.8)/.2);reales.forEach(e=>e.style.opacity=real);
    ramos.forEach(e=>{const q=suave(limita((p-.55)/.4));e.style.opacity=q;e.style.scale=.6+.4*q});
    g.clearRect(0,0,cv.width,cv.height);if(real>=1||!tela.naturalWidth)return;
    const paso=3,tw=tela.naturalWidth,th=tela.naturalHeight;
    for(let y=h*.02;y<h;y+=paso){const v=y/h,dist=1-Math.exp(-(((v-.53)/.3)**2)),q=suave(limita(p/.8*1.4-.4*dist)),[l,r]=fila(v);
      const a=(-6)*(1-q)+(x0+l*an)*w*q,b=(w/2+2)*(1-q)+(x0+r*an)*w*q,o=Math.sin(v*9+p*5)*5*Math.sin(p*Math.PI)*(1-q*.4),sy=v*(th-6),X=a*d,A=(b-a+o)*d;
      g.drawImage(tela,0,sy,tw,4,X,y*d,A,paso*d+1);
      g.save();g.setTransform(-1,0,0,1,cv.width,0);g.drawImage(tela,0,sy,tw,4,X,y*d,A,paso*d+1);g.restore()}
  };
  tela.addEventListener('load',()=>{const p=Math.max(0,ult);ult=-1;pinta(p)});return pinta};
const cort1=Cortina($('#cort1'),-.12),cort2=Cortina($('#cort2'),-.17);cort1(0);
let abre1=0;addEventListener('resize',()=>cort1(abre1));

/* entrada: la solapa se levanta con su sello, entra la luz y se recogen las cortinas */
let abierta=false;
$('#abrir').onclick=()=>{
  if(abierta)return;abierta=true;sonar();
  const k=quieto?.05:1,en=(t,f)=>setTimeout(f,t*k),pon=c=>app.classList.add(c);
  pon('e1');en(1650,()=>pon('e2'));en(2650,()=>pon('e3'));en(3700,()=>pon('e4'));
  en(2950,()=>{const t0=performance.now(),dur=2700*k,paso=t=>{const u=limita((t-t0)/dur);abre1=u<.5?2*u*u:1-2*(1-u)*(1-u);cort1(abre1);if(u<1)requestAnimationFrame(paso)};requestAnimationFrame(paso)});
  $$('.lampara i').forEach((v,i)=>en(4300+i*220,()=>v.classList.add('on')));
  en(4500,()=>{pon('e6');document.documentElement.classList.remove('cerrado')});
};
mus.onclick=()=>{if(audio.paused)sonar();else{audio.pause();mus.setAttribute('aria-pressed','false')}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!audio.paused){audio.pause();audio.dataset.v=1}else if(!document.hidden&&audio.dataset.v){delete audio.dataset.v;sonar()}});

/* cuenta regresiva */
const cs=$$('#cuenta b'),cuenta=()=>{const s=Math.max(0,Math.floor((fecha-Date.now())/1000));[s/86400,s/3600%24,s/60%60,s%60].forEach((v,i)=>cs[i].textContent=Math.floor(v))};
cuenta();setInterval(cuenta,1000);

/* calendario con corona de laurel */
{const [y,m,d]=document.body.dataset.ivFecha.slice(0,10).split('-').map(Number),ini=(new Date(y,m-1,1).getDay()+6)%7,n=new Date(y,m,0).getDate();
 let hojas='';for(let i=0;i<22;i++){const a=(i/22)*344+98,s=i%2?1:-1;hojas+=`<path transform="rotate(${a} 50 50) translate(50 ${s>0?12:15}) rotate(${s*32})" d="M0 0Q7-6 15 0Q7 6 0 0" fill="${i%3?'#5d7440':'#86a05a'}"/>`}
 $('#cal').innerHTML=`<p>${new Date(y,m-1,1).toLocaleDateString('es-DO',{month:'long',year:'numeric'})}</p><div>${'LMMJVSD'.split('').map(x=>`<span class="d">${x}</span>`).join('')}${'<span></span>'.repeat(ini)}${Array.from({length:n},(_,i)=>i+1===d?`<span class="hoy">${d}<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="36" fill="none" stroke="#5d7440" stroke-width="1.4"/>${hojas}</svg></span>`:`<span>${i+1}</span>`).join('')}</div>`}

/* itinerario: una o dos pasadas de dedo y la cortina queda recogida; las agujas llegan a la hora */
const itin=$('#itin'),hh=$('#hh'),mm=$('#mm'),meta=(([h,m])=>h*60+ +m)($('.reloj').dataset.h.split(':'));
const pintaItin=()=>{const r=itin.getBoundingClientRect(),v=innerHeight;if(r.bottom<-50||r.top>v+50)return;
  const p=limita((v*.55-r.top)/(v*.85));cort2(p);const t=meta-45*(1-suave(p));hh.style.transform=`rotate(${t/2%360}deg)`;mm.style.transform=`rotate(${t*6%360}deg)`};

/* rama que crece y florece */
const rama=$('#rama'),tallo=$('#tallo'),arts=$$('article',rama),largo=tallo.getTotalLength(),piezas=[];
const svgR=$('svg',rama);
const pt=u=>{const q=tallo.getPointAtLength(u*largo);return[q.x,q.y/6]};
for(let i=1;i<25;i++){const u=i/25,[x,y]=pt(u),[x2,y2]=pt(u+.01),e=document.createElement('i'),an=Math.atan2((y2-y)*8,(x2-x)*3.5)*180/Math.PI;
  e.className='h';e.style.cssText=`left:${x}%;top:${y}%;rotate:${an+(i%2?48:-48)}deg`;rama.append(e);piezas.push([y/100,e])}
arts.forEach(a=>{const y=parseFloat(a.style.top);let u=0;while(pt(u)[1]<y&&u<1)u+=.004;const e=new Image();e.src='img/lirio.webp';e.alt='';e.className='fl';e.style.left=pt(u)[0]+'%';e.style.top=y+'%';rama.append(e);piezas.push([y/100,e],[y/100,a])});
const pintaRama=()=>{const r=rama.getBoundingClientRect(),p=limita((innerHeight*.72-r.top)/r.height);svgR.style.clipPath=`inset(0 -10% ${(1-p)*100}% -10%)`;piezas.forEach(([y,e])=>e.classList.toggle('on',p>=y))};

/* los novios se van por el camino: horizonte al 28% de la imagen */
const cierre=$('#cierre'),carro=$('#carro'),camino=$('#camino'),adios=$('#adios');
const pintaCarro=()=>{const r=cierre.getBoundingClientRect(),v=innerHeight;if(r.top>v+50)return;
  const t=limita((v*.12-r.top)/(r.height-v*.92)),p=quieto?.35:limita(t/.74),ad=suave(limita((t-.6)/.26)),q=2.15*Math.pow(.3/2.15,p),y=.28+.2*q,s=q/2.15;
  carro.style.transform=`translate(${Math.sin(p*9)*3*s}px,${y*camino.clientHeight+Math.sin(p*70)*1.4*s}px) scale(${s}) rotate(${Math.sin(p*38)*.35}deg)`;carro.style.opacity=1-.35*limita((p-.6)/.4);adios.style.opacity=ad;adios.style.transform=`translateY(${(1-ad)*36}px)`};

let pend=false;const port=$('.portada'),resto=$('.resto');const todo=()=>{pend=false;port.classList.toggle('fuera',resto.getBoundingClientRect().top<-60);pintaItin();pintaRama();pintaCarro()},pide=()=>{if(!pend){pend=true;requestAnimationFrame(todo)}};
addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);todo();

/* aparecer al bajar */
const ojo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');ojo.unobserve(e.target)}}),{rootMargin:'0px 0px -12%'});
$$('.rv').forEach(e=>ojo.observe(e));

/* petalos */
const petalos=(donde,n,alto,veces)=>{for(let i=0;i<n;i++){const e=document.createElement('i'),d=6+Math.random()*7;e.className='petalo';e.style.cssText=`left:${Math.random()*100}%;--x:${Math.random()*120-60}px;--y:${alto}px;scale:${.6+Math.random()*.7};animation-duration:${veces?d*.55:d}s;animation-delay:${veces?Math.random()*1.4:-Math.random()*d}s;animation-iteration-count:${veces||'infinite'}`;donde.append(e);if(veces)e.onanimationend=()=>e.remove()}};
if(!quieto){petalos($('#padres'),12,680);
 document.addEventListener('invitavale:respondido',e=>{if(!e.detail.asiste)return;const c=document.createElement('div');c.style.cssText='position:fixed;inset:0;z-index:18;pointer-events:none;overflow:hidden';document.body.append(c);petalos(c,46,innerHeight+60,1);setTimeout(()=>c.remove(),10000)})}

/* ventanas y copiar */
$$('[data-modal]').forEach(b=>b.onclick=()=>$('#'+b.dataset.modal).showModal());
$$('dialog').forEach(d=>d.onclick=e=>{if(e.target===d||e.target.closest('.x'))d.close()});
$$('[data-copia]').forEach(b=>b.onclick=()=>{const u=$('u',b);navigator.clipboard.writeText(b.dataset.copia).then(()=>u.textContent='Copiado').catch(()=>u.textContent='Mantén presionado para copiar');setTimeout(()=>u.textContent='Copiar',2200)});
}
