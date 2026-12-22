// Arco de globos en 3D: se infla al cargar, se aparta del cursor, revienta con un toque
// y se cruza al bajar por la página. Expone ARCO.paleta(p) y ARCO.avance(0..1).
const ARCO = (() => {
  const nada = { paleta(){}, avance(){}, ok:false };
  const cv = document.getElementById('arco');
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let R;
  try { R = new THREE.WebGLRenderer({ canvas:cv, alpha:true, antialias:true, powerPreference:'high-performance' }); }
  catch (e) { document.documentElement.classList.add('sin3d'); return nada; }

  const movil = innerWidth < 820;
  R.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.75 : 2));
  R.outputEncoding = THREE.sRGBEncoding;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .9;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;

  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(35, 1, .1, 60), Z0 = 12;
  let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const V = (x,y,z) => new THREE.Vector3(x,y,z), col = h => new THREE.Color(h).convertSRGBToLinear();

  // Estudio con luces suaves: es lo que se refleja en los globos cromados.
  { const e = new THREE.Scene();
    e.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16), new THREE.MeshBasicMaterial({ color:0x4a4a52, side:THREE.BackSide })));
    const panel = (x,y,z,w,h,i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({ side:THREE.DoubleSide })); m.material.color.setScalar(i); m.position.set(x,y,z); m.lookAt(0,0,0); e.add(m); };
    panel(-7,9,8,6,4,9); panel(9,5,7,2,8,6); panel(0,12,-2,12,3,5); panel(-11,-1,3,2,9,3); panel(3,-10,6,12,5,.7);
    const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(e,.02).texture; }
  const sol = new THREE.DirectionalLight(0xffffff, 1.5); sol.position.set(-5,9,9); sol.castShadow = true;
  sol.shadow.mapSize.setScalar(movil ? 1024 : 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  Object.assign(sol.shadow.camera, { left:-9, right:9, top:7, bottom:-7, near:1, far:30 }); S.add(sol);

  const geo = new THREE.SphereGeometry(1, movil ? 28 : 40, movil ? 20 : 28);
  { const p = geo.attributes.position; for (let i=0;i<p.count;i++){ const y=p.getY(i), k=y<0?1-.13*y*y:1; p.setXYZ(i,p.getX(i)*k,y*1.07,p.getZ(i)*k); } geo.computeVertexNormals(); }
  const mats = {
    latex:new THREE.MeshPhysicalMaterial({ roughness:.34, clearcoat:.9, clearcoatRoughness:.08, envMapIntensity:.75 }),
    metal:new THREE.MeshStandardMaterial({ metalness:1, roughness:.17, envMapIntensity:1.25 }),
    claro:new THREE.ShaderMaterial({ transparent:true, depthWrite:false,
      vertexShader:'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(normalMatrix*mat3(instanceMatrix)*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader:'varying vec3 n,v;void main(){float f=pow(1.-max(dot(n,v),0.),3.);vec3 h=normalize(v+normalize(vec3(-.5,.75,.6)));float s=smoothstep(.975,.99,dot(n,h));float s2=smoothstep(.985,.995,dot(n,normalize(v+vec3(.8,-.7,.2))))*.5;gl_FragColor=vec4(vec3(1.),.05+f*.62+s*.85+s2);}' }),
  };

  let B = [], M = {}, led = null, A = 5, H = 7.5, esc = 1, pal = PALETAS[0], t0 = performance.now();
  const curva = t => { // superelipse: lados rectos y techo redondo, como una puerta
    const a = Math.PI*(1-t), c = Math.cos(a), s = Math.sin(a), n = 2/2.7, base = -H/2-.7, alto = H-.35*esc-.15;
    return V(A*Math.sign(c)*Math.pow(Math.abs(c),n), base + alto*Math.pow(s,n), 0); };

  function armar() {
    for (const k in M) { S.remove(M[k]); M[k].dispose(); } if (led) { S.remove(led.g); led.a.dispose(); led.b.dispose(); }
    sem = 7; B = []; M = {};
    const pts = []; let L = 0, prev = curva(0);
    for (let i=0;i<=400;i++){ const p = curva(i/400); L += p.distanceTo(prev); pts.push({ p, L }); prev = p; }
    const en = d => (pts.find(q => q.L >= d) || pts[400]).p;
    const paso = .3*esc;
    const pon = (d, r, tipo, off, z) => { const c = en(d), a = rnd()*6.283; const o = off ?? Math.sqrt(rnd())*.62*esc*(1+.28*Math.sin(d*1.7/esc));
      B.push({ r, tipo, u:d/L, q:V(c.x+Math.cos(a)*o, c.y+Math.sin(a)*o*.9, z ?? (rnd()-.5)*1.1*esc) }); };
    for (let d=0; d<L; d+=paso) {
      pon(d, (.27+rnd()*.16)*esc, 'latex'); pon(d, (.3+rnd()*.12)*esc, 'latex');
      if (rnd()<.2) pon(d, (.56+rnd()*.2)*esc, 'latex');
      if (rnd()<.24) pon(d, (.3+rnd()*.17)*esc, 'metal');
      if (rnd()<.13) pon(d, (.55+rnd()*.18)*esc, 'claro', .75*esc, .5*esc);
    }
    for (let k=0;k<70;k++) for (let i=0;i<B.length;i++) for (let j=i+1;j<B.length;j++) { // separarlos hasta que apenas se toquen
      const a=B[i], b=B[j], dx=b.q.x-a.q.x, dy=b.q.y-a.q.y, dz=b.q.z-a.q.z, m=(a.r+b.r)*.86, d2=dx*dx+dy*dy+dz*dz;
      if (d2<m*m && d2>1e-6) { const d=Math.sqrt(d2), f=(m-d)/d*.32, w=b.r/(a.r+b.r); a.q.x-=dx*f*w; a.q.y-=dy*f*w; a.q.z-=dz*f*w; b.q.x+=dx*f*(1-w); b.q.y+=dy*f*(1-w); b.q.z+=dz*f*(1-w); } }
    for (let i=0, d=.7*esc; d<L; d+=(.95+rnd()*.7)*esc, i++) { // cuartetos pequeños al frente
      const c = en(d), a=rnd()*6.28, o=.36*esc*rnd(), x=c.x+Math.cos(a)*o, y=c.y+Math.sin(a)*o, r=(.12+rnd()*.05)*esc, tipo=i%3?'metal':'latex', g=rnd();
      let z=0; for (const b of B) { const e=(b.q.x-x)**2+(b.q.y-y)**2; if (b.tipo!=='claro' && e<b.r*b.r) z=Math.max(z,b.q.z+Math.sqrt(b.r*b.r-e)); }
      for (let k=0;k<4;k++) { const h=k*1.571+a; B.push({ r, tipo, u:d/L, g, q:V(x+Math.cos(h)*r*1.12, y+Math.sin(h)*r*1.12, z+r*.55) }); } }
    for (const b of B) Object.assign(b, { g:b.g ?? rnd(), o:V(0,0,0), v:V(0,0,0), rot:new THREE.Euler((rnd()-.5)*1.2,(rnd()-.5)*2,(rnd()-.5)*2), f:rnd()*6.28, nace:.15+b.u*1.5+rnd()*.35, c:new THREE.Color(), pend:null });
    for (const tipo of ['latex','metal','claro']) { const l = B.filter(b=>b.tipo===tipo); const m = new THREE.InstancedMesh(geo, mats[tipo], l.length);
      m.frustumCulled = false; m.castShadow = tipo!=='claro'; m.receiveShadow = tipo==='latex'; if (tipo==='claro') m.renderOrder = 2;
      l.forEach((b,i)=>b.i=i); M[tipo]=m; S.add(m); }
    pintar(pal);
    // manguera LED que serpentea por el frente
    const lp=[]; for (let d=.1; d<L; d+=.3*esc) { const c=en(d), n=en(Math.min(L,d+.1)).clone().sub(en(Math.max(0,d-.1))).normalize(), w=Math.sin(d*2.1/esc)*.62*esc+Math.sin(d*.9/esc)*.2*esc, x=c.x-n.y*w, y=c.y+n.x*w;
      let z=.3*esc; for (const b of B) { const e=(b.q.x-x)**2+(b.q.y-y)**2, rr=b.r*1.02; if (b.tipo!=='claro' && e<rr*rr) z=Math.max(z,b.q.z+Math.sqrt(rr*rr-e)); } lp.push(V(x,y,z+.05*esc)); }
    for (let k=0;k<4;k++) for (let i=1;i<lp.length-1;i++) lp[i].z=Math.max(lp[i].z,(lp[i-1].z+lp[i+1].z)/2);
    for (let k=0;k<3;k++) for (let i=1;i<lp.length-1;i++) lp[i].lerp(lp[i-1].clone().add(lp[i+1]).multiplyScalar(.5),.4);
    const cu=new THREE.CatmullRomCurve3(lp), n=lp.length*7, a=new THREE.TubeGeometry(cu,n,.034*esc,8), b=new THREE.TubeGeometry(cu,n,.15*esc,10), g=new THREE.Group();
    g.add(new THREE.Mesh(a,new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false})));
    g.add(new THREE.Mesh(b,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader:'varying vec3 n,v;void main(){float f=max(dot(n,v),0.);gl_FragColor=vec4(1.,.97,.9,f*f*f*.24);}'})));
    g.children[1].renderOrder=3; led={g,a,b,na:a.index.count,nb:b.index.count}; S.add(g);
  }
  const tono = (b,p) => { const c = b.tipo==='metal' ? col(p.metal) : b.tipo==='claro' ? new THREE.Color(1,1,1) : col(p.latex[Math.floor(b.g*p.latex.length)%p.latex.length]);
    const fondo = Math.min(1,Math.max(0,(b.q.z/esc+.75)/1.2)); return c.multiplyScalar(b.tipo==='claro'?1:.42+.58*fondo); };
  function pintar(p) { for (const b of B) { b.c.copy(tono(b,p)); M[b.tipo].setColorAt(b.i,b.c); } for (const k in M) if (M[k].instanceColor) M[k].instanceColor.needsUpdate = true; }

  // Pedacitos de globo al reventar
  const NT=160, tro=new THREE.InstancedMesh(new THREE.SphereGeometry(1,5,4,0,1.6,.5,1), new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.4}), NT), T=[];
  for (let i=0;i<NT;i++){ T.push({vida:0,p:V(0,0,0),v:V(0,0,0),r:new THREE.Euler(),s:.1}); tro.setColorAt(i,new THREE.Color()); } tro.frustumCulled=false; S.add(tro); let nt=0;

  const ray=new THREE.Raycaster(), m2=new THREE.Vector2(9,9), dedo=V(99,99,0), plano=new THREE.Plane(V(0,0,1),-.3);
  const apunta=e=>{ const r=cv.getBoundingClientRect(); m2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2); ray.setFromCamera(m2,C); if(!ray.ray.intersectPlane(plano,dedo)) dedo.set(99,99,0); };
  const zona=cv.parentElement;
  zona.addEventListener('pointermove',e=>{ if(e.pointerType!=='touch') apunta(e); }); zona.addEventListener('pointerleave',()=>dedo.set(99,99,0));
  cv.addEventListener('click',e=>{ apunta(e); let mejor=null,md=1e9; const s=new THREE.Sphere(), h=V(0,0,0);
    for(const b of B){ if(b.k<.5)continue; s.center.copy(b.q).add(b.o); s.radius=b.r; if(ray.ray.intersectSphere(s,h)){ const d=h.distanceTo(ray.ray.origin); if(d<md){md=d;mejor=b;} } }
    if(e.pointerType==='touch') dedo.set(99,99,0);
    if(!mejor) return; mejor.pend={t:reloj()+1.4,c:null}; mejor.k=0; mejor.roto=true;
    for(let i=0;i<20;i++){ const k=nt++%NT,o=T[k]; o.vida=1; o.p.copy(mejor.q).add(mejor.o); o.v.set(rnd()-.5,rnd()-.35,rnd()-.2).normalize().multiplyScalar(2+rnd()*4); o.r.set(rnd()*6,rnd()*6,0); o.s=mejor.r*(.25+rnd()*.35); tro.setColorAt(k,mejor.c); } tro.instanceColor.needsUpdate=true;
    for(const b of B){ const d=b.q.distanceTo(mejor.q); if(d<1.8*esc) b.v.addScaledVector(b.q.clone().sub(mejor.q).normalize(),(1.8*esc-d)*3); } });

  const reloj=()=>(performance.now()-t0)/1000, elas=x=>x<=0?0:x>=1?1:1+Math.pow(2,-9*x)*Math.sin((x*9-.75)*2.094)*-1*(x<1?1:0);
  let av=0, visto=true, ult=0, mx=0, my=0; const q=new THREE.Quaternion(), sc=V(1,1,1), pos=V(0,0,0), mt=new THREE.Matrix4();
  function cuadro() {
    const t=quieto?99:reloj(), dt=Math.min(.033,Math.max(.001,t-ult)); ult=t; let tinte=false;
    for (const b of B) {
      let k; if (b.pend) { const d=t-b.pend.t; if (d<0) k=b.roto?0:Math.max(0,1+d*6); else { if(b.pend.c){ b.c.copy(b.pend.c); M[b.tipo].setColorAt(b.i,b.c); b.pend.c=null; tinte=true; } k=elas(d/.9); if(d>1){b.pend=null;b.roto=false;} } }
      else k=elas((t-b.nace)/1);
      b.k=k;
      if (!quieto) { const dx=b.q.x+b.o.x-dedo.x, dy=b.q.y+b.o.y-dedo.y, d=Math.hypot(dx,dy), R0=1.15*Math.max(esc,.7);
        if (d<R0&&d>.001) { const f=(1-d/R0)*26*dt; b.v.x+=dx/d*f; b.v.y+=dy/d*f; b.v.z-=f*.35; }
        b.v.addScaledVector(b.o,-46*dt).multiplyScalar(1-4.2*dt); b.o.addScaledVector(b.v,dt); }
      const s=quieto?0:.018*esc; pos.set(b.q.x+b.o.x+Math.sin(t*.9+b.f)*s,b.q.y+b.o.y+Math.cos(t*1.1+b.f)*s,b.q.z+b.o.z);
      q.setFromEuler(b.rot); sc.setScalar(Math.max(.0001,b.r*k)); M[b.tipo].setMatrixAt(b.i,mt.compose(pos,q,sc));
    }
    for (const k in M) { M[k].instanceMatrix.needsUpdate=true; if(tinte&&M[k].instanceColor) M[k].instanceColor.needsUpdate=true; }
    T.forEach((o,i)=>{ if(o.vida>0){ o.vida-=dt*.8; o.v.y-=9*dt; o.v.multiplyScalar(1-1.6*dt); o.p.addScaledVector(o.v,dt); o.r.x+=7*dt; o.r.y+=5*dt; } q.setFromEuler(o.r); sc.setScalar(o.vida>0?o.s:.0001); tro.setMatrixAt(i,mt.compose(o.p,q,sc)); }); tro.instanceMatrix.needsUpdate=true;
    const l=Math.min(1,Math.max(0,(t-1.7)/1.5)), le=1-Math.pow(1-l,2); led.a.setDrawRange(0,Math.floor(led.na*le/6)*6); led.b.setDrawRange(0,Math.floor(led.nb*le/6)*6);
    if(!quieto){ mx+=((Math.abs(m2.x)<2?m2.x:0)-mx)*.04; my+=((Math.abs(m2.y)<2?m2.y:0)-my)*.04; }
    const e=av*av*(3-2*av); C.position.set(mx*.55*(1-av),my*.3*(1-av)-e*.35,Z0-e*13.2); C.rotation.set(-my*.025*(1-av),mx*.045*(1-av),0);
    R.render(S,C);
  }
  function medir() { const w=cv.clientWidth,h=cv.clientHeight; if(!w||!h) return; R.setSize(w,h,false); C.aspect=w/h; C.updateProjectionMatrix();
    H=2*Z0*Math.tan(17.5*Math.PI/180); const W=H*C.aspect; esc=Math.min(1,Math.max(.56,W/10.5)); A=Math.min(W/2-(W>6?.55*esc:.02),5.9); armar(); if(quieto) cuadro(); }
  let aw=0; new ResizeObserver(()=>{ const w=cv.clientWidth; if(Math.abs(w-aw)>2||!B.length){ const antes=aw; aw=w; medir(); if(antes) t0=performance.now()-6000; } else { R.setSize(w,cv.clientHeight,false); C.aspect=w/cv.clientHeight; C.updateProjectionMatrix(); } }).observe(cv);
  const vigia=new IntersectionObserver(e=>visto=e[0].isIntersecting); vigia.observe(cv);
  if(!quieto) R.setAnimationLoop(()=>{ if(visto&&B.length&&!document.hidden) cuadro(); });
  return { ok:true,
    paleta(p){ pal=p; if(!B.length) return; if(quieto){ pintar(p); cuadro(); return; } const t=reloj(); for(const b of B) if(b.tipo!=='claro') { b.pend={t:Math.max(t+.18+b.u*.75+rnd()*.12,b.nace),c:tono(b,p)}; } },
    avance(v){ av=v; if(quieto&&B.length) cuadro(); } };
})();
