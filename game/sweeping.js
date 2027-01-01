import { X, Y, LEFT, WIDTH } from './sheet.js';
import { box, disk, oval, line, path, star, MILK, TAU } from './paint.js';

export function brushTrack(c,trail,camera,team) {
  const hue=team?'#dda01d':'#f33e43';
  const points = trail.map(p=>({x:X(p.x),y:Y(p.y,camera),s:p.s})).filter(p=>p.y<916 && p.y>-95);
  if(points.length<2) return;
  const stripe=points.flatMap(p=>[p.x,p.y]);
  line(c,stripe,team?'#ffbe342f':'#ff4b6236',37);
  line(c,stripe,'#ffffffe0',8);
  for(const side of [-1,1]) line(c,points.flatMap(p=>[p.x+side*17,p.y]),hue+'8c',2.5);
  line(c,stripe,hue,3.1);
  // Lay down a polished blue stripe with curved, overlapping brush strokes.
  const wet=points.filter(p=>p.s>.11);
  for(let i=1;i<wet.length;i++) {
    const p=wet[i-1], q=wet[i];
    if(p.y-q.y>19) continue;
    line(c,[p.x,p.y,q.x,q.y],'#4db8df44',54);
    for(const d of [-1,1]) line(c,[p.x+24*d,p.y,q.x+24*d,q.y],'#ffffffcb',3.5);
  }
  for(let i=0;i<points.length;i++) {
    const {x,y,s}=points[i];
    if(s<.1) continue;
    const dx=6*Math.cos(i*1.4),w=26+4*Math.sin(i*.7),sign=Math.sin(i*.56);
    c.beginPath();c.moveTo(x-w+dx,y+sign*10);
    c.quadraticCurveTo(x+dx,y-8,x+w+dx,y-sign*10);
    c.strokeStyle='#2478999c';c.lineWidth=5;c.stroke();
    c.strokeStyle='#f1ffffee';c.lineWidth=3.5;c.stroke();
    for(const d of [-1,1]) {
      disk(c,x+d*(w+6+5*Math.sin(20*i)),y-3,1.65,'#2ebbe3');
      disk(c,x+d*(w+10),y+1,2,'#ffffff');
    }
    if(i%7===0) star(c,x-w-12,y,7,'#fff');
  }
}

function teammate(c,x,y,side,team,stroke,reach) {
  c.save(); c.translate(x,y); c.scale(side,1);
  const ink='#091c35', red=team?'#ffbd18':'#ed3441', light=team?'#ffe66e':'#ff6558';
  const sx=reach+5*stroke, sy=-31+side*24, tx=19+29*stroke,ty=-62+side*23;
  oval(c,sx+5,sy+10,32,49,'#1430472f',null,0,-.51);
  c.save(); c.translate(sx,sy); c.rotate(-.3);
  for(const i of [-1,1]) {
    const p=28+i*stroke*12;
    line(c,[8,4,21+i*10,p-6,29+i*22,p+15],ink,16);
    line(c,[8,4,21+i*10,p-6,29+i*22,p+15],'#224461',9);
    oval(c,30+i*22,p+13,8,15,ink,'#e7f7ff',1.5,-.42);
  }
  oval(c,1,0,26,33,red,ink,3,-.5);
  path(c,[6,-25,18,-14,24,0,24,13,13,26,8,12,4,-10],MILK);
  line(c,[9,2,20,17],red,3);
  c.restore();
  line(c,[tx+3,ty+4,sx+37,sy+24],'#17365048',8);
  line(c,[tx,ty,sx+34,sy+18],ink,6);
  line(c,[tx,ty-1,sx+34,sy+17],'#f4f3ed',2.4);
  for(const i of [-1,1]) {
    const elbowX=sx-23+i*10,elbowY=sy+26*i;
    const handX=i<0?tx+(sx-tx)*.48:sx+7, handY=i<0?ty+(sy-ty)*.51:sy+12;
    const sleeve=[sx+i*6,sy+i*15,elbowX,elbowY,handX,handY];
    line(c,sleeve,ink,18);line(c,sleeve,red,13);line(c,[elbowX,elbowY,handX,handY],light,7);
    disk(c,handX,handY,8,ink);disk(c,handX-1,handY-2,5,'#35566f');
  }
  // Ribbed wool hats and a white pom, seen directly from above.
  disk(c,sx-10,sy-6,21,ink); disk(c,sx-13,sy-9,18,red);
  c.save(); c.translate(sx-13,sy-9);c.rotate(-.5);
  for(const i of [-9,-3,3,9]) line(c,[i,-12,i+3,11],light,2.5);
  line(c,[-14,-9,-3,-14,10,-12],MILK,6);
  disk(c,3,2,7,ink);disk(c,2,0,6,MILK);c.restore();
  c.save();c.translate(tx,ty); c.rotate(stroke*.23);
  box(c,-10,-20,22,42,6,ink);box(c,-8,-18,12,37,4,'#ffbc2d');
  box(c,-10,-16,4,32,2,MILK);
  for(let j=-12;j<=12;j+=6) line(c,[-5,j,1,j],'#c65b0c',1.5);
  c.restore(); c.restore();
}

export function sweepCrew(c,s,camera,time,strength,rocks) {
  const x=X(s.x), y=Y(s.y,camera);
  if(y<-90 || y>920 || strength<.05) return;
  c.save();c.globalAlpha*=Math.min(1,strength*2.3);
  const stroke=Math.sin(time*TAU*3.5);
  for(const side of [-1,1]) {
    const space=side<0?x-LEFT:LEFT+WIDTH-x;
    if(space<120)continue;
    const crowded=rocks.some(r=>r!==s && Math.abs(X(r.x)-x-117*side)<62 && Math.abs(Y(r.y,camera)-y+31-24*side)<70);
    const reach=Math.min(crowded?181:119,space-52);
    teammate(c,x,y,side,s.team,stroke,reach);
  }
  for(let j=0;j<43;j++) {
    const phase=(time*2+j*.13)%1;
    const dx=(j%2?1:-1)*(14+59*phase+13*Math.sin(j*11));
    const dy=-55+phase*95+17*Math.cos(j*13);
    disk(c,x+dx,y+dy,(1-phase)*2.8+.8,j%3?'#ffffff':'#78cde9');
    if(j%10===0) star(c,x+dx,y+dy,6-3*phase,'#ffffff');
  }
  c.restore();
}
