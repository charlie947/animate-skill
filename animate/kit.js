// kit.js: the hand-made drawing kit for /animate (from the ANIMATE reel build, 08/12/2026).
// Paste this whole file at the top of scene.html's <script>, after <canvas id="c" width="1080" height="1920">.
// It gives you: g (the 2D context), easing (E, IO, P, L), paper textures (GRAIN, WASH, WASH2),
// and the drawing tools: shape(), ell(), paint(), ink(), line(), paper(), cam(), bg(), rectP(),
// plus cached()/blit() to draw a still shape once and reuse it every frame (much faster renders).
const W=1080,H=1920;
const cv=document.getElementById('c');let g=cv.getContext('2d');
const CACHE={};function cached(key,w,h,ox,oy,fn){let c=CACHE[key];if(!c){c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);x.translate(ox,oy);const keep=g;g=x;fn();g=keep;CACHE[key]=c}return c}
function blit(c,x,y,ox,oy){g.drawImage(c,x-ox,y-oy,c.width/2,c.height/2)}
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),E=x=>{x=cl(x);return 1-Math.pow(1-x,3)},IO=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},L=(a,b,k)=>a+(b-a)*k;
let rs=7;const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
function noiseCanvas(w,h,scales,seed){rs=seed;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,w,h);
 for(const [s,a] of scales){const gw=Math.ceil(w/s)+2,gh=Math.ceil(h/s)+2,t=document.createElement('canvas');t.width=gw;t.height=gh;const tx=t.getContext('2d'),id=tx.createImageData(gw,gh);
  for(let i=0;i<gw*gh;i++){const v=rnd()*255;id.data[i*4]=id.data[i*4+1]=id.data[i*4+2]=v;id.data[i*4+3]=255}tx.putImageData(id,0,0);
  x.globalAlpha=a;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(t,0,0,gw*s,gh*s)}x.globalAlpha=1;return c}
const GRAIN=noiseCanvas(W,H,[[2,.5],[5,.3]],11),WASH=noiseCanvas(W,H,[[120,.6],[40,.4],[12,.25]],23),WASH2=noiseCanvas(W,H,[[70,.6],[22,.35]],41);

// ---------- hand-made drawing kit: wobbly edges, lines that thicken and thin, blotchy fills, soft shadows, no two copies alike
function R1(s){s=Math.sin(s*127.1+311.7)*43758.5453;return s-Math.floor(s)}
function n1(x,s){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return L(R1(i+s*57.3),R1(i+1+s*57.3),u)*2-1}
function hexa(c,a){const n=parseInt(c.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`}
function cr(pts,closed){const out=[],n=pts.length,lim=closed?n:n-1;for(let i=0;i<lim;i++){const p1=pts[i],p2=pts[(i+1)%n];const p0=closed||i>0?pts[(i-1+n)%n]:p1,p3=closed||i+2<n?pts[(i+2)%n]:p2;for(let s=0;s<12;s++){const t=s/12,t2=t*t,t3=t2*t;out.push([0,1].map(k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)))}}if(!closed)out.push(pts[n-1]);return out}
function wob(pts,seed,amp,closed=true){const n=pts.length;return pts.map((p,i)=>{const q=pts[closed?(i+1)%n:Math.min(n-1,i+1)],pr=pts[closed?(i-1+n)%n:Math.max(0,i-1)];const nx=-(q[1]-pr[1]),ny=q[0]-pr[0],m=Math.hypot(nx,ny)||1;const d=n1(i*.13,seed)*amp+n1(i*.55,seed+9)*amp*.35;return [p[0]+nx/m*d,p[1]+ny/m*d]})}
function shape(pts,seed,amp=3){return wob(cr(pts,true),seed,amp)}
function ell(cx,cy,rx,ry,seed,irr=.06,n=14,rot=0){const p=[];for(let i=0;i<n;i++){const a=i/n*6.283;const r=1+irr*n1(i*.9,seed);const x=Math.cos(a)*rx*r,y=Math.sin(a)*ry*r;p.push([cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot)])}return p}
function pathOf(pts,closed=true){const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));if(closed)p.closePath();return p}
function bounds(pts){let a=1e9,b=1e9,c=-1e9,d=-1e9;pts.forEach(([x,y])=>{a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)});return [a,b,c,d]}
function paint(pts,base,seed,o={}){const P=pathOf(pts);
 if(o.shadow){g.save();g.shadowColor=o.shadow;g.shadowBlur=o.sb||28;g.shadowOffsetX=o.sx||10;g.shadowOffsetY=o.sy||16;g.fillStyle=base;g.fill(P);g.restore()}
 g.fillStyle=base;g.fill(P);g.save();g.clip(P);const bb=bounds(pts),sz=Math.max(bb[2]-bb[0],bb[3]-bb[1]);
 if(o.grad){const gg=g.createLinearGradient(bb[0],bb[1],o.grad[2]?bb[2]:bb[0],bb[3]);gg.addColorStop(0,hexa(o.grad[0],.55));gg.addColorStop(1,hexa(o.grad[1],.55));g.fillStyle=gg;g.fillRect(bb[0],bb[1],bb[2]-bb[0],bb[3]-bb[1])}
 for(let i=0;i<(o.blots??10);i++){const x=L(bb[0],bb[2],R1(seed+i*3.1)),y=L(bb[1],bb[3],R1(seed+i*7.7)),r=L(.15,.5,R1(seed+i*1.3))*sz;const c=(i%2?o.light:o.dark)||base;const rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,hexa(c,o.ba??.42));rg.addColorStop(1,hexa(c,0));g.fillStyle=rg;g.fillRect(bb[0]-60,bb[1]-60,sz+160,sz+160)}
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';g.globalAlpha=o.wash??.14;g.drawImage(WASH2,0,0,g.canvas.width,g.canvas.height);g.globalAlpha=.1;g.drawImage(GRAIN,0,0,g.canvas.width,g.canvas.height);g.restore();
 if(o.pool!==0){g.lineWidth=o.pool||12;g.strokeStyle=hexa(o.dark||base,.4);g.filter='blur(5px)';g.stroke(P);g.filter='none'}
 if(o.rim){g.lineWidth=o.rimw||14;g.strokeStyle=hexa(o.rim,.5);g.filter='blur(6px)';g.save();g.translate(o.rx||-6,o.ry||-6);g.stroke(P);g.restore();g.filter='none'}
 g.restore();if(o.line)ink(pts,o.line,o.lw||3,seed,true);return P}
function ink(pts,col,w,seed,closed=false){const n=pts.length,A=[],B=[];for(let i=0;i<n;i++){const p=pts[i],q=pts[Math.min(n-1,i+1)],pr=pts[Math.max(0,i-1)];const tx=q[0]-pr[0],ty=q[1]-pr[1],m=Math.hypot(tx,ty)||1;const ww=w*(.45+.55*(n1(i*.07,seed+3)+1)/2*1.6)*(closed?1:Math.min(1,(i+1)/7,(n-i)/7));A.push([p[0]-ty/m*ww/2,p[1]+tx/m*ww/2]);B.push([p[0]+ty/m*ww/2,p[1]-tx/m*ww/2])}const p=new Path2D();A.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));for(let i=n-1;i>=0;i--)p.lineTo(B[i][0],B[i][1]);p.closePath();g.fillStyle=col;g.fill(p)}
function line(pts,col,w,seed,amp=1.5){ink(wob(cr(pts,false),seed,amp,false),col,w,seed,false)}
function paper(){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.09;g.drawImage(GRAIN,0,0);g.globalAlpha=.05;g.drawImage(WASH,0,0);g.restore()}
function cam(t,fx,fy,z0){const pk=IO(P(t,.4,4.4)),cz=L(z0,1,pk)*L(1,1.035,P(t,5,10));g.translate(540,960);g.scale(cz,cz);g.translate(-L(fx,540,pk),-L(fy,960,pk))}
function bg(c0,c1,c2,seed){paint([[-60,-60],[1140,-60],[1140,1980],[-60,1980]],c1,seed,{grad:[c0,c2],light:c0,dark:c2,blots:16,ba:.3,pool:0,wash:.1})}
function rectP(x0,y0,x1,y1){const p=[];const st=60;for(let x=x0;x<x1;x+=st)p.push([x,y0]);for(let y=y0;y<y1;y+=st)p.push([x1,y]);for(let x=x1;x>x0;x-=st)p.push([x,y1]);for(let y=y1;y>y0;y-=st)p.push([x0,y]);return p}
