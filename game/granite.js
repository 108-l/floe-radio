import { R, HOUSE } from './ice.js';
import { X, Y, SCALE, CX, TEE } from './sheet.js';
import { disk, oval, box, line, label, grad, random, colors, NAVY, MILK, TAU } from './paint.js';

const shell = ['#ad102e','#c76809'], bright = ['#ff5549','#ffd136'];

export function granite(c,x,y,r,team,angle=0,alpha=1) {
  c.save(); c.translate(x,y); c.scale(r/24,r/24); c.globalAlpha*=alpha;
  const glint = team ? '#fff7af' : '#ffb297';
  oval(c,2,4,25,24,'#061e3545'); oval(c,2,6,22,22,'#031d3150');
  disk(c,0,0,24,grad(c,-23,46,'#f1f8ff','#7a899c','#324155','#122137'),'#081c32',2.3);
  disk(c,0,-1,21.3,grad(c,-22,44,'#f6ffff','#889caf','#47556b','#9eb0bd'),'#253b53',1.1);
  const rdm=random(6);
  for(let i=0;i<90;i++) {
    const a=rdm()*TAU, d=15+rdm()*6;
    disk(c,d*Math.sin(a),d*Math.cos(a)-1,.28+rdm()*.7,i%3?'#07183083':'#ffffffaf');
  }
  disk(c,0,-1,17.9,shell[team],'#17273c',1);
  disk(c,0,-3,16.5,grad(c,-20,34,glint,bright[team],bright[team],shell[team]));
  c.beginPath(); c.arc(0,-2,14.9,3.44,5.31); c.lineWidth=1.9; c.strokeStyle=glint;c.stroke();
  c.translate(0,-3); c.rotate(angle);
  box(c,-12,-1,23,7,3,'#16091370');
  disk(c,7,0,5.7,shell[team],NAVY,1);
  box(c,-14,-4.5,26,8.2,4,glint,'#381c26',1.65);
  box(c,-12,-2.2,22,4.3,2,bright[team]);
  line(c,[-9,-3,7,-3],'#fff5ca',1.25);
  c.restore();
}

export function stonesInPlay(c,stones,camera,activeId,marked=[],showMeasure=false) {
  for(const s of stones) {
    const x=X(s.x), y=Y(s.y,camera), r=R*SCALE;
    if(y < -32 || y>830) continue;
    if(s.id===activeId) {
      disk(c,x,y,r+8,'#fffffe60',colors[s.team],2);
      disk(c,x,y,r+5,null,'#ffffffbf',3);
    }
    if(marked.includes(s.id)) {
      disk(c,x,y,r+6,null,'#142d45d9',4);
      disk(c,x,y,r+6,null,'#ffffde',2.3);
    }
    granite(c,x,y,r,s.team,s.angle);
  }
  if (showMeasure) {
    const tags=[];
    for (const s of stones) if(marked.includes(s.id)) {
      const x=X(s.x),y=Y(s.y,camera), m=Math.hypot(s.x,s.y);
      let bx=x, by=y-46;
      for(let i=0;i<24;i++) {
        const angle=-Math.PI/4+Math.PI*i/4;
        bx=x+Math.cos(angle)*(96+Math.floor(i/8)*52);
        by=y+Math.sin(angle)*(65+Math.floor(i/8)*38);
        if(bx<CX-274 || bx>CX+274 || by<66 || by>625)continue;
        if(tags.some(p=>Math.abs(p.x-bx)<88 && Math.abs(p.y-by)<34))continue;
        if(stones.some(r=>Math.abs(X(r.x)-bx)<70 && Math.abs(Y(r.y,camera)-by)<43))continue;
        break;
      }
      tags.push({x:bx,y:by});
      const a=Math.atan2(by-y,bx-x);
      line(c,[x+Math.cos(a)*24,y+Math.sin(a)*24,bx,by],NAVY,2);
      box(c,bx-41,by-13,82,26,5,NAVY);
      label(c,(m*100).toFixed(1)+' cm',bx,by,14,MILK,'center');
    }
  }
}

function dashed(c,points,color,width,dash,offset=0) {
  c.save(); c.setLineDash(dash);c.lineDashOffset=offset;c.lineCap='round';
  line(c,points,color,width); c.restore();
}

export function drawPrediction(c,sim,team,clock,guided=true) {
  const arc=[],after=[];
  for(const p of sim.path) {
    if(Y(p.y)>827) continue;
    (p.tick>(sim.impact?.tick??Infinity)?after:arc).push(X(p.x),Y(p.y));
  }
  if(arc.length<2) return;
  const x=arc.at(-2),y=arc.at(-1);
  line(c,arc,'#ffffff99',10);
  dashed(c,arc,'#0c2e49cc',4.8,[9,12],-clock*17);
  if(sim.impact && guided) {
    const target=sim.stones.find(s=>s.id===sim.hit);
    if (target) dashed(c,[X(sim.impact.x),Y(sim.impact.y),X(target.x),Y(target.y)],'#112740b8',3,[4,8]);
    if (after.length>=4) dashed(c,[x,y,...after],'#0d385a9c',3,[5,9]);
  }
  const end=sim.stones.find(s=>s.id===sim.id);
  if(end && guided) granite(c,X(end.x),Y(end.y),R*SCALE,team,end.angle,.38);
  const r=26;
  disk(c,x,y,r,null,'#fffdf0',5);disk(c,x,y,r,null,NAVY,2.7);
  for(let i=0;i<4;i++) {
    const dx=Math.cos(i*TAU/4),dy=Math.sin(i*TAU/4);
    line(c,[x+dx*20,y+dy*20,x+dx*35,y+dy*35],'#fffdf0',6);
    line(c,[x+dx*20,y+dy*20,x+dx*35,y+dy*35],NAVY,3);
  }
  if(arc.length>12) {
    const px=arc[0],py=arc[1];
    for(let i=0;i<2;i++) {
      const a=py-79+i*20;
      line(c,[px-11,a,px,a-10,px+11,a],'#fff',8);
      line(c,[px-11,a,px,a-10,px+11,a],NAVY,4);
    }
  }
}

export function comparison(c,f,camera) {
  const path=f.forecast.path.filter(p=>Y(p.y,camera)<850 && p.tick<(f.forecast.impact?.tick??Infinity));
  if(path.length<2 || !f.trail.some(p=>p.s>.05))return;
  const pts=path.flatMap(p=>[X(p.x),Y(p.y,camera)]);
  dashed(c,pts,'#ffffffe0',6,[5,8]); dashed(c,pts,'#142c49e8',3.1,[5,8]);
  disk(c,pts.at(-2),pts.at(-1),R*SCALE,'#1939503c','#142c49cc',2);
}

export function miniEnd(c,x,y,stones,active,sim) {
  c.save();c.translate(x,y);
  box(c,-71,-67,142,183,15,'#071d38d9','#d8f3fd',2);
  box(c,-61,-57,122,162,8,'#cfeaff');
  const k=16;
  for(const [r,col] of [[HOUSE,'#1a65b6'],[1.22,MILK],[.61,'#ec3e46'],[.15,MILK]]) disk(c,0,0,r*k,col);
  line(c,[0,-57,0,105],NAVY); line(c,[-61,0,61,0],NAVY);
  if(sim) {
    const points=sim.path.filter(p=>p.y>-6.4 && p.tick<(sim.impact?.tick??Infinity)).flatMap(p=>[p.x*k,-p.y*k]);
    if(points.length>2) dashed(c,points,NAVY,1.6,[3,4]);
    if(points.length>=2)disk(c,points.at(-2),points.at(-1),5.5,'#fff9',NAVY,1.8);
  }
  for(const s of stones) {
    const py=Math.min(100,-s.y*k);
    if(s.id===active) disk(c,s.x*k,py,8,null,NAVY,1.5);
    disk(c,s.x*k,py,4,colors[s.team],NAVY,1.5);
  }
  c.restore();
}

// Sample only recorded frames up to the current replay position.
export function hitTrails(c,f,camera,tick) {
  if(!f?.hits.length || f.hits[0].tick>tick)return;
  for(const s of f.before) {
    const pts=[X(s.x),Y(s.y,camera)];
    let lastX=s.x,lastY=s.y;
    for(const frame of f.frames) {
      if(frame.tick>tick)break;
      const r=frame.stones.find(a=>a.id===s.id);
      if(!r)break;
      if(Math.hypot(r.x-lastX,r.y-lastY)<.025)continue;
      pts.push(X(r.x),Y(r.y,camera)); lastX=r.x; lastY=r.y;
    }
    if(pts.length<6)continue;
    const stroke=s.team?'#ffbf22':'#fa4739';
    line(c,pts,'#12254092',9);line(c,pts,stroke,5);
    dashed(c,pts,'#fffffe',2,[4,8]);
    disk(c,pts[0],pts[1],18,'#ffffff4d',NAVY,1.7);
    if(pts.length>18) {
      const a=Math.floor(pts.length*.25)*2;
      const angle=Math.atan2(pts[a+1]-pts[a-1],pts[a]-pts[a-2]);
      c.save();c.translate(pts[a],pts[a+1]);c.rotate(angle);
      line(c,[-6,-8,4,0,-6,8],NAVY,7);line(c,[-6,-8,4,0,-6,8],stroke,4.5);c.restore();
    }
    const gone=f.out.some(r=>r.id===s.id) && !f.frames[Math.min(f.frames.length-1,Math.floor(tick/2))]?.stones.some(a=>a.id===s.id);
    if(gone) {
      const ex=pts.at(-2),ey=pts.at(-1);
      disk(c,ex,ey,14,NAVY,stroke,2.5);
      for(const d of [-1,1])line(c,[ex-6,ey-d*6,ex+6,ey+d*6],MILK,3);
    }
  }
}
