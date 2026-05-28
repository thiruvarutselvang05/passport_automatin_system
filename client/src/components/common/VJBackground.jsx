import React, { useEffect, useRef, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

/*
 * VJBackground — each route gets a unique, richly animated canvas background
 * inspired by VJ-loop aesthetics: tunnels, plasma, kaleidoscope, matrix,
 * hex-grids, spiral light, aurora, neon cubes, warp speed and more.
 * 
 * Every animation runs at full 60fps with GPU-accelerated canvas.
 * Opacity and overlay darkness are tuned per-route for readability.
 */

/* ═══════════════════════════════════════════════════════════
   ROUTE → [animFn, opacity, darkOverlay]
   Uniquely assigned so every page looks different.
═══════════════════════════════════════════════════════════ */
const ROUTE_MAP = {
  // AUTH / PUBLIC
  '/':                                    ['multiTunnel',   0.72, 'rgba(2,5,18,0.38)'],
  '/login':                               ['cyberGrid',     0.65, 'rgba(2,5,14,0.42)'],
  '/register':                            ['disco',         0.68, 'rgba(3,2,16,0.40)'],
  '/forgot-password':                     ['auroral',       0.65, 'rgba(2,8,14,0.42)'],
  '/reset-password':                      ['warpStars',     0.65, 'rgba(2,4,14,0.42)'],
  '/two-factor':                          ['laserBeams',    0.65, 'rgba(3,2,16,0.42)'],
  // DASHBOARD
  '/dashboard':                           ['pinkNeonCubes', 0.62, 'rgba(3,4,16,0.40)'],
  '/dashboard/find':                      ['hexPulse',      0.62, 'rgba(2,5,16,0.40)'],
  '/dashboard/appointments':              ['neonChannel',   0.62, 'rgba(2,6,16,0.40)'],
  '/dashboard/appointments/checkin':      ['matrixFall',    0.62, 'rgba(2,10,4,0.42)'],
  '/dashboard/appointments/penalties':    ['redStrobe',     0.62, 'rgba(12,2,2,0.42)'],
  '/dashboard/appointments/followup':     ['wavePulse',     0.62, 'rgba(2,5,18,0.40)'],
  '/dashboard/waitlist':                  ['spiralNeon',    0.62, 'rgba(8,3,2,0.40)'],
  '/dashboard/chat':                      ['plasmaBurst',   0.62, 'rgba(4,2,16,0.40)'],
  '/dashboard/video':                     ['vortexWorm',    0.62, 'rgba(4,2,18,0.40)'],
  '/dashboard/payments':                  ['goldCubes',     0.62, 'rgba(4,5,2,0.40)'],
  '/dashboard/payments/budget':           ['auroral',       0.62, 'rgba(2,8,12,0.40)'],
  '/dashboard/payments/coupons':          ['kaleidoPink',   0.62, 'rgba(4,2,16,0.40)'],
  '/dashboard/analytics':                 ['cyberHighway',  0.62, 'rgba(2,4,14,0.40)'],
  '/dashboard/loyalty':                   ['spiralNeon',    0.62, 'rgba(8,3,2,0.40)'],
  '/dashboard/favourites':                ['plasmaBurst',   0.62, 'rgba(4,2,16,0.40)'],
  '/dashboard/referral':                  ['laserBeams',    0.62, 'rgba(3,2,18,0.40)'],
  '/dashboard/subscription':              ['multiTunnel',   0.62, 'rgba(3,8,18,0.40)'],
  '/dashboard/profile':                   ['auroral',       0.60, 'rgba(2,8,14,0.40)'],
  '/dashboard/profile/prescriptions':     ['wavePulse',     0.60, 'rgba(2,5,18,0.40)'],
  '/dashboard/profile/documents':         ['cyberGrid',     0.60, 'rgba(2,5,14,0.40)'],
  '/dashboard/notifications':             ['hexPulse',      0.60, 'rgba(2,5,16,0.40)'],
  '/dashboard/settings':                  ['redStrobe',     0.55, 'rgba(4,2,16,0.44)'],
  '/dashboard/support':                   ['wavePulse',     0.55, 'rgba(2,5,18,0.44)'],
  '/dashboard/support/faq':               ['matrixFall',    0.55, 'rgba(2,10,4,0.44)'],
  // PROVIDER
  '/provider':                            ['cyberHighway',  0.60, 'rgba(2,5,14,0.42)'],
  '/provider/appointments':               ['neonChannel',   0.60, 'rgba(2,6,16,0.42)'],
  '/provider/slots':                      ['hexPulse',      0.60, 'rgba(2,5,16,0.42)'],
  '/provider/blackout':                   ['wavePulse',     0.58, 'rgba(2,5,18,0.42)'],
  '/provider/chat':                       ['plasmaBurst',   0.60, 'rgba(4,2,16,0.42)'],
  '/provider/video':                      ['vortexWorm',    0.60, 'rgba(4,2,18,0.42)'],
  '/provider/prescriptions':              ['auroral',       0.58, 'rgba(2,8,14,0.42)'],
  '/provider/analytics':                  ['warpStars',     0.60, 'rgba(2,4,14,0.42)'],
  '/provider/earnings':                   ['goldCubes',     0.60, 'rgba(4,5,2,0.42)'],
  '/provider/wallet':                     ['pinkNeonCubes', 0.60, 'rgba(3,4,16,0.42)'],
  '/provider/profile':                    ['auroral',       0.58, 'rgba(2,8,14,0.42)'],
  '/provider/settings':                   ['redStrobe',     0.55, 'rgba(4,2,16,0.44)'],
  // ADMIN
  '/admin':                               ['disco',         0.62, 'rgba(4,2,18,0.40)'],
  '/admin/analytics':                     ['warpStars',     0.60, 'rgba(2,4,14,0.42)'],
  '/admin/audit':                         ['matrixFall',    0.60, 'rgba(2,10,4,0.42)'],
  '/admin/users':                         ['hexPulse',      0.60, 'rgba(2,5,16,0.42)'],
  '/admin/providers':                     ['neonChannel',   0.60, 'rgba(2,6,16,0.42)'],
  '/admin/appointments':                  ['cyberGrid',     0.60, 'rgba(2,5,14,0.42)'],
  '/admin/notifications':                 ['laserBeams',    0.58, 'rgba(3,2,18,0.42)'],
  '/admin/settings':                      ['redStrobe',     0.55, 'rgba(4,2,16,0.44)'],
};

/* ═══════════════════════════════════════════════════════════
   15 UNIQUE ANIMATION FUNCTIONS
   Each takes: (ctx, W, H, t, state)
   All use trail-fade (fillRect with alpha) for motion blur
═══════════════════════════════════════════════════════════ */

/* 1 — MULTI-LAYER NEON TUNNEL  (metallic pink cubes + blue lights style) */
function multiTunnel(ctx, W, H, t, s) {
  ctx.fillStyle = 'rgba(2,4,18,0.18)'; ctx.fillRect(0,0,W,H);
  const cx=W/2, cy=H/2;
  const shapes = [{sides:6,speed:0.5,hue:200},{sides:4,speed:0.7,hue:300},{sides:3,speed:0.9,hue:180}];
  shapes.forEach(({sides,speed,hue}) => {
    for(let r=0;r<18;r++){
      const d=((r/18+t*speed)%1), sz=d*Math.min(W,H)*0.7, a=d*0.8, rot=t*speed+r*0.18;
      ctx.save(); ctx.translate(cx,cy); ctx.rotate(rot);
      ctx.beginPath();
      for(let i=0;i<sides;i++){const ang=(i/sides)*Math.PI*2; i===0?ctx.moveTo(Math.cos(ang)*sz,Math.sin(ang)*sz*0.6):ctx.lineTo(Math.cos(ang)*sz,Math.sin(ang)*sz*0.6);}
      ctx.closePath();
      ctx.strokeStyle=`hsla(${hue+r*8},90%,65%,${a})`; ctx.lineWidth=0.8+d*2;
      ctx.shadowColor=`hsl(${hue},90%,65%)`; ctx.shadowBlur=14*d; ctx.stroke(); ctx.restore();
    }
  });
  ctx.shadowBlur=0;
}

/* 2 — CYBER GRID 3D  (3D grid perspective — yellow/purple highway style) */
function cyberGrid(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(2,5,18,0.20)'; ctx.fillRect(0,0,W,H);
  const hy=H*0.52,fov=340,cols=24,rows=20,gap=76;
  const ox=(t*0.3*gap)%gap;
  for(let r=0;r<=rows;r++){
    const z=r*gap+ox, sc=fov/(fov+z), y=hy+(H-hy)*(1-sc*0.95);
    const xL=W/2-(W*0.88/2)*sc, xR=W/2+(W*0.88/2)*sc;
    const wave=Math.sin(r*0.4-t*3)*0.5+0.5;
    const hue=180+wave*120;
    ctx.beginPath(); ctx.moveTo(xL,y); ctx.lineTo(xR,y);
    ctx.strokeStyle=`hsla(${hue},90%,62%,${Math.min(0.55,sc*0.65)})`;
    ctx.lineWidth=0.7; ctx.shadowColor=`hsl(${hue},90%,62%)`; ctx.shadowBlur=wave*12; ctx.stroke();
  }
  for(let c=-cols;c<=cols;c++){
    const xa=W/2+c*(W*0.88/(cols*2)), xb=W/2+c*(W*0.88/cols);
    ctx.beginPath(); ctx.moveTo(xa,hy); ctx.lineTo(xb,H);
    const hue=260+Math.abs(c)/cols*80;
    ctx.strokeStyle=`hsla(${hue},80%,60%,${0.22-Math.abs(c)/cols*0.15})`; ctx.lineWidth=0.5; ctx.shadowBlur=0; ctx.stroke();
  }
  ctx.shadowBlur=0;
}

/* 3 — DISCO RAINBOW KALEIDOSCOPE  (rainbow disco kaleidoscope style) */
function disco(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(4,2,16,0.22)'; ctx.fillRect(0,0,W,H);
  const cx=W/2, cy=H/2, sym=12;
  for(let k=0;k<sym;k++){
    ctx.save(); ctx.translate(cx,cy); ctx.rotate((k*Math.PI*2)/sym+t*0.32);
    for(let i=0;i<8;i++){
      const r1=20+i*48+Math.sin(t*1.8+i)*20, r2=r1+42;
      const a1=t*(1.2+i*0.22), a2=a1+0.65;
      const hue=(k*30+i*25+t*70)%360;
      const grd=ctx.createLinearGradient(Math.cos(a1)*r1,Math.sin(a1)*r1,Math.cos(a2)*r2,Math.sin(a2)*r2);
      grd.addColorStop(0,`hsla(${hue},90%,65%,0)`);
      grd.addColorStop(0.5,`hsla(${hue},90%,65%,0.45)`);
      grd.addColorStop(1,`hsla(${hue},90%,65%,0)`);
      ctx.beginPath(); ctx.arc(0,0,r2,a1,a2); ctx.arc(0,0,r1,a2,a1,true); ctx.closePath();
      ctx.fillStyle=grd; ctx.fill();
    }
    ctx.restore();
  }
}

/* 4 — AURORA BOREALIS  (green spiral vortex / aurora style) */
function auroral(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(2,8,14,0.14)'; ctx.fillRect(0,0,W,H);
  const bands=[
    {y:0.25,amp:70,freq:0.006,sp:0.42,h1:130,h2:200,th:140},
    {y:0.40,amp:90,freq:0.008,sp:0.68,h1:170,h2:295,th:120},
    {y:0.56,amp:60,freq:0.010,sp:0.90,h1:255,h2:325,th:100},
    {y:0.68,amp:80,freq:0.007,sp:0.55,h1:110,h2:175,th:90},
    {y:0.79,amp:50,freq:0.013,sp:1.15,h1:295,h2:355,th:80},
  ];
  bands.forEach(({y,amp,freq,sp,h1,h2,th})=>{
    for(let s=0;s<th;s++){
      ctx.beginPath(); const sf=s/th;
      for(let x=0;x<=W;x+=5){
        const wave=Math.sin(x*freq+t*sp)*amp+Math.sin(x*freq*1.9+t*sp*1.5)*amp*0.38;
        const py=H*y+wave+s*1.7-th*0.85;
        x===0?ctx.moveTo(x,py):ctx.lineTo(x,py);
      }
      ctx.strokeStyle=`hsla(${h1+(h2-h1)*sf},82%,62%,${Math.sin(sf*Math.PI)*0.16})`;
      ctx.lineWidth=2; ctx.stroke();
    }
  });
}

/* 5 — WARP SPEED STARS  (red+blue neon stars emerging from darkness) */
function warpStars(ctx, W, H, t, s) {
  if(!s.pts)s.pts=Array.from({length:250},()=>({x:(Math.random()-.5)*3200,y:(Math.random()-.5)*2400,z:Math.random()*1600+100,c:Math.random()>.6?'#ff2080':Math.random()>.5?'#00d4ff':'#a855f7'}));
  ctx.fillStyle='rgba(2,4,16,0.24)'; ctx.fillRect(0,0,W,H);
  s.pts.forEach(p=>{
    p.z-=7; if(p.z<=0){p.z=1600;p.x=(Math.random()-.5)*3200;p.y=(Math.random()-.5)*2400;}
    const sx=(p.x/p.z)*W*.5+W*.5, sy=(p.y/p.z)*H*.5+H*.5, r=Math.max(0.3,2.8*(1-p.z/1600));
    ctx.beginPath(); ctx.arc(sx,sy,r,0,Math.PI*2);
    const al=Math.floor((1-p.z/1600)*210).toString(16).padStart(2,'0');
    ctx.fillStyle=p.c+al; ctx.shadowColor=p.c; ctx.shadowBlur=r*4; ctx.fill();
  });
  ctx.shadowBlur=0;
}

/* 6 — LASER BEAMS  (pink+blue laser show infinite abstract space) */
function laserBeams(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(4,2,18,0.22)'; ctx.fillRect(0,0,W,H);
  const cx=W/2, cy=H/2, beams=18;
  for(let b=0;b<beams;b++){
    const angle=(b/beams)*Math.PI*2+t*0.45+Math.sin(t*1.5+b*.8)*.4;
    const len=Math.min(W,H)*.95;
    const hue=(b*360/beams+t*90)%360;
    const alpha=0.3+Math.sin(t*2.5+b)*.2;
    const grd=ctx.createLinearGradient(cx,cy,cx+Math.cos(angle)*len,cy+Math.sin(angle)*len);
    grd.addColorStop(0,`hsla(${hue},92%,65%,${alpha})`);
    grd.addColorStop(.4,`hsla(${hue},92%,65%,${alpha*.5})`);
    grd.addColorStop(1,`hsla(${hue},92%,65%,0)`);
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(angle)*len,cy+Math.sin(angle)*len);
    ctx.strokeStyle=grd; ctx.lineWidth=1.4;
    ctx.shadowColor=`hsl(${hue},92%,65%)`; ctx.shadowBlur=16; ctx.stroke();
  }
  ctx.shadowBlur=0;
  const cg=ctx.createRadialGradient(cx,cy,0,cx,cy,70);
  cg.addColorStop(0,'rgba(255,255,255,0.14)'); cg.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=cg; ctx.beginPath(); ctx.arc(cx,cy,70,0,Math.PI*2); ctx.fill();
}

/* 7 — PINK NEON CUBES  (metallic pink neon cubes with blue lights) */
function pinkNeonCubes(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(3,2,18,0.16)'; ctx.fillRect(0,0,W,H);
  const size=55, cols=Math.ceil(W/size)+2, rows=Math.ceil(H/size)+2;
  for(let row=-1;row<rows;row++){
    for(let col=-1;col<cols;col++){
      const cx=col*size+(row%2)*size*.5, cy=row*size*.86;
      const wave=Math.sin(cx*.014+t*1.6)*Math.sin(cy*.014+t*1.1)*.5+.5;
      const hue=280+wave*100;
      const dx=size*.5, dy=size*.28;
      ctx.beginPath();
      ctx.moveTo(cx,cy-dy*wave*2.2);
      ctx.lineTo(cx+dx,cy); ctx.lineTo(cx,cy+dy*wave*2.2); ctx.lineTo(cx-dx,cy);
      ctx.closePath();
      ctx.strokeStyle=`hsla(${hue},85%,65%,${wave*.42+.06})`;
      ctx.lineWidth=0.8; ctx.shadowColor=`hsl(${hue},85%,65%)`; ctx.shadowBlur=wave*14;
      ctx.stroke(); ctx.shadowBlur=0;
    }
  }
}

/* 8 — HEX PULSE  (dynamic hexagonal pattern with light effects) */
function hexPulse(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(2,4,20,0.12)'; ctx.fillRect(0,0,W,H);
  const r=36, rw=r*Math.sqrt(3), rows=Math.ceil(H/(r*1.5))+2, cols=Math.ceil(W/rw)+2;
  for(let row=-1;row<rows;row++){
    for(let col=-1;col<cols;col++){
      const cx=col*rw+(row%2===0?0:rw/2), cy=row*r*1.5;
      const dist=Math.hypot(cx-W/2,cy-H/2);
      const pulse=Math.sin(dist*.010-t*2.5)*.5+.5;
      const hue=190+pulse*120;
      ctx.beginPath();
      for(let i=0;i<6;i++){const a=i*Math.PI/3; i===0?ctx.moveTo(cx+r*Math.cos(a)*.9,cy+r*Math.sin(a)*.9):ctx.lineTo(cx+r*Math.cos(a)*.9,cy+r*Math.sin(a)*.9);}
      ctx.closePath();
      ctx.strokeStyle=`hsla(${hue},85%,62%,${pulse*.48+.04})`;
      ctx.lineWidth=0.8; ctx.shadowColor=`hsl(${hue},85%,62%)`; ctx.shadowBlur=pulse*16;
      ctx.stroke(); ctx.shadowBlur=0;
    }
  }
}

/* 9 — NEON CHANNEL  (cyan+pink techno channel / neon tube style) */
function neonChannel(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(2,6,18,0.18)'; ctx.fillRect(0,0,W,H);
  const cx=W/2, cy=H/2, N=24, sp=10;
  for(let r=0;r<N;r++){
    const d=((r/N+t*.52)%1), sz=d*Math.min(W,H)*.74, rot=t*1.15+r*.30;
    const hue=r%2===0?185:320;
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(rot);
    ctx.beginPath();
    for(let si=0;si<sp;si++){const a=(si/sp)*Math.PI*2; si===0?ctx.moveTo(Math.cos(a)*sz,Math.sin(a)*sz*.56):ctx.lineTo(Math.cos(a)*sz,Math.sin(a)*sz*.56);}
    ctx.closePath();
    ctx.strokeStyle=`hsla(${hue},90%,65%,${d*.72})`; ctx.lineWidth=0.9+d*2;
    ctx.shadowColor=`hsl(${hue},90%,65%)`; ctx.shadowBlur=14*d; ctx.stroke(); ctx.restore();
  }
  ctx.shadowBlur=0;
}

/* 10 — MATRIX FALL  (matrix green digital rain) */
function matrixFall(ctx, W, H, t, s) {
  const fs=14, cols=Math.floor(W/fs);
  if(!s.d||s.c!==cols){s.d=Array.from({length:cols},()=>Math.floor(Math.random()*-60));s.c=cols;}
  ctx.fillStyle='rgba(0,8,2,0.09)'; ctx.fillRect(0,0,W,H);
  const chars='ｦｧｨｩｪｫｬｭｮｯﾀﾁﾂﾃﾄ01アイウエオサシスセソ!@#$%^&<>{}[]';
  s.d.forEach((y,i)=>{
    const ch=chars[Math.floor(Math.random()*chars.length)], x=i*fs, fr=Math.min(1,y/(H/fs));
    if(fr>.85){ctx.fillStyle='rgba(0,255,170,0.96)';ctx.shadowBlur=10;ctx.shadowColor='#00ffaa';}
    else{ctx.fillStyle=`rgba(0,${Math.floor(130+fr*125)},${Math.floor(60+fr*70)},${.2+fr*.55})`;ctx.shadowBlur=0;}
    ctx.font=`${fs}px monospace`; ctx.fillText(ch,x,y*fs); ctx.shadowBlur=0;
    if(y*fs>H&&Math.random()>.975)s.d[i]=0; else s.d[i]++;
  });
}

/* 11 — RED STROBE  (white/red abstract chaotic neon flashes) */
function redStrobe(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(12,2,4,0.22)'; ctx.fillRect(0,0,W,H);
  const flash=Math.sin(t*12)*Math.sin(t*7.3)*Math.sin(t*3.1);
  for(let i=0;i<30;i++){
    const x1=Math.random()*W, y1=Math.random()*H, x2=Math.random()*W, y2=Math.random()*H;
    const hue=Math.random()>.6?0:350;
    const alpha=(Math.random()*.4+.1)*(Math.abs(flash)+.2);
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
    ctx.strokeStyle=`hsla(${hue},90%,70%,${alpha})`;
    ctx.lineWidth=Math.random()*1.5+.3;
    ctx.shadowColor=`hsl(${hue},90%,70%)`; ctx.shadowBlur=8; ctx.stroke();
  }
  ctx.shadowBlur=0;
  // radial flashes
  for(let i=0;i<5;i++){
    const rx=Math.random()*W, ry=Math.random()*H;
    const g=ctx.createRadialGradient(rx,ry,0,rx,ry,80+Math.random()*120);
    g.addColorStop(0,`rgba(255,${Math.floor(Math.random()*60)},${Math.floor(Math.random()*30)},${.15+Math.abs(flash)*.3})`);
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  }
}

/* 12 — WAVE PULSE  (vibrant neon lines abstract art) */
function wavePulse(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(2,5,20,0.16)'; ctx.fillRect(0,0,W,H);
  const lines=[
    {amp:95,freq:.007,sp:1.0,y:.32,c:'#00d4ff',lw:1.8},{amp:75,freq:.011,sp:1.6,y:.43,c:'#6366f1',lw:1.4},
    {amp:115,freq:.005,sp:.65,y:.53,c:'#a855f7',lw:2.1},{amp:60,freq:.016,sp:2.2,y:.63,c:'#ec4899',lw:1.2},
    {amp:88,freq:.009,sp:1.3,y:.73,c:'#10b981',lw:1.6},{amp:70,freq:.013,sp:1.9,y:.83,c:'#f59e0b',lw:1.3},
  ];
  lines.forEach(({amp,freq,sp,y,c,lw})=>{
    ctx.beginPath();
    for(let x=0;x<=W;x+=2){
      const py=H*y+amp*Math.sin(x*freq+t*sp)+amp*.4*Math.sin(x*freq*1.8+t*sp*1.4);
      x===0?ctx.moveTo(x,py):ctx.lineTo(x,py);
    }
    ctx.strokeStyle=c+'60'; ctx.lineWidth=lw;
    ctx.shadowColor=c; ctx.shadowBlur=18; ctx.stroke(); ctx.shadowBlur=0;
  });
}

/* 13 — PLASMA BURST  (purple/turquoise abstract vortex tunnel) */
function plasmaBurst(ctx, W, H, t, s) {
  const step=4;
  ctx.fillStyle='rgba(4,2,16,0.28)'; ctx.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=step){
    for(let x=0;x<W;x+=step){
      const dx=(x-W/2)/W*2, dy=(y-H/2)/H*2;
      const r2=dx*dx+dy*dy;
      const v=Math.sin(dx*4+t)+Math.sin(dy*4+t*.8)+Math.sin(r2*8-t*1.5)+Math.sin(Math.atan2(dy,dx)*3+t*.7);
      const n=(v+4)/8;
      ctx.fillStyle=`hsla(${n*320+180+t*40},85%,58%,0.07)`;
      ctx.fillRect(x,y,step,step);
    }
  }
}

/* 14 — VORTEX WORM  (purple/turquoise neon vortex spiral) */
function vortexWorm(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(4,2,20,0.18)'; ctx.fillRect(0,0,W,H);
  const cx=W/2, cy=H/2, rings=26;
  for(let r=0;r<rings;r++){
    const frac=r/rings, radius=frac*Math.min(W,H)*.52;
    const twist=t*2.2+frac*Math.PI*7;
    const hue=(frac*360+t*65)%360;
    ctx.beginPath();
    for(let i=0;i<=72;i++){
      const a=(i/72)*Math.PI*2;
      const wobble=Math.sin(a*5+t*2.2+frac*9)*14*frac;
      const x=cx+(radius+wobble)*Math.cos(a+twist);
      const y=cy+(radius+wobble)*.62*Math.sin(a+twist);
      i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }
    ctx.closePath();
    ctx.strokeStyle=`hsla(${hue},88%,64%,${(1-frac)*.5+.05})`;
    ctx.lineWidth=0.8; ctx.shadowColor=`hsl(${hue},88%,64%)`; ctx.shadowBlur=frac*18;
    ctx.stroke(); ctx.shadowBlur=0;
  }
}

/* 15 — GOLD CUBES  (blue flashing dots and glowing cubes) */
function goldCubes(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(4,4,2,0.18)'; ctx.fillRect(0,0,W,H);
  const G=60, cols=Math.ceil(W/G)+1, rows=Math.ceil(H/G)+1;
  for(let row=0;row<rows;row++){
    for(let col=0;col<cols;col++){
      const cx=(col+.5)*G, cy=(row+.5)*G;
      const wave=Math.sin(cx*.02+t*1.4)*Math.cos(cy*.02+t*1.0)*.5+.5;
      const hue=35+wave*45;
      // dot
      ctx.beginPath(); ctx.arc(cx,cy,2+wave*3,0,Math.PI*2);
      ctx.fillStyle=`hsla(${hue},90%,65%,${wave*.7+.1})`;
      ctx.shadowColor=`hsl(${hue},90%,65%)`; ctx.shadowBlur=wave*12; ctx.fill();
      // connecting lines
      if(col<cols-1){ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+G,cy);ctx.strokeStyle=`hsla(${hue},80%,60%,${wave*.25})`;ctx.lineWidth=.6;ctx.stroke();}
      if(row<rows-1){ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx,cy+G);ctx.strokeStyle=`hsla(${hue},80%,60%,${wave*.25})`;ctx.lineWidth=.6;ctx.stroke();}
    }
  }
  ctx.shadowBlur=0;
}

/* 16 — SPIRAL NEON  (spiral neon lines / golden spiral) */
function spiralNeon(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(8,4,2,0.14)'; ctx.fillRect(0,0,W,H);
  const cx=W/2, cy=H/2, arms=6;
  for(let arm=0;arm<arms;arm++){
    const off=(arm/arms)*Math.PI*2;
    for(let i=0;i<220;i++){
      const angle=i*.072+t*.58+off, radius=i*2.1;
      if(radius>Math.min(W,H)*.54)continue;
      const x=cx+Math.cos(angle)*radius, y=cy+Math.sin(angle)*radius*.72;
      const alpha=(i/220)*.58;
      const hue=(i*1.6+t*100+arm*60)%360;
      ctx.beginPath(); ctx.arc(x,y,1.5,0,Math.PI*2);
      ctx.fillStyle=`hsla(${hue},92%,64%,${alpha})`;
      ctx.shadowColor=`hsl(${hue},92%,64%)`; ctx.shadowBlur=7; ctx.fill();
    }
  }
  ctx.shadowBlur=0;
}

/* 17 — KALEIDOSCOPE PINK  (purple+yellow neon kaleidoscope) */
function kaleidoPink(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(6,2,16,0.22)'; ctx.fillRect(0,0,W,H);
  const cx=W/2, cy=H/2, sym=8;
  for(let k=0;k<sym;k++){
    ctx.save(); ctx.translate(cx,cy); ctx.rotate((k*Math.PI*2)/sym+t*.26);
    for(let i=0;i<7;i++){
      const r1=22+i*52+Math.sin(t*2+i)*22, r2=r1+44;
      const a1=t*(1.3+i*.22), a2=a1+.62;
      const hue=k%2===0?(280+i*14):(40+i*18);
      const grd=ctx.createLinearGradient(Math.cos(a1)*r1,Math.sin(a1)*r1,Math.cos(a2)*r2,Math.sin(a2)*r2);
      grd.addColorStop(0,`hsla(${hue},88%,68%,0)`);
      grd.addColorStop(.5,`hsla(${hue},88%,68%,.42)`);
      grd.addColorStop(1,`hsla(${hue},88%,68%,0)`);
      ctx.beginPath(); ctx.arc(0,0,r2,a1,a2); ctx.arc(0,0,r1,a2,a1,true); ctx.closePath();
      ctx.fillStyle=grd; ctx.fill();
    }
    ctx.restore();
  }
}

/* 18 — CYBER HIGHWAY  (yellow+purple cyber highway striped) */
function cyberHighway(ctx, W, H, t, s) {
  ctx.fillStyle='rgba(2,3,16,0.20)'; ctx.fillRect(0,0,W,H);
  const hy=H*.5, fov=360, cols=20, rows=18, gap=80;
  const ox=(t*.32*gap)%gap;
  for(let r=0;r<=rows;r++){
    const z=r*gap+ox, sc=fov/(fov+z), y=hy+(H-hy)*(1-sc*.95);
    const xL=W/2-(W*.9/2)*sc, xR=W/2+(W*.9/2)*sc;
    const wave=Math.sin(r*.38-t*3.5)*.5+.5;
    ctx.beginPath(); ctx.moveTo(xL,y); ctx.lineTo(xR,y);
    ctx.strokeStyle=`hsla(${55+wave*50},92%,64%,${Math.min(.55,sc*.68)})`;
    ctx.lineWidth=.7; ctx.shadowColor=`hsl(${55+wave*50},92%,64%)`; ctx.shadowBlur=wave*12; ctx.stroke();
  }
  for(let c=-cols;c<=cols;c++){
    const xa=W/2+c*(W*.9/(cols*2)), xb=W/2+c*(W*.9/cols);
    ctx.beginPath(); ctx.moveTo(xa,hy); ctx.lineTo(xb,H);
    ctx.strokeStyle=`hsla(${275},80%,65%,${.22-Math.abs(c)/cols*.16})`; ctx.lineWidth=.5; ctx.shadowBlur=0; ctx.stroke();
  }
  ctx.shadowBlur=0;
}

/* ═══════════════════════════════════════════════════════════
   Renderer dispatch
═══════════════════════════════════════════════════════════ */
const RENDERERS = {
  multiTunnel, cyberGrid, disco, auroral, warpStars, laserBeams,
  pinkNeonCubes, hexPulse, neonChannel, matrixFall, redStrobe, wavePulse,
  plasmaBurst, vortexWorm, goldCubes, spiralNeon, kaleidoPink, cyberHighway,
};

/* ═══════════════════════════════════════════════════════════
   Main component
═══════════════════════════════════════════════════════════ */
const VJBackground = () => {
  const { pathname } = useLocation();
  const canvasRef = useRef(null);
  const stateRef  = useRef({});

  const [animName, opacity, overlay] = useMemo(() => {
    if (ROUTE_MAP[pathname]) return ROUTE_MAP[pathname];
    const match = Object.entries(ROUTE_MAP)
      .filter(([r]) => pathname.startsWith(r))
      .sort((a, b) => b[0].length - a[0].length)[0];
    return match ? match[1] : ['hexPulse', 0.60, 'rgba(2,5,16,0.40)'];
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    stateRef.current = {};

    let W = canvas.width  = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    window.addEventListener('resize', resize, { passive: true });

    const fn = RENDERERS[animName] || RENDERERS.hexPulse;
    let t = 0, raf;
    const loop = () => { fn(ctx, W, H, t, stateRef.current); t += 0.016; raf = requestAnimationFrame(loop); };
    loop();

    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [animName]);

  return (
    <div style={{ position:'fixed', inset:0, zIndex:0, pointerEvents:'none', overflow:'hidden' }}>
      {/* Dark base */}
      <div style={{ position:'absolute', inset:0, background:'#030814' }} />

      {/* Animated canvas */}
      <canvas ref={canvasRef} style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity }} />

      {/* Readable overlay */}
      <div style={{ position:'absolute', inset:0, background:overlay }} />

      {/* Edge vignette */}
      <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 38%, rgba(2,5,18,0.65) 100%)' }} />

      {/* Slow-drifting ambient orbs */}
      {[
        { w:680,h:680,top:'0%',   left:'-10%', c:'rgba(0,212,255,0.042)', d:'20s'        },
        { w:540,h:540,top:'36%',  right:'-8%', c:'rgba(99,102,241,0.048)',d:'25s',dl:'6s'},
        { w:460,h:460,top:'66%',  left:'26%',  c:'rgba(168,85,247,0.038)',d:'18s',dl:'11s'},
        { w:400,h:400,top:'15%',  right:'20%', c:'rgba(236,72,153,0.032)',d:'22s',dl:'8s'},
      ].map((o,i)=>(
        <div key={i} style={{
          position:'absolute',width:o.w,height:o.h,top:o.top,left:o.left,right:o.right,
          borderRadius:'50%',background:`radial-gradient(circle,${o.c},transparent 70%)`,
          filter:'blur(70px)',animation:`vjFloat ${o.d} ease-in-out infinite`,animationDelay:o.dl||'0s',
        }}/>
      ))}

      <style>{`@keyframes vjFloat{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-26px) scale(1.08)}}`}</style>
    </div>
  );
};

export default VJBackground;
