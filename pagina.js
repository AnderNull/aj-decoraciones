{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
let pal = PALETAS[0], ref = '';

// Contenido
$('#works').innerHTML = TRABAJOS.map((w,i)=>`<button class="work" type="button" data-i="${i}"><span><img src="img/${w.img}.jpg" alt="${w.alt}" loading="lazy" width="906" height="906"></span><span class="cap"><strong>${w.t}</strong><em>${w.d}</em><br><u>Quiero algo así</u></span></button>`).join('');
$('#serv').innerHTML = SERVICIOS.map((s,i)=>`<li><a href="#cotizar" data-que="${s.que}" data-img="${s.img}"><img src="img/${s.img}.jpg" alt="" loading="lazy" width="72" height="72"><b>${s.n}</b><span>${s.d}</span></a></li>`).join('');
$('#que').innerHTML = ['Arco o guirnalda','Figura en globoflexia','Columnas','Globos colgantes','Números y letras','Luz LED y neón','No sé, quiero ideas'].map(o=>`<option>${o}</option>`).join('');
$$('.pal').forEach(c=>c.innerHTML = PALETAS.map(p=>{ const k=[p.latex[0],p.latex[1],p.metal]; return `<button type="button" data-p="${p.id}" aria-label="${p.n}" title="${p.n}"><i style="background:conic-gradient(${k[0]} 0 33.3%,${k[1]} 0 66.6%,${k[2]} 0)"></i></button>`; }).join(''));

// Colores: el arco y toda la página cambian juntos
function usar(id, arco = true) {
  pal = PALETAS.find(p=>p.id===id) || pal;
  for (const k of ['bg','ink','acc','on']) raiz.style.setProperty('--'+k, pal[k]);
  $$('.pal button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.p===pal.id));
  raiz.classList.toggle('tinta', parseInt(pal.ink.slice(1,3),16)<128);
  if (arco) ARCO.paleta(pal);
  mensaje();
}
$$('.pal').forEach(c=>c.addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) usar(b.dataset.p); }));

// Cotizador
function mensaje() {
  const f=$('#fecha').value, l=$('#lugar').value.trim(), n=$('#nota').value.trim();
  const fecha=f?new Date(f+'T12:00').toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'';
  const t=['Hola, AJ Decoraciones. Quiero cotizar un montaje con globos.','',`Ocasión: ${$('#ocasion').value}`,`Me gustaría: ${$('#que').value}`,`Colores: ${pal.n}`,ref&&`Como este trabajo: ${ref}`,fecha&&`Fecha: ${fecha}`,l&&`Lugar: ${l}`,n&&`Detalles: ${n}`].filter(x=>x||x==='').join('\n');
  $('#msg').textContent=t;
  $('#wa1').href='https://wa.me/573164255966?text='+encodeURIComponent(t);
  $('#wa2').href='https://wa.me/573168318432?text='+encodeURIComponent(t);
}
{ const h=new Date(); $('#fecha').min=`${h.getFullYear()}-${String(h.getMonth()+1).padStart(2,'0')}-${String(h.getDate()).padStart(2,'0')}`; }
$('#f').addEventListener('input',mensaje); $('#f').addEventListener('submit',e=>e.preventDefault());
$('#works').addEventListener('click',e=>{ const b=e.target.closest('.work'); if(!b) return; const w=TRABAJOS[b.dataset.i]; ref=w.t; $('#que').value=w.que; usar(w.p); $('#cotizar').scrollIntoView(); });
document.addEventListener('click',e=>{ const a=e.target.closest('[data-que]'); if(a){ $('#que').value=a.dataset.que; ref=''; mensaje(); } });
$('#copy').addEventListener('click',async e=>{ try{ await navigator.clipboard.writeText($('#msg').textContent); e.target.textContent='Mensaje copiado'; }catch{ e.target.textContent='No se pudo copiar. Selecciona el texto de arriba.'; } setTimeout(()=>e.target.textContent='Copiar el mensaje',2500); });

// Foto redonda que sigue al cursor en los servicios
const peek=$('#peek'); let px=0,py=0,tx=0,ty=0,act=false;
$('#serv').addEventListener('pointermove',e=>{ const a=e.target.closest('a'); if(!a) return; tx=Math.min(innerWidth-320,e.clientX+40); ty=Math.max(10,Math.min(innerHeight-310,e.clientY-150)); if(!act){px=tx;py=ty;} const s=`img/${a.dataset.img}.jpg`; if(peek.getAttribute('src')!==s) peek.src=s; peek.classList.add('on'); if(!act){act=true;sigue();} });
$('#serv').addEventListener('pointerleave',()=>{ peek.classList.remove('on'); act=false; });
function sigue(){ px+=(tx-px)*.16; py+=(ty-py)*.16; peek.style.transform=`translate(${px}px,${py}px)`; if(act) requestAnimationFrame(sigue); }

// Manguera LED que se enciende detrás de los trabajos
const sec=$('#trabajos'), rutas=$$('#led path'); let largo=0;
function ruta(){ const w=sec.clientWidth, h=sec.clientHeight, n=Math.max(5,Math.round(h/520)); let d=`M ${w*.5} -40`, x=w*.5, y=-40;
  for(let i=1;i<=n;i++){ const nx=i===n?w*.5:(i%2?w*.93:w*.07), ny=h*i/n; d+=` C ${x} ${y+(ny-y)*.55}, ${nx} ${ny-(ny-y)*.55}, ${nx} ${ny}`; x=nx;y=ny; }
  rutas.forEach(p=>p.setAttribute('d',d)); largo=rutas[0].getTotalLength(); rutas.forEach(p=>p.style.strokeDasharray=largo); mover(); }

const ini=$('#inicio'), intro=$('.intro'), door=$('.door'), palH=$('#palHero'), cab=$('header');
function mover(){
  const v=innerHeight, p=Math.min(1,Math.max(0,-ini.getBoundingClientRect().top/Math.max(1,ini.offsetHeight-v)));
  cab.classList.toggle('on', scrollY>ini.offsetHeight-v*.6);
  if(ARCO.ok){ ARCO.avance(Math.min(1,p/.85)); const a=Math.max(0,1-p*4), z=Math.min(1,Math.max(0,(p-.08)/.62)), e=z*z*(3-2*z);
    intro.style.opacity=a; intro.style.transform=`scale(${1+p*1.4})`; intro.style.visibility=a?'':'hidden'; palH.style.opacity=a; palH.style.visibility=a?'':'hidden';
    door.style.opacity=Math.min(1,z*3); door.style.transform=`scale(${.42+e*.58})`; }
  const r=sec.getBoundingClientRect(), k=quieto?1:Math.min(1,Math.max(0,(v*.72-r.top)/r.height)); rutas.forEach(q=>q.style.strokeDashoffset=largo*(1-k));
}
let pide=false; addEventListener('scroll',()=>{ if(!pide){pide=true;requestAnimationFrame(()=>{pide=false;mover();});} },{passive:true});
const ro=new ResizeObserver(ruta); ro.observe(sec);
usar(PALETAS[0].id,false); ruta();
}
