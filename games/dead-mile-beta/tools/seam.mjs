// Dead Mile Beta: the cast, sewn in the Seamrippers workshop. Produced by Jack Orville Rose Jr
// Every toy is blended out of soft round volumes by the Seamrippers sculptor (plushsculpt.js), stood on Dead Mile's
// 17 bones, dressed, and written as people/<id>.toy. The fur itself is grown by the game's shader.
// Usage: node tools/seam.mjs [out folder] [ids]
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),out=process.argv[2]||path.join(here,'../people'),only=process.argv.slice(3);
let src=fs.readFileSync(path.join(here,'plushsculpt.js'),'utf8');
const swap=(a,b)=>{if(!src.includes(a))throw Error('sculptor changed: '+a.slice(0,60));src=src.replace(a,b)};
// arms hang the way Dead Mile's skeleton rests, so shoulders never pinch
swap("c('uarm'+n,[s*.15,.735,0],[s*.345,.672,0],.072*b,.076*b,o.arm||m,.05),c('farm'+n,[s*.345,.672,0],[s*.50,.62,0],.076*b,.086*b,o.paw||o.arm||m,.05)",
     "c('uarm'+n,[s*.15,.742,0],[s*.293,.572,0],.072*b,.074*b,o.arm||m,.05),c('farm'+n,[s*.293,.572,0],[s*.402,.442,0],.074*b,.088*b,o.paw||o.arm||m,.05)");
swap("f=ss(.275,.415,ax),h=ss(.45,.525,ax)","al=(ax-.15)*.643+(.742-y)*.766,f=ss(.15,.29,al),h=ss(.33,.41,al)");
// extra volumes and extra solid pieces for one toy
swap("L.x=L.x||{};","L.x=L.x||{};if(q.vols)L.v.push(...q.vols);if(q.paints)L.paint.push(...q.paints);if(q.worn)L.worn=1;");
swap("s=lite?.036:qual>1.2?.0235:.0205","s=q.step||(lite?.036:.0205)");
swap("if(q.skirt)skirt","if(q.extra)q.extra({B,L,hit,ball,ring,lathe,tube,curve,box,cone,grid,mix,A});if(q.skirt)skirt");
swap("if(!lite&&!q.top&&q.kind!=='robot')","if(!lite&&!q.shirt&&q.kind!=='robot')");
const cx=vm.createContext({console});vm.runInContext(src.replace("})(typeof self!=='undefined'?self:globalThis);","})(globalThis);"),cx);
const {sculpt,BONES,mix}=cx.PlushSculpt;
const BN=['hips','spine','chest','neck','head','uaR','faR','haR','uaL','faL','haL','thR','shR','ftR','thL','shL','ftL'],BI=Object.fromEntries(BN.map((n,i)=>[n,i]));
// the toy faces +z in the workshop and -z on the road, so its left hand keeps its side after the turn: x and z both flip
const MAP={hips:'hips',spine:'spine',chest:'chest',neck:'neck',head:'head',uarmL:'uaL',farmL:'faL',handL:'haL',uarmR:'uaR',farmR:'faR',handR:'haR',thighL:'thL',shinL:'shL',footL:'ftL',thighR:'thR',shinR:'shR',footR:'ftR',earL:'head',earR:'head',tail:'hips'};
const TO=BONES.map(b=>BI[MAP[b]??'chest']);
const DY=.15,K=1.25; // longer legs than on a skateboard, so a stride still reads; then metres
const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},up=y=>y+DY*ss(.07,.385,y),H=Math.hypot;
const joint=(x,y,z=0)=>[-x*K||0,up(y)*K,-z*K||0];
const J=[joint(0,.42),joint(0,.53),joint(0,.64),joint(0,.80),joint(0,.86),joint(-.155,.735),joint(-.293,.572),joint(-.385,.462),joint(.155,.735),joint(.293,.572),joint(.385,.462),joint(-.108,.36),joint(-.12,.215),joint(-.125,.085),joint(.108,.36),joint(.12,.215),joint(.125,.085)];
// ---- clothes: how far inside each garment a spot is, in toy units. above zero is cloth
const arm=(x,y)=>(Math.abs(x)-.15)*.643+(.742-y)*.766;
const cloth={ // sleeve: how far down the arm; low: hem height; neck: how high the collar sits
 shirt:(o={})=>(x,y,z,zn)=>zn===2?(o.sleeve??.17)-arm(x,y):zn===1?Math.min(y-(o.low??.43),(o.neck??.80)-y,o.open&&z>0?Math.abs(x)-o.open*(y-.40):9):-1,
 pants:(o={})=>(x,y,z,zn)=>zn===1?Math.min((o.top??.43)-y,y-(o.hem??.13)):-1,
 none:()=>()=>-1};
const e=(b,p,r,c,k=.02)=>({t:0,b,p,r,c,k});
// ---- things carried and worn, made of the same solid pieces as Seamrippers' hats
const pill=(g,r,p)=>g(26,16,(u,v)=>{const t=u*6.28318,q=v*Math.PI,sg=(a,k)=>Math.sign(a)*Math.pow(Math.abs(a),k),s=Math.sin(q),x=sg(Math.cos(t),p)*sg(s,p),z=sg(Math.sin(t),p)*sg(s,p),y=sg(Math.cos(q),p);const l=H(x,y,z)||1;return[x,y,z,x/l,y/l,z/l]},0);
const straps=(T,col,w=.024)=>{const{B,L,hit,tube,curve}=T;for(const s of[1,-1]){const P=[[s*.10,.80,-.17]];for(const y of[.80,.74,.66,.56,.50]){const p=hit(L,[s*(.095+.05*(y<.6?(.6-y)*6:0)),y,.7],[0,0,-1]);P.push([p[0],p[1]+(y===.80?.03:0),p[2]+.018])}P.push([s*.23,.47,-.02],[s*.13,.47,-.2]);B.add(tube(curve(P,30),w,8),'chest',[0,0,0],{c:col,q:.95,k:1})}};
const cross=(T,b,p,s,c='#ffffff',r=[0,0,0])=>{T.B.add(T.box(s,s*.34,.012),b,p,{c,r,q:.9,k:.5});T.B.add(T.box(s*.34,s,.0125),b,p,{c,r,q:.9,k:.5})};
const stitches=(T,bone,pts,c='#f0e4c8')=>{const{B,L,hit,box}=T;for(const[x,y,a,f=1]of pts){const p=hit(L,[x,y,.7*f],[0,0,-f]);B.add(box(.007,.05,.008),bone,[p[0],p[1],p[2]+.012*f],{r:[0,0,a],c,q:.8})}};
const pack={
 mara(T){const{B,grid,box,ring,tube,curve}=T;const s=pill(grid,1,.62);straps(T,'#2a3140');
  B.add(s,'chest',[0,.655,-.285],{s:[.165,.185,.095],c:'#ee6a22',q:.95,k:1});B.add(s,'chest',[0,.80,-.285],{s:[.17,.062,.105],c:'#d2551a',q:.95,k:1});B.add(s,'chest',[0,.575,-.375],{s:[.115,.082,.04],c:'#d2551a',q:.95,k:1});
  B.add(box(.034,.10,.014),'chest',[.06,.74,-.387],{c:'#2a3140',q:.9});B.add(box(.034,.10,.014),'chest',[-.06,.74,-.387],{c:'#2a3140',q:.9});B.add(ring(.022,.005,16,6),'chest',[.06,.70,-.396],{r:[1.57,0,0],c:'#d8dce0',q:.25,mt:.9});B.add(ring(.022,.005,16,6),'chest',[-.06,.70,-.396],{r:[1.57,0,0],c:'#d8dce0',q:.25,mt:.9});
  B.add(tube(curve([[.05,.85,-.27],[.03,.90,-.27],[-.03,.90,-.27],[-.05,.85,-.27]],12),.012,7),'chest',[0,0,0],{c:'#2a3140',q:.9});
  B.add(s,'chest',[0,.895,-.285],{s:[.19,.045,.05],c:'#5a7f9c',q:.95,k:1})},
 dex(T){const{B,lathe,ring,ball,tube,curve}=T;straps(T,'#20242a',.02);const body=lathe([[0,.40],[.05,.40],[.085,.375],[.10,.33],[.10,.06],[.085,.02],[.05,0],[0,0]].reverse(),30);
  B.add(body,'chest',[0,.46,-.285],{c:'#d02a1e',q:.22});B.add(lathe([[0,.06],[.028,.06],[.03,.0],[0,0]].reverse(),16),'chest',[0,.855,-.285],{c:'#c8a040',q:.25,mt:.9});for(const y of[.56,.76])B.add(ring(.102,.012,30,8),'chest',[0,y,-.285],{c:'#20242a',q:.6});
  B.add(ball(.026,14,10),'chest',[.045,.89,-.285],{c:'#d8dce0',q:.2,mt:.9});B.add(tube(curve([[.05,.89,-.28],[.17,.88,-.18],[.235,.78,-.02],[.15,.70,.20]],22),.014,7),'chest',[0,0,0],{c:'#20242a',q:.5})},
 ines(T){const{B,L,hit,grid,tube,curve}=T,s=pill(grid,1,.6);B.add(s,'hips',[-.285,.41,.02],{s:[.062,.10,.13],c:'#d8242c',q:.95,k:1});B.add(s,'hips',[-.30,.475,.02],{s:[.066,.042,.137],c:'#b81c24',q:.95,k:1});
  cross(T,'hips',[-.352,.40,.02],.085,'#ffffff',[0,1.5708,0]);const P=[[-.25,.47,.06]];for(const[x,y]of[[-.14,.55],[-.04,.64],[.06,.73]]){const p=hit(L,[x,y,.7],[0,0,-1]);P.push([p[0],p[1],p[2]+.018])}P.push([.15,.81,.05],[.13,.80,-.1]);for(const[x,y]of[[.02,.68],[-.12,.56]]){const p=hit(L,[x,y,-.7],[0,0,1]);P.push([p[0],p[1],p[2]-.018])}P.push([-.25,.47,-.03]);B.add(tube(curve(P,46),.017,8),'chest',[0,0,0],{c:'#7a1016',q:.95,k:1})},
};
// a clump of white stuffing working its way out of a split seam
const stuffing=(x,y,z,b='chest')=>[e(b,[x,y,z],[.045,.038,.035],'#f7f3e8'),e(b,[x+.03,y+.022,z+.012],[.03,.028,.028],'#fffdf4'),e(b,[x-.022,y-.026,z+.016],[.028,.026,.026],'#f2ecdc')];
// ---- the cast. top and bot are what they wear, trim is the reflective tape
const CAST={
 mara:{q:{kind:'fox',m:'#e08a48',l:'#fdf4e6',d:'#3a2620',wear:[['beanie','#2f6f8f','#f4e2c0'],['scarf','#f0b429','#d8452a']],extra:pack.mara},top:['#31506e',cloth.shirt({sleeve:.20})],hi:1},
 dex:{q:{kind:'bear',m:'#b98450',l:'#f2d2a4',fat:1.12,limb:1.06,wear:[['hardhat','#d8281c','#f2c230']],extra:T=>{pack.dex(T);cross(T,A5,[0,1.235,.238],.001)}},top:['#c79a52',cloth.shirt({sleeve:.29,low:.36,neck:.82})],bot:['#b98c46',cloth.pants({hem:.16})],trim:'#e8f04a',bands:[.47,.70],arm:.25,hi:1},
 ines:{q:{kind:'rabbit',m:'#e3dbd0',l:'#ffffff',wear:[['band','#ffffff','#d8242c']],extra:T=>{pack.ines(T);const p=T.hit(T.L,[0,1.165,.7],[0,0,-1]);cross(T,'head',[0,1.172,Math.max(p[2]+.02,.215)],.062,'#d8242c',[-.25,0,0])}},top:['#f4f6f2',cloth.shirt({sleeve:.12,open:.0})],bot:['#24406a',cloth.pants({hem:.17})],trim:'#c8ec2e',bands:[.50,.64],hi:1},
 walt:{q:{kind:'raccoon',m:'#aeb0ba',l:'#ffffff',fat:1.04},top:['#f07018',cloth.shirt({sleeve:.29,low:.36,neck:.81})],bot:['#f07018',cloth.pants({hem:.13,top:.44})],trim:'#fff4e4',bands:[.475],arm:.27,number:1,hi:1},
 // the dead: well loved, badly mended, one button eye each
 z0:{q:{kind:'cat',m:'#a59a8a',l:'#e6dfd2',stripe:['#5f5850',30],vols:stuffing(.13,.52,.17)},top:['#d8d4cc',cloth.shirt({sleeve:.14,low:.45})],bot:['#7d8aa4',cloth.pants({hem:.2})]},
 z1:{q:{kind:'mouse',m:'#b0a8a0',l:'#e2dad2',wear:[['scarf','#b04a3a','#e8dcc0']],vols:stuffing(-.12,.66,.13)},top:['#d2ccc4',cloth.shirt({sleeve:.22})]},
 z2:{q:{kind:'dog',m:'#b8a48c',l:'#eadfce',d:'#6e5a48',fat:1.26,limb:1.24,fang:1,wear:[['hardhat','#d8a020','#3a3a3e']],vols:stuffing(.17,.60,.19)},top:['#d8d0c0',cloth.shirt({sleeve:-.01,low:.40})],trim:'#d4e23a',bands:[.50,.66],bot:['#a8a298',cloth.pants({hem:.17,top:.41})],brute:1},
 z3:{q:{kind:'goat',m:'#cfc8ba',l:'#f0ebe0',wear:[['bowtie','#8a2a30','#d8b85a']],vols:stuffing(-.13,.50,.17)},top:['#c0bcb4',cloth.shirt({sleeve:.29,open:.22})],bot:['#b8b4ac',cloth.pants({hem:.15})]},
 z4:{q:{kind:'sheep',m:'#e8e0d0',l:'#6a5c54',vols:stuffing(.1,.70,.14)},top:['#c6c1b8',cloth.shirt({sleeve:.29,open:.22})]},
 z5:{q:{kind:'dog',m:'#a89a88',l:'#d8cdbe',d:'#8a7c6c',curl:2.4,len:.05,wear:[['bandana','#3a6a8a','#f0e8d8']],vols:[...[0,1,2,3,4,5,6].map(i=>{const a=(i/6-.5)*2.7;return e('head',[Math.sin(a)*.13,1.17+Math.cos(a)*.055,-.02+(i%2)*.05],[.078,.075,.08],'#a89a88',.03)}),...stuffing(-.14,.6,.14)]},bot:['#7888a6',cloth.pants({hem:.2})]},
 z6:{q:{kind:'badger',m:'#94929a',l:'#f2eee8',wear:[['cap','#4a6a52','#33443a']],vols:stuffing(.12,.50,.17)},top:['#d2cdc4',cloth.shirt({sleeve:.14})],bot:['#8090ac',cloth.pants({hem:.15})]},
 z7:{q:{kind:'monkey',m:'#a07c58',l:'#ecd6b4',vols:stuffing(-.11,.68,.13)},top:['#d4cec4',cloth.shirt({sleeve:.06,low:.47})]},
};
var A5='head';
const PATCH=['#5b78b8','#c9a23a','#6b7a4a','#8a5a8a','#c08a3a','#4a8a86'];
const srgb=v=>{v=Math.max(0,Math.min(1,v));return v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055};
const c8=v=>Math.max(-127,Math.min(127,Math.round(v))),u8=v=>Math.max(0,Math.min(255,Math.round(v)));
let seed=5;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
function make(id,c){
 const zed=id[0]==='z',q={...c.q,shirt:!!c.top};if(zed){seed=900+id.charCodeAt(1)*77;q.odd=1;q.worn=1;q.eye='#d3dc8c';
  const a=PATCH[id.charCodeAt(1)%6],b=PATCH[(id.charCodeAt(1)+3)%6];q.paints=[[[-.14,1.10,.12],[.075,.066,.1],a],[[.13,.30,.10],[.07,.065,.1],b],[[-.36,.50,0],[.07,.07,.1],a]];
  const ex=q.extra;q.extra=T=>{ex?.(T);stitches(T,'head',[[-.205,1.09,.5],[-.175,1.04,.2],[-.12,1.032,-.1],[-.075,1.06,-.5],[-.085,1.13,-1]])}}
 const near=sculpt({...q,step:zed?.026:.0175},1),far=sculpt({...q,step:.042},2);
 const V=[],push=(p,n,col,fur,w,zo,sd)=>V.push({p,n,col,fur,w,zo,sd});
 const bone=(si,sw,i)=>{const w=new Map;for(let k=0;k<4;k++)if(sw[i*4+k]>0){const b=TO[si[i*4+k]];w.set(b,(w.get(b)||0)+sw[i*4+k])}return[...w].sort((a,b)=>b[1]-a[1]).slice(0,4)};
 const turn=(x,y,z)=>[-x*K,up(y)*K,-z*K];
 function body(S,fatter){const b=S.body,o=V.length,n=b.pos.length/3;for(let i=0;i<n;i++){const x=b.pos[i*3],y=b.pos[i*3+1],z=b.pos[i*3+2],nx=b.nor[i*3],ny=b.nor[i*3+1],nz=b.nor[i*3+2],zn=b.zone[i],fl=y<.03?0:b.fur[i];
   const rag=zed?(Math.sin(x*41+y*23+id.charCodeAt(1))*Math.sin(y*37-z*31)*.022+Math.sin(x*97+z*83)*.008):0,sdT=c.top?c.top[1](x,y,z,zn)+rag:-1,sdB=c.bot?c.bot[1](x,y,z,zn)+rag:-1,m=Math.max(sdT,sdB),cl=ss(-.004,.02,m);
   const g=fatter?(S.meta.len*.55*fl*(1-cl)+.014*cl):.014*cl,dy=(up(y+.01)-up(y-.01))/.02,l=H(nx,ny/dy,nz);
   push(turn(x+nx*g,y+ny*g,z+nz*g),[-nx/l,ny/dy/l,-nz/l],[srgb(b.col[i*3]),srgb(b.col[i*3+1]),srgb(b.col[i*3+2])],fl,bone(b.si,b.sw,i),[0,235,0,0],[sdT,sdB,zn===2?arm(x,y):-1,y])}
  return[...b.idx].map(i=>i+o)}
 function solid(B,zone,cull){const o=V.length,n=B.pos.length/3;for(let i=0;i<n;i++){const x=B.pos[i*3],y=B.pos[i*3+1],z=B.pos[i*3+2],k=B.mat[i*3+2];push(turn(x,y,z),[-B.nor[i*3],B.nor[i*3+1],-B.nor[i*3+2]],[srgb(B.col[i*3]),srgb(B.col[i*3+1]),srgb(B.col[i*3+2])],0,[[TO[B.bone[i]],1]],[zone,B.mat[i*3]*255,B.mat[i*3+1]*255,k>0?k*255:0],[-1,-1,-1,y])}return[...B.idx].map(i=>i+o)}
 const clump=(I,o)=>{const cell=.034*K,m=new Map,to=[];for(let i=o;i<V.length;i++){const v=V[i],k=v.p.map(x=>Math.round(x/cell)).join()+v.zo[0]+v.col.map(x=>Math.round(x*3)).join();let g=m.get(k);if(!g){g={...v,n:[...v.n],c:1};m.set(k,g)}else{for(let a=0;a<3;a++){g.n[a]+=v.n[a];g.p=g.p.map((x,j)=>(x*g.c+v.p[j])/(g.c+1))}g.c++}to.push(k)}const ks=[...m.keys()],ix=new Map(ks.map((k,i)=>[k,o+i]));V.length=o;ks.forEach(k=>V.push(m.get(k)));const J=[];for(let i=0;i<I.length;i+=3){const t=[0,1,2].map(j=>ix.get(to[I[i+j]-o]));if(t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2])J.push(...t)}return J};
 const b0=body(near,0),nb=V.length,t0=[...solid(near.trim,4),...solid(near.eyes.open,8)],o1=V.length,b1=body(far,1),o2=V.length,t1=clump([...solid(far.trim,4),...solid(far.eyes.open,8)],o2);
 // near things first, so fur only ever touches the body's own points
 const fur=[];for(let i=0;i<b0.length;i+=3){const a=V[b0[i]],b=V[b0[i+1]],d=V[b0[i+2]];if(Math.min(...[a,b,d].map(v=>Math.max(v.sd[0],v.sd[1])))<.012)fur.push(b0[i],b0[i+1],b0[i+2])}
 const I=[[...b0,...t0],[...b1,...t1],fur];
 // points along the skin that decide where the ground is
 const pick=[];for(let i=0;i<nb;i+=Math.max(1,Math.floor(nb/420)))pick.push(i);
 const h={v:V.length,i:I.map(a=>a.length),J:J.map(j=>j.map(v=>+v.toFixed(4))),len:+(near.meta.len*K).toFixed(4),curl:near.meta.curl,k:K,top:c.top?.[0]||null,bot:c.bot?.[0]||null,trim:c.trim||null,bands:c.bands||[],arm:c.arm||0,num:c.number||0,ground:pick,out:.42};
 if(h.v>65535)throw Error(id+' has too many points');
 let hj=Buffer.from(JSON.stringify(h));hj=Buffer.concat([hj,Buffer.alloc((4-hj.length%4)%4,32)]);const parts=[Buffer.alloc(4),hj];parts[0].writeUInt32LE(hj.length);const n=V.length;
 const add=(T,k,f)=>{const a=new T(n*k);V.forEach((v,i)=>f(v).forEach((x,j)=>a[i*k+j]=x));const b=Buffer.from(a.buffer);parts.push(b,Buffer.alloc((4-b.length%4)%4))};
 add(Int16Array,4,v=>[v.p[0]/1.3,(v.p[1]-1)/1.3,v.p[2]/1.3,0].map(x=>Math.round(Math.max(-1,Math.min(1,x))*32767)));
 add(Int8Array,4,v=>{const l=H(...v.n)||1;return[...v.n.map(x=>c8(x/l*127)),0]});add(Uint8Array,4,v=>[...v.col.map(x=>u8(x*255)),u8(v.fur*255)]);
 add(Uint8Array,4,v=>[0,1,2,3].map(i=>v.w[i]?v.w[i][0]:0));add(Uint8Array,4,v=>{const t=v.w.reduce((a,b)=>a+b[1],0),r=[0,1,2,3].map(i=>v.w[i]?Math.round(v.w[i][1]/t*255):0);r[0]+=255-r.reduce((a,b)=>a+b,0);return r});
 add(Uint8Array,4,v=>v.zo.map(u8));add(Int8Array,4,v=>[c8(v.sd[0]*900),c8(v.sd[1]*900),c8(v.sd[2]*250),0]);
 for(const a of I){const b=Buffer.from(Uint16Array.from(a).buffer);parts.push(b,Buffer.alloc((4-b.length%4)%4))}
 const f=Buffer.concat(parts);fs.writeFileSync(path.join(out,id+'.toy'),f);
 let top=0;V.forEach(v=>top=Math.max(top,v.p[1]));console.log(id.padEnd(5),'points',n,'near',I[0].length/3,'far',I[1].length/3,'fur',I[2].length/3,'height',top.toFixed(2),(f.length/1024|0)+' KB')}
fs.mkdirSync(out,{recursive:true});for(const id in CAST)if(!only.length||only.includes(id))make(id,CAST[id]);
