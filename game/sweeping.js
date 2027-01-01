import { X, Y } from './sheet.js';
import { box, disk, oval, line, path, star, grad, colors, MILK, TAU, NAVY } from './paint.js';

export function brushTrack(c,trail,camera,team) {
  const hue=team?'#dda01d':'#f33e43';
  const points = trail.map(p=>({x:X(p.x),y:Y(p.y,camera),s:p.s})).filter(p=>p.y<916 && p.y>-95);
  if(points.length<2) return;
  const stripe=points.flatMap(p=>[p.x,p.y]);
  line(c,stripe,team?'#ffbe342f':'#ff4b6236',37);
  line(c,stripe,'#ffffffe0',8);
  for(const side of [-1,1]) line(c,points.flatMap(p=>[p.x+side*17,p.y]),hue+'8c',2.5);
  line(c,stripe,hue,3.1);
  // Each sweep leaves a distinct transverse fan across the running line.
  for(let i=0;i<points.length;i++) {
    const {x,y,s}=points[i];
    if(s<.1 || i%2) continue;
    const dx=6*Math.cos(i*1.4),w=27+6*Math.sin(i*.7), sign=i%4?1:-1;
    line(c,[x-w+dx,y+7*sign,x+w+dx,y-7*sign],'#2773a38f',6.5);
    line(c,[x-w+dx,y+7*sign-2,x+w+dx,y-7*sign-2],'#fffffff5',4.5);
    if(i%6===0) disk(c,x+w+9,y-3,2.5,'#3abde1');
    if(i%8===0) star(c,x-w-8,y,5,'#fff');
  }
}

function teammate(c,x,y,side,team,stroke) {
  c.save(); c.translate(x,y); c.scale(side,1);
  const ink='#091c35', red=team?'#ffbd18':'#ed3441', light=team?'#ffe66e':'#ff6558';
  const sx=112+5*stroke, sy=-25+side*21, tx=15+35*stroke,ty=-49+side*14;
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

export function sweepCrew(c,s,camera,time,strength) {
  const x=X(s.x), y=Y(s.y,camera);
  if(y<-90 || y>920 || strength<.05) return;
  c.save();c.globalAlpha*=Math.min(1,strength*2.3);
  const stroke=Math.sin(time*TAU*3.5);
  for(const side of [-1,1]) teammate(c,x,y,side,s.team,stroke);
  for(let j=0;j<43;j++) {
    const phase=(time*2+j*.13)%1;
    const dx=(j%2?1:-1)*(14+59*phase+13*Math.sin(j*11));
    const dy=-55+phase*95+17*Math.cos(j*13);
    disk(c,x+dx,y+dy,(1-phase)*2.8+.8,j%3?'#ffffff':'#78cde9');
    if(j%10===0) star(c,x+dx,y+dy,6-3*phase,'#ffffff');
  }
  c.restore();
}
