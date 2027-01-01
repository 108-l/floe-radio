import { R, HOUSE } from './ice.js';
import { X, Y, SCALE, CX, TEE } from './sheet.js';
import { disk, oval, box, path, line, label, grad, random, colors, NAVY, MILK, TAU } from './paint.js';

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
    for (const s of stones) if(marked.includes(s.id)) {
      const x=X(s.x),y=Y(s.y,camera), m=Math.hypot(s.x,s.y);
      const side=x>CX?-1:1;
      line(c,[x+side*18,y-19,x+side*34,y-35,x+side*89,y-35],NAVY,2);
      box(c,x+side*71-41,y-53,82,26,5,NAVY);
      label(c,(m*100).toFixed(1)+' cm',x+side*71,y-40,14,MILK,'center');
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

export function miniEnd(c,x,y,stones,active,sim) {
  c.save();c.translate(x,y);
  box(c,-71,-67,142,183,15,'#071d38d9','#d8f3fd',2);
  box(c,-61,-57,122,162,8,'#cfeaff');
  const k=24;
  for(const [r,col] of [[HOUSE,'#1a65b6'],[1.22,MILK],[.61,'#ec3e46'],[.15,MILK]]) disk(c,0,0,r*k,col);
  line(c,[0,-57,0,105],NAVY); line(c,[-61,0,61,0],NAVY);
  if(sim) {
    const points=sim.path.filter(p=>p.y>-4.3 && p.tick<(sim.impact?.tick??Infinity)).flatMap(p=>[p.x*k,-p.y*k]);
    if(points.length>2) dashed(c,points,NAVY,1.6,[3,4]);
  }
  for(const s of stones) {
    const py=Math.min(100,-s.y*k);
    if(s.id===active) disk(c,s.x*k,py,8,null,NAVY,1.5);
    disk(c,s.x*k,py,4,colors[s.team],NAVY,1.5);
  }
  c.restore();
}
