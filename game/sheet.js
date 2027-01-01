import { HOUSE, WALL, HOG, R, clamp } from './ice.js';
import { layer, random, label, heavy, line, box, disk, oval, path, grad, star, TAU, NAVY } from './paint.js';

export const LEFT = 322, WIDTH = 646, CX = LEFT + WIDTH/2, SCALE = WIDTH/(2*WALL), TEE = 318;
export const X = x => CX + x*SCALE;
export const Y = (y, camera=TEE) => camera - y*SCALE;
const buttonY = 344;

function pebbleIce(c, w, h, rand) {
  const frost=c.createLinearGradient(0,0,w,0);
  for(const [pos,col] of [[0,'#99c8dd'],[.025,'#c2e3f2'],[.2,'#deeff7'],[.54,'#f8fcff'],[.84,'#e4f5fa'],[.986,'#c1dfe9'],[1,'#97bed5']]) frost.addColorStop(pos,col);
  box(c,0,0,w,h,0,frost);
  // Irregular strips of scraped and refrozen ice.
  for(let i=0;i<900;i++) {
    const x=rand()*w,y=rand()*h;
    line(c,[x,y,x+rand()*3-1.5,y+50+rand()*560],i%3 ? '#ffffff22':'#5c9daf0e',.45+rand()*3);
  }
  for(let i=0;i<60;i++) {
    const x=rand()*w,y=rand()*h;
    const g=c.createRadialGradient(x,y,3,x,y,73);g.addColorStop(0,'#ffffff55');g.addColorStop(1,'#ffffff00');
    disk(c,x,y,73,g);
  }
}

function freezeHouse(c) {
  const x=WIDTH/2, y=buttonY, r=HOUSE*SCALE;
  disk(c,x,y,r+3,'#fdfefe','#1c405b',2);
  disk(c,x,y,r,grad(c,y-r,r*2,'#10579f','#167dcc','#1659ae','#0a4684'),'#143f76',2);
  disk(c,x,y,r-6,null,'#8ccffd8f',2);
  disk(c,x,y,r-12,null,'#0f418575',1);
  disk(c,x,y,r*.6667,grad(c,y-r,r*1.8,'#d6ecf9','#fafcfe','#d5f1fc'),'#143f75',2);
  disk(c,x,y,r*.3333,grad(c,y-84,170,'#f02b40','#ff514e','#cf1435'),'#b12640',2);
  disk(c,x,y,r*.3333-5,null,'#ffb5a5aa',1.5);
  disk(c,x,y,21.5,'#f2fcfe','#952740',1.8);
  for(let i=0;i<64;i++) {
    const a=i*TAU/64, dx=Math.cos(a), dy=Math.sin(a), reach=i%8?6:13;
    line(c,[x+dx*(r-9),y+dy*(r-9),x+dx*(r-reach-9),y+dy*(r-reach-9)],i%8?'#afd8f99c':'#b7f1fc',i%8?1.5:3);
  }
  for(const side of [-1,1]) {
    // Compass arrows and snow crystals painted under the ice.
    const px=x+side*(r-42);
    for(let j=0;j<3;j++) {
      c.save(); c.translate(px,y);c.rotate(j*Math.PI/3);
      line(c,[-16,0,16,0],'#caedffae',2.3);
      for(const a of [-1,1]) line(c,[a*10,-4,a*6,0,a*10,4],'#caedffae',2.3);
      c.restore();
    }
  }
  line(c,[0,y-r,WIDTH,y-r],'#355d79af',2);
  line(c,[0,y,WIDTH,y],'#123855a1',1.7);
  line(c,[x,0,x,2460],'#123855ab',1.7);
  disk(c,x,y,3.5,NAVY);
  const hy=y-HOG*SCALE;
  box(c,0,hy-6,WIDTH,12,0,'#cf2541');
  for(const side of [22,WIDTH-22]) label(c,'HOG',side,hy+23,14,'#a72f46','center',900);
  const hackY=y+12.4*SCALE;
  for(const side of [-1,1]) {
    box(c,x+side*24-13,hackY+24,26,39,6,'#506077','#2d3b48',3);
    box(c,x+side*24-9,hackY+29,18,22,4,'#26364b');
  }
  for(let i=0;i<2;i++) {
    const u=i?WIDTH-80:80;
    star(c,u,y-222,11,'#86aec3');
    line(c,[u-27,y-222,u-14,y-222],'#86aec3',2);
    line(c,[u+14,y-222,u+27,y-222],'#86aec3',2);
  }
}

function rinkTexture() {
  return layer(WIDTH,2480,c=>{
    const rand=random(8713);
    pebbleIce(c,WIDTH,2480,rand);
    freezeHouse(c);
    for(let i=0;i<15500;i++) {
      const x=rand()*WIDTH,y=rand()**1.45*2450;
      disk(c,x,y,.15+rand()*.86,i%4?'#ffffff51':'#0b365821');
    }
    for(let i=0;i<1600;i++) {
      const x=rand()*WIDTH,y=rand()**1.4*2440, d=rand()*137;
      c.strokeStyle= i%4?'#ffffff42':'#1748781a';c.lineWidth=rand()*.9+.3;
      c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x-10,y+18,x+rand()*d-d*.5,y+d); c.stroke();
    }
    for(let i=0;i<28;i++) {
      const x=rand()*WIDTH,y=rand()*860;
      star(c,x,y,2+rand()*3,'#ffffffb0');
    }
    for (let i=0;i<=27;i++) {
      const y=buttonY+(i-4)*SCALE*.5;
      for(const [x,dx] of [[0,1],[WIDTH,-1]]) {
        line(c,[x,y,x+dx*(i%2?10:17),y],'#35597c8c',2);
      }
    }
    heavy(c,'FLOE   RADIO',WIDTH/2,buttonY+796,74,'#4089aa1f','center',480,-.14);
    for(const side of [-1,1]) {
      const x=WIDTH/2+side*176;
      for(let i=0;i<3;i++) line(c,[x-26,1675+i*39,x,1656+i*39,x+26,1675+i*39],'#5c9bb166',11);
    }
  },1.5);
}

let texture;
export function drawSheet(c, camera) {
  if(!texture) texture=rinkTexture();
  const y=buttonY-camera, ratio=texture.height/2480;
  c.drawImage(texture,0,y*ratio,texture.width,800*ratio,LEFT,0,WIDTH,800);
  for(const edge of [LEFT-16,LEFT+WIDTH]) {
    box(c,edge,0,16,800,0,'#102b3f');
    box(c,edge+3,0,10,800,0,'#a64731');
    box(c,edge+4,0,6,800,0,'#df8850');
    box(c,edge+4,0,2,800,0,'#ffda8c');
    for(let k=0;k<6;k++) {
      const y=(k*174+camera+74)%1044-6;
      box(c,edge+1,y,14,37,2,'#213449');
      box(c,edge+4,y+3,8,29,1,'#698697');
      for(const s of [9,26]) disk(c,edge+8,y+s,2,'#172f41');
    }
  }
  if(camera>275) {
    for(const x of [CX-120,CX+120]) line(c,[x-29,35,x+29,35],'#366a8c77',2);
    heavy(c,'FLOE   •   CURLING',CX,36,18,'#366583','center',164,-.09);
  }
}

export function followStone(active,elapsed,lastCamera) {
  const goal = active ? clamp(532+active.y*SCALE, -1315, TEE) : TEE;
  const f=clamp(elapsed/.43,0,1);
  const start=TEE+(goal-TEE)*f*f*(3-2*f);
  return lastCamera==null ? start : lastCamera+clamp(start-lastCamera,-150,150);
}
