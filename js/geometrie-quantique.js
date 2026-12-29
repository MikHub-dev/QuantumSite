// Version : 1.0
/* =====================================================================
   QuantumSite — page « Géométrie quantique » : images SVG animées en 3D
   ---------------------------------------------------------------------
   Chaque <figure data-f="nom"> de la page reçoit une image SVG, une ligne de
   lecture et, sous elle, un bouton Pause / Lecture et un curseur d'avancement.
   F contient une fonction de dessin par image ; Scene est le petit moteur 3D
   (projection, éclairage, tri des faces). Aucune bibliothèque extérieure.
   L'animation ne tourne que pour les images visibles à l'écran.
   ===================================================================== */
{
const C=Math.cos,S=Math.sin,PI=Math.PI,D=PI/180,T=2*PI,F90=90*D;
const n=(x,d=2)=>{const s=x.toFixed(d);return (+s===0?s.replace('-',''):s).replace('.',',').replace('-','−')};
const pc=x=>Math.round(x*100)+' %';
const ez=x=>x<=0?0:x>=1?1:x*x*(3-2*x),sg=(u,a,b)=>ez((u-a)/(b-a));
const ket=s=>`|${s}⟩`;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nm=a=>mul(a,1/(Math.hypot(a[0],a[1],a[2])||1));
const avg=p=>{let s=[0,0,0];for(const q of p)s=add(s,q);return mul(s,1/p.length)};

// Couleurs du site : cyan = 0, rouge = 1, or = entre les deux
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const BLUE=hx('#5fd4ff'),RED=hx('#ff5a6e'),YEL=hx('#f2c879'),PALE=hx('#b9c8e6'),NAVY=hx('#1a4390'),SEA=hx('#2a86cf');
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const ramp=st=>t=>{t=Math.max(0,Math.min(.9999,t))*(st.length-1);const i=Math.floor(t);return mix(st[i],st[i+1],t-i)};
const state=ramp([BLUE,YEL,RED]);
const height=ramp(['#133579','#2274c4','#5fd4ff','#f2c879','#ff9a6b','#ff5a6e'].map(hx));
const water=ramp(['#0f2f70','#1d66b8','#5fd4ff','#ffffff'].map(hx));
const isle=ramp(['#fbe6b8','#f2c879','#ff9a6b','#ff5a6e'].map(hx));

// Petit moteur 3D : z vers le haut, lumière en haut à gauche, reflet brillant
const LUM=nm([.72,-.42,.55]),HALF=nm(add(LUM,[1,0,0])),EYE=7;
class Scene{
  constructor(az,el,s,cx,cy){Object.assign(this,{ca:C(az),sa:S(az),ce:C(el),se:S(el),s,cx,cy,it:[],tx:''})}
  V(v){const x=v[0]*this.ca-v[1]*this.sa;return [x*this.ce+v[2]*this.se,v[0]*this.sa+v[1]*this.ca,v[2]*this.ce-x*this.se]}
  Q(w){const k=EYE/(EYE-w[0])*this.s;return [this.cx+k*w[1],this.cy-k*w[2]]}
  P(v){return this.Q(this.V(v))}
  put(ly,z,g){this.it.push([ly,z,g])}
  str(ws){let o='';for(const w of ws){const q=this.Q(w);o+=q[0].toFixed(1)+','+q[1].toFixed(1)+' '}return o}
  face(pts,col,{ly=2,o=1,mid,key,gl=.35}={}){
    const w=pts.map(p=>this.V(p)),m=avg(w);let N=nm(cr(sub(w[2],w[0]),sub(w[w.length-1],w[1])));
    const e=sub([EYE,0,0],m);
    if(mid){if(dot3(N,sub(m,mid))<0)N=mul(N,-1);if(dot3(N,e)<=0)return}else if(dot3(N,e)<0)N=mul(N,-1);
    const l=.6+.48*Math.max(0,dot3(N,LUM)),h=gl*Math.pow(Math.max(0,dot3(N,HALF)),22);
    const f='rgb('+col.map(c=>Math.round(Math.min(255,c*l+(255-c*l)*h))).join()+')';
    this.put(ly,key===undefined?m[0]:key,`<polygon points="${this.str(w)}" fill="${f}"${o<1?` opacity="${o}"`:` stroke="${f}" stroke-width=".8" stroke-linejoin="round"`}/>`);
  }
  prism(p,e,col,op={}){const q=p.map(a=>add(a,e)),mid=this.V(avg([...p,...q])),k={...op,mid};this.face(p,col,k);this.face(q,col,k);p.forEach((a,i)=>{const j=(i+1)%p.length;this.face([a,p[j],q[j],q[i]],col,k)})}
  tube(p,r,col,op={},m=7){
    const rings=p.map((q,i)=>{const d=nm(sub(p[Math.min(i+1,p.length-1)],p[Math.max(i-1,0)])),e=nm(cr(d,Math.abs(d[2])>.8?[1,0,0]:[0,0,1])),f=cr(d,e);return Array.from({length:m},(_,j)=>add(add(q,e,r*C(T*j/m)),f,r*S(T*j/m)))});
    for(let i=0;i<p.length-1;i++){const mid=this.V(mul(add(p[i],p[i+1]),.5));for(let j=0;j<m;j++){const k=(j+1)%m;this.face([rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k]],col,{...op,mid})}}
  }
  globe(o,r,color,{lon=36,lat=18,rot=v=>v,ly=2}={}){
    const mid=this.V(o),g=[];
    for(let i=0;i<=lat;i++)g.push(Array.from({length:lon+1},(_,j)=>sph(PI*i/lat,T*j/lon)));
    const p=g.map(R=>R.map(v=>add(o,rot(v),r)));
    for(let i=0;i<lat;i++)for(let j=0;j<lon;j++){
      const b=sph(PI*(i+.5)/lat,T*(j+.5)/lon),q=i===0?[p[0][0],p[1][j],p[1][j+1]]:i===lat-1?[p[i][j],p[i+1][0],p[i][j+1]]:[p[i][j],p[i+1][j],p[i+1][j+1],p[i][j+1]];
      this.face(q,color(b),{ly,mid});
    }
  }
  ball(p,r,col,ly=2){const w=this.V(p),q=this.Q(w);this.put(ly,w[0]+r,`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${(r*this.s*EYE/(EYE-w[0])).toFixed(1)}" fill="url(#b-${col})"/>`)}
  line(p,c,w=1.5,ly=2,x=''){const v=p.map(q=>this.V(q));this.put(ly,avg(v)[0],`<polyline points="${this.str(v)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`)}
  trail(p,c,w,ly){for(let i=0;i<p.length-1;i++)if((this.V(p[i])[0]+this.V(p[i+1])[0])/2>-.02)this.line([p[i],p[i+1]],c,w,ly)}
  shadow(p,r,o=.4){const pts=Array.from({length:28},(_,i)=>this.V(add(p,[r*C(T*i/28),r*S(T*i/28),0])));this.put(-5,0,`<polygon points="${this.str(pts)}" fill="var(--sh)" opacity="${o}"/>`)}
  txt(v,s,c='ink',dx=0,dy=6,a='middle',h=1){const q=this.P(v);this.tx+=`<text${h?' class="h"':''} x="${(q[0]+dx).toFixed(1)}" y="${(q[1]+dy).toFixed(1)}" text-anchor="${a}" fill="var(--${c})">${s}</text>`}
  flat(v,s,c,dy=0){const q=this.P(v);this.tx+=`<text x="${q[0].toFixed(1)}" y="${(q[1]+6+dy).toFixed(1)}" text-anchor="middle" fill="${c}">${s}</text>`}
  out(){return this.it.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(i=>i[2]).join('')+this.tx}
}
const sph=(th,ph)=>[S(th)*C(ph),S(th)*S(ph),C(th)];
const sway=(u,k=24)=>k*D*S(T*u);

// Onde lumineuse polarisée : a = part horizontale, b = part verticale, ph = déphasage
function wave(s,a,b,ph,t,{x0=-1.7,x1=1.45,k=2.5,m=110,amp=.78}={}){
  const f=(x,q=0)=>{const w=T*k*(x-x0)/(x1-x0)-t+q;return [x,amp*a*C(w),amp*b*C(w-ph)]},col=state(b*b);
  for(let i=0;i<m;i++){const x=x0+(x1-x0)*i/m,y=x+(x1-x0)/m,p=f(x),q=f(y);
    s.face([[x,0,0],[y,0,0],q,p],col,{gl:.5});s.line([p,q],`rgb(${mix(col,[0,0,0],.28).map(Math.round)})`,3.2,2)}
  const R=amp+.2,xs=x1+.06,rim=Array.from({length:49},(_,i)=>[xs,R*C(T*i/48),R*S(T*i/48)]);
  s.put(5,0,`<polygon points="${s.str(rim.map(p=>s.V(p)))}" fill="var(--ink)" fill-opacity=".1" stroke="var(--ink)" stroke-width="2.5"/>`);
  s.line(Array.from({length:49},(_,i)=>{const w=T*i/48;return [xs,amp*a*C(w),amp*b*C(w-ph)]}),`rgb(${col.map(Math.round)})`,8,6);
  const e=f(x1);s.ball([xs,e[1],e[2]],.08,'ink',7);
  return {R,xs};
}
// Relief circulaire
function hill(s,o,R,h,col,rings=11,seg=30){
  const P=(i,j)=>{const r=R*Math.pow(i/rings,1.25),z=h(r);return [o[0]+r*C(T*j/seg),o[1]+r*S(T*j/seg),o[2]+z]};
  for(let i=0;i<rings;i++)for(let j=0;j<seg;j++){const z=h(R*Math.pow((i+.5)/rings,1.25));s.face(i?[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)]:[P(0,0),P(1,j),P(1,j+1)],col(z))}
}

const F={
hero:{box:[480,400],dur:9,still:.1,label:"Une surface ondulée en relief : deux ondes circulaires se croisent et interfèrent.",draw(u,y,p){
  const s=new Scene(38*D+sway(u,16)+y,36*D+p,124,240,184),m=36,L=1.25;
  const z=(a,b)=>{const e=(1-(a/L)**4)*(1-(b/L)**4),r=Math.hypot(a,b-.5),q=Math.hypot(a,b+.5);return .12*e*(C(9*r-3*T*u)/(.6+r)+C(9*q-3*T*u)/(.6+q))};
  const g=Array.from({length:m+1},(_,i)=>Array.from({length:m+1},(_,j)=>{const a=-L+2*L*i/m,b=-L+2*L*j/m;return [a,b,z(a,b)]}));
  for(let i=0;i<m;i++)for(let j=0;j<m;j++){const q=[g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]];s.face(q,water(.42+avg(q)[2]*2.1),{gl:.6})}
  const B=-.42,cs=[[-L,-L],[L,-L],[L,L],[-L,L]],mid=s.V([0,0,-.2]);
  cs.forEach((c,i)=>{const d=cs[(i+1)%4];s.face([[...c,0],[...d,0],[...d,B],[...c,B]],NAVY,{ly:1,mid,gl:0})});
  return [s.out(),'']}},

etat:{dur:12,still:.25,label:"Une onde lumineuse en relief dont la vibration bascule de l'horizontale, notée 0, à la verticale, notée 1, puis revient.",draw(u,y,p){
  const s=new Scene(46*D+sway(u,9)+y,20*D+p,103,208,152),a=(1-C(T*u))/2*F90,d=a/D,w=wave(s,C(a),S(a),0,T*u*5);
  s.txt([w.xs,-w.R,0],ket(0),'blue',-20,8);s.txt([w.xs,0,w.R],ket(1),'red',0,-10);
  return [s.out(),`|ψ⟩ = ${n(C(a))} |0⟩ + ${n(S(a))} |1⟩<br>${d<2?'Vibration horizontale : résultat 0 certain':d>88?'Vibration verticale : résultat 1 certain':'Superposition : vibration inclinée de '+Math.round(d)+'°'}`]}},

born:{dur:13,still:.18,label:"Théorème de Pythagore en volume : la dalle dorée de l'hypoténuse égale la somme des dalles cyan et rouge pendant que l'angle varie.",draw(u,y,p){
  const s=new Scene(F90-14*D+sway(u,26)+y,18*D+p,116,214,190),a=(45-33*C(T*u))*D,c=C(a),e=S(a),q=(x,z,w=0)=>[x-.21,w,z-.21],E=[0,.42,0];
  s.prism([q(0,0),q(c,0),q(c,-c),q(0,-c)],E,BLUE);s.prism([q(c,0),q(c+e,0),q(c+e,e),q(c,e)],E,RED);s.prism([q(0,0),q(c,e),q(c-e,e+c),q(-e,c)],E,YEL);
  if(c>.42)s.flat(q(c/2,-c/2),pc(c*c),'#050d22');if(e>.42)s.flat(q(c+e/2,e/2),pc(e*e),'#050d22');s.flat(q((c-e)/2,(c+e)/2),'100 %','#050d22');
  return [s.out(),`<span style="color:var(--blue)">P(0) = ${pc(c*c)}</span> &nbsp;+&nbsp; <span style="color:var(--red)">P(1) = ${100-Math.round(c*c*100)} %</span> &nbsp;=&nbsp; 100 %`]}},

bloch:{dur:18,still:.47,label:"À gauche, une onde lumineuse change de forme, de droite à hélicoïdale. À droite, un point suit le même état sur une sphère colorée du cyan au rouge.",draw(u,y,p){
  const w=sway(u,10)+y,th=(sg(u,.03,.25)-sg(u,.85,.98))*PI/2,ph=sg(u,.28,.82)*T,a=th/2,v=sph(th,ph),turn=u>.28&&u<.82;
  const h=new Scene(46*D+w,20*D+p,74,96,168),s=new Scene(-35*D+w,20*D+p,96,328,162),W=wave(h,C(a),S(a),ph,T*u*7,{x0:-1.25,x1:.95,k:2,m:80,amp:.72});
  s.shadow([0,0,-1.12],.8);s.globe([0,0,0],1,b=>state((1-b[2])/2));
  const L=turn||u>=.82&&u<.85?Array.from({length:49},(_,i)=>mul(sph(PI/2,ph*i/48),1.02)):Array.from({length:17},(_,i)=>mul(sph(th*i/16,ph),1.02));
  s.trail(L,'#fff',4,4);if(s.V(v)[0]>-.12)s.ball(mul(v,1.04),.1,'ink',5);
  s.txt([0,0,1],ket(0),'blue',0,-20);s.txt([0,0,-1],ket(1),'red',0,36,'middle',0);
  const f=Math.round(ph/D),k=f%360,nom=k<8||k>352?'vibration diagonale':Math.abs(k-180)<8?'autre diagonale':Math.abs(k-90)<8?'lumière circulaire':Math.abs(k-270)<8?'lumière circulaire, sens inverse':'lumière elliptique';
  return [h.out()+s.out(),(turn?`Phase relative ${f}° : ${nom}`:`Vibration inclinée de ${Math.round(a/D)}°, soit ${2*Math.round(a/D)}° sur la sphère`)+`<br>P(0) = ${pc(C(a)**2)}, P(1) = ${100-Math.round(C(a)**2*100)} %${turn?' : rien ne change':''}`]}},

incertitude:{dur:11,still:.25,label:"Deux collines en relief : quand celle de la position devient fine et haute, celle de l'impulsion s'étale et s'aplatit, et inversement.",draw(u,y,p){
  const s=new Scene(F90+sway(u*2%1,9)+y,27*D+p,95,220,202),k=.62*S(T*u),sx=.29*2**-k,sp=.29*2**k,R=1.04;
  const g=q=>r=>.6*(.29/q)**2*Math.exp(-r*r/(2*q*q)),col=z=>height(Math.pow(z/1.42,.62));
  for(const [x,q,t] of [[-1.13,sx,'Position'],[1.13,sp,'Impulsion']]){s.shadow([x,0,-.1],1.1);hill(s,[x,0,0],R,g(q),col);s.txt([x,-R,0],t,'ink',0,30)}
  const f=q=>n(q/.29);
  return [s.out(),`Δx = ${f(sx)} &nbsp;·&nbsp; Δp = ${f(sp)} &nbsp;·&nbsp; produit = 1,00<br>${k>.4?'Position précise, impulsion floue':k<-.4?'Impulsion précise, position floue':'Un compromis entre les deux'}`]}},

evolution:{dur:9,still:.06,label:"Dans une boîte, un relief de probabilité ballotte d'un côté à l'autre comme une vague.",draw(u,y,p){
  const s=new Scene(F90-22*D+sway(u,14)+y,30*D+p,104,220,196),X=1.45,Y=.85,m=32,k=18,cg=C(2*T*u);
  const z=(a,b)=>{const f=S(PI*a)*S(PI*b),g=S(2*PI*a)*S(PI*b);return .72*(.5*(f*f+g*g)+f*g*cg)};
  const g=Array.from({length:m+1},(_,i)=>Array.from({length:k+1},(_,j)=>[-X+2*X*i/m,-Y+2*Y*j/k,z(i/m,j/k)]));
  for(let i=0;i<m;i++)for(let j=0;j<k;j++){const q=[g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]];s.face(q,height(Math.pow(avg(q)[2]/1.12,.7)),{gl:.5})}
  const b=-.14;s.prism([[-X,-Y,b],[X,-Y,b],[X,Y,b],[-X,Y,b]],[0,0,.13],NAVY,{ly:0,gl:0});
  const H=1.15,c=[[-X,-Y],[X,-Y],[X,Y],[-X,Y]];
  c.forEach((q,i)=>{const r=c[(i+1)%4],w=[[...q,0],[...r,0],[...r,H],[...q,H]],back=s.V([(q[0]+r[0])/2,(q[1]+r[1])/2,0])[0]<s.V([0,0,0])[0];
    s.put(back?1:6,0,`<polygon points="${s.str(w.map(v=>s.V(v)))}" fill="var(--glass)" fill-opacity="${back?.16:.05}" stroke="var(--rule)" stroke-width="1.2" stroke-opacity=".7"/>`)});
  const e=Math.round(720*u)%360;
  return [s.out(),`Écart entre les deux phases : ${e}°<br>${cg>.75?'La particule est surtout à gauche':cg<-.75?'La particule est surtout à droite':'La probabilité traverse la boîte'}`]}},

berry:{dur:14,still:.97,label:"Un avion en papier glisse sur une sphère du pôle à l'équateur, le long de l'équateur, puis revient au pôle, tourné de 90 degrés.",draw(u,y,p){
  const s=new Scene(sway(u,14)+y,33*D+p,132,220,178),A=-45*D,G=90*D,s1=sg(u,.04,.3),s2=sg(u,.32,.58),s3=sg(u,.6,.86),th=(s1-s3)*PI/2,ph=A+s2*G,pos=sph(th,ph);
    s.globe([0,0,0],1,b=>{const f=Math.atan2(b[1],b[0]);return b[2]>0&&Math.abs(f)<45*D?YEL:mix(NAVY,SEA,.35+.6*Math.abs(b[2]))},{lon:48,lat:20});
  const tr=(fn,k)=>{if(k>0)s.trail(Array.from({length:25},(_,i)=>mul(fn(k*i/24),1.012)),'#050d22',4.5,4)};
  tr(x=>sph(x*PI/2,A),s1);tr(x=>sph(PI/2,A+x*G),s2);tr(x=>sph((1-x)*PI/2,A+G),s3);
  const plane=(q,th,ph,col,ly)=>{if(s.V(q)[0]<-.1)return;const t=[C(th)*C(ph),C(th)*S(ph),-S(th)],b=cr(q,t),N=q,o=mul(q,1.09),at=(f,l,h)=>add(add(add(o,t,f),b,l),N,h);
    const nose=at(.36,0,0),L=at(-.26,.27,.07),R=at(-.26,-.27,.07),k=at(-.2,0,0),d=at(-.26,0,-.05),kl=at(-.26,.05,.06),kr=at(-.26,-.05,.06);
    s.face([nose,L,kl],col,{ly});s.face([nose,R,kr],mix(col,[255,255,255],.25),{ly});s.face([nose,kl,d],mix(col,[0,0,0],.25),{ly});s.face([nose,kr,d],mix(col,[0,0,0],.4),{ly})};
  if(u>.12)plane([0,0,1],0,A,BLUE,5);plane(pos,th,ph,RED,6);
  return [s.out(),u>=.86?'Retour au départ : l\'avion a tourné de 90° (π/2)<br>Phase de Berry d\'un spin ½ : 45° (π/4)':u<.31?'L\'avion descend, droit devant lui<br>&nbsp;':u<.59?'Il glisse de côté le long de l\'équateur, sans pivoter<br>&nbsp;':'Il remonte en marche arrière, toujours sans pivoter<br>&nbsp;']}},

intrication:{dur:12,still:.52,label:"Deux sphères colorées perdent leurs couleurs et deviennent uniformes pendant qu'une double hélice se tresse entre elles.",draw(u,y,p){
  const b=(sg(u,.08,.42)-sg(u,.62,.96))*45*D,r=C(2*b),c=S(2*b),s=new Scene(F90+sway(u,16)+y,18*D+p,80,220,160);
  for(const x of [-1.55,1.55]){s.shadow([x,0,-1.15],.75);s.globe([x,0,0],.92,v=>mix(PALE,v[2]>0?BLUE:RED,Math.pow(Math.abs(r*v[2]),.6)),{lon:28,lat:16});s.txt([x,0,-1.1],x<0?'Qubit A':'Qubit B','ink',0,40,'middle',0)}
  if(c>.03)for(const k of [0,PI]){const f=t=>[-.72+1.44*t,.27*c*C(T*(1.5*t+2*u)+k),.27*c*S(T*(1.5*t+2*u)+k)];s.tube(Array.from({length:37},(_,i)=>f(i/36)),.015+.05*c,k?RED:YEL)}
  return [s.out(),`Information propre à chaque qubit : ${pc(Math.abs(r))}<br>Intrication : ${pc(c)}`]}},

bell:{dur:15,still:.5,label:"Une île dorée et rouge émerge d'un bassin d'eau dont le niveau est la limite classique 2 ; une bille grimpe jusqu'au sommet, à 2 racine de 2.",draw(u,y,p){
  const a=(1-C(T*u))/2*45*D,s=new Scene(28*D+sway(u,26)+y,27*D+p,126,220,170),W=72*D,H=.98,g=(x,z)=>2*C(x)+C(z)-C(2*x+z);
  const at=(r,f)=>{const x=r*C(f),z=r*S(f);return [x,z,g(45*D+x*W,45*D+z*W)]},rg=20,sg2=44,h=v=>(v-2)*H,B=-.62;
  const G=Array.from({length:rg+1},(_,i)=>Array.from({length:sg2+1},(_,j)=>at(i/rg,T*j/sg2)));
  for(let i=0;i<rg;i++)for(let j=0;j<sg2;j++){
    const q=i?[G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]]:[G[0][0],G[1][j],G[1][j+1]],mx=Math.max(...q.map(v=>v[2]));
    if(mx>2.012&&45+72*avg(q)[0]>0){const w=q.map(v=>[v[0],v[1],h(v[2])]),k=[];
      w.forEach((a,t)=>{const b=w[(t+1)%w.length];if(a[2]>=0)k.push(a);if(a[2]>=0!==b[2]>=0)k.push(add(a,sub(b,a),a[2]/(a[2]-b[2])))});
      if(k.length>2)s.face(k,isle((q.reduce((t,v)=>t+v[2],0)/q.length-2)/.8),{ly:4,gl:.25})}
  }
  const ring=(z,r=1.06)=>Array.from({length:48},(_,i)=>[r*C(T*i/48),r*S(T*i/48),z]),top=ring(0),bot=ring(B),mid=s.V([0,0,B/2]);
  top.forEach((t,i)=>{const j=(i+1)%48;s.face([t,top[j],bot[j],bot[i]],mix(NAVY,SEA,.35),{ly:1,mid,gl:.2})});
  s.face(top,SEA,{ly:2,gl:.15});
  for(let k=0;k<3;k++){const f=(u*4+k/3)%1;s.line(ring(.004,.86+.2*f).concat([ring(.004,.86+.2*f)[0]]),'#fff',1.4,3,`opacity="${(.5*(1-f)).toFixed(2)}"`)}
  s.shadow([0,0,B-.05],1.15);
  const q=(a-45*D)/W,v=g(a,a);s.ball([q,q,h(v)+.075],.075,'red',5);
  s.txt([0,0,h(2.83)],'2√2','ink',0,-32);s.flat([0,0,B*.55],'Niveau de l\'eau : S = 2','#fff',62);
  return [s.out(),`Angle entre mesures voisines : ${Math.round(a/D)}°<br>S = ${n(v)}${v>2.825?' : sommet de l\'île':v>2.005?' : au-dessus de la limite locale':' : au bord de l\'eau'}`]}},

hadamard:{dur:12,still:.2,label:"Un globe cyan et rouge fait un demi-tour autour d'un axe incliné, puis un second demi-tour qui le ramène au départ.",draw(u,y,p){
  const s=new Scene(-42*D+sway(u,12)+y,20*D+p,112,226,166),k=Math.SQRT1_2,ax=[k,0,k],w=(sg(u,.05,.42)+sg(u,.52,.89))*PI;
  const rot=(v,t=w)=>add(add(mul(v,C(t)),cr(ax,v),S(t)),ax,dot3(ax,v)*(1-C(t)));
  s.shadow([0,0,-1.12],.8);
  s.globe([0,0,0],1,b=>{const f=Math.floor((Math.atan2(b[1],b[0])+PI)/(PI/6));return mix(state((1-b[2])/2),[255,255,255],f%2?.16:0)},{rot,lat:20});
  s.tube([mul(ax,1),mul(ax,1.42)],.045,PALE,{ly:5},10);s.tube([mul(ax,-1),mul(ax,-1.42)],.045,PALE,{ly:-1},10);
  s.trail(Array.from({length:49},(_,i)=>mul(rot([0,0,1],w*i/48),1.015)),'#fff',3.5,3);
  const v=rot([0,0,1]);if(s.V(v)[0]>-.1)s.ball(mul(v,1.04),.095,'ink',6);
  s.txt([0,0,1],ket(0),'blue',10,-20);s.txt([0,0,-1],ket(1),'red',0,38,'middle',0);s.txt([1.1,0,0],ket('+'),'ink',-38,14,'middle',0);s.txt(mul(ax,1.42),'Axe de H','ink',-12,-2,'end');
  return [s.out(),u<.05?'Départ : |0⟩<br>&nbsp;':u<.42?`Première application de H : ${Math.round(w/D)}°<br>&nbsp;`:u<.52?'H|0⟩ = |+⟩<br>Superposition à parts égales':u<.89?`Seconde application de H : ${Math.round(w/D-180)}°<br>&nbsp;`:'H|+⟩ = |0⟩<br>Retour au départ']}},

grover:{dur:16,still:.62,label:"Une ville de 64 tours de même hauteur : à chaque étape une seule tour rouge grandit pendant que toutes les autres rapetissent.",draw(u,y,p){
  const s=new Scene(40*D+sway(u,22)+y,31*D+p,104,220,206),t0=Math.asin(1/8),x=Math.min(u*7.6,6.999),k=Math.floor(x),fr=k<6?sg(x-k,.35,.95):0,a=(2*(k+fr)+1)*t0,P=S(a)**2;
  const hi=1.55*Math.abs(S(a)),lo=1.55*Math.abs(C(a))/Math.sqrt(63),g=.285,w=.105;
  s.prism([[-1.25,-1.25,-.1],[1.25,-1.25,-.1],[1.25,1.25,-.1],[-1.25,1.25,-.1]],[0,0,.1],PALE,{ly:0,gl:0});
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){const X=(i-3.5)*g,Y=(j-3.5)*g,on=i===4&&j===3,h=Math.max(.012,on?hi:lo);
    s.prism([[X-w,Y-w,0],[X+w,Y-w,0],[X+w,Y+w,0],[X-w,Y+w,0]],[0,0,h],on?mix(SEA,RED,Math.min(1,(k+fr)*1.5)):mix(SEA,NAVY,(i+j)%2*.4),{key:s.V([X,Y,0])[0],gl:.15})}
  s.txt([.5*g,-.5*g,hi],pc(P),'red',0,-16);
  return [s.out(),`Étape ${fr>0?k+1:k} sur 6 : bonne réponse à ${n(P*100,P>.99?1:0)} %<br>Chacune des 63 autres : ${n((1-P)/63*100,2)} %`]}}
};

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,live=[];
const seen=new IntersectionObserver(es=>es.forEach(e=>{e.target._f.on=e.isIntersecting}));
const lim=(x,a,b)=>Math.max(a,Math.min(b,x));
document.querySelectorAll('figure[data-f]').forEach(fig=>{
  const id=fig.dataset.f,d=F[id],[w,h]=d.box||[440,330];
  fig.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${d.label}"></svg><p class="geo-lecture"></p><div class="geo-commandes"><button type="button" id="b-${id}"></button><input type="range" id="r-${id}" min="0" max="1000" aria-label="Avancement de l'animation"></div>`);
  const [svg,read,ctl]=fig.children,[btn,rng]=ctl.children;
  const f={d,u:calm?d.still:0,yaw:0,pit:0,play:!calm,on:false,show(){const [g,r]=d.draw(f.u,f.yaw,f.pit);svg.innerHTML=g;if(r!==f.r)read.innerHTML=f.r=r;rng.value=f.u*1000},name(){btn.textContent=f.play?'Pause':'Lecture'}};
  btn.addEventListener('click',()=>{f.play=!f.play;f.name()});
  rng.addEventListener('input',()=>{const v=rng.value/1000;f.play=false;f.name();f.u=v;f.show()});
  let g=null;
  svg.addEventListener('pointerdown',e=>{g=[e.clientX,e.clientY,f.yaw,f.pit];svg.setPointerCapture(e.pointerId)});
  svg.addEventListener('pointermove',e=>{if(!g)return;f.yaw=g[2]+(e.clientX-g[0])*.008;f.pit=lim(g[3]+(e.clientY-g[1])*.006,-.25,.8);f.show()});
  for(const x of ['pointerup','pointercancel'])svg.addEventListener(x,()=>{g=null});
  fig._f=f;live.push(f);f.name();f.show();seen.observe(fig);
});
let last=0;
const tick=t=>{const dt=(t-last)/1000;if(dt>.022){last=t;for(const f of live)if(f.on&&f.play){f.u=(f.u+Math.min(.06,dt)/f.d.dur)%1;f.show()}}requestAnimationFrame(tick)};
requestAnimationFrame(tick);
}
