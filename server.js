'use strict';
/* HUGICHOC STRIKE — servidor multijugador (Node 18+, dependencia: ws) */
const http=require('http'),fs=require('fs'),path=require('path');
const {WebSocketServer}=require('ws');
'use strict';
/* ===== HUGICHOC STRIKE — datos y simulación compartidos (cliente y servidor) ===== */
const PL={r:.38,h:1.8,hc:1.25,eye:1.62};
const WEAP={
 ar:{n:'Vulcan AR',slot:0,dmg:24,hs:2,rpm:640,mag:30,res:120,rel:2.1,spr:.014,ads:.004,rec:1.1,rng:90,fall:45,auto:1,pel:1,mv:.95,zoom:1.35,d:'Fusil de asalto equilibrado'},
 smg:{n:'Zumbido SMG',slot:0,dmg:17,hs:1.8,rpm:900,mag:35,res:140,rel:1.8,spr:.024,ads:.009,rec:.8,rng:60,fall:22,auto:1,pel:1,mv:1.05,zoom:1.25,d:'Cadencia altísima, corto alcance'},
 shot:{n:'Trueno 12',slot:0,dmg:13,hs:1.6,rpm:75,mag:6,res:36,rel:.6,spr:.07,ads:.05,rec:4,rng:40,fall:12,auto:0,pel:9,mv:.92,zoom:1.2,shell:1,d:'Devastadora de cerca'},
 snp:{n:'Halcón .50',slot:0,dmg:100,hs:3,rpm:48,mag:5,res:25,rel:2.8,spr:.09,ads:.0003,rec:5,rng:400,fall:999,auto:0,pel:1,mv:.82,zoom:4,scope:1,d:'Un disparo, una baja'},
 pst:{n:'P9 Compacta',slot:1,dmg:21,hs:2,rpm:400,mag:15,res:90,rel:1.5,spr:.02,ads:.009,rec:1.4,rng:50,fall:25,auto:0,pel:1,mv:1,zoom:1.25,d:'Fiable y rápida de sacar'},
 rev:{n:'Colt Rev',slot:1,dmg:56,hs:2.2,rpm:120,mag:6,res:36,rel:2.4,spr:.02,ads:.005,rec:3,rng:70,fall:35,auto:0,pel:1,mv:.98,zoom:1.3,d:'Revólver de gran calibre'},
 knife:{n:'Cuchillo táctico',slot:2,dmg:55,rate:.5,rng:2.1,mv:1.1,d:'Rápido y silencioso'},
 mach:{n:'Machete',slot:2,dmg:70,rate:.7,rng:2.4,mv:1.05,d:'Más alcance y daño'},
 axe:{n:'Hacha de asalto',slot:2,dmg:100,rate:1.0,rng:2.4,mv:1,d:'Un golpe, una baja'},
 ak:{n:'Kodiak-47',slot:0,dmg:31,hs:2,rpm:520,mag:30,res:120,rel:2.3,spr:.017,ads:.005,rec:1.7,rng:85,fall:40,auto:1,pel:1,mv:.93,zoom:1.35,d:'Mucho daño, retroceso fuerte'},
 dmr:{n:'Lince DMR',slot:0,dmg:48,hs:2.4,rpm:200,mag:15,res:60,rel:2.2,spr:.03,ads:.001,rec:2.2,rng:160,fall:90,auto:0,pel:1,mv:.9,zoom:2.2,d:'Semiautomático de precisión'},
 lmg:{n:'Martillo LMG',slot:0,dmg:22,hs:1.8,rpm:720,mag:100,res:200,rel:4.2,spr:.03,ads:.01,rec:.9,rng:80,fall:40,auto:1,pel:1,mv:.8,zoom:1.3,d:'100 balas, pesada'},
 mp:{n:'Avispa MP',slot:1,dmg:14,hs:1.8,rpm:1000,mag:20,res:120,rel:1.4,spr:.03,ads:.014,rec:.7,rng:35,fall:15,auto:1,pel:1,mv:1.05,zoom:1.2,d:'Pistola ametralladora'},
 deag:{n:'Águila .44',slot:1,dmg:72,hs:2,rpm:90,mag:7,res:35,rel:2,spr:.03,ads:.004,rec:3.4,rng:80,fall:40,auto:0,pel:1,mv:.97,zoom:1.3,d:'Potencia bruta'},
 katana:{n:'Katana',slot:2,dmg:80,rate:.6,rng:2.6,mv:1.08,d:'Rápida y de largo alcance'},
 bat:{n:'Bate de clavos',slot:2,dmg:65,rate:.55,rng:2.3,mv:1.05,d:'Contundente'},
 molo:{n:'Cóctel molotov',slot:3,cnt:2,d:'Fuego en el suelo durante 6 s'},
 mine:{n:'Mina de proximidad',slot:3,cnt:2,d:'Explota cuando un enemigo se acerca'},
 sensor:{n:'Sensor de movimiento',slot:3,cnt:2,d:'Marca enemigos cercanos 12 s'},
 medkit:{n:'Botiquín',slot:3,cnt:2,d:'Recuperas 70 de salud'},
 frag:{n:'Granada de fragmentación',slot:3,cnt:2,d:'Explota a los 2,5 s'},
 smoke:{n:'Granada de humo',slot:3,cnt:2,d:'Cortina de humo 12 s'},
 flash:{n:'Granada cegadora',slot:3,cnt:2,d:'Ciega a quien la mire'}
};
const SLOTS=['long','short','melee','extra'];
const ABIL={
 heal:{n:'Nanobots',cd:30,dur:3,ic:'✚',d:'Recuperas 60 de salud en 3 s'},
 emp:{n:'Pulso EMP',cd:35,dur:6,ic:'⚡',d:'Enemigos a 16 m pierden HUD y habilidades 6 s; los bots se aturden'},
 vision:{n:'Visión térmica',cd:30,dur:8,ic:'◉',d:'Ves a los enemigos a través de las paredes 8 s'},
 cloak:{n:'Camuflaje',cd:40,dur:5,ic:'◌',d:'Invisibilidad momentánea (5 s)'},
 dash:{n:'Adrenalina',cd:28,dur:6,ic:'»',d:'+35 % de velocidad y resistencia infinita 6 s'},
 radar:{n:'Radar',cd:32,dur:10,ic:'◎',d:'Ves a los enemigos en el minimapa 10 s'},
 salto:{n:'Impulso de salto',cd:22,dur:8,ic:'▲',d:'Saltas el doble de alto y sin daño de caída 8 s'},
 over:{n:'Sobrecarga',cd:36,dur:6,ic:'✦',d:'+40 % de cadencia y recarga rápida 6 s'},
 shield:{n:'Escudo cinético',cd:35,dur:6,ic:'⬡',d:'Recibes la mitad de daño 6 s'}
};
const MODES={
 ffa:{n:'Todos contra todos',team:0,lim:25,time:300,d:'Primero en llegar a 25 bajas'},
 snipers:{n:'Solo snipers',team:0,lim:20,time:300,snp:1,d:'Todos con el Halcón .50'},
 ctf:{n:'Captura la bandera',team:1,lim:3,time:360,d:'Roba la bandera rival y llévala a tu base (3 capturas)'},
 payload:{n:'Escolta el vehículo',team:1,time:300,d:'Rojo empuja el camión hasta el final; Azul lo detiene'},
 escalada:{n:'Escalada de armas',team:0,lim:0,time:420,esc:1,d:'Cada baja te da un arma nueva; acaba con un cuchillo para ganar'},
 colina:{n:'Rey de la colina',team:1,lim:100,time:360,hill:1,d:'Controla la zona para sumar puntos (100 para ganar)'},
 plaga:{n:'Plaga',team:1,time:240,inf:1,d:'Un infectado a cuchillo convierte a los demás. Sobrevive hasta el final'},
 tut:{n:'Tutorial',team:0,time:0,tut:1}
};
/* cosméticos */
const RAR=['común','raro','épico','legendario'];
const CAT=[
 {id:'sk_none',t:'skin',n:'Sin skin',p:0,r:0,pat:'none',free:1},
 {id:'sk_camo',t:'skin',n:'Camuflaje bosque',p:400,r:0,pat:'camo',c:[0x3d4a2a,0x5a6b3a,0x2a301d]},
 {id:'sk_desert',t:'skin',n:'Camuflaje desierto',p:400,r:0,pat:'camo',c:[0xa98d5a,0x7d6a45,0xc9b27c]},
 {id:'sk_carbon',t:'skin',n:'Fibra de carbono',p:700,r:1,pat:'carbon',c:[0x1a1a1c,0x2c2c30]},
 {id:'sk_stripes',t:'skin',n:'Rayas tácticas',p:650,r:1,pat:'stripes',c:[0x202020,0xb4ff1f]},
 {id:'sk_ice',t:'skin',n:'Hielo ártico',p:1100,r:2,pat:'ice',c:[0xbfe9ff,0x6fb7e8]},
 {id:'sk_dragon',t:'skin',n:'Escamas de dragón',p:1500,r:2,pat:'scales',c:[0x7a0f0f,0xff5a1f]},
 {id:'sk_neon',t:'skin',n:'Neón nocturno',p:1800,r:3,pat:'neon',c:[0x101020,0x00f0ff,0xff2bd6]},
 {id:'sk_gold',t:'skin',n:'Oro macizo',p:2600,r:3,pat:'gold',c:[0xd4a017,0xfff0a0]},
 {id:'c_def',t:'color',n:'Gris grafito',p:0,r:0,v:0x4a4d52,free:1},
 {id:'c_red',t:'color',n:'Rojo carmesí',p:250,r:0,v:0xb3202a},
 {id:'c_blue',t:'color',n:'Azul cobalto',p:250,r:0,v:0x2358b5},
 {id:'c_green',t:'color',n:'Verde militar',p:250,r:0,v:0x4a6b2a},
 {id:'c_sand',t:'color',n:'Arena',p:250,r:0,v:0xb89d6a},
 {id:'c_lime',t:'color',n:'Lima Hugichoc',p:500,r:1,v:0xb4ff1f},
 {id:'c_pink',t:'color',n:'Rosa eléctrico',p:500,r:1,v:0xff3d9a},
 {id:'c_white',t:'color',n:'Blanco ártico',p:500,r:1,v:0xe8ecef},
 {id:'c_violet',t:'color',n:'Violeta nebulosa',p:800,r:2,v:0x7a3df0},
 {id:'o_def',t:'outfit',n:'Uniforme básico',p:0,r:0,free:1,v:{j:0x4b5a3a,p:0x3a3f33,u:0x2b2b2b,vest:0x2e3228}},
 {id:'o_urban',t:'outfit',n:'Urbano gris',p:600,r:0,v:{j:0x5b6068,p:0x3a3d42,u:0x1c1c1e,vest:0x222427}},
 {id:'o_desert',t:'outfit',n:'Operador desierto',p:700,r:1,v:{j:0xb09a6c,p:0x8f7c55,u:0x4a3f2a,vest:0x6b5c3c}},
 {id:'o_night',t:'outfit',n:'Sombra nocturna',p:900,r:1,v:{j:0x15171c,p:0x101216,u:0x0a0b0d,vest:0x1d2027}},
 {id:'o_red',t:'outfit',n:'Equipo Rojo élite',p:1200,r:2,v:{j:0x8a1f25,p:0x2a2020,u:0x1a1a1a,vest:0x3a1417}},
 {id:'o_snow',t:'outfit',n:'Ártico',p:1300,r:2,v:{j:0xdfe6ea,p:0xaab4ba,u:0x7a828a,vest:0x8d969c}},
 {id:'o_gold',t:'outfit',n:'Comandante dorado',p:2800,r:3,v:{j:0x2a2a2a,p:0x1c1c1c,u:0x111,vest:0xc9a227}},
 {id:'h_helm',t:'hat',n:'Casco estándar',p:0,r:0,free:1},
 {id:'h_cap',t:'hat',n:'Gorra',p:200,r:0},
 {id:'h_beanie',t:'hat',n:'Gorro de lana',p:250,r:0},
 {id:'h_hood',t:'hat',n:'Capucha',p:400,r:1},
 {id:'h_mask',t:'hat',n:'Pasamontañas',p:600,r:1},
 {id:'h_cowboy',t:'hat',n:'Sombrero vaquero',p:900,r:2},
 {id:'h_none',t:'hat',n:'Sin nada',p:0,r:0,free:1}
];
const CATI={};CAT.forEach(c=>CATI[c.id]=c);
function rng(s){s=(s>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function dayNum(){return Math.floor(Date.now()/864e5)}
function dailyShop(d){const r=rng(d*7919+13),pool=CAT.filter(c=>!c.free);const out=[];const used={};
 while(out.length<6){const c=pool[Math.floor(r()*pool.length)];if(used[c.id])continue;used[c.id]=1;const dc=[0,0,10,20,30,40,50][Math.floor(r()*7)];out.push({id:c.id,off:dc,price:Math.max(50,Math.round(c.p*(100-dc)/100/10)*10)})}return out}
const MIS=[
 {k:'kills',n:20,r:150,t:'Consigue 20 bajas'},{k:'kills',n:50,r:350,t:'Consigue 50 bajas'},
 {k:'head',n:8,r:200,t:'Haz 8 disparos a la cabeza'},{k:'head',n:20,r:420,t:'Haz 20 headshots'},
 {k:'time',n:10,r:150,t:'Juega 10 minutos'},{k:'time',n:25,r:350,t:'Juega 25 minutos'},
 {k:'win',n:1,r:200,t:'Gana 1 ronda'},{k:'win',n:3,r:550,t:'Gana 3 rondas'},
 {k:'nade',n:5,r:220,t:'Consigue 5 bajas con granadas'},{k:'melee',n:3,r:240,t:'Consigue 3 bajas cuerpo a cuerpo'},
 {k:'abil',n:6,r:160,t:'Usa habilidades 6 veces'},{k:'play',n:3,r:180,t:'Juega 3 partidas'},{k:'snp',n:5,r:260,t:'5 bajas con el Halcón .50'}
];
function dailyMissions(d){const r=rng(d*104729+7),pool=MIS.map((m,i)=>i),out=[];const kinds={};
 while(out.length<5&&pool.length){const i=pool.splice(Math.floor(r()*pool.length),1)[0];if(kinds[MIS[i].k])continue;kinds[MIS[i].k]=1;out.push(i)}return out}

/* ===== geometría ===== */
function overlaps(b,x,y,z,r,h){return x+r>b[0]-b[3]/2&&x-r<b[0]+b[3]/2&&z+r>b[2]-b[5]/2&&z-r<b[2]+b[5]/2&&y+h>b[1]&&y<b[1]+b[4]}
function hitAny(bx,x,y,z,r,h){for(let i=0;i<bx.length;i++){const b=bx[i];if(overlaps(b,x,y,z,r,h))return b}return null}
function moveBody(bx,p,dt,r,h){
 p.vy-=24*dt;
 let nx=p.x+p.vx*dt;
 if(hitAny(bx,nx,p.y+.001,p.z,r,h)){let ok=false;for(let s=.1;s<=.56;s+=.08){if(!hitAny(bx,nx,p.y+s,p.z,r,h)){p.y+=s;ok=true;break}}if(!ok){nx=p.x;p.vx=0}}
 p.x=nx;
 let nz=p.z+p.vz*dt;
 if(hitAny(bx,p.x,p.y+.001,nz,r,h)){let ok=false;for(let s=.1;s<=.56;s+=.08){if(!hitAny(bx,p.x,p.y+s,nz,r,h)){p.y+=s;ok=true;break}}if(!ok){nz=p.z;p.vz=0}}
 p.z=nz;
 let ny=p.y+p.vy*dt;p.gr=false;
 if(ny<=0){ny=0;if(p.vy<0)p.vy=0;p.gr=true}
 const hb=hitAny(bx,p.x,ny,p.z,r,h);
 if(hb){if(p.vy<=0){let top=0;for(const b of bx)if(overlaps(b,p.x,ny,p.z,r,h)&&b[1]+b[4]<=p.y+.6)top=Math.max(top,b[1]+b[4]);ny=Math.max(top,p.y);p.gr=true}else ny=p.y;p.vy=0}
 else if(!p.gr&&hitAny(bx,p.x,ny-.04,p.z,r,h)&&p.vy<=0)p.gr=true;
 p.y=ny;
}
function rayBoxes(bx,ox,oy,oz,dx,dy,dz,max){let best=max;
 for(let i=0;i<bx.length;i++){const b=bx[i];let t0=0,t1=best;
  const mn=[b[0]-b[3]/2,b[1],b[2]-b[5]/2],mx=[b[0]+b[3]/2,b[1]+b[4],b[2]+b[5]/2],o=[ox,oy,oz],d=[dx,dy,dz];let ok=true;
  for(let a=0;a<3;a++){if(Math.abs(d[a])<1e-9){if(o[a]<mn[a]||o[a]>mx[a]){ok=false;break}}else{let a0=(mn[a]-o[a])/d[a],a1=(mx[a]-o[a])/d[a];if(a0>a1){const q=a0;a0=a1;a1=q}if(a0>t0)t0=a0;if(a1<t1)t1=a1;if(t0>t1){ok=false;break}}}
  if(ok&&t0<best&&t0>=0)best=t0}
 if(dy<-1e-9){const t=-oy/dy;if(t>=0&&t<best)best=t}
 return best}
/* rayo contra un jugador: devuelve {t,head} o null. o,d en objetos {x,y,z} */
function rayPlayer(ox,oy,oz,dx,dy,dz,p,max){
 const ch=p.cr?PL.hc:PL.h;let bestT=1e9,head=false;
 // cabeza (esfera)
 const hx=p.x,hy=p.y+(p.cr?1.05:1.6),hz=p.z,hr=.2;
 let lx=hx-ox,ly=hy-oy,lz=hz-oz;const tca=lx*dx+ly*dy+lz*dz;
 if(tca>0){const d2=lx*lx+ly*ly+lz*lz-tca*tca;if(d2<hr*hr){const t=tca-Math.sqrt(hr*hr-d2);if(t<max){bestT=t;head=true}}}
 // cuerpo (caja)
 const bx=[[p.x,p.y,p.z,.8,(p.cr?1.0:1.45),.8]];const t=rayBoxes(bx,ox,oy,oz,dx,dy,dz,max);
 if(t<max&&t<bestT){bestT=t;head=false}
 return bestT<1e8&&bestT<max?{t:bestT,head}:null}

/* ===== mapas ===== */
function MB(){const b=[];const o={b,
 box(x,y,z,w,h,d,m,c){b.push([x,y,z,w,h,d,m||0,c==null?0xffffff:c])},
 wallG(ax,a1,a2,f,h,t,m,c,gaps,y0){y0=y0||0;gaps=(gaps||[]).slice().sort((p,q)=>p.a-q.a);let cur=a1;
  const seg=(p,q,yy,hh)=>{if(q-p<.05||hh<=0)return;const mid=(p+q)/2,len=q-p;ax==='x'?o.box(mid,yy,f,len,hh,t,m,c):o.box(f,yy,mid,t,hh,len,m,c)};
  for(const g of gaps){seg(cur,g.a,y0,h);seg(g.a,g.b,y0,g.y0);seg(g.a,g.b,y0+g.y1,h-g.y1);cur=g.b}seg(cur,a2,y0,h)},
 room(cx,cz,w,d,h,t,m,c,doors,wins,roof){ // doors:{n:[pos],s:[],e:[],w:[]}
  const x1=cx-w/2,x2=cx+w/2,z1=cz-d/2,z2=cz+d/2,D=doors||{},Wn=wins||{};
  const mk=(side,ax,a1,a2,f,len)=>{const g=[];(D[side]||[]).forEach(p=>{g.push({a:(ax==='x'?cx:cz)+p-1.5,b:(ax==='x'?cx:cz)+p+1.5,y0:0,y1:2.6})});(Wn[side]||[]).forEach(p=>{g.push({a:(ax==='x'?cx:cz)+p-.9,b:(ax==='x'?cx:cz)+p+.9,y0:1,y1:2.1})});o.wallG(ax,a1,a2,f,h,t,m,c,g)};
  mk('s','x',x1,x2,z1,w);mk('n','x',x1,x2,z2,w);mk('w','z',z1,z2,x1,d);mk('e','z',z1,z2,x2,d);
  if(roof!==false)o.box(cx,h,cz,w+t,.3,d+t,0,0x888888)},
 stairs(x,z,dir,n,w,m,c,rise,run){rise=rise||.45;run=run||.6;for(let i=0;i<n;i++){const hh=rise*(i+1),off=i*run;
   if(dir==='+x')o.box(x+off+run/2,0,z,run,hh,w,m,c);else if(dir==='-x')o.box(x-off-run/2,0,z,run,hh,w,m,c);else if(dir==='+z')o.box(x,0,z+off+run/2,w,hh,run,m,c);else o.box(x,0,z-off-run/2,w,hh,run,m,c)}},
 border(hx,hz,h,m,c){o.box(0,0,-hz-.5,hx*2+2,h,1,m,c);o.box(0,0,hz+.5,hx*2+2,h,1,m,c);o.box(-hx-.5,0,0,1,h,hz*2,m,c);o.box(hx+.5,0,0,1,h,hz*2,m,c)}};
 return o}
function pathLen(p){let L=0;p.cum=[0];for(let i=1;i<p.length;i++){L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);p.cum.push(L)}return L}
function pathAt(p,s){s=Math.max(0,Math.min(p.cum[p.cum.length-1],s));let i=1;while(i<p.length-1&&p.cum[i]<s)i++;const a=p[i-1],b=p[i],l=p.cum[i]-p.cum[i-1]||1,u=(s-p.cum[i-1])/l;return{x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])}}

const MAPDEF={
 tut:{n:'Baseplate (tutorial)',hx:30,hz:30,build(o){
  o.border(30,30,6,0,0x555555);
  o.box(0,0,-14,10,.9,.6,0,0xcc4444);o.box(-12,0,-14,5,1.4,.6,0,0x4477cc);
  o.box(0,1.35,-8,10,2,4,2,0x666666);o.box(-5.5,0,-8,1,3.4,4,0,0x888888);o.box(5.5,0,-8,1,3.4,4,0,0x888888);
  o.stairs(-12,-3,'+z',6,3,0,0xaaaaaa);o.box(-12,0,3.6,4,2.7,4,0,0xaaaaaa);
  o.box(8,0,0,3,1.1,3,0,0x44aa66);o.box(12,0,2,3,2.2,3,0,0x44aa66);o.box(16,0,4,3,3.3,3,0,0x44aa66);
  o.box(-22,0,10,2,2.4,10,2,0x888899);o.box(22,0,10,2,2.4,10,2,0x888899);
  return{sp:[[0,-26,0],[-4,-26,0],[4,-26,0]],fl:[],path:[],theme:{sky:[0x4a90e2,0xcfe6ff],fog:0xcfe6ff,fd:.012,sun:[.5,.8,.3,0xfff4e0,1.1],amb:[0xbcd4ff,0x777777,.8],ground:'base',lights:[]},wp:[]}}},
 dust:{n:'Polvareda',hx:40,hz:40,build(o){
  const r=rng(11);o.border(40,40,7,1,0xd8bd92);
  o.box(0,0,0,5,.8,5,0,0xb9b09a);o.box(0,.8,0,1.2,1.4,1.2,0,0xcfc7b0);
  const H=[[-22,-24,1],[22,-24,1],[-22,24,-1],[22,24,-1],[-24,0,0],[24,0,0]];
  H.forEach(([x,z,s],i)=>{const w=i>3?10:14,d=i>3?14:11;const doors=i>3?{[x<0?'e':'w']:[0],[x<0?'w':'e']:[3]}:{[s>0?'n':'s']:[0],[s>0?'s':'n']:[-3]};
   o.room(x,z,w,d,4.2,.5,1,0xcfae7a,doors,{[s>0?'e':'e']:[i%2?3:-3]},true);
   o.box(x,4.2,z,w,.3,d,0,0x8a7a5a);
   o.box(x,4.5,z-d/2+.2,w,.9,.4,1,0xcfae7a);o.box(x,4.5,z+d/2-.2,w,.9,.4,1,0xcfae7a);
   o.stairs(x+(x<0?w/2+1:-w/2-1),z-d/2,'+z',10,2,0,0xb9a27a);
   o.box(x+(x<0?-1:1)*(w/2+1.4),0,z+d/2-3,2.2,2.2,2.2,3,0x8a6a40);o.box(x+(x<0?-1:1)*(w/2+1.4),2.2,z+d/2-3,1.4,1.2,1.4,3,0x8a6a40);
   o.box(x-1.5,0,z+1.5,1.4,1,1.4,3,0x7a5a35);o.box(x+2,0,z-2,1.2,.9,1.2,3,0x7a5a35);});
  [[-9,-17],[9,-17],[-9,17],[9,17]].forEach(([x,z])=>{o.box(x,0,z,3,1.2,1.2,3,0x6b4a2a);o.box(x+1,0,z,1,.7,1,3,0x6b4a2a)});
  o.box(0,0,-11,14,1.1,.7,1,0xcfae7a);o.box(0,0,11,14,1.1,.7,1,0xcfae7a);o.box(-11,0,0,.7,1.1,12,1,0xcfae7a);o.box(11,0,0,.7,1.1,12,1,0xcfae7a);
  for(let i=0;i<26;i++){const x=(r()-.5)*70,z=(r()-.5)*70;if(Math.hypot(x,z)<5)continue;o.box(x,0,z,1+r()*1.2,.9+r()*.9,1+r()*1.2,3,0x80603a)}
  // coberturas de camino
  o.box(-8,0,-30,6,1.8,1,1,0xb8956a);o.box(8,0,30,6,1.8,1,1,0xb8956a);o.box(10,0,-32,1,1.8,6,1,0xb8956a);o.box(-10,0,32,1,1.8,6,1,0xb8956a);
  const L=[[-30,-36,0],[-15,-36,0],[0,-36,0],[15,-36,0],[30,-36,0]],N=L.map(a=>[a[0],-a[1],Math.PI]);
  return{sp:[...L.map(a=>[a[0],a[1],0]),...N.map(a=>[a[0],a[1],Math.PI])],sp0:L.map(a=>[a[0],a[1],0]),sp1:N.map(a=>[a[0],a[1],Math.PI]),fl:[[0,-34],[0,34]],
  path:[[0,-30],[0,-16],[-6,-6],[0,0],[6,6],[0,16],[0,30]],theme:{sky:[0x2f7fd6,0xf3e2c0],fog:0xe8d6b0,fd:.011,sun:[.45,.75,.35,0xfff0d0,1.5],amb:[0xaed0ff,0xb08a5a,.75],ground:'sand',lights:[]},wp:[]}}},
 fab:{n:'Fábrica Delta',hx:36,hz:28,build(o){
  const r=rng(29);o.border(36,28,9,2,0x555a60);
  // catwalk central y=3.4 con escaleras
  o.box(0,3.1,0,40,.3,6,2,0x6a6f75);o.stairs(-20.3,0,'-x',0,4,2,0x7a7f85);
  for(let i=0;i<7;i++){const hh=.48*(i+1);o.box(-21.6-.6*i-.3,0,-1.5,.6,hh,3,2,0x7a7f85)}
  for(let i=0;i<7;i++){const hh=.48*(i+1);o.box(21.6+.6*i+.3,0,1.5,.6,hh,3,2,0x7a7f85)}
  o.box(-27,3.1,-1.5,6,.3,3,2,0x6a6f75);o.box(27,3.1,1.5,6,.3,3,2,0x6a6f75);
  [-16,-8,0,8,16].forEach(x=>{o.box(x,0,-2.6,.7,3.1,.7,2,0x44484d);o.box(x,0,2.6,.7,3.1,.7,2,0x44484d)});
  o.box(0,3.4,-3,40,.9,.25,2,0x8a8f95);o.box(0,3.4,3,40,.9,.25,2,0x8a8f95);
  // contenedores y maquinaria
  const cc=[0xb8452b,0x2c5f93,0xc9a227,0x3d7a4a,0x7a3d8a];
  [[-12,-14],[-12,14],[12,-14],[12,14],[-26,-12],[26,12],[0,-20],[0,20],[-20,-22],[20,22]].forEach(([x,z],i)=>{const rot=i%2;o.box(x,0,z,rot?2.4:6,2.6,rot?6:2.4,2,cc[i%5]);if(i%3===0)o.box(x,2.6,z,rot?2.4:6,2.6,rot?6:2.4,2,cc[(i+2)%5])});
  for(let i=0;i<14;i++){const x=(r()-.5)*60,z=(r()-.5)*44;if(Math.abs(z)<4.5||Math.hypot(x,z)<3)continue;o.box(x,0,z,1.2,1,1.2,3,0x8a6a40)}
  o.room(-30,-20,9,7,3.6,.4,0,0x6f757c,{e:[0]},{s:[2]},true);o.room(30,20,9,7,3.6,.4,0,0x6f757c,{w:[0]},{n:[2]},true);
  const L=[[-30,-24,0],[-22,-24,0],[22,-24,0],[30,-24,0],[0,-24,0]],N=L.map(a=>[a[0],-a[1],Math.PI]);
  const lamps=[];for(let x=-27;x<=27;x+=9)for(const z of[-16,16])lamps.push([x,7.6,z,0xffe2b0,.9,22]);
  return{sp:[...L,...N],sp0:L,sp1:N,fl:[[-33,-27],[33,27]],path:[[-28,-22],[-14,-8],[0,-10],[0,10],[14,8],[28,22]],theme:{sky:[0x070a12,0x1a2230],fog:0x0e121a,fd:.02,sun:[.2,.9,.3,0x7a8cff,.25],amb:[0x4a5a80,0x181a20,.5],ground:'concrete',lights:lamps.slice(0,6),night:1,lampMeshes:lamps},wp:[]}}},
 port:{n:'Puerto Norte',hx:42,hz:36,build(o){
  const r=rng(77);o.border(42,36,8,2,0x666b70);
  const cc=[0xb8452b,0x2c5f93,0xc9a227,0x3d7a4a,0xd9d9d9,0x7a3d8a,0xc96a1f];
  for(let row=0;row<6;row++){const z=-28+row*11.2;for(let col=0;col<5;col++){if(r()<.28)continue;const x=-30+col*15+(r()-.5)*2;const st=r()<.4?2:1;const hor=(col+row)%2===0;
    for(let k=0;k<st;k++)o.box(x,k*2.6,z,hor?6.1:2.4,2.6,hor?2.4:6.1,2,cc[Math.floor(r()*7)])}}
  o.room(0,0,16,10,4,.5,0,0x9a9a92,{n:[-4],s:[4],e:[0],w:[0]},{n:[4],s:[-4]},true);
  o.box(0,4.3,0,16,.4,10,0,0x7a7a72);o.stairs(-9.5,6,'-x',0,2.5,0,0xaaaaaa);
  o.box(-34,0,0,4,.9,60,0,0x777777);o.box(36,0,0,3,1.2,3,0,0x888888);
  for(let i=0;i<10;i++){const x=(r()-.5)*70,z=(r()-.5)*60;if(Math.hypot(x,z)<10)continue;o.box(x,0,z,1.2,1.2,1.2,3,0x8a6a40)}
  o.box(-8,0,-8,.5,1.1,7,2,0xaaaaaa);o.box(8,0,8,.5,1.1,7,2,0xaaaaaa);
  const L=[[-34,-32,0],[-20,-32,0],[-6,-32,0],[8,-32,0],[22,-32,0]],N=[[34,32,Math.PI],[20,32,Math.PI],[6,32,Math.PI],[-8,32,Math.PI],[-22,32,Math.PI]];
  return{sp:[...L,...N],sp0:L,sp1:N,fl:[[-38,-33],[38,33]],path:[[-30,-30],[-14,-12],[-2,0],[14,12],[30,30]],theme:{sky:[0xff8a4a,0xffd6a0],fog:0xe8b890,fd:.012,sun:[-.6,.35,.5,0xffc890,1.4],amb:[0xffc8a0,0x585048,.65],ground:'concrete',lights:[]},wp:[]}}}
};
MAPDEF.artic={n:'Cumbre Ártica',hx:40,hz:34,build(o){const r=rng(5);o.border(40,34,7,0,0xdfe8f0);
  [[-24,-18],[24,-18],[-24,18],[24,18],[0,26],[0,-26]].forEach(([x,z],i)=>{o.room(x,z,13,9,3.6,.5,3,0x7a5a3a,i<4?{[z<0?'n':'s']:[0],[x<0?'e':'w']:[2]}:{s:[0],n:[0]},{e:[-2],w:[2]},true);o.box(x,3.6,z,14,.5,10,0,0xe8f0f8)});
  o.box(0,0,0,8,6,8,0,0x9aa8b4);o.box(0,6,0,5,2,5,2,0x667);o.stairs(-4.6,-3,'+z',0,2,2,0xdde);for(let i=0;i<13;i++)o.box(-5.1,0,-4+i*.6+.3,2,.45*(i+1)*(6/13)*1.0/1,.6,0,0xdfe8f0);
  for(let i=0;i<22;i++){const x=(r()-.5)*72,z=(r()-.5)*60;if(Math.hypot(x,z)<7)continue;const w=1.5+r()*2.5;o.box(x,0,z,w,1+r()*2,1.5+r()*2,0,0xcfdbe6)}
  o.box(-12,0,0,.8,1.3,10,3,0x7a5a3a);o.box(12,0,0,.8,1.3,10,3,0x7a5a3a);o.box(0,0,-12,10,1.3,.8,3,0x7a5a3a);o.box(0,0,12,10,1.3,.8,3,0x7a5a3a);
  const L=[[-30,-30,0],[-15,-30,0],[0,-30,0],[15,-30,0],[30,-30,0]],N=L.map(a=>[a[0],-a[1],Math.PI]);
  return{sp:[...L,...N],sp0:L,sp1:N,fl:[[0,-32],[0,32]],path:[[0,-28],[-10,-10],[0,0],[10,10],[0,28]],theme:{sky:[0x6aa6e8,0xeef4fa],fog:0xe4ecf4,fd:.014,sun:[.3,.6,.4,0xfff6ee,1.35],amb:[0xcfe4ff,0xb8c8d8,.85],ground:'snow',lights:[]},wp:[]}}};
MAPDEF.neon={n:'Distrito Neón',hx:38,hz:38,build(o){const r=rng(31);o.border(38,38,10,0,0x20232b);
  const bl=[[-26,-26],[0,-28],[26,-26],[-28,0],[28,0],[-26,26],[0,28],[26,26]];const C=[0x2b2f3a,0x34283f,0x203a44,0x3a2f2a];
  bl.forEach(([x,z],i)=>{const w=10+(i%3)*2,d=10+(i%2)*3;if(i%2){o.room(x,z,w,d,6+i%3*2,.6,0,C[i%4],{[z<0?'n':'s']:[0]},{e:[3],w:[-3]},true)}else{o.box(x,0,z,w,8+i%3*3,d,0,C[i%4])}
    const nc=[0xff2bd6,0x00f0ff,0xffb020,0x7a3dff][i%4];o.box(x,3.2,z+(z<0?d/2:-d/2),w*.7,.25,.12,2,nc)});
  o.box(0,0,0,6,1,6,0,0x3a3f4a);o.box(0,1,0,2,2.2,2,2,0x00f0ff);[[-8,-8],[8,-8],[-8,8],[8,8]].forEach(([x,z])=>o.box(x,0,z,1.4,1.2,1.4,2,0x7a3dff));
  for(let i=0;i<20;i++){const x=(r()-.5)*66,z=(r()-.5)*66;if(Math.hypot(x,z)<6)continue;o.box(x,0,z,1.2+r()*1.4,1+r()*1.1,1.2+r()*1.4,2,[0x3a3f4a,0x4a3a4f,0x2f4a50][i%3])}
  o.box(-14,0,-12,.5,2.4,10,2,0x2a2d36);o.box(14,0,12,.5,2.4,10,2,0x2a2d36);o.box(12,0,-14,10,2.4,.5,2,0x2a2d36);o.box(-12,0,14,10,2.4,.5,2,0x2a2d36);
  const L=[[-30,-34,0],[-15,-34,0],[0,-34,0],[15,-34,0],[30,-34,0]].map(a=>[a[0]+(a[0]===0?5:0),a[1],0]),N=L.map(a=>[a[0],-a[1],Math.PI]);
  const lamps=[[-10,6,-6,0xff2bd6,1.1,18],[10,6,6,0x00f0ff,1.1,18],[-20,6,12,0xffb020,.9,16],[20,6,-12,0x7a3dff,1.1,16],[0,6,20,0x00f0ff,.9,16],[0,6,-20,0xff2bd6,.9,16]];
  return{sp:[...L,...N],sp0:L,sp1:N,fl:[[0,-36],[0,36]],path:[[0,-32],[-10,-14],[0,0],[10,14],[0,32]],theme:{sky:[0x05040d,0x1a1030],fog:0x0b0818,fd:.022,sun:[.2,.8,.2,0x8a6aff,.2],amb:[0x5a4a90,0x151020,.55],ground:'asphalt',lights:lamps,night:1,lampMeshes:lamps.map(l=>[l[0],l[1]-1.6,l[2],l[3],l[4],l[5]])}}}};
MAPDEF.bunker={n:'Búnker Omega',hx:36,hz:30,build(o){o.border(36,30,5,2,0x4a4e54);o.box(0,5,0,74,.6,62,2,0x3a3d42);
  o.room(0,0,16,12,4.4,.6,0,0x5a5e64,{n:[0],s:[0],e:[0],w:[0]},{},false);
  [[-24,-18],[24,-18],[-24,18],[24,18]].forEach(([x,z],i)=>{o.room(x,z,14,11,4.4,.6,0,0x555a60,{[z<0?'n':'s']:[0],[x<0?'e':'w']:[i%2?-2:2]},{},false);o.box(x+(x<0?-3:3),0,z,2.4,1.1,2.4,2,0x666b70)});
  o.room(0,-22,14,7,4.4,.6,0,0x555a60,{n:[0],e:[0],w:[0]},{},false);o.room(0,22,14,7,4.4,.6,0,0x555a60,{s:[0],e:[0],w:[0]},{},false);
  o.box(-12,0,0,.6,2.4,6,2,0x777c82);o.box(12,0,0,.6,2.4,6,2,0x777c82);o.box(0,0,-12,6,2.4,.6,2,0x777c82);o.box(0,0,12,6,2.4,.6,2,0x777c82);
  [[-6,-4],[6,4],[-6,4],[6,-4]].forEach(([x,z])=>o.box(x,0,z,1,1.2,1,2,0x7a7f85));
  const L=[[-30,-6,Math.PI/2],[-30,0,Math.PI/2],[-30,6,Math.PI/2],[-33,-2,Math.PI/2],[-33,3,Math.PI/2]],N=[[30,-6,-Math.PI/2],[30,0,-Math.PI/2],[30,6,-Math.PI/2],[33,-2,-Math.PI/2],[33,3,-Math.PI/2]];
  const lamps=[[-24,3.8,-18,0xff8a40,.9,16],[24,3.8,-18,0xff8a40,.9,16],[-24,3.8,18,0xff8a40,.9,16],[24,3.8,18,0xff8a40,.9,16],[0,3.8,0,0xffe2b0,1,18],[0,3.8,22,0xff5030,.8,14]];
  return{sp:[...L,...N],sp0:L,sp1:N,fl:[[-33,0],[33,0]],path:[[-30,0],[-12,0],[0,0],[12,0],[30,0]],theme:{sky:[0x101114,0x1a1c20],fog:0x0c0d10,fd:.03,sun:[.2,.9,.2,0xaaaaaa,.05],amb:[0x606878,0x181a1e,.5],ground:'concrete',lights:lamps,night:1,lampMeshes:lamps.map(l=>[l[0],l[1]-1.6,l[2],l[3],l[4],l[5]])}}}};
const MAPC={};
function getMap(k){if(MAPC[k])return MAPC[k];const d=MAPDEF[k],o=MB(),ex=d.build(o);const M={key:k,n:d.n,hx:d.hx,hz:d.hz,b:o.b,sp:ex.sp,sp0:ex.sp0||ex.sp,sp1:ex.sp1||ex.sp,fl:ex.fl,path:ex.path,theme:ex.theme};
 // un punto libre de colisión para cada spawn
 M.sp.forEach(s=>{let t=0;while(hitAny(M.b,s[0],0,s[1],.45,1.8)&&t++<30)s[1]+=(s[1]<0?1:-1)});
 if(M.path.length>1)M.plen=pathLen(M.path);
 buildNav(M);return MAPC[k]=M}
function buildNav(M){const st=2,nx=Math.floor(M.hx*2/st)+1,nz=Math.floor(M.hz*2/st)+1;const ok=new Uint8Array(nx*nz),lk=new Uint8Array(nx*nz);
 const px=i=>-M.hx+(i%nx)*st,pz=i=>-M.hz+Math.floor(i/nx)*st;
 for(let i=0;i<nx*nz;i++){const x=px(i),z=pz(i);ok[i]=(Math.abs(x)<M.hx-.8&&Math.abs(z)<M.hz-.8&&!hitAny(M.b,x,0,z,.42,1.8))?1:0}
 const D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 for(let i=0;i<nx*nz;i++){if(!ok[i])continue;const cx=i%nx,cz=Math.floor(i/nx);
  for(let d=0;d<8;d++){const jx=cx+D[d][0],jz=cz+D[d][1];if(jx<0||jz<0||jx>=nx||jz>=nz)continue;const j=jz*nx+jx;if(!ok[j])continue;
   let free=true;const x1=px(i),z1=pz(i),x2=px(j),z2=pz(j);for(let s=1;s<4;s++){const u=s/4;if(hitAny(M.b,x1+(x2-x1)*u,0,z1+(z2-z1)*u,.4,1.8)){free=false;break}}
   if(free)lk[i]|=1<<d}}
 M.nav={st,nx,nz,ok,lk,D,px,pz}}
function navNear(M,x,z){const n=M.nav;let ix=Math.round((x+M.hx)/n.st),iz=Math.round((z+M.hz)/n.st);ix=Math.max(0,Math.min(n.nx-1,ix));iz=Math.max(0,Math.min(n.nz-1,iz));
 if(n.ok[iz*n.nx+ix])return iz*n.nx+ix;for(let R=1;R<6;R++)for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const jx=ix+a,jz=iz+b;if(jx<0||jz<0||jx>=n.nx||jz>=n.nz)continue;if(n.ok[jz*n.nx+jx])return jz*n.nx+jx}return -1}
function navPath(M,sx,sz,gx,gz){const n=M.nav,s=navNear(M,sx,sz),g=navNear(M,gx,gz);if(s<0||g<0)return[];const prev=new Int32Array(n.nx*n.nz).fill(-2);prev[s]=-1;const q=[s];
 for(let h=0;h<q.length;h++){const i=q[h];if(i===g)break;const cx=i%n.nx,cz=Math.floor(i/n.nx);for(let d=0;d<8;d++){if(!(n.lk[i]&(1<<d)))continue;const j=(cz+n.D[d][1])*n.nx+cx+n.D[d][0];if(prev[j]!==-2)continue;prev[j]=i;q.push(j)}}
 if(prev[g]===-2)return[];const out=[];for(let i=g;i!==-1;i=prev[i])out.push([n.px(i),n.pz(i)]);return out.reverse()}

/* ===== Sala de juego (servidor y modo local) ===== */
const BOTN=['Rex','Nova','Kiko','Sombra','Lobo','Vega','Hielo','Trueno','Dardo','Pixel','Cobra','Mica','Zeta','Orión','Bruma'];
function lookRand(r){const o=CAT.filter(c=>c.t==='outfit'),h=CAT.filter(c=>c.t==='hat');return{o:o[Math.floor(r()*o.length)].id,h:h[Math.floor(r()*h.length)].id,s:'sk_none',c:'c_def',sk:Math.floor(r()*6)}}
function createRoom(code,cfg,send){
 const R={code,cfg:cfg||{},players:new Map(),phase:'vote',t:cfg.tut?0:(cfg.vote||20),clock:0,M:null,mode:null,sc:[0,0],flags:[],truck:null,votes:{},nid:1,snapT:0,opts:null,winner:null,endBoard:null,fill:(cfg.fill==null?6:cfg.fill),maxH:cfg.maxH||8,dead:false};
 const ids=()=>[...R.players.values()];
 const hum=()=>ids().filter(p=>!p.bot);
 const LADDER=['smg','ak','shot','dmr','lmg','pst','rev','knife'];
 const bc=(m,except)=>{for(const p of R.players.values())if(!p.bot&&p.id!==except)send(p.id,m)};
 const teamMode=()=>R.mode&&MODES[R.mode].team;
 function newOpts(){const sh=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);R.opts={maps:sh(Object.keys(MAPDEF).filter(k=>k!=='tut')).slice(0,3),modes:sh(Object.keys(MODES).filter(k=>k!=='tut')).slice(0,4)}}
 newOpts();
 function mkPlayer(id,name,look,bot){return{id,name,bot:!!bot,team:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,hp:100,alive:false,k:0,d:0,hd:0,as:0,fl:0,w:'ar',look:look||{},resp:0,prot:0,emp:0,cloak:0,shield:0,heal:0,hurtT:0,abT:{},tok:6,tokT:0,boomT:{},nade:0,cr:0,tg:null,react:0,thk:0,path:null,pi:0,repath:0,fireT:0,ammo:30,relT:0,skill:.6+Math.random()*.5,goalT:0,gx:0,gz:0,stuck:0,lx:0,lz:0,dummy:0,chatT:0,coins:0,lvl:0,inf:0,toolT:{}}}
 R.join=function(id,info){const p=mkPlayer(id,info.name,info.look,false);p.w=info.w||'ar';R.players.set(id,p);
  if(R.mode&&teamMode()){const c=[0,0];ids().forEach(q=>{if(q!==p)c[q.team]++});p.team=c[0]<=c[1]?0:1}else p.team=id;
  trimBots();
  send(id,{t:'joined',code:R.code,id,names:null});
  bc({e:'chat',n:'★',t:p.name+' se ha unido'},id);
  if(R.phase==='play'){send(id,roundMsg());spawn(p)}else{send(id,{e:'phase',ph:R.phase,t:Math.ceil(R.t),opts:R.opts,board:R.endBoard,win:R.winner})}
  return p};
 R.leave=function(id){const p=R.players.get(id);if(!p)return;dropFlag(p);R.players.delete(id);bc({e:'chat',n:'★',t:p.name+' ha salido'});fillBots();if(!hum().length&&!R.cfg.keep)R.dead=true};
 function trimBots(){if(R.cfg.tut)return;const total=ids().length,want=Math.max(R.fill,hum().length);let ex=total-want;if(ex<=0)return;
  const bots=ids().filter(p=>p.bot);while(ex>0&&bots.length){const c=[0,0];ids().forEach(q=>c[q.team&1]++);let bi=bots.findIndex(b=>teamMode()&&c[b.team]>c[1-b.team]);if(bi<0)bi=0;const b=bots.splice(bi,1)[0];R.players.delete(b.id);ex--}}
 function fillBots(){if(R.cfg.tut)return;const want=Math.max(R.fill,hum().length);while(ids().length<want&&R.fill>0){const id=1000+R.nid++;const rr=rng(id*31+5);const b=mkPlayer(id,BOTN[Math.floor(rr()*BOTN.length)]+'·bot',lookRand(rr),true);R.players.set(id,b);
   if(teamMode()){const c=[0,0];ids().forEach(q=>{if(q!==b)c[q.team]++});b.team=c[0]<=c[1]?0:1}else b.team=id;
   b.w=botWeapon();if(R.phase==='play')spawn(b)}}
 function botWeapon(){if(R.mode==='escalada')return LADDER[0];if(R.mode&&MODES[R.mode].snp)return'snp';const a=['ar','ar','smg','shot','pst','snp'];return a[Math.floor(Math.random()*a.length)]}
 function roundMsg(){return{e:'round',map:R.M.key,mode:R.mode,fl:R.flags.map(f=>[f.x,f.y,f.z]),t:Math.ceil(R.t)}}
 function spawnPoint(p){const M=R.M;let list=M.sp;if(teamMode())list=p.team===0?M.sp0:M.sp1;let best=null,bd=-1;
  for(let k=0;k<Math.min(list.length,8);k++){const s=list[Math.floor(Math.random()*list.length)];let md=1e9;ids().forEach(q=>{if(q!==p&&q.alive&&(!teamMode()||q.team!==p.team)){md=Math.min(md,Math.hypot(q.x-s[0],q.z-s[1]))}});md+=Math.random()*4;if(md>bd){bd=md;best=s}}
  return best||list[0]}
 function spawn(p){const s=spawnPoint(p);p.x=s[0]+(Math.random()-.5)*1.2;p.z=s[1];p.y=0;p.vx=p.vy=p.vz=0;p.yaw=s[2];p.hp=100;p.alive=true;p.prot=R.clock+2;p.emp=0;p.cloak=0;p.shield=0;p.heal=0;p.cr=0;p.ammo=30;p.tg=null;p.path=null;p.nade=2;
  if(R.mode==='escalada'){p.w=LADDER[Math.min(p.lvl,LADDER.length-1)]}
  if(R.mode==='plaga'&&p.team===1){p.w='knife';p.hp=130}
  if(!p.bot)send(p.id,{t:'spawn',x:p.x,y:0,z:p.z,yaw:p.yaw,hp:p.hp,w:R.mode==='escalada'||(R.mode==='plaga'&&p.team===1)?p.w:null,lvl:p.lvl})}
 function startRound(mk,md){R.M=getMap(mk);R.mode=md;R.sc=[0,0];R.caps=[0,0];R.winner=null;R.phase='play';R.t=MODES[md].time||0;R.truck=null;R.flags=[];
  if(md==='ctf')R.flags=[0,1].map(i=>({team:i,x:R.M.fl[i][0],y:0,z:R.M.fl[i][1],hx:R.M.fl[i][0],hz:R.M.fl[i][1],car:0,home:1,dropT:0}));
  if(md==='payload'){R.truck={s:0,x:R.M.path[0][0],z:R.M.path[0][1],yaw:0,len:R.M.plen,cont:0}}
  const hs=hum();ids().forEach(p=>{p.k=p.d=p.hd=0;p.as=0});
  if(teamMode()){let n=0;const arr=ids().sort((a,b)=>(a.bot?1:0)-(b.bot?1:0));arr.forEach(p=>{p.team=n++%2})}else ids().forEach(p=>p.team=p.id);
  R.mines=[];R.fires=[];R.hillT=0;ids().forEach(p=>{p.lvl=0;p.inf=0;if(p.bot)p.w=botWeapon();else if(MODES[md].snp)p.w='snp'});
  if(md==='plaga'){ids().forEach(p=>p.team=0);const a=ids();const v=a[Math.floor(Math.random()*a.length)];v.team=1;v.inf=1}
  bc(roundMsg());R.round=(R.round||0)+1;
  ids().forEach(p=>spawn(p))}
 function startRoundTut(){R.M=getMap('tut');R.mode='tut';R.phase='play';R.t=0;R.sc=[0,0];
  const spots=[[0,14,0,'s'],[-8,16,0,'m'],[8,20,0,'m'],[0,26,0,'s'],[-14,22,0,'s'],[14,24,0,'m'],[-4,-4,0,'s']];
  spots.forEach((s,i)=>{const id=2000+i;const b=mkPlayer(id,'Dummy '+(i+1),{o:'o_red',h:'h_helm',sk:i},true);b.dummy=s[3]==='m'?2:1;b.hx=s[0];b.hz=s[1];b.w='pst';b.team=id;R.players.set(id,b);b.x=s[0];b.z=s[1];b.alive=true;b.hp=100;b.yaw=Math.PI});
  const h=hum()[0];if(h)spawn(h);bc({e:'round',map:'tut',mode:'tut',fl:[],t:0})}
 function endRound(win){if(R.phase!=='play')return;R.phase='end';R.t=14;R.winner=win;
  const board=ids().map(p=>({id:p.id,n:p.name,k:p.k,d:p.d,h:p.hd,tm:p.team,b:p.bot?1:0})).sort((a,b)=>b.k-a.k);R.endBoard=board;
  hum().forEach(p=>{const w=teamMode()?(win===p.team):(win===p.id);const coins=p.k*10+p.hd*5+(w?100:30);send(p.id,{e:'reward',coins,win:w?1:0,k:p.k,h:p.hd})});
  bc({e:'end',win,board,tm:teamMode()?1:0,sc:R.sc,caps:R.caps})}
 function startVote(){R.phase='vote';R.t=cfg.vote||20;R.votes={};newOpts();R.endBoard=null;ids().forEach(p=>{p.alive=false});R.flags=[];R.truck=null;fillBots();bc({e:'phase',ph:'vote',t:R.t,opts:R.opts})}
 function tally(){const c={m:{},o:{}};hum().forEach(p=>{if(p.vote){c.m[p.vote.map]=(c.m[p.vote.map]||0)+1;c.o[p.vote.mode]=(c.o[p.vote.mode]||0)+1}});
  const pick=(cnt,arr)=>{let b=-1,l=[];arr.forEach(k=>{const v=cnt[k]||0;if(v>b){b=v;l=[k]}else if(v===b)l.push(k)});return l[Math.floor(Math.random()*l.length)]};
  return[pick(c.m,R.opts.maps),pick(c.o,R.opts.modes)]}
 function dropFlag(p){R.flags.forEach(f=>{if(f.car===p.id){f.car=0;f.x=p.x;f.z=p.z;f.y=p.y;f.dropT=R.clock+15;bc({e:'flag',i:f.team,a:'drop'})}})}
 /* daño */
 function dmg(v,a,amt,head,w,pos){
  if(!v||!v.alive||R.phase!=='play'||v.prot>R.clock)return;
  if(a&&a!==v&&teamMode()&&a.team===v.team)return;
  if(a&&a.alive===false&&a.id!==v.id)return;
  if(v.shield>R.clock)amt*=.5;
  v.hp-=amt;v.hurtT=R.clock;
  if(!v.bot)send(v.id,{e:'hurt',x:a?a.x:v.x,z:a?a.z:v.z,d:Math.round(amt),h:v.hp});
  if(a&&!a.bot&&a!==v)send(a.id,{e:'hit',id:v.id,h:head?1:0,d:Math.round(amt),k:v.hp<=0?1:0});
  if(v.hp<=0)kill(v,a,w,head,pos)}
 function kill(v,a,w,head){v.alive=false;v.hp=0;v.d++;v.resp=R.clock+(R.cfg.tut?2:3.5);dropFlag(v);v.tg=null;
  if(a&&a!==v){a.k++;if(head)a.hd++;if(!teamMode())R.sc[0]=Math.max(R.sc[0],a.k)}
  else if(a===v){v.k=Math.max(0,v.k-1)}
  bc({e:'kill',k:a?a.id:0,v:v.id,w,h:head?1:0,kn:a?a.name:'',vn:v.name});
  if(R.cfg.tut)return;
  if(R.mode==='escalada'&&a&&a!==v){if(a.lvl>=LADDER.length-1){endRound(a.id);return}a.lvl++;a.w=LADDER[a.lvl];if(!a.bot)send(a.id,{e:'wl',w:a.w,lvl:a.lvl});bc({e:'chat',n:'★',t:a.name+' sube a nivel '+(a.lvl+1)+'/'+LADDER.length})}
  if(R.mode==='escalada'&&a&&a!==v&&WEAP[w]&&WEAP[w].slot===2&&v.lvl>0){v.lvl--}
  if(R.mode==='plaga'){if(a&&a!==v&&a.team===1&&v.team===0){v.team=1;v.inf=1;v.resp=R.clock+1.2;bc({e:'chat',n:'☣',t:v.name+' ha sido infectado'})}
   if(!ids().some(p=>p.team===0)){endRound(1);return}}
  const md=MODES[R.mode];if(md.lim&&!teamMode()&&a&&a.k>=md.lim)endRound(a.id)}
 function boomDamage(x,y,z,a,kind){const rad=kind==='frag'?7:0;if(!rad)return;
  ids().forEach(p=>{if(!p.alive)return;const dx=p.x-x,dy=p.y+1-y,dz=p.z-z,d=Math.hypot(dx,dy,dz);if(d>rad)return;
   if(rayBoxes(R.M.b,x,y+.3,z,dx,dy-.3,dz,1)<1)return;let amt=120*(1-d/rad);if(a&&p===a)amt*=.5;dmg(p,a,amt,false,kind)})}
 function useAb(p,k){const A=ABIL[k];if(!A||!p.alive)return;if(p.emp>R.clock)return;if((p.abT[k]||0)>R.clock)return;p.abT[k]=R.clock+A.cd;
  if(k==='heal')p.heal=60;else if(k==='cloak')p.cloak=R.clock+A.dur;else if(k==='shield')p.shield=R.clock+A.dur;
  else if(k==='emp'){ids().forEach(q=>{if(q!==p&&q.alive&&(!teamMode()||q.team!==p.team)&&Math.hypot(q.x-p.x,q.z-p.z)<16)q.emp=R.clock+A.dur});bc({e:'emp',x:p.x,y:p.y,z:p.z,by:p.id})}
  bc({e:'ab',id:p.id,k})}
 /* mensajes de clientes */
 R.msg=function(id,m){const p=R.players.get(id);if(!p||!m)return;
  switch(m.t){
   case'st':if(!p.alive||R.phase==='end'&&false)break;if(!isFinite(m.x+m.y+m.z))break;const M=R.M;if(M){p.x=Math.max(-M.hx,Math.min(M.hx,m.x));p.z=Math.max(-M.hz,Math.min(M.hz,m.z));p.y=Math.max(-2,Math.min(30,m.y))}p.yaw=+m.yaw||0;p.pitch=+m.pitch||0;p.fl=m.fl|0;p.cr=(m.fl&1)?1:0;if(WEAP[m.w]&&!(R.mode&&MODES[R.mode].snp&&WEAP[m.w].slot===0&&m.w!=='snp'))p.w=m.w;break;
   case'look':p.look={o:String(m.o||'').slice(0,16),h:String(m.h||'').slice(0,16),s:String(m.s||'').slice(0,16),c:String(m.c||'').slice(0,16),sk:m.sk|0};if(m.name)p.name=String(m.name).slice(0,16);break;
   case'fire':{if(!p.alive)break;if(p.tokT>R.clock-.02&&p.tok<=0)break;bc({e:'fire',id,w:m.w,o:m.o,d:m.d},id);break}
   case'hit':{if(!p.alive||R.phase!=='play')break;const v=R.players.get(m.id),W=WEAP[m.w];if(!v||!W||W.slot>2||v===p)break;
    p.tok=Math.min(10,p.tok+(R.clock-p.tokT)*((W.rpm||90)/60*1.3));p.tokT=R.clock;if(p.tok<1)break;p.tok-=1;
    const d=Math.hypot(v.x-p.x,v.y-p.y,v.z-p.z);if(d>(W.rng||3)*1.25+4)break;
    let a=W.dmg*(m.n?Math.min(W.pel||1,m.n|0):1);if(m.hd&&W.slot<2)a*=W.hs;if(W.fall&&d>W.fall)a*=Math.max(.35,1-(d-W.fall)/(W.rng-W.fall+1)*.65);
    if(R.cfg.tut&&v.dummy)v.dm=1;dmg(v,p,a,!!m.hd&&W.slot<2,m.w);break}
   case'mine':{if(!p.alive||(p.toolT.mine||0)>R.clock-1.5)break;if((p.nm=(p.nm||0)+1)>4)break;p.toolT.mine=R.clock;R.mines.push({x:+m.x||p.x,y:+m.y||p.y,z:+m.z||p.z,own:p.id,team:p.team,arm:R.clock+1.2});bc({e:'mine',x:+m.x||p.x,y:+m.y||p.y,z:+m.z||p.z,by:id,team:p.team});break}
   case'tool':{if(!p.alive||m.k!=='medkit'||(p.toolT.medkit||0)>R.clock-2)break;p.toolT.medkit=R.clock;p.heal=Math.max(p.heal,70);bc({e:'ab',id,k:'heal'});break}
   case'boom':{if(!p.alive)break;const k=m.k;if(!['frag','smoke','flash','molo','sensor'].includes(k))break;if((p.boomT[k]||0)>R.clock-.8)break;p.boomT[k]=R.clock;
    if(!isFinite(m.x+m.y+m.z))break;bc({e:'boom',k,x:m.x,y:m.y,z:m.z,by:id});if(k==='frag')boomDamage(m.x,m.y,m.z,p,'frag');if(k==='molo')R.fires.push({x:m.x,z:m.z,y:m.y,by:id,t:R.clock+6,tk:0});break}
   case'ab':useAb(p,m.k);break;
   case'vote':if(R.phase==='vote'&&R.opts.maps.includes(m.map)&&R.opts.modes.includes(m.mode)){p.vote={map:m.map,mode:m.mode};bc({e:'votes',v:hum().map(q=>q.vote?[q.id,q.vote.map,q.vote.mode]:null).filter(Boolean)})}break;
   case'chat':if(p.chatT>R.clock-.8)break;p.chatT=R.clock;bc({e:'chat',n:p.name,t:String(m.x||'').slice(0,120),tm:m.team?1:0,tmn:p.team,id});break;
   case'emote':bc({e:'emote',id,i:m.i|0},id);break;
   case'respawn':if(!p.alive&&p.resp<=R.clock&&R.phase==='play')spawn(p);break;
   case'tutreset':if(R.cfg.tut){ids().forEach(q=>{if(q.dummy){q.alive=true;q.hp=100}})}break;
  }};
 /* bots */
 function botTick(b,dt){
  if(b.emp>R.clock||R.phase!=='play')return;const M=R.M,t=R.clock;
  if(b.dummy){ if(b.dummy===2){b.x=b.hx+Math.sin(t*.8+b.id)*4;b.z=b.hz}b.vx=0;b.vz=0;
   // dummies: miran al humano y disparan flojito sólo si ya los han dañado
   const h=hum()[0];if(h&&h.alive){b.yaw=Math.atan2(h.x-b.x,h.z-b.z)}return}
  b.thk-=dt;
  if(b.thk<=0){b.thk=.25+Math.random()*.2;let best=null,bd=1e9;const reach=b.w==='snp'?90:b.w==='shot'?18:48;
   for(const e of R.players.values()){if(e===b||!e.alive||e.prot>t)continue;if(teamMode()&&e.team===b.team)continue;const dx=e.x-b.x,dz=e.z-b.z,d=Math.hypot(dx,dz);if(d>reach||d>=bd)continue;if(e.cloak>t&&d>5)continue;
    if(rayBoxes(M.b,b.x,b.y+1.55,b.z,dx,e.y+1.3-(b.y+1.55),dz,1)<1)continue;best=e;bd=d}
   if(best&&best!==b.tg)b.react=.3+Math.random()*.45;b.tg=best;b.td=bd}
  let gx=b.gx,gz=b.gz,mv=3.9;
  const mode=R.mode;
  if(t>b.goalT||Math.hypot(b.x-b.gx,b.z-b.gz)<1.5){b.goalT=t+6+Math.random()*6;
   if(mode==='ctf'){const f=R.flags[1-b.team],own=R.flags[b.team];if(f&&f.car===b.id){b.gx=own.hx;b.gz=own.hz}else if(b.id%3===0){b.gx=own.hx+(Math.random()-.5)*14;b.gz=own.hz+(Math.random()-.5)*10}else{b.gx=f.x;b.gz=f.z}}
   else if(mode==='payload'&&R.truck){const T=R.truck;if(b.team===0){b.gx=T.x+(Math.random()-.5)*4;b.gz=T.z+(Math.random()-.5)*4}else{const q=pathAt(M.path,Math.min(T.len,T.s+9+Math.random()*14));b.gx=q.x+(Math.random()-.5)*8;b.gz=q.z+(Math.random()-.5)*8}}
   else if(mode==='colina'){const h=hillPos();b.gx=h[0]+(Math.random()-.5)*7;b.gz=h[1]+(Math.random()-.5)*7}
   else if(mode==='plaga'&&b.team===1){let n=null,nd=1e9;for(const e of R.players.values()){if(e.alive&&e.team===0){const d=Math.hypot(e.x-b.x,e.z-b.z);if(d<nd){nd=d;n=e}}}if(n){b.gx=n.x;b.gz=n.z}else{b.gx=0;b.gz=0}b.goalT=R.clock+1.5}
   else{b.gx=(Math.random()-.5)*(M.hx*1.7);b.gz=(Math.random()-.5)*(M.hz*1.7)}
   b.path=null}
  if(mode==='ctf'){const f=R.flags[1-b.team];if(f&&!f.car&&b.id%3!==0&&b.goalT>t+1){b.gx=f.x;b.gz=f.z}}
  if(b.tg&&b.tg.alive){const dx=b.tg.x-b.x,dz=b.tg.z-b.z,d=Math.hypot(dx,dz);const WB=WEAP[b.w]||WEAP.ar;const melee=WB.slot===2;const want=melee?1.2:b.w==='snp'?30:b.w==='shot'?5:b.w==='smg'?12:16;
   if(melee){gx=b.tg.x;gz=b.tg.z;if(!b.path||t>b.repath){b.path=navPath(M,b.x,b.z,gx,gz);b.pi=1;b.repath=t+.8}mv=b.team===1&&R.mode==='plaga'?5.2:4.4;if(d<2.2&&b.fireT<=t){b.fireT=t+WB.rate+.2;dmg(b.tg,b,WB.dmg,false,b.w)}}
   b.yaw+=((Math.atan2(dx,dz)-b.yaw+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*9);
   if(melee){}else if(d>want+4){gx=b.tg.x;gz=b.tg.z;if(!b.path||t>b.repath){b.path=navPath(M,b.x,b.z,gx,gz);b.pi=1;b.repath=t+1.2}}
   else{ // strafe
    const s=Math.sin(t*1.3+b.id)>0?1:-1;const nx=Math.cos(b.yaw)*s,nz=-Math.sin(b.yaw)*s;b.vx=nx*2.4;b.vz=nz*2.4;b.path=null;mv=0}
   // disparo
   if(melee){b.react=0}
   if(b.react>0)b.react-=dt;
   else if(!melee&&b.fireT<=t&&b.relT<=t){const W=WEAP[b.w]||WEAP.ar;b.fireT=t+(60/W.rpm)*(b.w==='ar'||b.w==='smg'?1.6:2.2)+Math.random()*.08;b.ammo--;if(b.ammo<=0){b.relT=t+W.rel+.5;b.ammo=W.mag}
    const dx2=b.tg.x-b.x,dy2=b.tg.y+1.25-(b.y+1.55),dz2=b.tg.z-b.z,dl=Math.hypot(dx2,dy2,dz2);const sp=.05+dl*.0018;
    const o={x:b.x,y:b.y+1.5,z:b.z},dd=[dx2/dl+(Math.random()-.5)*sp,dy2/dl+(Math.random()-.5)*sp,dz2/dl+(Math.random()-.5)*sp];
    bc({e:'fire',id:b.id,w:b.w,o:[o.x,o.y,o.z],d:dd});
    const pr=Math.max(.06,(.62-dl*(b.w==='snp'?.003:.014)))*b.skill*(R.cfg.botSkill||1)*(b.tg.cr?.8:1);
    if(Math.random()<pr){const hd=Math.random()<.1;const pel=b.w==='shot'?(dl<8?5:2):1;dmg(b.tg,b,Math.min(W.dmg*pel*(hd?W.hs:1)*.8,b.w==='snp'?100:200),hd&&W.slot<2,b.w)}}
  }
  if(!b.tg||!b.tg.alive||b.td>0&&mv){
   if(mv){if(!b.path||!b.path.length||t>b.repath){b.path=navPath(M,b.x,b.z,b.gx,b.gz);b.pi=1;b.repath=t+3}
    let tx=b.gx,tz=b.gz;if(b.path&&b.path.length){if(b.pi>=b.path.length)b.pi=b.path.length-1;const n=b.path[b.pi];tx=n[0];tz=n[1];if(Math.hypot(tx-b.x,tz-b.z)<1.1&&b.pi<b.path.length-1)b.pi++}
    const dx=tx-b.x,dz=tz-b.z,d=Math.hypot(dx,dz)||1;b.vx=dx/d*mv;b.vz=dz/d*mv;if(!b.tg)b.yaw+=((Math.atan2(dx,dz)-b.yaw+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*6)}}
  moveBody(M.b,b,dt,.38,1.8);
  if(Math.hypot(b.x-b.lx,b.z-b.lz)<.02){b.stuck+=dt;if(b.stuck>1){if(b.gr)b.vy=7.5;b.stuck=0;b.path=null;if(Math.random()<.4)b.goalT=0}}else b.stuck=0;b.lx=b.x;b.lz=b.z;b.vx=0;b.vz=0}
 /* bucle principal */
 R.tick=function(dt){R.clock+=dt;const t=R.clock;
  if(R.phase==='vote'&&!R.cfg.tut){R.t-=dt;if(R.t<=0){const[mk,md]=tally();startRound(mk,md)}}
  else if(R.phase==='end'){R.t-=dt;if(R.t<=0)startVote()}
  else if(R.phase==='play'){
   const md=MODES[R.mode];if(md.time){R.t-=dt;if(R.t<=0){let w;if(R.mode==='payload')w=1;else if(R.mode==='plaga')w=ids().some(p=>p.team===0)?0:1;else if(R.mode==='colina')w=R.sc[0]>R.sc[1]?0:R.sc[1]>R.sc[0]?1:-1;else if(R.mode==='escalada'){let b=null;ids().forEach(p=>{if(!b||p.lvl>b.lvl||p.lvl===b.lvl&&p.k>b.k)b=p});w=b?b.id:0}else if(teamMode())w=R.caps[0]>R.caps[1]?0:R.caps[1]>R.caps[0]?1:-1;else{let b=null;ids().forEach(p=>{if(!b||p.k>b.k)b=p});w=b?b.id:0}endRound(w);}}
   for(const p of R.players.values()){
    if(!p.alive){if(p.bot&&p.resp<=t&&R.phase==='play'){if(p.dummy){p.alive=true;p.hp=100}else spawn(p)}continue}
    if(p.bot)botTick(p,dt);
    if(p.heal>0){const h=Math.min(p.heal,20*dt);p.heal-=h;p.hp=Math.min(100,p.hp+h)}
    else if(t-p.hurtT>6&&p.hp<100)p.hp=Math.min(100,p.hp+12*dt);
    if(p.y<-5)dmg(p,null,999,false,'caida');
   }
   if(R.mode==='ctf')ctfTick();if(R.mode==='payload')truckTick(dt);if(R.mode==='colina')hillTick(dt);extraTick(dt);
  }
  R.snapT+=dt;if(R.snapT>=1/15){R.snapT=0;snap()}}
 function ctfTick(){const M=R.M;
  R.flags.forEach(f=>{if(f.car){const c=R.players.get(f.car);if(c&&c.alive){f.x=c.x;f.y=c.y;f.z=c.z}else{f.car=0}}
   if(!f.car&&!f.home&&t0()>f.dropT){f.x=f.hx;f.z=f.hz;f.y=0;f.home=1;bc({e:'flag',i:f.team,a:'home'})}
   if(!f.car){for(const p of R.players.values()){if(!p.alive||Math.hypot(p.x-f.x,p.z-f.z)>1.7||Math.abs(p.y-f.y)>2.2)continue;
     if(p.team!==f.team){f.car=p.id;f.home=0;bc({e:'flag',i:f.team,a:'take',by:p.id,n:p.name});break}
     else if(!f.home){f.x=f.hx;f.z=f.hz;f.y=0;f.home=1;bc({e:'flag',i:f.team,a:'home',by:p.id});break}}}});
  R.flags.forEach(f=>{if(!f.car)return;const c=R.players.get(f.car),own=R.flags[c.team];if(own.home&&Math.hypot(c.x-own.hx,c.z-own.hz)<2.2){R.caps[c.team]++;c.k+=0;f.car=0;f.x=f.hx;f.z=f.hz;f.home=1;bc({e:'cap',team:c.team,by:c.name,caps:R.caps});if(R.caps[c.team]>=MODES.ctf.lim)endRound(c.team)}})}
 const t0=()=>R.clock;
 function hillPos(){const h=R.M.hill||[0,0];return h}
 function hillTick(dt){const h=hillPos();let c=[0,0];for(const p of R.players.values()){if(p.alive&&Math.hypot(p.x-h[0],p.z-h[1])<5.5&&Math.abs(p.y)<2.5)c[p.team&1]++}
  R.hillC=c[0]&&c[1]?-2:c[0]?0:c[1]?1:-1;R.hillT+=dt;if(R.hillC>=0&&R.hillT>=1){R.hillT=0;R.sc[R.hillC]++;if(R.sc[R.hillC]>=MODES.colina.lim)endRound(R.hillC)}}
 function extraTick(dt){const t=R.clock;
  if(R.mines)for(let i=R.mines.length-1;i>=0;i--){const m=R.mines[i];if(t<m.arm)continue;let hit=null;for(const p of R.players.values()){if(!p.alive||p.prot>t)continue;if(teamMode()&&p.team===m.team)continue;if(!teamMode()&&p.id===m.own)continue;if(Math.hypot(p.x-m.x,p.z-m.z)<2.3&&Math.abs(p.y-m.y)<2){hit=p;break}}
   if(hit){R.mines.splice(i,1);bc({e:'boom',k:'frag',x:m.x,y:m.y+.2,z:m.z,by:m.own});const o=R.players.get(m.own);ids().forEach(p=>{if(!p.alive)return;const d=Math.hypot(p.x-m.x,p.y+1-m.y,p.z-m.z);if(d>6)return;dmg(p,o||null,130*(1-d/6),false,'mine')})}}
  if(R.fires)for(let i=R.fires.length-1;i>=0;i--){const f=R.fires[i];if(t>f.t){R.fires.splice(i,1);continue}f.tk-=dt;if(f.tk<=0){f.tk=.5;const o=R.players.get(f.by);ids().forEach(p=>{if(p.alive&&Math.hypot(p.x-f.x,p.z-f.z)<3.2&&Math.abs(p.y-f.y)<2.2)dmg(p,o||null,12,false,'molo')})}}}
 function truckTick(dt){const T=R.truck;let a=0,b=0;for(const p of R.players.values()){if(!p.alive)continue;if(Math.hypot(p.x-T.x,p.z-T.z)<5.5){if(p.team===0)a++;else b++}}
  T.cont=a&&b?1:0;if(a&&!b)T.s=Math.min(T.len,T.s+Math.min(3,.9+.4*a)*dt);const q=pathAt(R.M.path,T.s);T.x=q.x;T.z=q.z;T.yaw=q.yaw;if(T.s>=T.len)endRound(0)}
 function snap(){const ps=[];for(const p of R.players.values())ps.push([p.id,+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2),+p.yaw.toFixed(2),+p.pitch.toFixed(2),Math.round(p.hp),(p.alive?1:0)|((p.cloak>R.clock)?2:0)|((p.shield>R.clock)?4:0)|((p.emp>R.clock)?8:0)|(p.fl<<4),p.w,p.team,p.k,p.d,p.bot?1:0,p.lvl]);
  const m={t:'snap',ph:R.phase,tm:Math.ceil(R.t),ps,sc:R.sc,caps:R.caps};if(R.flags.length)m.fl=R.flags.map(f=>[+f.x.toFixed(1),+f.y.toFixed(1),+f.z.toFixed(1),f.car,f.home]);if(R.mode==='colina'){const h=hillPos();m.hl=[h[0],h[1],R.hillC==null?-1:R.hillC]}if(R.truck)m.tk=[+R.truck.x.toFixed(1),+R.truck.z.toFixed(1),+R.truck.yaw.toFixed(2),Math.round(R.truck.s),Math.round(R.truck.len),R.truck.cont];
  for(const p of R.players.values())if(!p.bot){m.you=p.id;send(p.id,m)}}
 R.names=()=>ids().map(p=>({id:p.id,n:p.name,look:p.look,bot:p.bot,tm:p.team}));
 R.info=()=>({code:R.code,n:hum().length,max:R.maxH,ph:R.phase,mode:R.mode,map:R.M?R.M.key:null});
 R.full=()=>hum().length>=R.maxH;
 R.start=function(){if(R.cfg.tut){fillBots();startRoundTut()}else{fillBots();if(R.cfg.map&&R.cfg.mode&&R.cfg.skipVote)startRound(R.cfg.map,R.cfg.mode)}};
 return R}

const PORT=process.env.PORT||3000;
const MIME={'.html':'text/html; charset=utf-8','.mp3':'audio/mpeg','.ogg':'audio/ogg','.png':'image/png','.ico':'image/x-icon'};
const srv=http.createServer((q,s)=>{
 let u=decodeURIComponent((q.url||'/').split('?')[0]);if(u==='/health'){s.writeHead(200);return s.end('ok')}
 if(u==='/')u='/index.html';
 if(!/^\/[\w\-. ]+\.(html|mp3|ogg|png|ico)$/i.test(u)){s.writeHead(404);return s.end('404')}
 const f=path.join(__dirname,u);fs.stat(f,(e,st)=>{if(e||!st.isFile()){s.writeHead(404);return s.end('404')}
  const ext=path.extname(f).toLowerCase(),rg=q.headers.range;
  if(rg&&/^bytes=\d*-\d*$/.test(rg)){let[a,b]=rg.slice(6).split('-');a=a?+a:0;b=b?+b:st.size-1;if(a>b||a>=st.size){s.writeHead(416);return s.end()}
   s.writeHead(206,{'Content-Type':MIME[ext],'Content-Range':`bytes ${a}-${b}/${st.size}`,'Accept-Ranges':'bytes','Content-Length':b-a+1});return fs.createReadStream(f,{start:a,end:b}).pipe(s)}
  s.writeHead(200,{'Content-Type':MIME[ext]||'application/octet-stream','Content-Length':st.size,'Accept-Ranges':'bytes','Cache-Control':ext==='.html'?'no-cache':'public,max-age=86400'});fs.createReadStream(f).pipe(s)})});
const wss=new WebSocketServer({server:srv,maxPayload:4096});
const users=new Map(),byName=new Map(),rooms=new Map();let UID=1;
const lc=s=>String(s||'').toLowerCase();
const cleanName=s=>String(s||'Jugador').replace(/[^\w\-áéíóúñÁÉÍÓÚÑ ]/g,'').trim().slice(0,14)||'Jugador';
const J=(ws,m)=>{if(ws.readyState===1)ws.send(JSON.stringify(m))};
function newCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c;do{c='';for(let i=0;i<4;i++)c+=A[Math.floor(Math.random()*A.length)]}while(rooms.has(c));return c}
function mkRoom(code,cfg){const R=createRoom(code,cfg,(id,m)=>{const u=users.get(id);if(u)J(u.ws,m)});R.pub=!!cfg.pub;R.start();rooms.set(code,R);return R}
function leave(u){if(u.room){u.room.leave(u.id);u.room=null}}
function joinRoom(u,R,m){leave(u);u.room=R;R.join(u.id,{name:u.name,look:m&&m.look||{},w:'ar'});
 if(m&&m.look)R.msg(u.id,Object.assign({t:'look',name:u.name},m.look));
 // enviar nombres/looks a todos
 const nm=R.names();for(const q of users.values())if(q.room===R)J(q.ws,{t:'names',list:nm})}
const mutual=(a,b)=>a&&b&&a.friends.has(b.ln)&&b.friends.has(a.ln);
wss.on('connection',ws=>{
 const u={ws,id:UID++,name:'',ln:'',friends:new Set(),room:null,mc:0,mt:Date.now()};users.set(u.id,u);
 ws.on('message',raw=>{
  const now=Date.now();if(now-u.mt>1000){u.mt=now;u.mc=0}if(++u.mc>90)return;
  let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m.t!=='string')return;
  switch(m.t){
   case'hello':{if(u.name)break;let n=cleanName(m.name),b=n,i=1;while(byName.has(lc(n)))n=b.slice(0,12)+(++i);u.name=n;u.ln=lc(n);byName.set(u.ln,u);
    (Array.isArray(m.friends)?m.friends:[]).slice(0,60).forEach(f=>u.friends.add(lc(f)));J(ws,{t:'hello',name:n,id:u.id,online:users.size});break}
   case'fq':{const list=[...u.friends].map(f=>{const o=byName.get(f);const mu=o&&mutual(u,o);return{n:o?o.name:f,on:!!(o&&mu),room:o&&mu&&o.room?o.room.code:null,full:o&&o.room?o.room.full():false,mode:o&&o.room?o.room.mode:null}});J(ws,{t:'friends',list});break}
   case'freq':{const o=byName.get(lc(m.to));if(!o||o===u){J(ws,{t:'fmsg',x:'No hay nadie conectado con ese nombre'});break}if(u.friends.has(o.ln)&&o.friends.has(u.ln)){J(ws,{t:'fmsg',x:'Ya sois amigos'});break}J(o.ws,{t:'freq',from:u.name});J(ws,{t:'fmsg',x:'Solicitud enviada a '+o.name});break}
   case'facc':{const o=byName.get(lc(m.from));if(!o)break;u.friends.add(o.ln);o.friends.add(u.ln);J(o.ws,{t:'fok',n:u.name});J(ws,{t:'fok',n:o.name});break}
   case'fdm':{const o=byName.get(lc(m.to));if(!o||!mutual(u,o))break;const tx=String(m.x||'').slice(0,200);J(o.ws,{t:'fdm',from:u.name,x:tx});break}
   case'fjoin':{const o=byName.get(lc(m.n));if(!o||!mutual(u,o)||!o.room){J(ws,{t:'fmsg',x:'Ese amigo no está en una partida'});break}if(o.room.full()){J(ws,{t:'fmsg',x:'La partida de '+o.name+' está llena'});break}joinRoom(u,o.room,m);break}
   case'join':{let R=null;if(m.create)R=mkRoom(newCode(),{});else if(m.pub){for(const r of rooms.values())if(r.pub&&!r.full()){R=r;break}if(!R)R=mkRoom(newCode(),{pub:1})}else{R=rooms.get(String(m.code||'').toUpperCase().trim());if(!R){J(ws,{t:'err',x:'No existe la sala '+String(m.code||'').toUpperCase().slice(0,6)});break}if(R.full()){J(ws,{t:'err',x:'La sala está llena'});break}}joinRoom(u,R,m);break}
   case'leave':leave(u);break;
   default:if(u.room)u.room.msg(u.id,m)}});
 ws.on('close',()=>{leave(u);users.delete(u.id);if(u.ln&&byName.get(u.ln)===u)byName.delete(u.ln)});ws.on('error',()=>{})});
let last=Date.now();setInterval(()=>{const n=Date.now(),dt=Math.min(.1,(n-last)/1000);last=n;for(const[c,R]of rooms){R.tick(dt);if(R.dead)rooms.delete(c)}},1000/30);
srv.listen(PORT,()=>console.log('Hugichoc Strike en puerto '+PORT));
