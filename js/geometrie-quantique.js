// Version : 3.0
/* =====================================================================
   QuantumSite — page « Géométrie quantique » : images animées en 3D, en ondes
   ---------------------------------------------------------------------
   Chaque <figure data-f="nom"> de la page reçoit une image, une ligne de
   lecture et, sous elle, un bouton Pause / Lecture et un curseur d'avancement.
   Une image = un <canvas> (le champ d'ondes à l'arrière-plan, en basse
   définition, agrandi) et, par-dessus, un <svg> (le dessin en 3D).
   F contient une fonction de dessin par image ; elle rend
   [svg, texte de lecture, champ(x, y) entre -1 et 1].
   L'état est toujours la même flèche épaisse (Scene.fleche ou cadran).
   Style commun : ondes qui se superposent, traînées (positions juste avant),
   vertex (points où des lignes se croisent) et champ qui se prolonge autour,
   volontairement ralenti. Aucune bibliothèque extérieure.
   L'animation ne tourne que pour les images visibles à l'écran.
   ===================================================================== */
{
const C=Math.cos,S=Math.sin,PI=Math.PI,D=PI/180,T=2*PI,F90=90*D,R2=Math.SQRT1_2;
const n=(x,d=2)=>{const s=x.toFixed(d);return (+s===0?s.replace('-',''):s).replace('.',',').replace('-','−')};
const pc=x=>Math.round(x*100)+' %';
const ez=x=>x<=0?0:x>=1?1:x*x*(3-2*x),sg=(u,a,b)=>ez((u-a)/(b-a));
const lim=(x,a,b)=>Math.max(a,Math.min(b,x));
const ket=s=>`|${s}⟩`;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nm=a=>mul(a,1/(Math.hypot(a[0],a[1],a[2])||1));
const avg=p=>{let s=[0,0,0];for(const q of p)s=add(s,q);return mul(s,1/p.length)};
const suite=(k,f)=>Array.from({length:k+1},(_,i)=>f(i/k,i));
const sph=(th,ph)=>[S(th)*C(ph),S(th)*S(ph),C(th)];
const sway=(u,k=24)=>k*D*S(T*u);

// Couleurs : elles distinguent les tracés, les ondes elles-mêmes n'en ont pas
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgb=c=>'rgb('+c.map(Math.round)+')';
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const ramp=st=>t=>{t=lim(t,0,.9999)*(st.length-1);const i=Math.floor(t);return mix(st[i],st[i+1],t-i)};
const ONDE=ramp(['#5b9bd0','#a9cbe6','#f7f8fa','#fbd3ab','#f08a4b'].map(hx)),val=v=>ONDE(.5+.5*v);   // creux -> crête
const RELIEF=ramp(['#f4f7fb','#fdebd8','#fbd3ab','#f5a66c','#ec7a38'].map(hx));                       // zéro -> maximum
const FOND=hx('#f3f6fb'),PALE=hx('#dfe8f3'),INK='#0b1533',BLEU='#1d4ed8',ROUGE='#b91c3c',VIOLET='#6d28d9',VERT='#0f766e';

// Petit moteur 3D : z vers le haut, lumière en haut à gauche
const LUM=nm([.72,-.42,.55]),EYE=7;
class Scene{
  constructor(az,el,s,cx,cy){Object.assign(this,{ca:C(az),sa:S(az),ce:C(el),se:S(el),s,cx,cy,k:1,it:[],tx:''})}
  V(v){const x=v[0]*this.ca-v[1]*this.sa;return [x*this.ce+v[2]*this.se,v[0]*this.sa+v[1]*this.ca,v[2]*this.ce-x*this.se]}
  Q(w){const k=EYE/(EYE-w[0])*this.s;return [this.cx+k*w[1],this.cy-k*w[2]]}
  P(v){return this.Q(this.V(v))}
  // Rayon qui part de l'œil et passe par le point (x, y) de l'image : [origine, direction]
  rayon(x,y){const I=w=>{const X=w[0]*this.ce-w[2]*this.se;return [X*this.ca+w[1]*this.sa,-X*this.sa+w[1]*this.ca,w[0]*this.se+w[2]*this.ce]};return [I([EYE,0,0]),I([-EYE,(x-this.cx)/this.s,(this.cy-y)/this.s])]}
  put(ly,z,g){this.it.push([ly,z,g])}
  str(ws){let o='';for(const w of ws){const q=this.Q(w);o+=q[0].toFixed(1)+','+q[1].toFixed(1)+' '}return o}
  face(pts,col,{ly=2,o=1,mid,key,ref=.55,rel=.5}={}){
    const w=pts.map(p=>this.V(p)),m=avg(w);let N=nm(cr(sub(w[2],w[0]),sub(w[w.length-1],w[1])));
    const e=sub([EYE,0,0],m);
    if(mid){if(dot3(N,sub(m,mid))<0)N=mul(N,-1);if(dot3(N,e)<=0)return}else if(dot3(N,e)<0)N=mul(N,-1);
    const l=1+rel*(dot3(N,LUM)-ref),f=rgb(col.map(c=>lim(l>1?c+(255-c)*(l-1):c*l,0,255)));
    this.put(ly,key===undefined?m[0]:key,`<polygon points="${this.str(w)}" fill="${f}"${o<1?` opacity="${o}"`:` stroke="${f}" stroke-width=".8" stroke-linejoin="round"`}/>`);
  }
  prism(p,e,col,op={}){const q=p.map(a=>add(a,e)),mid=this.V(avg([...p,...q])),k={...op,mid};this.face(p,col,k);this.face(q,col,k);p.forEach((a,i)=>{const j=(i+1)%p.length;this.face([a,p[j],q[j],q[i]],col,k)})}
  globe(o,r,color,{lon=36,lat=18,rot=v=>v,ly=2}={}){
    const mid=this.V(o),p=suite(lat,(_,i)=>suite(lon,(_,j)=>add(o,rot(sph(PI*i/lat,T*j/lon)),r)));
    for(let i=0;i<lat;i++)for(let j=0;j<lon;j++){
      const q=i===0?[p[0][0],p[1][j],p[1][j+1]]:i===lat-1?[p[i][j],p[i+1][0],p[i][j+1]]:[p[i][j],p[i+1][j],p[i+1][j+1],p[i][j+1]];
      this.face(q,color(sph(PI*(i+.5)/lat,T*(j+.5)/lon)),{ly,mid,rel:.34});
    }
  }
  line(p,c,w=1.5,ly=2,o=1,x=''){const v=p.map(q=>this.V(q));this.put(ly,avg(v)[0],`<polyline points="${this.str(v)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o<1?` opacity="${o.toFixed(2)}"`:''} ${x}/>`)}
  zone(p,f,o,c,w,ly){this.put(ly,0,`<polygon points="${this.str(p.map(v=>this.V(v)))}" fill="${f}" fill-opacity="${o}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`)}
  // Un point q d'une boule de centre o est-il du côté visible ? (k < 1 : boule aplatie selon y)
  face2(q,o,m){const z=this.V(o),d=sub(q,o),v=this.V(d);return dot3(this.V([d[0],d[1]/this.k**2,d[2]]),sub(sub([EYE,0,0],z),v))>m}
  // Partie visible d'une courbe tracée sur une boule de centre o
  sur(p,o,c,w,ly,op=1){let k=[];const fin=()=>{if(k.length>1)this.line(k,c,w,ly,op);k=[]};for(const q of p)this.face2(q,o,.006)?k.push(q):fin();fin()}
  vu(v,o=[0,0,0]){return this.face2(v,o,.02)}
  // Point cerclé de blanc : un vertex, ou l'état du système
  pt(v,r,ly=6,o=1,b=2.2){if(o<.03)return;const w=this.V(v),q=this.Q(w);this.put(ly,w[0]+.4,`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${r}" fill="${INK}" stroke="#fff" stroke-width="${b}"${o<1?` opacity="${o.toFixed(2)}"`:''}/>`)}
  // La flèche de l'état : trait épais bordé de blanc, avec sa pointe
  fleche(a,b,{w=5,ly=7,c=INK,o=1}={}){const p=this.P(a),q=this.P(b);this.put(ly,0,trait(p,q,w,c,o))}
  fantome(v,r,ly,o){const q=this.P(v);this.put(ly,-9,`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${r}" fill="${INK}" opacity="${o.toFixed(2)}"/>`)}
  txt(v,s,c=INK,dx=0,dy=6,a='middle'){const q=this.P(v);this.tx+=`<text x="${(q[0]+dx).toFixed(1)}" y="${(q[1]+dy).toFixed(1)}" text-anchor="${a}" fill="${c}">${s}</text>`}
  out(){return this.it.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(i=>i[2]).join('')+this.tx}
}

function trait([x,y],[X,Y],w,c=INK,o=1){
  const L=Math.hypot(X-x,Y-y);if(L<3)return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(w*.8).toFixed(1)}" fill="${c}" stroke="#fff" stroke-width="2" opacity="${o}"/>`;
  const a=(X-x)/L,b=(Y-y)/L,h=Math.min(L*.7,w*3.1),e=h*.52,f=(k,m)=>(X-a*k-b*m).toFixed(1)+','+(Y-b*k+a*m).toFixed(1),d=`M${x.toFixed(1)},${y.toFixed(1)}L${f(h*.8,0)}`,t=`${f(0,0)} ${f(h,e)} ${f(h,-e)}`;
  return `<g opacity="${o}"><path d="${d}" stroke="#fff" stroke-width="${w+3.4}" stroke-linecap="round"/><polygon points="${t}" fill="#fff" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><polygon points="${t}" fill="${c}"/></g>`;
}
const mot=(x,y,t,c=INK,a='middle',k='')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" fill="${c}"${k}>${t}</text>`;
const petit=' style="font-size:14px"';
// Cadran posé sur l'image : deux axes perpendiculaires et des flèches [angle, couleur, opacité, épaisseur]
function cadran(x,y,r,fl,{h='',v='',titre='',arc}={}){
  const P=(a,k=1)=>[x+r*k*C(a),y-r*k*S(a)];let g=`<circle cx="${x}" cy="${y}" r="${r+5}" fill="#fff" fill-opacity=".88" stroke="${INK}" stroke-width="1.8"/><path d="M${x-r},${y}H${x+r}" stroke="${h?BLEU:INK}" stroke-width="1.3" opacity="${h?.6:.25}"/><path d="M${x},${y-r}V${y+r}" stroke="${v?ROUGE:INK}" stroke-width="1.3" opacity="${v?.6:.25}"/>`;
  if(arc){const [a,b]=arc,m=suite(30,i=>P(a+(b-a)*i,.5).map(q=>q.toFixed(1)).join()).join(' ');g+=`<polyline points="${m}" fill="none" stroke="${VERT}" stroke-width="3"/>`}
  for(const [a,c=INK,o=1,w=4] of fl)g+=trait([x,y],P(a,.96),w,c,o);
  if(h)g+=mot(x+r+10,y+5,h,BLEU,'start',petit);if(v)g+=mot(x,y-r-11,v,ROUGE,'middle',petit);if(titre)g+=mot(x,y+r+23,titre,INK,'middle',petit);
  return g;
}

// ---------------------------------------------------------------- le champ
// Deux ondes planes d'amplitudes A et B : leur somme (canvas) et quelques-uns de leurs profils (svg)
const DIR=[[.96,.28],[-.42,.907]],LO=[118,96];
function champ(A,B,ph,tl,[w,h]=[440,330]){
  const k=LO.map(l=>T/l),am=[A,B],p=[0,ph];let g='';
  DIR.forEach((d,i)=>{const t=[-d[1],d[0]],c=[w/2,h/2],L=Math.hypot(w,h)/2+20;if(Math.abs(am[i])<.03)return;
    for(let j=-3;j<=3;j++){const e=(j+.35)*88;let q='';
      for(let s=-L;s<=L;s+=9){const v=8*am[i]*C(k[i]*s-tl-p[i])+e;q+=(c[0]+d[0]*s+t[0]*v).toFixed(1)+','+(c[1]+d[1]*s+t[1]*v).toFixed(1)+' '}
      g+=`<polyline points="${q}" fill="none" stroke="${i?ROUGE:BLEU}" stroke-width="1.2" opacity=".24"/>`}});
  return [g,(x,y)=>{x-=w/2;y-=h/2;return .75*(A*C(k[0]*(DIR[0][0]*x+DIR[0][1]*y)-tl)+B*C(k[1]*(DIR[1][0]*x+DIR[1][1]*y)-tl-ph))}];
}

// ---------------------------------------------------------------- les ondes
// Lumière polarisée : a = part horizontale, b = part verticale, ph = déphasage. L'onde pleine est la somme des deux.
function onde(s,a,b,ph,t,{x0=-2.1,x1=1.45,k=3,m=110,amp=.8,ech=5,fl=0}={}){
  const K=T*k/(x1-x0),xs=suite(m,i=>x0+(x1-x0)*i),w=(x,r=0)=>K*x-t+r;
  const cb=(p,q,r=0)=>xs.map(x=>[x,amp*p*C(w(x,r)),amp*q*C(w(x,r)-ph)]);
  const tr=(p,q,c,e,o)=>{for(let j=ech;j>=1;j--)s.line(cb(p,q,j*.14),c,e*.5,1,o*(1-j/(ech+1)))};
  if(Math.abs(a)>.02)tr(a,0,BLEU,2.6,.5);if(Math.abs(b)>.02)tr(0,b,ROUGE,2.6,.5);tr(a,b,INK,3,.55);
  const f=cb(a,b);
  for(let i=0;i<m;i++){const p=f[i],q=f[i+1],x=(p[0]+q[0])/2,v=a*a*C(w(x))+b*b*C(w(x)-ph);
    s.face([[p[0],0,0],[q[0],0,0],q,p],val(v),{o:.86,rel:.3});s.line([p,q],INK,3.2)}
  const seg=(c,col)=>{for(let i=0;i<m;i+=5)s.line(c.slice(i,i+6),col,2.4)};
  if(Math.abs(a)>.02)seg(cb(a,0),BLEU);if(Math.abs(b)>.02)seg(cb(0,b),ROUGE);
  s.line([[x0-.2,0,0],[x1,0,0]],INK,1.1,1,.5);
  // Vertex : les trois ondes valent zéro au même endroit (seulement si elles sont en phase)
  const o=lim(1-5*Math.abs(S(ph)),0,1);
  for(let i=-30;i<60;i++){const x=(PI/2+i*PI+t)/K;if(x>x0&&x<x1-.02)s.pt([x,0,0],s.s*.043,2,o)}
  // Disque : direction de vibration, et part de chaque onde à cet instant
  const xd=x1+.05,R=amp*1.28,cer=suite(60,i=>[xd,R*C(T*i),R*S(T*i)]);
  s.zone(cer,'#fff',.5,INK,2.4,5);
  s.line([[xd,-R,0],[xd,R,0]],BLEU,1.2,5.1,.6);s.line([[xd,0,-R],[xd,0,R]],ROUGE,1.2,5.1,.6);
  const e=r=>[xd,amp*a*C(w(x1,r)),amp*b*C(w(x1,r)-ph)];
  if(!fl)for(let j=6;j>=1;j--)s.fantome(e(j*.14),s.s*.052,6,.3*(1-j/7));
  s.line(suite(48,i=>[xd,amp*a*C(T*i),amp*b*C(T*i-ph)]),INK,fl?1.6:3.6,5.5,fl?.6:1);
  if(fl){ // La flèche de l'état et ses deux parts, a et b
    const f=[xd,amp*a,amp*b],A=[xd,amp*a,0],B=[xd,0,amp*b],o=[xd,0,0];
    s.line([f,A],INK,1.5,6.4,.9,'stroke-dasharray="3 4"');s.line([f,B],INK,1.5,6.4,.9,'stroke-dasharray="3 4"');
    s.line([o,A],BLEU,5,6.5);s.line([o,B],ROUGE,5,6.5);s.fleche(o,f,{w:6,ly:7.5});
    if(a>.2)s.txt([xd,amp*a*.55,0],'a',BLEU,0,20);if(b>.2)s.txt([xd,0,amp*b*.6],'b',ROUGE,-14,5);
    return {R,xd,K};
  }
  const q=e(0),pj=[[xd,q[1],0],[xd,0,q[2]]];
  for(const p of pj){s.line([q,p],INK,1.3,6.2,.9,'stroke-dasharray="3 4"');s.pt(p,s.s*.028,7,1,1.6)}
  s.pt(q,s.s*.06,8);
  return {R,xd,K};
}
// Boule faite d'ondes planes d'axes donnés : crêtes en h (cosinus des angles), force r
function boule(s,o,R,ax,k,ph,hs,r,{ech=4,dl=.035,lon=36,lat=18,div=ax.length,ep=1.7,zone=()=>1}={}){
  s.globe(o,R,v=>val(r*zone(v)*lim(ax.reduce((t,a)=>t+C(k*dot3(a,v)+ph),0)/div,-1,1)),{lon,lat});
  const cl=[BLEU,ROUGE,VERT,VIOLET,'#3f7d20','#7c2d12'];
  ax.forEach((a,i)=>{const e=nm(cr(a,Math.abs(a[2])>.8?[1,0,0]:[0,0,1])),f=cr(a,e);
    for(const h of hs)for(let j=ech;j>=0;j--){const z=h-j*dl;if(Math.abs(z)>.995)continue;const q=Math.sqrt(1-z*z)*R*1.004;
      s.sur(suite(56,t=>add(add(add(o,a,z*R*1.004),e,q*C(T*t)),f,q*S(T*t))),o,cl[i],j?ep*.6:ep,3,r*(j?.5*(1-j/(ech+1)):.95))}});
}
// Icosaèdre : six axes, douze sommets
const phi=(1+Math.sqrt(5))/2,ICO=[[0,1,phi],[0,1,-phi],[1,phi,0],[1,-phi,0],[phi,0,1],[-phi,0,1]].map(nm);
// Sphère de Bloch : en chaque point, le terme d'interférence sin(θ)·cos(phase − t), nul aux pôles, maximal à l'équateur
function bloch(s,t,rot=v=>v,lon=48,lat=24,op=1){
  s.globe([0,0,0],1,v=>{const th=Math.acos(lim(v[2],-1,1)),f=Math.atan2(v[1],v[0]);return val(S(th)*C(f-t)*.9*op)},{rot,lon,lat});
  for(const th of [45,90,135])s.sur(suite(64,i=>mul(rot(sph(th*D,T*i)),1.004)),[0,0,0],BLEU,th===90?1.9:1.2,3,.8*op);
  for(let j=0;j<8;j++)s.sur(suite(28,i=>mul(rot(sph(PI*i,j*PI/4)),1.004)),[0,0,0],ROUGE,1.2,3,.65*op);
}

const F={
hero:{box:[480,330],dur:12,still:.2,label:"Trois cadrans avec une flèche. Dans le premier, elle a une direction. Dans le deuxième, elle est projetée sur deux axes. Dans le troisième, elle tourne.",draw(u,y,p){
  const w=[480,330],f=(x,Y)=>{const a=Math.hypot(x-150,Y+30),b=Math.hypot(x-330,Y+30);return .6*(C(a/15-2*T*u)+C(b/15-2*T*u))*C(0)};
  let g='';const an=(45+22*S(T*u))*D,O=[0,0,0];
  [['Direction','un état'],['Projection','une mesure'],['Rotation','une évolution']].forEach(([t,q],i)=>{
    const s=new Scene(-16*D+sway(u,10)+y,12*D+p,52,72+156*i,146),V=(a,r=1)=>[0,r*C(a),r*S(a)],a=i===2?T*u*2:an;
    s.zone(suite(60,k=>V(T*k,1.1)),'#fff',.9,INK,2.2,1);
    s.line([V(PI,1.1),V(0,1.1)],BLEU,1.5,2,.7);s.line([V(-F90,1.1),V(F90,1.1)],ROUGE,1.5,2,.7);
    if(i===1){const A=[0,C(a),0],B=[0,0,S(a)];s.line([V(a),A],INK,1.6,3,.9,'stroke-dasharray="3 4"');s.line([V(a),B],INK,1.6,3,.9,'stroke-dasharray="3 4"');s.line([O,A],BLEU,6,4);s.line([O,B],ROUGE,6,4)}
    if(i===2){for(let j=6;j>=1;j--)s.fleche(O,V(a-j*.13),{w:3.5,ly:3,o:.3*(1-j/7)});s.line(suite(20,k=>V(a-.15-1.1*(1-k),1.1)),INK,3.5,3)}
    s.fleche(O,V(a),{w:5.5,ly:6});s.txt(V(0,1.1),ket(0),BLEU,15,6);s.txt(V(F90,1.1),ket(1),ROUGE,0,-9);
    g+=s.out()+mot(72+156*i,246,t)+mot(72+156*i,269,q,INK,'middle',' style="font-weight:400"')});
  return [g,'',f]}},

etat:{box:[640,440],dur:14,still:.25,label:"Deux ondes perpendiculaires, l'une horizontale, notée 0, l'autre verticale, notée 1, et leur somme, une onde inclinée, avancent vers un disque. Des points marquent les endroits où les trois se croisent.",draw(u,y,p){
  const s=new Scene(36*D+sway(u,7)+y,17*D+p,122,338,222),a=(1-C(T*u))/2*F90,ca=C(a),sa=S(a),d=a/D,tl=T*u,Y=2.1,w=onde(s,ca,sa,0,T*u*5,{ech:5,fl:1}),K=w.K;
  for(let j=-6;j<=5;j++){const z=j*.72+.2,l=(P,Q,c)=>s.line(suite(150,i=>{const x=-11+16.4*i,v=.2*C(K*x-tl);return [x,Y+v*P,z+v*Q]}),c,1.4,-8,.4);l(ca,sa,'#4c3a9e');if(j%2)l(0,1,ROUGE);else l(1,0,BLEU)}
  s.txt([w.xd,w.R,0],ket(0),BLEU,18,6);s.txt([w.xd,0,w.R],ket(1),ROUGE,0,-12);
  return [s.out(),`|ψ⟩ = ${n(ca)} |0⟩ + ${n(sa)} |1⟩<br>${d<2?'Vibration horizontale : résultat 0 certain':d>88?'Vibration verticale : résultat 1 certain':'Superposition : vibration inclinée de '+Math.round(d)+'°'}`,
    (x,h)=>{const [o,v]=s.rayon(x,h),l=(Y-o[1])/v[1];if(!(l>0))return 0;const X=o[0]+v[0]*l;return C(K*X-tl)*ez((X+15)/9)}]}},

born:{dur:14,still:.18,label:"Théorème de Pythagore : les deux petits carrés, parcourus chacun par une onde, ont ensemble la même aire que le grand carré, où les deux ondes se superposent.",draw(u,y,p){
  const s=new Scene(F90-14*D+sway(u,24)+y,18*D+p,114,214,188),an=v=>(45-33*C(T*v))*D,a=an(u),c=C(a),e=S(a),t=T*u*6,k=T/.27,E=[0,.36,0],q=(x,z,w=0)=>[x-.21,w,z-.21];
  const car=(c,e)=>[[q(0,0),q(c,0),q(c,-c),q(0,-c)],[q(c,0),q(c+e,0),q(c+e,e),q(c,e)],[q(0,0),q(c,e),q(c-e,e+c),q(-e,c)]];
  for(let j=5;j>=1;j--){const b=an(u-j*.012);for(const r of car(C(b),S(b)))s.line([...r,r[0]].map(v=>[v[0],-.01,v[2]]),INK,1,3.5,.32*(1-j/6))}
  const cs=car(c,e);cs.forEach(r=>s.prism(r,E,PALE,{ly:1}));
  const f=(r,v)=>s.face(r,val(v),{ly:3,rel:0}),N=26,M=20;
  for(let i=0;i<N;i++){const x=c*i/N,X=c*(i+1)/N,z=e*i/N,Z=e*(i+1)/N;
    f([q(x,0),q(X,0),q(X,-c),q(x,-c)],C(k*(x+X)/2-t));f([q(c,z),q(c+e,z),q(c+e,Z),q(c,Z)],C(k*(z+Z)/2-t))}
  for(let i=0;i<M;i++)for(let j=0;j<M;j++){const w=(i,j)=>q((c*i-e*j)/M,(e*i+c*j)/M);f([w(i,j),w(i+1,j),w(i+1,j+1),w(i,j+1)],(c*C(k*(i+.5)/M-t)+e*C(k*(j+.5)/M-t))/(c+e))}
  cs.forEach((r,i)=>s.line([...r,r[0]],[BLEU,ROUGE,INK][i],2.4,4));
  s.fleche(q(0,0),q(c,e),{w:6.5,ly:6});for(const v of [q(0,0),q(c,0)])s.pt(v,4.5);s.txt(q(c,e),'|ψ⟩',INK,20,-10);
  const L=(v,x)=>s.txt(v,x,INK,0,6);
  if(c>.36)L(q(c/2,-c/2),(c>.86?'P(0) = ':'')+pc(c*c));if(e>.36)L(q(c+e/2,e/2),(e>.86?'P(1) = ':'')+pc(e*e));L(q((c-e)/2,(c+e)/2),'100 %');
  const [b,g]=champ(c,e,0,T*u);
  return [b+s.out(),`P(0) = ${pc(c*c)} &nbsp;+&nbsp; P(1) = ${100-Math.round(c*c*100)} % &nbsp;=&nbsp; 100 %`,g]}},

bloch:{dur:24,still:.6,label:"À gauche, deux ondes perpendiculaires et leur somme, qui passe d'une vibration droite à une hélice. À droite, une flèche montre le même état, d'abord dans un cercle, puis dans la sphère que ce cercle devient en se gonflant ; de petites figures donnent la forme de la vibration en chaque lieu.",draw(u,y,p){
  // Sans phase, les états tiennent sur un cercle, vu de face ; avec une phase, il se gonfle en sphère (k de 0 à 1)
  const g0=sg(u,.23,.34)-sg(u,.93,.995),k=Math.max(.03,g0),w=sway(u,9)*g0+y,et=v=>[(sg(v,.04,.19)-sg(v,.85,.92))*PI/2,sg(v,.38,.83)*T],[th,ph]=et(u),a=th/2,turn=u>.38&&u<.83,O=[0,0,0];
  const h=new Scene(46*D+sway(u,9)+y,20*D+p,62,86,158),s=new Scene((-90+55*g0)*D+w,(4+16*g0)*D+p,96,322,160),pl=v=>[v[0],v[1]*k,v[2]];s.k=k;
  onde(h,C(a),S(a),ph,T*u*7,{x0:-1.5,x1:.95,k:2,m:70,amp:.8,ech:4});
  bloch(s,T*u*2,pl,48,24,g0);
  // Le cercle des états sans phase reste repéré sur la sphère
  const cer=suite(72,i=>mul(sph(T*i,0),1.004));if(g0<1)s.line(cer,INK,2.6,3.5,1-g0);if(g0>.05)s.sur(cer,O,INK,2.2,3.5,.85*g0);
  // Forme de la vibration de chaque état, vue de face : horizontale = |0⟩, verticale = |1⟩
  const fig=(t,f,plat)=>{const o=plat?1:sg(g0,.45,1),v=pl(sph(t,f));if(o<.03||!(plat&&g0<.5)&&!s.vu(mul(v,1.02)))return;const q=s.P(mul(v,1.01)),r=8.5,d=suite(20,i=>(q[0]+r*C(t/2)*C(T*i)).toFixed(1)+','+(q[1]-r*S(t/2)*C(T*i-f)).toFixed(1)).join(' ');s.put(4,0,`<g opacity="${o.toFixed(2)}"><circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="10.5" fill="#fff" fill-opacity=".8"/><polyline points="${d}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`)};
  fig(0,0,1);fig(PI,0,1);for(const t of [45,90,135])for(let j=0;j<8;j++)fig(t*D,j*PI/4,j%4===0);
  if(turn||u>=.83&&u<.85)s.sur(suite(64,i=>mul(sph(PI/2,ph*i),1.02)),O,INK,3.2,5);
  for(let j=6;j>0;j--){const [b,f]=et(Math.max(0,u-j*.005)),v=mul(pl(sph(b,f)),1.03);if(g0<.5||s.vu(v))s.fantome(v,7,5.5,.32*(1-j/7))}
  {const v=pl(sph(th,ph));s.fleche(O,v,{w:5.5,ly:7,o:g0<.5||s.vu(mul(v,1.03))?1:.4});s.pt(O,3.5,7.2,1,1.5)}
  s.txt([0,0,1],ket(0),BLEU,0,-20);s.txt([0,0,-1],ket(1),ROUGE,0,32);
  const f=Math.round(ph/D),q=f%360,nom=q<8||q>352?'vibration diagonale':Math.abs(q-180)<8?'autre diagonale':Math.abs(q-90)<8?'lumière circulaire':Math.abs(q-270)<8?'lumière circulaire, sens inverse':'lumière elliptique',[b,g]=champ(C(a),S(a),ph,T*u);
  const leg=(t,o)=>o>.02?`<g opacity="${o.toFixed(2)}">${mot(322,318,t,INK,'middle',petit)}</g>`:'';
  return [b+h.out()+s.out()+leg('Sans phase : un cercle',1-2*g0)+leg('Avec une phase : une sphère',2*g0-1),(turn?`Phase relative ${f}° : ${nom}`:`Vibration inclinée de ${Math.round(a/D)}°, soit ${2*Math.round(a/D)}° sur ${g0<.5?'le cercle':'la sphère'}`)+`<br>P(0) = ${pc(C(a)**2)}, P(1) = ${100-Math.round(C(a)**2*100)} %${turn?' : rien ne change':''}`,g]}},

axes:{dur:15,still:.05,label:"Une flèche et deux systèmes d'axes inclinés de 45 degrés. Quand la flèche est alignée sur le premier, sa mesure est certaine et l'autre donne une chance sur deux, et inversement.",draw(u,y,p){
  const s=new Scene(-14*D+sway(u,9)+y,11*D+p,104,140,172),q=PI/4,a=(sg(u,.1,.3)+sg(u,.42,.62))*q-sg(u,.78,.97)*2*q,O=[0,0,0],V=(a,r=1)=>[0,r*C(a),r*S(a)];
  s.zone(suite(60,i=>V(T*i,1.1)),'#fff',.86,INK,2.4,1);
  for(const [d,c] of [[0,BLEU],[q,ROUGE]]){
    for(const e of [d,d+F90])s.line([V(e+PI,1.1),V(e,1.1)],c,2,2,.75);
    const x=C(a-d),z=S(a-d);for(const [v,e] of [[x,d],[z,d+F90]]){if(Math.abs(v)>.04)s.line([O,V(e,v)],c,5.5,3,.8);s.line([V(a),V(e,v)],c,1.5,3,.8,'stroke-dasharray="3 4"')}}
  for(let j=5;j>=1;j--){const b=u-j*.008,A=(sg(b,.1,.3)+sg(b,.42,.62))*q-sg(b,.78,.97)*2*q;if(Math.abs(A-a)>.004)s.fleche(O,V(A),{w:3,ly:4,o:.25*(1-j/6)})}
  s.fleche(O,V(a),{w:6,ly:6});
  s.txt(V(0,1.1),'0',BLEU,14,6);s.txt(V(F90,1.1),'1',BLEU,0,-9);s.txt(V(q,1.1),'+',ROUGE,11,-4);s.txt(V(3*q,1.1),'−',ROUGE,-11,-4);
  // Résultats possibles des deux mesures
  const P=C(a)**2,Q=C(a-q)**2;let g='';
  [[P,'0','1',BLEU,'Mesure 1',62],[Q,'+','−',ROUGE,'Mesure 2',210]].forEach(([v,e,f,c,t,Y])=>{g+=mot(352,Y-24,t,c);
    [[v,e],[1-v,f]].forEach(([v,e],i)=>{const h=Y+i*34;g+=mot(281,h+15,e,c)+`<rect x="294" y="${h}" width="80" height="20" rx="4" fill="#fff" fill-opacity=".9" stroke="${INK}" stroke-width="1.3"/><rect x="294" y="${h}" width="${(80*v).toFixed(1)}" height="20" rx="4" fill="${c}" opacity=".8"/>`+mot(381,h+15.5,pc(v),INK,'start')})});
  const m=v=>v>.985||v<.015?'résultat certain':Math.abs(v-.5)<.03?'une chance sur deux':'résultat incertain';
  const [b,f]=champ(R2,R2,0,T*u);
  return [b+s.out()+g,`Mesure 1 : ${m(P)}<br>Mesure 2 : ${m(Q)}`,f]}},

incertitude:{dur:13,still:.25,label:"Deux collines, l'une pour la position, l'autre pour l'impulsion. Sous chacune, plusieurs ondes et leur somme, un paquet d'ondes. Quand une colline devient fine, l'autre s'étale.",draw(u,y,p){
  const s=new Scene(F90+sway(u*2%1,7)+y,25*D+p,90,220,166),kk=v=>.62*S(T*v),k=kk(u),sx=.29*2**-k,sp=.29*2**k,R=1.02,rg=11,sn=28,t=T*u*4;
  const cote=(x,q,nom,sgn)=>{
    const g=(r,q)=>.6*(.29/q)**2*Math.exp(-r*r/(2*q*q)),ra=i=>R*Math.pow(i/rg,1.25),P=(i,j)=>[x+ra(i)*C(T*j/sn),ra(i)*S(T*j/sn),g(ra(i),q)];
    for(let i=0;i<rg;i++)for(let j=0;j<sn;j++)s.face(i?[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)]:[P(0,0),P(1,j),P(1,j+1)],RELIEF(Math.pow(g(R*Math.pow((i+.5)/rg,1.25),q)/1.42,.55)),{rel:.45});
    s.line(suite(40,i=>[x+R*C(T*i),R*S(T*i),0]),INK,1.2,1.5,.5);
    for(let j=5;j>=0;j--){const b=.29*2**(sgn*kk(u-j*.012));s.line(suite(60,i=>{const X=-R+2*R*i;return [x+X,-.02,g(X,b)]}),INK,j?1:2.6,3,j?.4*(1-j/6):1)}
    s.pt([x,0,g(0,q)],5,4);
    // Les ondes qui composent le paquet : plus il est étroit, plus leurs longueurs d'onde diffèrent
    const z0=-.52,A=.085,K=T/.3,dk=1/(2*q),on=j=>X=>C((K+j*dk)*X-t),cl=[VERT,BLEU,VIOLET,ROUGE,'#7c2d12'],pos=(X,v)=>[x+X,-R,z0+v];
    for(let j=-2;j<=2;j++)s.line(suite(110,i=>{const X=.9*R*(2*i-1);return pos(X,A*on(j)(X))}),cl[j+2],1.3,5,.75);
    let P0=0;for(let j=-3;j<=3;j++)P0+=Math.exp(-j*j/4);
    const som=r=>suite(130,i=>{const X=-R+2*R*i;let v=0;for(let j=-3;j<=3;j++)v+=Math.exp(-j*j/4)*C((K+j*dk)*X-t+r);return pos(X,.26*v/P0)});
    for(let j=3;j>=1;j--)s.line(som(j*.2),INK,1,5.2,.35*(1-j/4));s.line(som(0),INK,2.6,5.4);
    s.pt(pos(0,A*C(t)),5,6);s.txt([x,-R,z0],nom,INK,0,47)};
  cote(-1.13,sx,'Position',-1);cote(1.13,sp,'Impulsion',1);
  const f=q=>n(q/.29),[b,g]=champ(R2,R2,0,T*u);
  return [b+s.out(),`Δx = ${f(sx)} &nbsp;·&nbsp; Δp = ${f(sp)} &nbsp;·&nbsp; produit = 1,00<br>${k>.4?'Position précise, impulsion floue':k<-.4?'Impulsion précise, position floue':'Un compromis entre les deux'}`,g]}},

evolution:{box:[440,390],dur:15,still:.05,label:"En haut, trois cadrans : l'aiguille du niveau 1, celle du niveau 2, plus rapide, et l'écart entre les deux. Dans une boîte, deux ondes stationnaires et leur somme oscillent sur la paroi du fond. Devant, le relief de la probabilité ballotte d'un côté à l'autre.",draw(u,y,p){
  // Niveaux (1,1) et (2,1) d'une boîte carrée : énergies 2 et 5, donc un écart de 3
  const s=new Scene(F90-20*D+sway(u,11)+y,27*D+p,88,222,306),X=1.45,Y=.85,m=30,k=14,e1=2*T*u,e2=5*T*u,cg=C(e2-e1);
  const z=(a,b,c=cg)=>{const f=S(PI*a)*S(PI*b),g=S(2*PI*a)*S(PI*b);return .66*(.5*(f*f+g*g)+f*g*c)},g=suite(m,i=>suite(k,j=>[-X+2*X*i,-Y+2*Y*j,z(i,j)]));
  for(let i=0;i<m;i++)for(let j=0;j<k;j++){const q=[g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]];s.face(q,RELIEF(Math.pow(avg(q)[2]/1.03,.6)),{rel:.6})}
  for(let j=5;j>=0;j--)s.line(suite(60,i=>[-X+2*X*i,0,z(i,.5,C(3*T*(u-j*.008)))+.004]),INK,j?1:2.4,3,j?.4*(1-j/6):1);
  const b=-.12;s.prism([[-X,-Y,b],[X,-Y,b],[X,Y,b],[-X,Y,b]],[0,0,.11],PALE,{ly:0});
  const H=1.6,c=[[-X,-Y],[X,-Y],[X,Y],[-X,Y]],zc=1.14,A=.29;
  c.forEach((q,i)=>{const r=c[(i+1)%4],back=s.V([(q[0]+r[0])/2,(q[1]+r[1])/2,0])[0]<s.V([0,0,0])[0];s.zone([[...q,0],[...r,0],[...r,H],[...q,H]],'#fff',back?.45:.06,INK,1.1,back?.5:8)});
  // Sur la paroi du fond : les deux ondes stationnaires, et leur somme
  const o1=(x,d=0)=>S(PI*x)*C(e1-2*d),o2=(x,d=0)=>S(2*PI*x)*C(e2-5*d),W=(f,d)=>suite(80,i=>[-X+2*X*i,Y,zc+A*f(i,d)]),so=(x,d)=>(o1(x,d)+o2(x,d))*.8;
  s.line([[-X,Y,zc],[X,Y,zc]],INK,1,.6,.4);
  for(let j=4;j>=1;j--){s.line(W(o1,j*.05),BLEU,1.1,.7,.45*(1-j/5));s.line(W(o2,j*.05),ROUGE,1.1,.7,.45*(1-j/5));s.line(W(so,j*.05),INK,1.1,.7,.45*(1-j/5))}
  s.line(W(o1),BLEU,2.2,.8);s.line(W(o2),ROUGE,2.2,.8);s.line(W(so),INK,3,.9);
  // Vertex : là où les deux ondes ont la même valeur
  const d=x=>o1(x)-o2(x);s.pt([-X,Y,zc],4.5,1);s.pt([X,Y,zc],4.5,1);
  for(let i=1;i<59;i++){let a=i/60,b=(i+1)/60;if(d(a)*d(b)<0){for(let k=0;k<12;k++){const c=(a+b)/2;d(a)*d(c)<=0?b=c:a=c}s.pt([-X+2*X*a,Y,zc+A*o1(a)],5.5,1)}}
  const e=Math.round(1080*u)%360,[bg,f]=champ(R2,R2,0,T*u,[440,390]),gap=e*D;
  const cad=cadran(74,54,38,[[-e1,BLEU]],{titre:'Niveau 1'})+cadran(220,54,38,[[-e2,ROUGE]],{titre:'Niveau 2'})+cadran(366,54,38,[[0,BLEU,.9],[-gap,ROUGE,.9]],{titre:'Écart',arc:[0,-gap]});
  return [bg+s.out()+cad,`Écart entre les deux phases : ${e}°<br>${cg>.75?'La particule est surtout à gauche':cg<-.75?'La particule est surtout à droite':'La probabilité traverse la boîte'}`,f]}},

berry:{dur:16,still:.97,label:"Un avion en papier glisse sur une sphère le long d'un triangle à trois angles droits. Il revient à son point de départ tourné de 90 degrés.",draw(u,y,p){
  const s=new Scene(sway(u,13)+y,33*D+p,128,220,174),A=-45*D,G=90*D,et=v=>{const s1=sg(v,.04,.3),s2=sg(v,.32,.58),s3=sg(v,.6,.86);return [(s1-s3)*PI/2,A+s2*G,s1,s2,s3]},[th,ph,s1,s2,s3]=et(u),O=[0,0,0];
  const e1=sph(PI/2,A),e2=sph(PI/2,A+G),e3=[0,0,1];
  boule(s,O,1,[e1,e2,e3],4*PI,0,[-.5,0,.5],1,{lon:56,lat:28,ech:3,dl:.03,ep:1,zone:v=>v[2]>0&&dot3(v,e1)>0&&dot3(v,e2)>0?1:.22});
  // La boucle suit les crêtes ; ses trois coins sont des vertex où les trois ondes sont à leur maximum
  const tr=(fn,k)=>{if(k>0)s.sur(suite(25,i=>mul(fn(k*i),1.012)),O,INK,4.6,4)};
  tr(x=>sph(x*PI/2,A),s1);tr(x=>sph(PI/2,A+x*G),s2);tr(x=>sph((1-x)*PI/2,A+G),s3);
  for(const v of [e1,e2,e3])if(s.vu(v))s.pt(v,8,4.5,1,2.6);
  const avion=(q,th,ph,col,ly,o=1)=>{if(!s.vu(mul(q,1.05)))return;const t=[C(th)*C(ph),C(th)*S(ph),-S(th)],b=cr(q,t),c=mul(q,1.09),at=(f,l,h)=>add(add(add(c,t,f),b,l),q,h);
    const N=at(.36,0,0),L=at(-.26,.27,.07),R=at(-.26,-.27,.07),d=at(-.26,0,-.05),kl=at(-.26,.05,.06),kr=at(-.26,-.05,.06),op={ly,o,rel:.3};
    s.face([N,L,kl],col,op);s.face([N,R,kr],mix(col,[255,255,255],.35),op);if(o===1){s.face([N,kl,d],mix(col,[0,0,0],.25),op);s.face([N,kr,d],mix(col,[0,0,0],.4),op);s.line([L,N,R],INK,1.6,ly+.1)}};
  if(u>.12)avion(e3,0,A,hx('#ffffff'),5);
  // Étapes du voyage : l'avion garde sa direction à chaque pas
  for(const v of [.14,.2,.4,.45,.5,.7,.76])if(u>v+.03&&u<.9){const [a,f]=et(v);avion(sph(a,f),a,f,hx('#f08a4b'),5.5,.42)}
  avion(sph(th,ph),th,ph,hx('#f08a4b'),6);
  if(u>.86){const o=[0,0,1.12],d=f=>add(o,sph(PI/2,f),.5);s.line(suite(20,i=>d(A+G*i)),INK,3,7);s.txt(add(o,sph(PI/2,A+G/2),.62),'90°',INK,0,14)}
  const [b,g]=champ(R2,R2,0,T*u);
  return [b+s.out(),u>=.86?'Retour au départ : l\'avion a tourné de 90° (π/2)<br>Phase de Berry d\'un spin ½ : 45° (π/4)':u<.31?'L\'avion descend, droit devant lui<br>&nbsp;':u<.59?'Il glisse de côté le long de l\'équateur, sans pivoter<br>&nbsp;':'Il remonte en marche arrière, toujours sans pivoter<br>&nbsp;',g]}},

intrication:{dur:14,still:.3,label:"Deux boules faites d'ondes perdent leur motif et deviennent uniformes pendant que des ondes communes apparaissent entre elles.",draw(u,y,p){
  const b=(sg(u,.08,.42)-sg(u,.62,.96))*45*D,r=C(2*b),c=S(2*b),s=new Scene(F90+sway(u,12)+y,18*D+p,71,220,216),t=T*u*6,h=1/Math.sqrt(5),x1=.72,K=T*1.5/(2*x1);
  for(const x of [-1.55,1.55]){const o=[x,0,0];
    boule(s,o,.92,ICO,PI/h,PI,[-h,h],r,{lon:42,lat:21,ech:3,dl:.05,div:5,ep:1});
    for(const a of ICO)for(const e of [1,-1]){const v=add(o,a,e*.93);if(s.vu(v,o))s.pt(v,2.8,4,r,1.4)}
    s.line(suite(48,i=>{const q=s.V(o),w=[0,.925*C(T*i),.925*S(T*i)];return s.inverse(add(q,w))}),INK,1.6,4.2);
    s.txt([x,0,-1.1],x<0?'Qubit A':'Qubit B',INK,0,22);
    s.fleche(o,[x,0,.92*r],{w:5.5,ly:6})}
  if(c>.02){const cb=(P,Q,d=0)=>suite(60,i=>{const x=-x1+2*x1*i,v=.36*c*C(K*x-t+d);return [x,P*v,Q*v]});
    const f=cb(0,1);for(let i=0;i<60;i++){const [p,q]=[f[i],f[i+1]];s.face([[p[0],0,-p[2]],[q[0],0,-q[2]],q,p],val(c*C(K*(p[0]+q[0])/2-t)),{ly:1,o:.8,rel:0})}
    for(const [P,Q,cl] of [[0,1,INK],[0,-1,INK],[1,0,BLEU],[-1,0,ROUGE]]){for(let j=4;j>=1;j--)s.line(cb(P,Q,j*.16),cl,1,1.5,.4*c*(1-j/5));s.line(cb(P,Q),cl,2.3,2,Math.min(1,c*2))}
    for(let i=-20;i<40;i++){const x=(PI/2+i*PI+t)/K;if(Math.abs(x)<x1)s.pt([x,0,0],5.5,3,Math.min(1,c*2))}}
  const [bg,g]=champ(R2,R2,0,T*u);
  return [bg+s.out()+cadran(220,72,38,[[b]],{h:'|00⟩',v:'|11⟩',titre:'La paire'}),`Information propre à chaque qubit : ${pc(Math.abs(r))}<br>Intrication : ${pc(c)}`,g]}},

bell:{dur:16,still:.5,label:"Une île sort d'un bassin dont le niveau est la limite 2. Un point grimpe, en laissant sa trace, jusqu'au sommet, à 2 racine de 2.",draw(u,y,p){
  const an=v=>(1-C(T*v))/2*45*D,a=an(u),s=new Scene(24*D+sway(u,9)+y,30*D+p,97,256,172),W=72*D,H=.95,g=(x,z)=>2*C(x)+C(z)-C(2*x+z),h=v=>(v-2)*H,B=-.5;
  const at=(r,f)=>{const x=r*C(f),z=r*S(f);return [x,z,g(45*D+x*W,45*D+z*W)]},rg=17,sn=40,G=suite(rg,(_,i)=>suite(sn,(_,j)=>at(i/rg,T*j/sn)));
  const ref=dot3(s.V([0,0,1]),LUM);
  for(let i=0;i<rg;i++)for(let j=0;j<sn;j++){
    const q=i?[G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]]:[G[0][0],G[1][j],G[1][j+1]],mo=q.reduce((t,v)=>t+v[2],0)/q.length,mx=Math.max(...q.map(v=>v[2])),mn=Math.min(...q.map(v=>v[2]));
    if(mn<2)s.face(q.map(v=>[v[0],v[1],0]),val(lim((mo-2)/3.2-.08,-1,0)),{ly:2,ref,rel:0});
    if(mx>2.004&&45+72*avg(q)[0]>0){const w=q.map(v=>[v[0],v[1],h(v[2])]),k=[];
      w.forEach((a,t)=>{const b=w[(t+1)%w.length];if(a[2]>=0)k.push(a);if(a[2]>=0!==b[2]>=0)k.push(add(a,sub(b,a),a[2]/(a[2]-b[2])))});
      if(k.length>2)s.face(k,RELIEF(.2+(mo-2)/.95),{ly:4,ref,rel:.5})}
  }
  // Courbes de niveau de S sur l'île, et rivage (S = 2)
  const niv=(S0,w,o)=>{const l=suite(48,i=>{let a=0,b=1;for(let k=0;k<11;k++){const m=(a+b)/2,q=at(m,T*i);q[2]>S0&&45+72*q[0]>0?a=m:b=m}const q=at(a,T*i);return [q[0],q[1],h(S0)+.006]});for(let i=0;i<l.length-1;i++){const v=[s.V(l[i]),s.V(l[i+1])];s.put(4,avg(v)[0]+.05,`<polyline points="${s.str(v)}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`)}};
  niv(2,2.2,1);for(const v of [2.2,2.4,2.6,2.75])niv(v,1.1,.55);
  const ring=(z,r=1)=>suite(48,i=>[r*C(T*i),r*S(T*i),z]),top=ring(0),bot=ring(B),mid=s.V([0,0,B/2]);
  for(let i=0;i<48;i++)s.face([top[i],top[i+1],bot[i+1],bot[i]],mix(hx('#a9cbe6'),hx('#5b9bd0'),.35),{ly:1,mid,rel:.4});
  s.line(top,INK,1.6,3);
  for(let k=0;k<3;k++){const f=(u*4+k/3)%1;s.line(ring(.004,.72+.28*f),'#fff',1.6,3,.75*(1-f))}
  const pos=a=>{const q=(a-45*D)/W;return [q,q,h(g(a,a))]},v=g(a,a);
  s.line(suite(30,i=>add(pos(a*i),[0,0,.01])),INK,3,6);
  for(let j=6;j>=1;j--)s.fantome(pos(an(u-j*.012)),7,6.5,.32*(1-j/7));
  s.pt([0,0,h(2*Math.SQRT2)],6,6.2);s.pt(pos(a),8.5,8);
  s.txt([0,0,h(2.83)],'2√2',INK,0,-20);{const q=s.P([0,0,B*.55]);s.tx+=`<text x="${q[0].toFixed(1)}" y="${(q[1]+50).toFixed(1)}" text-anchor="middle" fill="${INK}">Niveau de l'eau : S = 2</text>`}
  // Les deux réglages : avancer dans le bassin, c'est changer un angle entre deux directions de mesure
  const e=1.22,b0=(0-45*D)/W,q1=(a-45*D)/W,p1=[q1,-e,B],p2=[e,q1,B];
  s.fleche([-1.05,-e,B],[1.12,-e,B],{w:2.6,ly:.5,c:VIOLET});s.fleche([e,-1.12,B],[e,1.05,B],{w:2.6,ly:.5,c:VERT});
  for(const [q,c] of [[p1,VIOLET],[p2,VERT]]){s.line([[q1,q1,B],q],c,1.3,.4,.5,'stroke-dasharray="3 4"');s.pt(q,5,9)}
  {const m=s.P([.15,-e,B]),o=s.P([e,.3,B]),v=Math.round(a/D)+'°';s.tx+=mot(m[0]-12,m[1]+12,'Angle A–B',VIOLET,'end',petit)+mot(m[0]-12,m[1]+29,v,VIOLET,'end',petit)+mot(o[0]+18,o[1]+30,'Angle A′–B′ : '+v,VERT,'middle',petit)}
  {const q=s.P(pos(a)),d=Math.hypot(q[0]-76,q[1]-76),k=52/d;s.tx=`<path d="M${(76+(q[0]-76)*k).toFixed(1)},${(76+(q[1]-76)*k).toFixed(1)}L${(q[0]-(q[0]-76)*11/d).toFixed(1)},${(q[1]-(q[1]-76)*11/d).toFixed(1)}" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 4"/>`+s.tx}
  const [bg,f]=champ(R2,R2,0,T*u);
  {const k=F90-1.5*a,q=['A','B','A′','B′'],x=76,Y=76,R=44;let c=cadran(x,Y,R,q.map((_,i)=>[k+i*a,i%2?ROUGE:BLEU,1,3.4]),{titre:'Les 4 mesures'});
    if(a>17*D)q.forEach((t,i)=>{const b=k+i*a;c+=mot(x+(R+17)*C(b),Y-(R+15)*S(b)+5,t,i%2?ROUGE:BLEU,'middle',petit)});s.tx+=c}
  return [bg+s.out(),`Angle entre mesures voisines : ${Math.round(a/D)}°<br>S = ${n(v)}${v>2.825?' : sommet de l\'île':v>2.005?' : au-dessus de la limite locale':' : au bord de l\'eau'}`,f]}},

hadamard:{dur:14,still:.2,label:"Une sphère parcourue par une onde fait un demi-tour autour d'un axe incliné, puis un second demi-tour qui la ramène au départ.",draw(u,y,p){
  const s=new Scene(-42*D+sway(u,11)+y,20*D+p,110,226,166),k=R2,ax=[k,0,k],an=v=>(sg(v,.05,.42)+sg(v,.52,.89))*PI,w=an(u),O=[0,0,0];
  const rot=(v,t=w)=>add(add(mul(v,C(t)),cr(ax,v),S(t)),ax,dot3(ax,v)*(1-C(t)));
  bloch(s,.9,rot);
  for(const t of [45,90,135])for(let j=0;j<8;j++){const v=rot(sph(t*D,j*PI/4));if(s.vu(v))s.pt(v,3.2,4,1,1.4)}
  s.line([mul(ax,-1.45),mul(ax,-1)],INK,3.4,-1);s.line([mul(ax,1),mul(ax,1.45)],INK,3.4,7);s.pt(mul(ax,1),4,7);
  s.sur(suite(64,i=>mul(rot([0,0,1],w*i),1.015)),O,INK,3.4,5);
  for(let j=6;j>=0;j--){const v=mul(rot([0,0,1],an(Math.max(0,u-j*.008))),1.03);if(j&&s.vu(v))s.fantome(v,7.5,5.5,.32*(1-j/7))}
  {const v=rot([0,0,1]);s.fleche(O,v,{w:5.5,ly:7,o:s.vu(mul(v,1.03))?1:.4});s.pt(O,3.5,7.2,1,1.5)}
  s.txt([0,0,1],ket(0),BLEU,-16,-16);s.txt([0,0,-1],ket(1),ROUGE,0,36);s.txt([1.1,0,0],ket('+'),INK,-38,14);s.txt(mul(ax,1.45),'Axe de H',INK,-12,-2,'end');
  const z=lim(rot([0,0,1])[2],-1,1),[bg,g]=champ(Math.sqrt((1+z)/2),Math.sqrt((1-z)/2),0,T*u);
  return [bg+s.out(),u<.05?'Départ : |0⟩<br>&nbsp;':u<.42?`Première application de H : ${Math.round(w/D)}°<br>&nbsp;`:u<.52?'H|0⟩ = |+⟩<br>Superposition à parts égales':u<.89?`Seconde application de H : ${Math.round(w/D-180)}°<br>&nbsp;`:'H|+⟩ = |0⟩<br>Retour au départ',g]}},

grover:{dur:18,still:.62,label:"Soixante-quatre tours de même hauteur, une par réponse. À chaque étape, une seule grandit pendant que toutes les autres rapetissent.",draw(u,y,p){
  const s=new Scene(40*D+sway(u,20)+y,31*D+p,94,252,216),t0=Math.asin(1/8),et=v=>{const x=lim(v*7.6,0,6.999),k=Math.floor(x),fr=k<6?sg(x-k,.35,.95):0;return [(2*(k+fr)+1)*t0,k,fr]},[a,k,fr]=et(u),P=S(a)**2;
  const H=1.55,hi=H*Math.abs(S(a)),lo=H*Math.abs(C(a))/Math.sqrt(63),g=.285,w=.105,X0=.5*g,Y0=-.5*g,t=T*u*8,K=T/.42;
  s.prism([[-1.25,-1.25,-.1],[1.25,-1.25,-.1],[1.25,1.25,-.1],[-1.25,1.25,-.1]],[0,0,.1],PALE,{ly:0});
  s.line([[-1.25,-1.25,0],[1.25,-1.25,0],[1.25,1.25,0],[-1.25,1.25,0],[-1.25,-1.25,0]],INK,1.3,.5);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){const X=(i-3.5)*g,Y=(j-3.5)*g,on=i===4&&j===3,h=Math.max(.012,on?hi:lo),key=s.V([X,Y,0])[0],c=[[X-w,Y-w],[X+w,Y-w],[X+w,Y+w],[X-w,Y+w]];
    // Bandes : crêtes et creux de l'onde de chaque réponse ; la hauteur est son amplitude
    const m=Math.max(1,Math.round(h/.05));
    for(let e=0;e<m;e++)s.prism(c.map(q=>[...q,h*e/m]),[0,0,h/m],val(C(K*h*(e+.5)/m-t)*(on?1:.75)),{key:key+e*1e-4,rel:.5})}
  const cad=(h,o,e,ly)=>s.line([[X0-w,Y0-w,h],[X0+w,Y0-w,h],[X0+w,Y0+w,h],[X0-w,Y0+w,h],[X0-w,Y0-w,h]],INK,e,ly,o);
  for(let j=6;j>=1;j--)cad(H*Math.abs(S(et(u-j*.006)[0])),.45*(1-j/7),1.2,3);cad(hi,1,2,4);
  s.pt([X0,Y0,hi],6.5,5);s.txt([X0,Y0,hi],pc(P),INK,0,-18);
  const [bg,f]=champ(Math.abs(C(a)),Math.abs(S(a)),0,T*u);
  {const av=[];for(let i=0;i<k+(fr>0?1:0);i++)av.push([(2*i+1)*t0,INK,.22,3]);s.tx+=cadran(66,78,50,[...av,[a,INK,1,5]],{h:'les 63 autres',v:'bonne réponse'})}
  return [bg+s.out(),`Étape ${fr>0?k+1:k} sur 6 : bonne réponse à ${n(P*100,P>.99?1:0)} %<br>Chacune des 63 autres : ${n((1-P)/63*100,2)} %`,f]}}
};
// Coordonnées de l'œil -> coordonnées de la scène (contour d'une boule)
Scene.prototype.inverse=function(w){const X=w[0]*this.ce-w[2]*this.se;return [X*this.ca+w[1]*this.sa,-X*this.sa+w[1]*this.ca,w[0]*this.se+w[2]*this.ce]};

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,live=[];
const seen=new IntersectionObserver(es=>es.forEach(e=>{e.target._f.on=e.isIntersecting}));
document.querySelectorAll('figure[data-f]').forEach(fig=>{
  const id=fig.dataset.f,d=F[id],[w,h]=d.box||[440,330],cw=88,ch=Math.round(cw*h/w);
  fig.insertAdjacentHTML('afterbegin',`<div class="geo-vue" style="--r:${(w/h).toFixed(4)}"><canvas width="${cw}" height="${ch}" aria-hidden="true"></canvas><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${d.label}"></svg></div><p class="geo-lecture"></p><div class="geo-commandes"><button type="button" id="b-${id}"></button><input type="range" id="r-${id}" min="0" max="1000" aria-label="Avancement de l'animation"></div>`);
  const [vue,read,ctl]=fig.children,[cv,svg]=vue.children,[btn,rng]=ctl.children,cx=cv.getContext('2d'),im=cx.createImageData(cw,ch);
  const peindre=f=>{const px=im.data;for(let j=0,o=0;j<ch;j++)for(let i=0;i<cw;i++,o+=4){const c=val(lim(f((i+.5)*w/cw,(j+.5)*h/ch),-1,1));for(let e=0;e<3;e++)px[o+e]=c[e]*.32+FOND[e]*.68;px[o+3]=255}cx.putImageData(im,0,0)};
  const f={d,u:calm?d.still:0,yaw:0,pit:0,play:!calm,on:false,show(){const [g,r,b]=d.draw(f.u,f.yaw,f.pit);svg.innerHTML=g;peindre(b);if(r!==f.r)read.innerHTML=f.r=r;rng.value=f.u*1000},name(){btn.textContent=f.play?'Pause':'Lecture'}};
  btn.addEventListener('click',()=>{f.play=!f.play;f.name()});
  rng.addEventListener('input',()=>{const v=rng.value/1000;f.play=false;f.name();f.u=v;f.show()});
  let g=null;
  svg.addEventListener('pointerdown',e=>{g=[e.clientX,e.clientY,f.yaw,f.pit];svg.setPointerCapture(e.pointerId)});
  svg.addEventListener('pointermove',e=>{if(!g)return;f.yaw=g[2]+(e.clientX-g[0])*.008;f.pit=lim(g[3]+(e.clientY-g[1])*.006,-.25,.8);if(d===F.etat){f.yaw=lim(f.yaw,-.5,.6);f.pit=lim(f.pit,-.25,.6)}f.show()});
  for(const x of ['pointerup','pointercancel'])svg.addEventListener(x,()=>{g=null});
  fig._f=f;live.push(f);f.name();f.show();seen.observe(fig);
});
let last=0;
const tick=t=>{const dt=(t-last)/1000;if(dt>.03){last=t;for(const f of live)if(f.on&&f.play){f.u=(f.u+Math.min(.08,dt)/f.d.dur)%1;f.show()}}requestAnimationFrame(tick)};
requestAnimationFrame(tick);
}
