// Menjana motif 1-3 dan kain pilihan A. Jalankan: node docs/prototypes/motif/jana-motif.cjs
const fs=require('fs'),path=require('path');const OUT=__dirname+path.sep;
const p={midnight:'#06141B',deep:'#11212D',dusk:'#253745',steel:'#4A5C6A',silver:'#9BA8AB',mist:'#CCD0CF',a:'#C8323C',b:'#EBB03C'};
const wax=p.mist,f=n=>+n.toFixed(1);
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const jt=(v,k)=>v*(1+(rnd()-.5)*2*k),off=k=>(rnd()-.5)*2*k; // small hand-made irregularities
const g=(x,y,r,c,s=1)=>`<g transform="translate(${f(x)} ${f(y)})${r?` rotate(${f(r)})`:''}${s!==1?` scale(${s})`:''}">${c}</g>`;
const dot=(x,y,r,c=wax)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"/>`;
const dots=(d,w,gap,c=wax)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="0 ${f(gap)} 0 ${f(gap*1.25)} 0 ${f(gap*.85)} 0 ${f(gap*1.1)}"/>`;
function alamanda(r,fill,throat){let s='';const sw=f(Math.max(.9,r*.042));
 for(let i=0;i<5;i++){const R=jt(r,.07),w=jt(r*.54,.09);
  const pet=`M0 0C${f(-w*.55)} ${f(-R*.3)} ${f(-w*1.35)} ${f(-R*.8)} ${f(-w*.45)} ${f(-R*.97)}Q${f(-w*.1)} ${f(-R*jt(.93,.03))} ${f(w*.12)} ${f(-R)}C${f(w*.85)} ${f(-R)} ${f(w*1.15)} ${f(-R*.5)} 0 0Z`;
  let v='';for(const [x,y] of [[-.42,.72],[-.2,.8],[.04,.82],[.28,.74]])v+=`M${f(x*w*.35)} ${f(-R*.36)}Q${f(x*w*.7)} ${f(-R*.55)} ${f(x*w*1.25)} ${f(-R*jt(y,.05))}`;
  s+=`<g transform="rotate(${f(i*72+off(6))})"><path d="${pet}" fill="${fill}" stroke="${wax}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M0 0C${f(-w*.35)} ${f(-R*.25)} ${f(-w*.5)} ${f(-R*.45)} ${f(-w*.1)} ${f(-R*.56)}C${f(w*.4)} ${f(-R*.5)} ${f(w*.4)} ${f(-R*.25)} 0 0Z" fill="${throat}" fill-opacity=".55"/><path d="${v}" stroke="${p.midnight}" stroke-opacity=".55" stroke-width="${f(Math.max(.7,r*.028))}" fill="none" stroke-linecap="round"/>${dot(-w*.5,-R*.86,r*.028)}${dot(-w*.12,-R*.88,r*.028)}${dot(w*.3,-R*.88,r*.028)}</g>`;}
 let st='';for(let i=0;i<10;i++){const q=i%2?r*.12:jt(r*.27,.1),t=-Math.PI/2+i*Math.PI/5;st+=(i?'L':'M')+f(q*Math.cos(t))+' '+f(q*Math.sin(t));}
 s+=`<path d="${st}Z" fill="${p.midnight}"/>`;for(let i=0;i<5;i++){const t=i*1.257+.3;s+=dot(Math.cos(t)*r*.12,Math.sin(t)*r*.12,r*.035,throat);}
 return s+dot(0,0,r*.065);}
function kecil(r,fill,n=7){let s='';for(let i=0;i<n;i++){const l=jt(r,.08);s+=`<path d="M0 0C${f(-r*.36)} ${f(-l*.45)} ${f(-r*.26)} ${f(-l)} 0 ${f(-l)}C${f(r*.26)} ${f(-l)} ${f(r*.36)} ${f(-l*.45)} 0 0Z" transform="rotate(${f(i*360/n+off(5))})" fill="${fill}" stroke="${wax}" stroke-width=".9"/>`;}return s+`<circle r="${f(r*.3)}" fill="${p.midnight}" stroke="${wax}" stroke-width=".9"/>`+dot(0,0,r*.1);}
function daun(l,w,fill,bend=.25){const b=-l*bend*.4,W1=jt(w,.1);let v='';
 for(const t of [.2,.35,.5,.64,.77]){const x=l*t,y=b*4*t*(1-t)*.5,k=Math.sin(Math.PI*t);v+=`M${f(x)} ${f(y)}q${f(l*.05)} ${f(-W1*.3*k)} ${f(l*.11)} ${f(-W1*.62*k)}M${f(x)} ${f(y)}q${f(l*.06)} ${f(W1*.22*k)} ${f(l*.11)} ${f(W1*.5*k)}`;}
 return `<path d="M0 0C${f(l*.2)} ${f(b*.7-W1*1.1)} ${f(l*.68)} ${f(b*.8-W1*1.1)} ${f(l)} 0C${f(l*.72)} ${f(b*.4+W1)} ${f(l*.25)} ${f(b*.5+W1)} 0 0Z" fill="${fill}" stroke="${wax}" stroke-width="1.1" stroke-linejoin="round"/><path d="M0 0Q${f(l*.5)} ${f(b)} ${f(l)} 0C${f(l*.72)} ${f(b*.4+W1)} ${f(l*.25)} ${f(b*.5+W1)} 0 0Z" fill="${p.midnight}" fill-opacity=".3"/><path d="M0 0Q${f(l*.5)} ${f(b)} ${f(l*.95)} 0" stroke="${wax}" stroke-width=".95" fill="none"/><path d="${v}" stroke="${wax}" stroke-width=".65" stroke-opacity=".8" fill="none" stroke-linecap="round"/>`;}
const kuntum=(l,fill)=>`<path d="M0 0C${f(-l*.38)} ${f(-l*.3)} ${f(-l*.24)} ${f(-l*.85)} ${f(l*.04)} ${f(-l)}C${f(l*.22)} ${f(-l*.8)} ${f(l*.36)} ${f(-l*.3)} 0 0Z" fill="${fill}" stroke="${wax}" stroke-width="1.05"/><path d="M${f(-l*.06)} ${f(-l*.34)}Q${f(-l*.12)} ${f(-l*.6)} ${f(l*.02)} ${f(-l*.88)}M${f(l*.09)} ${f(-l*.36)}Q${f(l*.13)} ${f(-l*.6)} ${f(l*.05)} ${f(-l*.8)}" stroke="${p.midnight}" stroke-opacity=".5" stroke-width=".8" fill="none"/><path d="M${f(-l*.28)} ${f(-l*.36)}Q${f(-l*.1)} ${f(-l*.16)} 0 ${f(-l*.32)}Q${f(l*.1)} ${f(-l*.16)} ${f(l*.27)} ${f(-l*.38)}Q${f(l*.18)} ${f(l*.04)} 0 ${f(l*.07)}Q${f(-l*.2)} ${f(l*.02)} ${f(-l*.28)} ${f(-l*.36)}Z" fill="${p.steel}" stroke="${wax}" stroke-width=".9"/>`;
const sulur=s=>`<path d="M0 0c${f(7*s)} ${f(-15*s)} ${f(26*s)} ${f(-14*s)} ${f(27*s)} ${f(1*s)}c0 ${f(11*s)} ${f(-15*s)} ${f(11*s)} ${f(-15*s)} ${f(2*s)}c0 ${f(-5*s)} ${f(7*s)} ${f(-5*s)} ${f(7*s)} 0" fill="none" stroke="${wax}" stroke-width="1.35" stroke-linecap="round"/>`;
// Pucuk rebung: wide triangle, base on y=0, tip at -H
function pucuk(W,H,main,alt){const h=W/2;const tri=(k,y0,top)=>`M${f(-h*k)} ${f(-y0)}Q0 ${f(-y0+3)} ${f(h*k)} ${f(-y0)}Q${f(h*k*.52+2)} ${f(-(y0+top)/2)} 0 ${f(-top)}Q${f(-h*k*.52-2)} ${f(-(y0+top)/2)} ${f(-h*k)} ${f(-y0)}Z`;
 let s='';for(let i=1;i<13;i++){const t=i/13.4,x=h*(1-t)+1.5,y=H*t;for(const q of [-1,1])s+=`<circle cx="${f(q*x+off(.5))}" cy="${f(-y+off(.8))}" r="${f(jt(3.9-t*1.6,.12))}" fill="${alt}" stroke="${wax}" stroke-width=".8"/>`;}
 s+=`<path d="${tri(1,0,H)}" fill="${main}" stroke="${wax}" stroke-width="1.4"/>`+dots(tri(.86,6,H*.9),2,5)+`<path d="${tri(.74,11,H*.83)}" fill="${p.midnight}" stroke="${wax}" stroke-width=".9"/>`+`<path d="${tri(.66,14.5,H*.77)}" fill="none" stroke="${alt}" stroke-width="1.8"/>`;
 // fine dots inside
 for(let i=0;i<230;i++){const y=18+rnd()*H*.52,m=h*.6*(1-y/(H*.78)),x=off(m);const fy=H*.185;if(Math.hypot(x,y-fy)<W*.2||(y>H*.3&&Math.abs(x)<W*.145*(1.25-y/H)))continue;s+=dot(x,-y,jt(.95,.35));}
 for(const q of [-1,1]){s+=g(q*W*.07,-H*.1,q>0?8:172,daun(W*.25,W*.055,p.steel,q>0?.2:-.2));s+=g(q*W*.1,-H*.23,q>0?-38:218,daun(W*.17,W*.045,p.steel,q>0?.2:-.2));}
 // overlapping sheaths climbing to the tip
 for(let i=5;i>=0;i--){const y=H*(.3+i*.073),w=W*(.165-i*.02),t=H*.15,c=i%2?main:alt;s+=`<path d="M0 ${f(-y)}C${f(-w)} ${f(-y-t*.1)} ${f(-w*1.02)} ${f(-y-t*.62)} ${f(off(1))} ${f(-y-t)}C${f(w*1.02)} ${f(-y-t*.62)} ${f(w)} ${f(-y-t*.1)} 0 ${f(-y)}Z" fill="${c}" stroke="${wax}" stroke-width="1"/><path d="M0 ${f(-y-t*.1)}V${f(-y-t*.82)}M${f(-w*.32)} ${f(-y-t*.2)}Q${f(-w*.42)} ${f(-y-t*.5)} ${f(-w*.12)} ${f(-y-t*.76)}M${f(w*.32)} ${f(-y-t*.2)}Q${f(w*.42)} ${f(-y-t*.5)} ${f(w*.12)} ${f(-y-t*.76)}" stroke="${p.midnight}" stroke-opacity=".5" stroke-width=".8" fill="none"/>`;}
 s+=g(0,-H*.185,off(12),alamanda(W*.175,alt,main));
 return s+`<circle cy="${f(-H-4)}" r="4" fill="${alt}" stroke="${wax}" stroke-width="1"/>`+dot(0,-H-12,1.7)+dot(0,-H-18,1.2);}
// Sprig that fills the dark gap between two shoots
function anak(W,H,c,c2){return `<path d="M0 ${f(-H*.08)}Q${f(W*.03)} ${f(-H*.42)} 0 ${f(-H*.86)}" stroke="${p.silver}" stroke-width="1.8" fill="none"/>`+g(0,-H*.33,-62,daun(W*.2,W*.05,p.steel))+g(0,-H*.33,-118,daun(W*.2,W*.05,p.steel,-.2))+g(0,-H*.45,-38,daun(W*.25,W*.06,c2))+g(0,-H*.45,-142,daun(W*.25,W*.06,c2,-.2))+g(W*.13,-H*.72,-50,sulur(.55))+`<g transform="translate(${f(-W*.13)} ${f(-H*.72)}) scale(-1 1) rotate(-50)">${sulur(.55)}</g>`+g(0,-H*.84,0,kuntum(W*.17,c2))+g(0,-H*.68,off(10),kecil(W*.14,c,8));}
// Creeping vine, seamless every L
function menjalar(L,H,flip=0){const m=H/2,A=H*.3,y=x=>{const t=2*Math.PI*x/L;return m-A*Math.sin(t)-H*.022*Math.sin(3*t+.7)-H*.012*Math.sin(5*t);},ang=x=>Math.atan((y(x+1)-y(x-1))/2)*180/Math.PI;
 let d='';for(let i=0;i<=48;i++){const x=L*i/48;d+=(i?'L':'M')+f(x)+' '+f(y(x));}
 let s=`<path d="${d}" fill="none" stroke="${p.midnight}" stroke-width="5.5"/><path d="${d}" fill="none" stroke="${p.silver}" stroke-width="2.8"/>`;
 // small leaves all along the stem, both sides
 for(let i=0;i<13;i++){const x=L*(i+.3)/13+off(L*.008),c=[p.steel,p.a,p.steel,p.b][i%4],up=i%2?1:-1;s+=g(x,y(x),ang(x)+up*jt(56,.2),daun(jt(H*.19,.12),H*.045,c,up*-.25));}
 const R=H*.23;const half=(x0,q,c1,c2)=>{const cx=x0+L*.25,cy=m+q*H*.1;let o='';
  o+=`<path d="M${f(cx-L*.12)} ${f(y(cx-L*.12))}Q${f(cx-L*.09)} ${f(cy)} ${f(cx)} ${f(cy)}" fill="none" stroke="${p.silver}" stroke-width="2.1"/>`;
  for(const [a,l,w,c] of [[152,.4,.085,p.steel],[25,.4,.09,p.steel],[122,.2,.06,c2],[58,.2,.06,c2],[180,.33,.065,p.steel],[-4,.33,.065,p.steel]]){const t=q*a*Math.PI/180;o+=g(cx+Math.cos(t)*R*.62,cy+Math.sin(t)*R*.62,q*a+off(5),daun(l*H,w*H,c,q*.2));}
  o+=g(cx,cy,off(30),alamanda(R,c1,c2));
  const sx=x0+L*.475,sy=m+q*H*.24;o+=`<path d="M${f(sx-L*.045)} ${f(y(sx-L*.045))}Q${f(sx-L*.03)} ${f(sy)} ${f(sx)} ${f(sy)}" fill="none" stroke="${p.silver}" stroke-width="1.7"/>`+g(sx+R*.35,sy,q>0?40:-40,daun(H*.2,H*.05,p.steel))+g(sx,sy,off(20),kecil(H*.115,wax,7));
  const kx=x0+L*.045;o+=g(kx,y(kx),q>0?200:-20,kuntum(H*.21,c2));
  const tx=x0+L*.36;o+=`<g transform="translate(${f(tx)} ${f(y(tx))}) rotate(${f(ang(tx))}) scale(1 ${q})">${sulur(H/140)}</g>`;
  const ux=x0+L*.13;o+=`<g transform="translate(${f(ux)} ${f(y(ux))}) rotate(${f(ang(ux))}) scale(-1 ${q})">${sulur(H/190)}</g>`;return o;};
 return s+half(0,1,p.b,p.a)+half(L/2,-1,p.a,p.b);}
// Body sprig and the circles it occupies (in units of r)
const OCC=[[0,0,1.08],[.7,1.6,.6],[-.45,1.8,.6],[.5,2.6,.38],[-1.5,.45,.4],[-2.3,.05,.45],[-1,1,.45],[1.3,-.95,.5],[1.45,.35,.5],[-.95,-1.1,.45]];
const tangkai=(r,c1,c2)=>`<path d="M0 0C${f(r*.5)} ${f(r*1.1)} ${f(-r*.2)} ${f(r*1.7)} ${f(r*.5)} ${f(r*2.35)}M0 0C${f(-r*1.1)} ${f(r*.2)} ${f(-r*1.5)} ${f(r*.95)} ${f(-r*2)} ${f(r*.5)}" fill="none" stroke="${p.silver}" stroke-width="2" stroke-linecap="round"/>`+g(r*.12,r*1.2,30+off(6),daun(r*1.2,r*.3,p.steel))+g(r*.16,r*1.6,160+off(6),daun(r*1.15,r*.28,c2,-.25))+g(r*.2,r*1.95,18,daun(r*.65,r*.17,c1))+g(-r*2,r*.5,-62,kuntum(r*.8,c2))+g(-r*1.2,r*.45,70,daun(r*.6,r*.17,p.steel))+g(-r*.7,r*.4,122,daun(r*.95,r*.24,p.steel,-.25))+g(r*.65,-r*.55,-38,daun(r*1.1,r*.28,p.steel))+g(-r*.6,-r*.7,-125,daun(r*.75,r*.2,c2,-.25))+g(r*.5,r*2.35,150,kuntum(r*.6,c1))+g(r*.85,r*.3,8,sulur(r/34))+g(0,0,off(20),alamanda(r,c1,c2));
// Filler: small leaves, buds, flowers and dots packed into whatever space is left
function isiruang(w,h,occ,u=1,step=1){let s='';const free=(x,y,r)=>occ.every(o=>(o[0]-x)**2+(o[1]-y)**2>(o[2]+r)**2);
 const cols=[p.steel,p.a,p.b,p.steel];const put=(n,r,draw)=>{for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h;if(free(x,y,r)){occ.push([x,y,r]);s+=draw(x,y,i);}}};
 const N=w*h/(u*u)/500;
 put(N*4,14*u,(x,y,i)=>`<use href="#f${i%6}" transform="translate(${f(x)} ${f(y)}) rotate(${f(rnd()*360)})"/>`);
 put(N*5,8*u,(x,y,i)=>`<use href="#f${6+i%3}" transform="translate(${f(x)} ${f(y)}) rotate(${f(rnd()*360)})"/>`);
 let c='';const pts=(n,r0,gap)=>{for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h;if(free(x,y,gap*u)){const r=jt(r0*u,.3);occ.push([x,y,gap*u]);c+=`M${f(x)} ${f(y)}h0`;}}};
 pts(N*30*step,1.3,2.9);return s+`<path d="${c}" stroke="${wax}" stroke-width="${f(2.5*u)}" stroke-linecap="round" stroke-opacity=".9"/>`;}
const pengisi=u=>{const lp=(c,c2)=>g(-11*u,2*u,-14,daun(23*u,5.4*u,c))+g(-3*u,2*u,42,daun(13*u,3.6*u,c2));
 return [lp(p.steel,p.a),lp(p.a,p.steel),kecil(12.5*u,p.b),lp(p.b,p.steel),kecil(12*u,p.mist,8),kecil(12*u,p.a),g(-7*u,0,0,daun(15*u,4*u,p.steel)),g(0,7*u,0,kuntum(14*u,p.b)),kecil(7*u,p.mist,6)].map((c,i)=>`<g id="f${i}">${c}</g>`).join('');};
const svg=(w,h,c,t)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${t}"><title>${t}</title>${c}</svg>`;
function occupy(occ,x,y,r,deg){const t=deg*Math.PI/180;for(const [a,b,c] of OCC)occ.push([x+(a*Math.cos(t)-b*Math.sin(t))*r,y+(a*Math.sin(t)+b*Math.cos(t))*r,c*r]);}
function kain({W=1800,H=1120,N=7,V=3,BR=7}={}){const T=90,TL=W/6,IH=H-2*T,KW=570,B=90,BW=(W-KW-2*B)/2,tw=IH/N,PH=252;seed=21;
 let defs=pengisi(1);const D=(id,c)=>{defs+=`<g id="${id}">${c}</g>`;};
 D('mv',menjalar(IH/V,B));D('mh',menjalar(TL,T));
 D('pa',pucuk(tw,PH,p.a,p.b));D('pb',pucuk(tw,PH,p.b,p.a));D('an',anak(tw,PH,p.mist,p.a));D('ao',anak(tw,PH,p.mist,p.b));
 for(let i=0;i<4;i++)D('t'+i,tangkai(30,i%2?p.a:p.b,i%2?p.b:p.a));D('kc',kecil(13,p.b,8));
 defs+=`<clipPath id="cb"><rect width="${BW}" height="${IH}"/></clipPath><clipPath id="ck"><rect width="${KW}" height="${IH}"/></clipPath>`;
 let body='';const occ=[],cx=BW/4,cy=IH/BR;for(let q=-1;q<=4;q++)for(let r=-1;r<=BR;r++){const x=(q+.5)*cx+8+off(5),y=(r+.4)*cy+(q&1?cy/2:0)-14+off(6),deg=((q+r)&1?-13:13)+off(6);occupy(occ,x,y,30,deg);body+=`<use href="#t${((q&1)?1:0)+((r&1)?2:0)}" transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)})"/>`;}
 body=`<rect width="${BW}" height="${IH}" fill="${p.deep}"/>`+isiruang(BW,IH,occ)+body;defs+=`<g id="bd" clip-path="url(#cb)">${body}</g>`;
 const strip=(w,h,id)=>{const o=[];let c='';for(let i=0;i<w*h/16;i++){const x=rnd()*w,y=rnd()*h;if(o.every(z=>(z[0]-x)**2+(z[1]-y)**2>62)){o.push([x,y]);c+=`M${f(x)} ${f(y)}h0`;}}return `<path id="${id}" d="${c}" stroke="${wax}" stroke-width="1.9" stroke-linecap="round" stroke-opacity=".6"/>`;};
 defs+=strip(TL,T,'dh')+strip(B,IH/V,'dv')+strip(KW,tw*1,'dk').replace('.6"','.5"');
 let c=`<defs>${defs}</defs><rect width="${W}" height="${H}" fill="${p.midnight}"/><g id="badan"><use href="#bd" x="0" y="${T}"/><use href="#bd" x="${W-BW}" y="${T}"/></g><g id="sempadan">`;
 const garis=d=>`<path d="${d}" stroke="${p.b}" stroke-width="5"/>`+dots(d,2.2,6.5,p.midnight);
 for(const x of [BW,W-BW-B]){c+=`<rect x="${x}" y="${T}" width="${B}" height="${IH}" fill="${p.dusk}"/>`;for(let i=0;i<V;i++)c+=`<use href="#dv" x="${x}" y="${f(T+i*IH/V)}"/>`;for(let i=0;i<V;i++)c+=`<use href="#mv" transform="translate(${x+B} ${f(T+i*IH/V)}) rotate(90)"/>`;c+=garis(`M${x+3} ${T}V${H-T}`)+garis(`M${x+B-3} ${T}V${H-T}`);}
 let k=`<rect width="${KW}" height="${IH}" fill="${p.midnight}"/>`;for(let i=0;i<N;i++)k+=`<use href="#dk" y="${f(i*tw)}"/>`;
 for(let i=0;i<=N;i++)for(const [x,r] of [[0,90],[KW,-90]])k+=`<use href="#${i%2?'an':'ao'}" transform="translate(${x} ${f(i*tw)}) rotate(${r})"/>`;
 for(let i=0;i<N;i++)for(const [x,r] of [[0,90],[KW,-90]])k+=`<use href="#${i%2?'pb':'pa'}" transform="translate(${x} ${f((i+.5)*tw)}) rotate(${r})"/>`;
 for(let i=0;i<=N;i++)k+=`<use href="#kc" transform="translate(${KW/2} ${f(i*tw)})"/>`;
 c+=`</g><g id="kepala" transform="translate(${BW+B} ${T})" clip-path="url(#ck)">${k}</g><g id="tepi">`;
 for(const y of [0,H-T]){c+=`<rect y="${y}" width="${W}" height="${T}" fill="${p.dusk}"/>`;for(let i=0;i<6;i++)c+=`<use href="#dh" x="${f(i*TL)}" y="${y}"/>`;for(let i=0;i<6;i++)c+=`<use href="#mh" x="${f(i*TL)}" y="${y}"/>`;c+=garis(`M0 ${y+3}H${W}`)+garis(`M0 ${y+T-3}H${W}`);}
 return svg(W,H,c+'</g>','Kain pilihan A: merah dan emas');}
const w=(n,s)=>{fs.writeFileSync(OUT+n,s);console.log(n,(s.length/1024).toFixed(0)+'KB',(require('zlib').gzipSync(s).length/1024).toFixed(0)+'KB gz');};
const R=(w,h,c)=>`<rect width="${w}" height="${h}" fill="${c}"/>`;
const taburan=(W,H,k=150)=>{let c='';const o=[];for(let i=0;i<W*H/60;i++){const x=rnd()*W,y=rnd()*H;if(o.every(z=>(z[0]-x)**2+(z[1]-y)**2>k)){o.push([x,y]);c+=`M${f(x)} ${f(y)}h0`;}}return `<path d="${c}" stroke="${wax}" stroke-width="2.6" stroke-linecap="round" stroke-opacity=".6"/>`;};
seed=5;{let s=R(600,420,p.midnight)+taburan(600,400);for(let i=0;i<=3;i++)s+=g(i*200,400,0,anak(200,350,p.mist,i%2?p.a:p.b));for(let i=0;i<3;i++)s+=g(100+i*200,400,0,pucuk(200,350,i%2?p.b:p.a,i%2?p.a:p.b));w('1-pucuk-rebung.svg',svg(600,420,s+`<rect y="400" width="600" height="20" fill="${p.b}"/>`+dots('M4 410H600',5,13,p.midnight),'Motif pucuk rebung'));}
seed=9;{const occ=[];let b='';for(const [x,y,r,d,c1,c2] of [[185,95,58,8,p.b,p.a],[455,130,56,-12,p.a,p.b],[60,330,52,-14,p.a,p.b],[335,355,54,12,p.b,p.a],[590,385,50,10,p.b,p.a]]){occupy(occ,x,y,r,d);b+=g(x,y,d,tangkai(r,c1,c2));}
 w('2-bunga-badan.svg',svg(600,420,`<defs>${pengisi(1.7)}</defs>`+R(600,420,p.deep)+isiruang(600,420,occ,1.7)+b,'Bunga badan dengan isian'));}
seed=13;{const v=menjalar(600,200);w('3-bunga-menjalar.svg',svg(1200,210,R(1200,210,p.dusk)+taburan(1200,210,130)+g(0,5,0,v)+g(600,5,0,v),'Motif bunga menjalar'));}
w('kain-A-merah-emas.svg',kain());
// Kain untuk animasi: 3 x 2 cebisan bernisbah 4:5; lajur tengah tepat pada kepala kain
w('kain-animasi.svg',kain({W:1710,H:1425,N:9,V:4,BR:9}));
