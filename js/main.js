/* City Score — app script */
{
const $=id=>document.getElementById(id);
const NS='http://www.w3.org/2000/svg';
const mod=(a,n)=>((a%n)+n)%n;
/* ---------- pitch ---------- */
const NOTES=[];for(const o of [3,4,5])for(const n of 'CDEFGAB')NOTES.push(n+o);
const OFF={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const freq=l=>{const nm=NOTES[l],m=12*(+nm[1]+1)+OFF[nm[0]];return 440*2**((m-69)/12)};
const RW=992,RH=336,X0=88,LH=16,ly=l=>RH-(l+1)*LH,lc=l=>ly(l)+LH/2;
const KC={R:'#ff9881',G:'#7fe3d2',Y:'#ffe18a',X:'#8adcf2',rCoral:'#34d46e',rMint:'#cff3c4',rCream:'#bdecc6',rSky:'#8adcf2',rDeep:'#1fa650',lime:'#d9f29e',bar:'#ffb74a',dot:'#ffb74a'};
/* ---------- parts ---------- */
const D=t=>1-Math.cos(2*Math.PI*(t-45)/540);
const lof=H=>(H-1.6)/74.6*20;
const Hb=th=>20*Math.tan(th*Math.PI/180)+1.6;
const P=[
{id:'traffic',n:'01',ko:'신호등',en:'Traffic Signal',fx:'S(t)',sw:'#e2735a',dom:[0,600],dur:30,inst:'tri',
 axis:'x축 = 시간 t (s) · 0 – 600',ticks:[0,120,240,360,480,600],tl:v=>v,
 desc:'120초 주기로 바뀌는 신호를 계단 함수로 읽습니다. 적·녹·황 세 상태가 세 개의 음높이가 됩니다.',
 formula:'S(t) = { 0   0 ≤ r < 70     적신호\n         1   70 ≤ r < 115   녹신호\n         2   115 ≤ r < 120  황신호\n\nr = t mod 120',
 map:[['x','시간 t → 재생 위치'],['y','S = 0 → C4 · 1 → E4 · 2 → G4'],['길이','신호 지속 시간 = 음 길이']],
 notes:()=>{const a=[];for(let c=0;c<5;c++){const b=c*120;a.push({a:b,b:b+70,L:[7],k:'R',s:'bar'},{a:b+70,b:b+115,L:[9],k:'G',s:'bar'},{a:b+115,b:b+120,L:[11],k:'Y',s:'bar'})}return a}},
{id:'bus',n:'02',ko:'버스 7016',en:'Bus 7016',fx:'D(t)',sw:'#8fd9f2',dom:[0,600],dur:30,inst:'sine',
 axis:'x축 = 시간 t (s) · 0 – 600',ticks:[0,120,240,360,480,600],tl:v=>v,
 desc:'정류장까지 남은 거리를 코사인 곡선으로 그렸습니다. 버스가 멀어질수록 음이 높아지고, 도착하면 바닥음으로 내려옵니다.',
 formula:'D(t) = 1 − cos( 2π(t − 45) / 540 )\n\n배차 9 min (7016번, 가정)\n바닥 D = 0  →  버스 도착',
 map:[['x','시간 t → 재생 위치'],['y','D 0 – 2 → E3 – E5 (반음 스냅)'],['점','도착 순간 = 악센트']],
 notes:()=>{const a=[];for(let t=0;t<600;t+=20)a.push({a:t+.6,b:t+19.4,L:[Math.round(2+D(t+10)/2*14)],k:'X',s:'bar',h:8});for(const t of [45,585])a.push({a:t,b:t,L:[2],k:'rSky',s:'dot',r:7});return a}},
{id:'footsteps',n:'03',ko:'발걸음',en:'Footsteps',fx:'t(p,n)',sw:'#bdecc6',dom:[308,320],dur:12,inst:'step',
 axis:'x축 = 시간 t (s) · 308 – 320 확대 마디',ticks:[308,310,312,314,316,318,320],tl:v=>v+'s',
 desc:'녹신호가 켜지는 310초부터 세 사람이 서로 다른 보폭과 빠르기로 건넙니다. 걸음 하나가 음표 하나입니다.',
 formula:'t(p, n) = t(p, 0) + n · T(p)\nT(p) = 1 / f(p),   v(p) = L(p) · f(p)\n\nA 0.55 m·1.5/s   B 0.70 m·1.8/s   C 0.80 m·2.2/s',
 map:[['x','걸음 시각 → 재생 위치'],['y','A → C5 · B → A4 · C → E4'],['간격','걸음 주기 T(p) = 리듬']],
 notes:()=>{const a=[];[[14,1/1.5,'rCoral'],[12,1/1.8,'rMint'],[9,1/2.2,'rCream']].forEach(([l,T,k],i)=>{for(let t=310+i*.18;t<=320;t+=T)a.push({a:t,b:t,L:[l],k,s:'dot',r:10})});return a}},
{id:'student',n:'04',ko:'학생',en:'Student',fx:'W(d)',sw:'#8cf099',dom:[0,7],dur:14,inst:'bell',
 axis:'x축 = 요일 d · 월 – 일',ticks:[0,1,2,3,4,5,6],tl:v=>'월화수목금토일'[v],tickMid:true,
 desc:'월요일부터 금요일까지 반복되는 등교를 도돌이표처럼 읽고, 주말은 쉼표로 둡니다.',
 formula:'W(d) = { 1   d mod 7 < 5   등교\n         0   d mod 7 ≥ 5   쉼\n\n월 – 금 × 5,  토 · 일 쉼',
 map:[['x','요일 d → 마디'],['y','등교 → G4 · 하교 → E4'],['쉼','W = 0 → 쉼표 (무음)']],
 notes:()=>{const a=[];for(let d=0;d<5;d++)a.push({a:d+.27,b:d+.42,L:[11],k:'lime',s:'dot',r:11},{a:d+.72,b:d+.86,L:[9],k:'lime',s:'dot',r:11});return a}},
{id:'tactile',n:'05',ko:'점자블록',en:'Tactile Block',fx:'T(x)',sw:'#ffb74a',dom:[0,40],dur:16,inst:'block',
 axis:'x축 = 거리 x (m) · 0 – 40',ticks:[0,5,10,15,20,25,30,35,40],tl:v=>v,
 desc:'점자블록의 선형 블록은 길게 이어지는 음으로, 점형 블록은 멈춤·주의를 알리는 짧은 스타카토 화음으로 바꿨습니다.',
 formula:'T(n) = { L   선형 블록   (진행)\n         D   점형 블록   (멈춤 · 주의)\n\nx(n) = 0.3 n',
 map:[['x','거리 x → 재생 위치'],['선형 L','D4 지속음 (블록 1장 = 박)'],['점형 D','A4·B4·C5 스타카토 3×3']],
 notes:()=>{const a=[];for(const s of [0,30])for(let c=0;c<4;c++){const x=s+c*2.54;a.push({a:x,b:x+2.42,L:[8],k:'bar',s:'tcol'})}for(const x of [11.7,26.5])a.push({a:x,b:x+1.7,L:[12,13,14],k:'dot',s:'tdots'});return a}},
{id:'crosswalk',n:'06',ko:'횡단보도',en:'Crosswalk',fx:'Z(x)',sw:'#7be5d9',dom:[0,40],dur:16,inst:'chord',
 axis:'x축 = 거리 x (m) · 0 – 40',ticks:[0,5,10,15,20,25,30,35,40],tl:v=>v,
 desc:'0.8m마다 반복되는 흰 줄무늬를 사각파로 읽습니다. 줄무늬 위는 소리, 줄무늬 사이는 쉼입니다.',
 formula:'Z(x) = { 1   x mod 0.8 < 0.45\n         0   otherwise\n\n줄무늬 0.45 m / 주기 0.8 m\n횡단 18 m ÷ 1.2 m/s = 15 s',
 map:[['x','거리 x → 재생 위치'],['Z = 1','A4 · B4 · C5 · D5 동시에 (4음 화음)'],['Z = 0','쉼 (아스팔트)']],
 notes:()=>{const a=[];for(let k=0;k<23;k++){const x=11.2+.8*k;a.push({a:x,b:x+.45,L:[12,13,14,15],k:'X',s:'stripe'})}return a}},
{id:'building',n:'07',ko:'건물',en:'Building',fx:'H(θ)',sw:'#f8ce52',dom:[0,75],dur:15,inst:'glass',
 axis:'x축 = 올려다본 각도 θ (°) · 0 – 75',ticks:[0,15,30,45,60,75],tl:v=>v+'°',
 desc:'20m 떨어져 건물을 올려다보는 각도로 높이를 계산합니다. 탄젠트 곡선을 따라 음이 가파르게 올라갑니다.',
 formula:'H(θ) = 20 · tan θ + 1.6\n\nd = 20 m (건물까지 거리)\nh = 1.6 m (눈높이)',
 map:[['x','각도 θ → 재생 위치'],['y','H 1.6 – 76 m → C3 – B5'],['점','5° 마다 한 음']],
 notes:()=>{const a=[];for(let th=5;th<=75;th+=5){const f=lof(Hb(th));a.push({a:th,b:th,L:[Math.min(20,Math.round(f))],k:'rDeep',s:'dot',r:6.5,cy:lc(0)-f*LH})}return a}},
];
P.forEach((p,i)=>{p.i=i;p.N=p.notes()});
const byId=Object.fromEntries(P.map(p=>[p.id,p]));
/* ---------- svg helpers ---------- */
const el=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
const FILL={R:['url(#gR)','url(#fR)'],G:['url(#gG)','url(#fG)'],Y:['url(#gY)','url(#fY)'],X:['url(#gX)','url(#fX)'],rCoral:['url(#rCoral)','url(#fRing)'],rCream:['url(#rCream)','url(#fRing)'],rSky:['url(#rSky)','url(#fRing)'],rDeep:['url(#rDeep)','url(#fRing)'],rMint:['url(#rMint)','url(#fMint)'],lime:['url(#gLime)','url(#fLime)']};
function drawNote(g,n,X){
 const [f,fl]=FILL[n.k]||[];
 if(n.s==='bar'){const h=n.h||10,l=n.L[0];g.append(el('rect',{x:X(n.a),y:ly(l)+(LH-h)/2,width:Math.max(1,X(n.b)-X(n.a)),height:h,rx:3,fill:f,filter:fl}))}
 else if(n.s==='dot'){const cy=n.cy!=null?n.cy:lc(n.L[0]);g.append(el('circle',{cx:X(n.a),cy,r:n.r,fill:f,filter:fl}))}
 else if(n.s==='stripe'){const y=ly(15);g.append(el('rect',{x:X(n.a),y,width:X(n.b)-X(n.a),height:ly(12)+LH-y,fill:f,filter:fl}))}
 else if(n.s==='tcol'){for(const y of [162,176,190,204])g.append(el('rect',{x:X(n.a),y,width:X(n.b)-X(n.a),height:11,rx:2,fill:'url(#gBar)',stroke:'rgba(217,138,18,.35)'}))}
 else if(n.s==='tdots'){for(let i=0;i<3;i++)for(const y of [99.5,120.5,141.5])g.append(el('circle',{cx:X(n.a)+6.5+i*21,cy:y,r:6.5,fill:'url(#gDot)'}))}
}
function curve(g,pts){const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');g.append(el('path',{d,stroke:'url(#gCurve)','stroke-width':7,fill:'none',opacity:.75,filter:'url(#fBlur)','stroke-linecap':'round'}));g.append(el('path',{d,stroke:'url(#gCurve)','stroke-width':2.2,fill:'none','stroke-linecap':'round'}))}
function txt(g,x,y,s,o={}){const t=el('text',Object.assign({x,y,fill:'#9b9b9b','font-size':10,'font-family':'Gothic A1'},o));t.textContent=s;g.append(t);return t}
function extras(g,p,X,labels){
 if(p.id==='bus'){const pts=[];for(let t=0;t<=600;t+=5)pts.push([X(t),lc(0)-(2+D(t)/2*14)*LH]);curve(g,pts)}
 if(p.id==='building'){const pts=[];for(let th=0;th<=75;th+=1)pts.push([X(th),lc(0)-lof(Hb(th))*LH]);curve(g,pts);for(const n of p.N)g.append(el('rect',{x:X(n.a)-.5,y:n.cy,width:1,height:RH-n.cy,fill:'rgba(138,220,242,.4)'}))}
 if(p.id==='footsteps'){g.append(el('rect',{x:X(308),y:6,width:X(310)-X(308),height:5,rx:2,fill:'url(#gR)',filter:'url(#fR)'}));g.append(el('rect',{x:X(310),y:6,width:X(320)-X(310),height:5,rx:2,fill:'url(#gG)',filter:'url(#fG)'}));g.append(el('rect',{x:X(310),y:0,width:1,height:RH,fill:'rgba(255,255,255,.35)'}));
  if(labels){txt(g,X(310)+6,26,'녹신호 → 출발');[[14,'A'],[12,'B'],[9,'C']].forEach(([l,s])=>{g.append(el('rect',{x:X(308.5),y:ly(l)+5,width:26,height:6,rx:1,fill:'#34d46e'}));txt(g,X(308.5)+32,lc(l)+4,s,{'font-family':'Archivo'})})}}
 if(p.id==='student'){for(const d of [5,6]){g.append(el('rect',{x:X(d+.5)-12,y:ly(4)+4,width:24,height:7,rx:1,fill:'#e2735a'}));if(labels)txt(g,X(d+.5)-5,ly(2)+10,'쉼')}if(labels)txt(g,X(4.2),ly(14)+10,':‖  월 – 금 반복',{'font-family':'Geist Mono'})}
 if(p.id==='tactile'){g.append(el('rect',{x:X(11.2)+30,y:20,width:X(29.2)-X(11.2)-36,height:RH-40,rx:8,fill:'rgba(255,183,74,.05)'}));if(labels)txt(g,X(20.2)-50,ly(4)+10,'횡단보도 구간 — 쉼')}
 if(p.id==='crosswalk'&&labels){for(const [a,b] of [[0,11.2],[29.2,40]])txt(g,(X(a)+X(b))/2-22,lc(8)+4,'쉼 · 보도')}
}
function keyboard(svg){const g=el('g',{});const keys={};
 for(let i=0;i<21;i++){const r=el('rect',{x:0,y:ly(i),width:72,height:LH-1,fill:'#f4f4f2',stroke:'#d0d0cc','stroke-width':1});g.append(r);keys[i]=r;if(NOTES[i][0]==='C')txt(g,50,ly(i)+11,NOTES[i],{'font-family':'Archivo','font-size':8,fill:'#8a8a8a'})}
 for(let i=0;i<21;i++){const n=NOTES[i][0];if(n!=='E'&&n!=='B'&&i<20)g.append(el('rect',{x:0,y:ly(i)-5,width:42,height:10,rx:2,fill:'#2a2a2a'}))}
 svg.append(g);return keys}
function buildRoll(svg,parts,opts){
 svg.replaceChildren();
 svg.append(el('rect',{x:X0,y:0,width:RW,height:RH,rx:6,fill:'#1e1e1e'}));
 const grid=el('g',{});for(let l=0;l<21;l++)grid.append(el('rect',{x:X0,y:ly(l)+LH-1,width:RW,height:1,fill:'rgba(255,255,255,.06)'}));svg.append(grid);
 const single=parts.length===1,p0=parts[0];
 if(single){p0.ticks.forEach((v,i)=>{const x=X0+(p0.tickMid?i/7*RW:(v-p0.dom[0])/(p0.dom[1]-p0.dom[0])*RW);grid.append(el('rect',{x:Math.min(X0+RW-1,x),y:0,width:1,height:RH,fill:'rgba(255,255,255,.1)'}));txt(svg,Math.min(X0+RW-22,x+(p0.tickMid?RW/14-4:3)),RH+16,String(p0.tl(v)),{'font-family':'Archivo','font-size':9})})}
 else{for(let i=0;i<=8;i++){const x=X0+i/8*RW;grid.append(el('rect',{x:Math.min(X0+RW-1,x),y:0,width:1,height:RH,fill:'rgba(255,255,255,.08)'}));if(i<8)txt(svg,x+4,RH+16,'bar '+(i+1),{'font-family':'Archivo','font-size':9})}}
 const keys=keyboard(svg);
 const clip=el('clipPath',{id:svg.id+'c'});clip.append(el('rect',{x:X0,y:-4,width:RW,height:RH+8}));svg.append(clip);
 const g=el('g',{'clip-path':`url(#${svg.id}c)`});svg.append(g);
 for(const p of parts){const X=v=>X0+(v-p.dom[0])/(p.dom[1]-p.dom[0])*RW;const pg=el('g',{'data-part':p.id});extras(pg,p,X,single);for(const n of p.N)drawNote(pg,n,X);g.append(pg)}
 const ph=el('rect',{x:X0,y:0,width:2,height:RH,fill:'#fff'});svg.append(ph);
 const chip=el('g',{opacity:0});chip.append(el('rect',{x:0,y:0,width:10,height:20,rx:4,fill:'#cff3c4'}));const ct=txt(chip,8,14,'',{fill:'#141414','font-size':10,'font-weight':600});svg.append(chip);
 return {keys,ph,chip,ct,g};
}
/* ---------- audio ---------- */
let AC=null,master=null,soundOn=false;
function audio(){if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();const comp=AC.createDynamicsCompressor();master=AC.createGain();master.gain.value=.8;master.connect(comp);comp.connect(AC.destination)}if(AC.state==='suspended')AC.resume();return AC}
function setSound(on){soundOn=on;const b=$('snd');b.classList.toggle('on',on);b.textContent=on?'Sound on':'Sound off';b.setAttribute('aria-pressed',on);if(on)try{audio()}catch(e){soundOn=false}}
$('snd').addEventListener('click',()=>setSound(!soundOn));
const INST={tri:{w:'triangle',v:.16,lp:3000},sine:{w:'sine',v:.2,lp:5000},step:{w:'triangle',v:.15,lp:2600,max:.22},bell:{w:'sine',v:.2,lp:6000,bell:1},block:{w:'square',v:.05,lp:1100},chord:{w:'sawtooth',v:.035,lp:1700,max:.3},glass:{w:'sine',v:.18,lp:6000,bell:1},mint:{w:'triangle',v:.12,lp:3500,max:.5}};
function play(f,dur,inst,when=0){if(!soundOn||!AC)return;const I=INST[inst]||INST.tri,t=AC.currentTime+when,d=Math.min(I.max||2.5,Math.max(.12,dur));
 const o=AC.createOscillator(),gn=AC.createGain(),lp=AC.createBiquadFilter();o.type=I.w;o.frequency.value=f;lp.type='lowpass';lp.frequency.value=I.lp;
 gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(I.v,t+.012);gn.gain.setTargetAtTime(I.v*.6,t+.03,.1);gn.gain.setTargetAtTime(0,t+d,.08);
 o.connect(lp);lp.connect(gn);gn.connect(master);o.start(t);o.stop(t+d+.6);
 if(I.bell){const o2=AC.createOscillator(),g2=AC.createGain();o2.type='sine';o2.frequency.value=f*2;g2.gain.setValueAtTime(I.v*.35,t);g2.gain.setTargetAtTime(0,t+.05,.15);o2.connect(g2);g2.connect(master);o2.start(t);o2.stop(t+1)}}
/* ---------- player ---------- */
const partNotes=parts=>{const notes=[];for(const p of parts)for(const n of p.N){const span=p.dom[1]-p.dom[0];notes.push({u0:(n.a-p.dom[0])/span,u1:(n.b-p.dom[0])/span,L:n.L,k:n.k,col:KC[n.k],inst:p.inst,p})}return notes};
function makePlayer(notes,dur,ui){
 notes.sort((a,b)=>a.u0-b.u0);
 const st={u:ui.start||0,prev:-1,on:false,t0:0,muted:new Set(),solo:null};
 const audible=n=>!n.p||(st.solo?n.p.id===st.solo:!st.muted.has(n.p.id));
 const fire=(a,b)=>{let c=0;for(const n of notes){if(n.u0>a&&n.u0<=b&&audible(n)){if(ui.maxPerFrame&&c>=ui.maxPerFrame)break;const sec=(n.u1-n.u0)*dur;for(const l of n.L)play(freq(l),sec||.25,n.inst);c++}}};
 function frame(){if(!st.on)return;const now=performance.now()/1000;let u=(now-st.t0)/dur;
  if(u>=1){fire(st.prev,1);u=u-1;st.t0=now-u*dur;st.prev=-1e-9}
  fire(st.prev,u);st.prev=u;st.u=u;render();requestAnimationFrame(frame)}
 function active(){const out=[];for(const n of notes){if(!audible(n))continue;const end=Math.max(n.u1,n.u0+.012);if(st.u>=n.u0&&st.u<=end)out.push(n)}return out}
 function render(){ui.draw(st.u,active(),st)}
 return {st,notes,render,
  play(){if(st.on)return;st.on=true;st.prev=st.u-1e-9;st.t0=performance.now()/1000-st.u*dur;ui.playing(true);requestAnimationFrame(frame)},
  pause(){st.on=false;ui.playing(false);render()},
  stop(){st.on=false;st.u=0;ui.playing(false);render()},
  seek(u){st.u=Math.max(0,Math.min(.999,u));st.prev=st.u-1e-9;st.t0=performance.now()/1000-st.u*dur;render()}};
}
const fmt=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function transport(box,dur,chLabel){
 box.innerHTML=`<button class="pb" aria-label="재생"><svg width="14" height="16" viewBox="0 0 14 16"><path d="M2 1L13 8L2 15Z" fill="#141414"/></svg></button><button class="sb" aria-label="정지"><svg width="10" height="10"><rect width="10" height="10" rx="2" fill="#141414"/></svg></button><span class="tm">00:00 / ${fmt(dur)}</span><div class="prog" role="slider" aria-label="재생 위치"><b></b><u></u></div><div class="meta"><div><small>Bar</small><span class="mb">1.1</span></div><div><small>Tempo</small>117 BPM</div><div><small>Parts</small>${chLabel}</div><div><small>Sounding</small><span class="ms">—</span></div></div>`;
 return {pb:box.querySelector('.pb'),sb:box.querySelector('.sb'),tm:box.querySelector('.tm'),prog:box.querySelector('.prog'),b:box.querySelector('.prog b'),k:box.querySelector('.prog u'),mb:box.querySelector('.mb'),ms:box.querySelector('.ms')}}
const PLAY='<svg width="14" height="16" viewBox="0 0 14 16"><path d="M2 1L13 8L2 15Z" fill="#141414"/></svg>',PAUSE='<svg width="14" height="16" viewBox="0 0 14 16"><rect x="1" y="1" width="4" height="14" rx="1" fill="#141414"/><rect x="9" y="1" width="4" height="14" rx="1" fill="#141414"/></svg>';
function wire(T,pl,dur){
 T.pb.onclick=()=>{if(!soundOn)setSound(true);pl.st.on?pl.pause():pl.play()};T.sb.onclick=()=>pl.stop();
 const seek=e=>{const r=T.prog.getBoundingClientRect();pl.seek((e.clientX-r.left)/r.width)};
 T.prog.onpointerdown=e=>{seek(e);T.prog.setPointerCapture(e.pointerId);T.prog.onpointermove=seek};T.prog.onpointerup=()=>T.prog.onpointermove=null}
function paint(R,T,u,act,dur){
 const x=(R.x0??X0)+u*(R.w??RW);R.ph.setAttribute('x',x);
 for(const k in R.keys){R.keys[k].setAttribute('fill','#f4f4f2');R.keys[k].removeAttribute('filter')}
 const names=[];for(const n of act)for(const l of n.L){if(!R.keys[l])continue;R.keys[l].setAttribute('fill',n.col||KC[n.k]||'#cff3c4');R.keys[l].setAttribute('filter','url(#fKey)');if(!names.includes(NOTES[l]))names.push(NOTES[l])}
 if(names.length){R.ct.textContent=names.slice(0,4).join(' · ');const w=R.ct.getComputedTextLength()+16;R.chip.firstChild.setAttribute('width',w);R.chip.setAttribute('transform',`translate(${Math.min((R.x0??X0)+(R.w??RW)-w-4,x+8)},8)`);R.chip.setAttribute('opacity',1)}else R.chip.setAttribute('opacity',0);
 T.tm.textContent=`${fmt(u*dur)} / ${fmt(dur)}`;T.b.style.width=u*100+'%';T.k.style.left=u*100+'%';
 T.mb.textContent=`${Math.floor(u*8)+1}.${Math.floor(u*32)%4+1}`;T.ms.textContent=names.slice(0,3).join('·')||'—';
 return names}
/* ---------- part view ---------- */
let cur=null,player=null;
function showPart(id){
 const p=byId[id];cur=p;curId=id;
 $('pcrumb').textContent=`Part ${+p.n}  ·  ${p.ko}`;$('pko').textContent=p.ko;$('pen').textContent=`${p.en} — ${p.fx}`;$('pdesc').textContent=p.desc;$('pfx').textContent=p.formula;$('pax').textContent=p.axis;
 $('pmap').innerHTML=p.map.map(([a,b])=>`<b>${a}</b><span>${b}</span>`).join('');
 const R=buildRoll($('proll'),[p]);const T=transport($('ptrans'),p.dur,'ch '+(+p.n));
 if(player)player.pause();
 player=makePlayer(partNotes([p]),p.dur,{draw:(u,act)=>paint(R,T,u,act,p.dur),playing:on=>{T.pb.innerHTML=on?PAUSE:PLAY;$('pstage').classList.toggle('playing',on)}});
 wire(T,player,p.dur);player.render();wheelTo(p.i,true);
}
/* ---------- wheel ---------- */
const WL=[...P.map(p=>({id:p.id,en:p.en})),{id:'ensemble',en:'Ensemble'}];let curId=null;
const W={o:0,target:0,items:[],dot:null,raf:0,settle:0};
(function initWheel(){const w=$('wheel');for(let k=0;k<23;k++){const s=document.createElement('span');w.append(s);W.items.push(s);s.addEventListener('click',()=>{const idx=+s.dataset.idx;W.target=idx;anim()})}W.dot=document.createElement('i');w.append(W.dot);
 const side=w;w.addEventListener('wheel',e=>{e.preventDefault();W.target=W.o+e.deltaY/60;clearTimeout(W.settle);W.settle=setTimeout(()=>{W.target=Math.round(W.target);anim()},160);anim()},{passive:false});
 let sy=null,so=0;w.addEventListener('pointerdown',e=>{sy=e.clientY;so=W.o});w.addEventListener('pointermove',e=>{if(sy==null)return;W.target=so-(e.clientY-sy)/38;anim()});addEventListener('pointerup',()=>{if(sy==null)return;sy=null;W.target=Math.round(W.target);anim()});
})();
function layoutWheel(){const w=$('wheel'),H=w.clientHeight||700,cy=H/2,R=1600,cx=-1530,gap=38;const base=Math.round(W.o);
 W.items.forEach((s,k)=>{const idx=base+k-11,d=idx-W.o;const p=WL[mod(idx,8)];s.dataset.idx=idx;if(s.textContent!==p.en)s.textContent=p.en;const th=Math.asin(Math.max(-1,Math.min(1,d*gap/R)));const near=Math.max(0,1-Math.abs(d)*2);const x=cx+R*Math.cos(th)+26*near,y=cy+R*Math.sin(th);s.style.transform=`translate(${x}px,${y-13}px) rotate(${-th}rad) scale(${1+.04*near})`;s.style.opacity=Math.max(.2,1-Math.abs(d)*.065)*(near>.5?1:.85);s.classList.toggle('cur',near>.5)});
 W.dot.style.top=(cy-6)+'px';W.dot.style.left=(cx+R+16)+'px'}
function anim(){cancelAnimationFrame(W.raf);const step=()=>{W.o+=(W.target-W.o)*.2;if(Math.abs(W.target-W.o)<.002){W.o=W.target;layoutWheel();if(Number.isInteger(W.target)){const p=WL[mod(W.target,8)];if(curId&&p.id!==curId&&location.hash.slice(1)!==p.id)location.hash=p.id}return}layoutWheel();W.raf=requestAnimationFrame(step)};step()}
function wheelTo(i,instant){const base=Math.round(W.o);let t=base+((i-mod(base,8)+12)%8)-4;if(instant){W.o=W.target=t;layoutWheel()}else{W.target=t;anim()}}
/* ---------- ensemble (original artwork) ---------- */
let eplayer=null,ebusy=false;
const hexOf=(svg,f)=>{if(!f||f==='none')return null;if(f[0]==='#')return f;const m=f.match(/url\(#([^)]+)\)/);if(!m)return null;const g=svg.getElementById?svg.querySelector('#'+CSS.escape(m[1])):null;const st=g&&g.querySelector('stop');return st?st.getAttribute('stop-color'):null};
function hueInst(h){if(!h)return null;const r=parseInt(h.slice(1,3),16)/255,g=parseInt(h.slice(3,5),16)/255,b=parseInt(h.slice(5,7),16)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(d<.08)return null;let H;if(mx===r)H=((g-b)/d)%6;else if(mx===g)H=(b-r)/d+2;else H=(r-g)/d+4;H=(H*60+360)%360;
 if(H>=35&&H<62)return 'block';if(H>=62&&H<100)return 'bell';if(H>=100&&H<160)return 'tri';if(H>=160&&H<215)return 'sine';return 'step'}
async function showEnsemble(){
 curId='ensemble';wheelTo(7,true);
 if(eplayer||ebusy){eplayer&&eplayer.render();return}
 ebusy=true;let txtSvg='';try{txtSvg=await (await fetch('assets/ensemble.svg')).text()}catch(e){$('eart').innerHTML='<p style="padding:40px;color:#9b9b9b">악보 파일을 불러오지 못했습니다.</p>';ebusy=false;return}
 const inner=txtSvg.slice(txtSvg.indexOf('>')+1,txtSvg.lastIndexOf('</svg>'));
 const AW=1198,AH=852,KW=112,GAP=20,AX=KW+GAP,KH=AH/21;
 const host=$('eart');host.innerHTML=`<svg viewBox="0 0 ${AX+AW} ${AH+26}" id="esvg"><rect x="${AX}" y="0" width="${AW}" height="${AH}" rx="10" fill="#1e1e1e"/><g id="ekeys"></g><g id="eartg" fill="none" transform="translate(${AX},0)">${inner}<rect id="eref" width="${AW}" height="${AH}" fill="none"/></g><rect id="eph" x="${AX}" y="0" width="3" height="${AH}" fill="#fff"/><g id="echip" opacity="0"><rect width="10" height="26" rx="5" fill="#cff3c4"/><text x="10" y="18" font-size="14" font-weight="600" fill="#141414" font-family="Archivo"></text></g></svg>`;
 const svg=$('esvg'),kg=$('ekeys'),keys={};
 for(let i=0;i<21;i++){const y=AH-(i+1)*KH;const r=el('rect',{x:0,y,width:KW,height:KH-1.5,fill:'#f4f4f2',stroke:'#d0d0cc'});kg.append(r);keys[i]=r;if(NOTES[i][0]==='C')txt(kg,KW-26,y+KH/2+5,NOTES[i],{'font-family':'Archivo','font-size':13,fill:'#8a8a8a'})}
 for(let i=0;i<20;i++){const n=NOTES[i][0];if(n!=='E'&&n!=='B')kg.append(el('rect',{x:0,y:AH-(i+1)*KH-KH*.32,width:KW*.6,height:KH*.64,rx:3,fill:'#2a2a2a'}))}
 for(let i=0;i<8;i++)txt(svg,AX+i/8*AW+6,AH+20,'bar '+(i+1),{'font-family':'Archivo','font-size':13});
 await new Promise(r=>requestAnimationFrame(r));
 const ref=$('eref').getBoundingClientRect();const notes=[],seen=new Set();
 for(const e of $('eartg').querySelectorAll('rect,circle,ellipse')){if(e.id==='eref')continue;const col=hexOf(svg,e.getAttribute('fill'));const inst=hueInst(col);if(!inst)continue;
  const r=e.getBoundingClientRect();if(Math.min(r.width,r.height)<2.2||r.width>ref.width*.5)continue;
  const u0=(r.left-ref.left)/ref.width,u1=(r.right-ref.left)/ref.width,cy=(r.top+r.height/2-ref.top)/ref.height;if(u1<0||u0>1||cy<0||cy>1)continue;
  const L=Math.max(0,Math.min(20,Math.round((1-cy)*20.4-.2)));const wide=(u1-u0)>.035;const a=wide?Math.max(0,u0):Math.max(0,(u0+u1)/2),bb=wide?Math.min(1,u1):a;
  const key=L+'_'+Math.round(a*260);if(seen.has(key))continue;seen.add(key);notes.push({u0:a,u1:bb,L:[L],col,inst,el:e})}
 const dur=48;const T=transport($('etrans'),dur,'ch 1–7');
 const R={keys,ph:$('eph'),chip:$('echip'),ct:$('echip').querySelector('text'),x0:AX,w:AW};
 R.chip.firstChild.setAttribute('height',26);
 let lit=new Set();
 eplayer=makePlayer(notes,dur,{maxPerFrame:4,draw:(u,act)=>{
   const names=paint(R,T,u,act,dur);
   const nowSet=new Set(act.map(n=>n.el));for(const e of lit)if(!nowSet.has(e))e.style.filter='';for(const e of nowSet)e.style.filter='brightness(1.5) drop-shadow(0 0 6px #fff)';lit=nowSet;
   $('elive').textContent=`PLAYING · ${names.length} KEYS`},
  playing:on=>{T.pb.innerHTML=on?PAUSE:PLAY;$('estage').classList.toggle('playing',on)}});
 wire(T,eplayer,dur);eplayer.render();ebusy=false;
}
/* ---------- mini art for cards ---------- */
function art(p){const s=el('svg',{viewBox:'0 0 208 150'});s.append(el('rect',{width:208,height:150,rx:10,fill:'#202020'}));for(let i=1;i<6;i++)s.append(el('rect',{y:i*25,width:208,height:1,fill:'rgba(255,255,255,.07)'}));
 const g=el('g',{});s.append(g);const R=(x,y,w,h,k)=>g.append(el('rect',{x,y,width:w,height:h,rx:3,fill:FILL[k][0],filter:FILL[k][1]}));const C=(cx,cy,r,k)=>g.append(el('circle',{cx,cy,r,fill:FILL[k][0],filter:FILL[k][1]}));
 const cv=pts=>curve(g,pts);
 if(p.id==='traffic'){let x=10;for(let c=0;c<3;c++)for(const [k,w,y] of [['R',34,108],['G',22,78],['Y',6,48]]){R(x,y,w,6,k);x+=w}}
 if(p.id==='bus'){const pts=[];for(let i=0;i<=60;i++){const t=i/60;pts.push([8+t*192,126-(1-Math.cos(2*Math.PI*t))/2*102])}cv(pts);C(8,126,7,'rSky');C(200,126,7,'rSky')}
 if(p.id==='footsteps'){[[40,'rCoral',28],[75,'rMint',22],[110,'rCream',18]].forEach(([y,k,sp])=>{for(let x=16;x<202;x+=sp)C(x,y,7,k)})}
 if(p.id==='student'){for(let d=0;d<5;d++){C(18+d*34,62,10,'lime');C(34+d*34,92,10,'lime')}g.append(el('rect',{x:176,y:118,width:12,height:5,fill:'#e2735a'}),el('rect',{x:192,y:118,width:12,height:5,fill:'#e2735a'}))}
 if(p.id==='tactile'){for(const gx of [10,139])for(let r=0;r<4;r++)for(let c=0;c<2;c++)g.append(el('rect',{x:gx+c*31,y:74+r*13,width:28,height:9,rx:2,fill:'url(#gBar)',stroke:'rgba(217,138,18,.35)'}));for(let a=-1;a<=1;a++)for(let b=0;b<3;b++)g.append(el('circle',{cx:104+a*15,cy:30+b*15,r:5.5,fill:'url(#gDot)'}))}
 if(p.id==='crosswalk'){for(let x=12;x<198;x+=20)R(x,24,12,102,'X')}
 if(p.id==='building'){const pts=[];for(let th=0;th<=75;th++)pts.push([10+th/75*188,136-lof(Hb(th))/20*122]);cv(pts);for(let th=10;th<=75;th+=10)C(10+th/75*188,136-lof(Hb(th))/20*122,6,'rDeep')}
 return s}
/* ---------- carousel ---------- */
const CR={a:0,sel:false,cards:[]};
(function initCarousel(){const sh=$('shelf');for(let j=0;j<14;j++){const p=P[j%7];const c=document.createElement('div');c.className='pc';c.dataset.j=j;c.innerHTML=`<div class="t"><span>PART ${p.n}</span><span>${p.fx}</span></div>`;c.append(art(p));c.insertAdjacentHTML('beforeend',`<h3>${p.ko}</h3><div class="e">${p.en}</div><div class="f">${p.formula.split('\n')[0].slice(0,26)}</div>`);sh.append(c);CR.cards.push(c);
  c.addEventListener('click',()=>{if(drag.moved)return;const d=rel(j);if(d===0){CR.sel=!CR.sel;layoutCar()}else{CR.a+=d;CR.sel=false;layoutCar()}})}
 $('pdots').innerHTML=P.map(()=>'<i></i>').join('');
 const st=$('stage3d');const drag={x:null,moved:false};
 st.addEventListener('pointerdown',e=>{drag.x=e.clientX;drag.moved=false});addEventListener('pointermove',e=>{if(drag.x==null)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>70){CR.a+=dx<0?1:-1;drag.x=e.clientX;drag.moved=true;CR.sel=false;layoutCar()}});addEventListener('pointerup',()=>{drag.x=null;setTimeout(()=>drag.moved=false,0)});
 let acc=0;st.addEventListener('wheel',e=>{const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;acc+=d;if(Math.abs(acc)>60){CR.a+=acc>0?1:-1;acc=0;CR.sel=false;layoutCar()}e.preventDefault()},{passive:false});
 st.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){CR.a++;CR.sel=false;layoutCar()}if(e.key==='ArrowLeft'){CR.a--;CR.sel=false;layoutCar()}if(e.key==='Enter'){CR.sel=!CR.sel;layoutCar()}if(e.key==='Escape'){CR.sel=false;layoutCar()}});
 $('gplay').addEventListener('click',()=>{location.hash=P[mod(CR.a,7)].id});$('closeSel').addEventListener('click',()=>{CR.sel=false;layoutCar()});
 window.drag=drag;
})();
function rel(j){let d=mod(j-CR.a,14);if(d>7)d-=14;return d}
function layoutCar(){const ap=P[mod(CR.a,7)];
 CR.cards.forEach((c,j)=>{const d=rel(j),a=Math.abs(d),s=Math.sign(d);let X=0,Z=30,R=0,S=1,o=a>6?0:1;
  if(CR.sel){if(d===0){Z=140;S=1.32}else{X=s*(200+(a-1)*88);R=(a%2?1:-1)*(s>0?-1:1)*58;Z=-120-a*10;S=.92}}
  else if(d!==0){X=s*(158+(a-1)*80);Z=a*22;R=s>0?-72:72}
  c.style.transform=`translate(-50%,-50%) translateX(${X}px) translateZ(${Z}px) rotateY(${R}deg) scale(${S})`;c.style.opacity=o;c.style.zIndex=20-a;c.style.pointerEvents=o?'auto':'none';c.classList.toggle('on',d===0)});
 $('parts').classList.toggle('sel',CR.sel);$('pcount').textContent=`${ap.n} / 07`;
 [...$('pdots').children].forEach((d,i)=>d.classList.toggle('on',i===ap.i));
 $('selGo').firstChild.textContent=`${ap.ko} 악보 듣기 `;$('selGo').href='#'+ap.id;$('selInfo').textContent=`${ap.fx} · ${ap.map[1][1]}`;
 $('gplay').style.opacity=CR.sel?0:1}
/* ---------- formula ring ---------- */
const FD=[['traffic','계단 함수','S(t) = { 0  r < 70\n         1  r < 115\n         2  r < 120'],['traffic','나머지 연산','r = t mod 120'],['bus','코사인','D(t) = 1 − cos(\n  2π(t − 45) / 540 )'],['bus','배차 간격','T = 9 min\nt(k) = 45 + 540k'],['footsteps','등차수열','t(p,n) =\n  t(p,0) + n·T(p)'],['footsteps','속도','v(p) = L(p) · f(p)\nT(p) = 1 / f(p)'],['student','주기 함수','W(d) = { 1 d mod 7 < 5\n         0 d mod 7 ≥ 5'],['student','반복','월 – 금 × 5\n토 · 일 = 쉼'],['tactile','행렬 배열','T(n) = { L  선형\n         D  점형'],['tactile','블록 간격','x(n) = 0.3 n'],['crosswalk','사각파','Z(x) = 1\n  if x mod 0.8 < 0.45'],['crosswalk','횡단 시간','18 m ÷ 1.2 m/s\n= 15 s'],['building','탄젠트','H(θ) = 20 · tanθ\n       + 1.6'],['building','역함수','θ = arctan(\n  (H − 1.6) / 20 )']];
(function initRing(){const r=$('ring');r.innerHTML=FD.map(([id,k,f])=>{const p=byId[id];const c=(p.i%2===0)?'#cff3c4':'#a9ddea';return `<a class="fc" href="#${id}" style="--c:${c}"><small>${p.n} · ${p.ko}</small><pre>${f}</pre><em>${k}</em></a>`}).join('')})();
const RG={off:0,v:0,raf:0};
function layoutRing(){const r=$('ring');if(innerWidth<=760){[...r.children].forEach(c=>c.style.transform='');return}const W=r.clientWidth,H=r.clientHeight,cx=W/2,cy=H*.86,R=Math.min(W*.44,H*.7);const n=FD.length,step=360/n;
 [...r.children].forEach((c,i)=>{const deg=203-step*i+RG.off,a=deg*Math.PI/180;const x=cx+R*Math.cos(a)-75,y=cy-R*Math.sin(a)-79;c.style.transform=`translate(${x}px,${y}px) rotate(${90-deg}deg)`})}
(function ringDrag(){const r=$('ring'),f=$('formula');let sx=null,moved=false,last=0;
 const spin=()=>{RG.off+=RG.v;RG.v*=.92;layoutRing();if(Math.abs(RG.v)>.02)RG.raf=requestAnimationFrame(spin)};
 f.addEventListener('wheel',e=>{if(innerWidth<=760)return;e.preventDefault();RG.v+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*-.02;cancelAnimationFrame(RG.raf);spin()},{passive:false});
 f.addEventListener('pointerdown',e=>{if(innerWidth<=760||e.target.closest('.btn'))return;sx=e.clientX;last=e.clientX;moved=false;RG.v=0;cancelAnimationFrame(RG.raf)});
 addEventListener('pointermove',e=>{if(sx==null)return;const dx=e.clientX-last;last=e.clientX;if(Math.abs(e.clientX-sx)>4)moved=true;RG.off-=dx*.18;RG.v=-dx*.18;layoutRing()});
 addEventListener('pointerup',()=>{if(sx==null)return;sx=null;spin()});
 r.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false}},true);
 [...r.children].forEach(c=>c.setAttribute('draggable','false'))})();
addEventListener('resize',()=>{layoutRing();layoutWheel()});
/* ---------- home trail ---------- */
const TR={pts:[],last:null,seq:0,idle:0,real:false,t0:performance.now()};
const UNIT='CITY·SCORE·';const PAL=['#cff3c4','#a9ddea','#94afc3','#34d46e','#6e8ca8'];const PENTA=[0,2,4,7,9];
function spawn(x,y,silent){const ch=UNIT[TR.seq%UNIT.length];TR.seq++;const dot=ch==='·';const r=dot?8:22+Math.sin(TR.seq*1.7)*3;
 const c=el('circle',{cx:x,cy:y,r,fill:'#fff'});$('blobs').append(c);let t=null;if(!dot){t=el('text',{x,y,fill:PAL[TR.seq%PAL.length]});t.textContent=ch;$('letters').append(t)}
 TR.pts.push({x,y,r,c,t,born:performance.now()});
 if(!dot&&TR.seq%2===0){const rp=el('circle',{cx:x,cy:y,r,fill:'none',stroke:'#cff3c4','stroke-width':1.2});$('ripples').append(rp);rp.animate([{r:r,opacity:.6},{r:r+46,opacity:0}],{duration:1100,easing:'ease-out'}).onfinish=()=>rp.remove()}
 if(!dot&&!silent&&soundOn){const h=$('home').clientHeight,deg=Math.floor((1-y/h)*10);const oct=Math.floor(deg/5),st=PENTA[mod(deg,5)];play(261.63*2**((oct*12+st)/12),.35,'mint')}
 if(TR.pts.length>34){const o=TR.pts.shift();o.c.remove();o.t&&o.t.remove()}}
function tick(){const now=performance.now();if($('home').classList.contains('on')){
    for(let i=TR.pts.length-1;i>=0;i--){const p=TR.pts[i],age=(now-p.born)/2600;if(age>=1){p.c.remove();p.t&&p.t.remove();TR.pts.splice(i,1);continue}const rr=p.r*(1-age*.6);p.c.setAttribute('r',rr);if(p.t){p.t.setAttribute('opacity',1-age);p.t.setAttribute('font-size',17*(1-age*.4))}}
  }
 requestAnimationFrame(tick)}
function move(x,y,silent){if(!TR.last||Math.hypot(x-TR.last[0],y-TR.last[1])>=28){spawn(x,y,silent);TR.last=[x,y]}}
$('home').addEventListener('pointermove',e=>{const r=$('home').getBoundingClientRect();TR.real=true;TR.idle=performance.now();move(e.clientX-r.left,e.clientY-r.top,false)});
$('home').addEventListener('pointerleave',()=>{TR.real=false;TR.idle=performance.now()});
$('home').addEventListener('pointerdown',()=>{if(!soundOn)setSound(true)});
requestAnimationFrame(tick);
/* ---------- router ---------- */
function route(){const h=location.hash.slice(1)||'home';const isPart=!!byId[h];
 document.querySelectorAll('.view').forEach(v=>v.classList.remove('on'));
 if(player&&!isPart)player.pause();if(!isPart&&h!=='ensemble')curId=null;if(eplayer&&h!=='ensemble')eplayer.pause();
 if(isPart||h==='ensemble')$(isPart?'pside':'eside').append($('wheel'));
 if(isPart){$('part').classList.add('on');showPart(h)}else{const v=$(h)||$('home');v.classList.add('on');if(h==='ensemble')showEnsemble();if(h==='parts')layoutCar();if(h==='formula')layoutRing()}
 document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('on',a.dataset.nav===h||(isPart&&a.dataset.nav==='parts')));
 if(isPart||h==='ensemble')requestAnimationFrame(layoutWheel);scrollTo(0,0)}
if(location.hash){history.replaceState(null,'',location.pathname+location.search)}
function fitStage(){const hh=(document.querySelector('header')||{}).offsetHeight||64;document.documentElement.style.setProperty('--fs',Math.min(innerWidth/1440,(innerHeight-hh)/836));['part','ensemble'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.top=hh+'px'})}addEventListener('resize',fitStage);fitStage();
addEventListener('hashchange',route);route();
}
