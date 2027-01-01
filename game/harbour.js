import { layer, grad, random, aura, star, box, oval, disk, path, line, NAVY } from './paint.js';

// A cut-paper Arctic coastline, painted once behind the commentary booth.
function northernLights(c, rand) {
  box(c,0,0,320,800,0,grad(c,0,410,'#071435','#153567','#177992','#80dee1','#ffd39c'));
  for(let i=0;i<164;i++) {
    const x=rand()*320, y=rand()*239;
    if(i%19===0) star(c,x,y,1.5+rand()*4,'#caeffe');
    else disk(c,x,y,rand()+.2,'#dafaffaa');
  }
  c.save(); c.globalCompositeOperation='screen';
  for(let band=0;band<3;band++) {
    for(let x=-80;x<340;x++) {
      const f=x/320, y=120+band*30-100*f+38*Math.sin(f*6.4+band*.74)+15*Math.cos(f*11);
      const h=45+rand()*18+Math.sin(5*f+band)*25;
      const ink=band===1?'75fad6':band===0?'3289cd':'2fd88a';
      const g=grad(c,y-h*1.5,h*1.6,'#'+ink+'00','#'+ink+'0a','#'+ink+'26','#'+ink+'85','#'+ink+'00');
      line(c,[x+38,y-1.5*h,x,y+7],g,1.4);
    }
  }
  c.restore();
  aura(c,216,148,67,'#fff8b175'); disk(c,216,148,27,'#fffad9');
  disk(c,205,156,5,'#faeabe'); disk(c,228,147,3,'#fcefc6');
  for(const [x,y,w] of [[180,177,80],[48,163,62],[108,212,116],[202,200,99]]) {
    path(c,[x-w*.5,y,x+w*.23,y-4,x+w*.52,y-2,x+w*.64,y+1,x+w*.13,y+3],'#d4fff644');
  }
}

function summit(c,x,y,w,h,rock,snow) {
  path(c,[x-w*.58,y+h,x-.23*w,y+.35*h,x-.16*w,y+.31*h,x,y,x+.29*w,y+.58*h,x+.34*w,y+.55*h,x+.62*w,y+h],rock);
  path(c,[x-.44*w,y+h*.72,x-.23*w,y+h*.35,x-.16*w,y+h*.31,x,y,x+.29*w,y+h*.58,x+.11*w,y+h*.34,x+.13*w,y+h*.48,x,y+h*.12,x-.24*w,y+h*.81,x-.16*w,y+h*.47],snow);
  path(c,[x,y,x-.035*w,y+.11*h,x+.2*w,y+.76*h,x+.18*w,y+.54*h,x+.35*w,y+.72*h], '#e8ffff80');
}

function fir(c,x,y,w,h,color,light) {
  path(c,[x-w*.08,y,x,y-h,x+w*.09,y],color);
  for(let i=1;i<=5;i++) {
    const l=y-h+h*.185*i, r=w*(.14+i*.08);
    path(c,[x,l-.31*h,x-r*.78,l-.07*h,x-r*.62,l-.07*h,x-r,l,x+.19*r,l-.024*h,x+.98*r,l,x+.6*r,l-.08*h,x+.75*r,l-.055*h],color);
    if(light) path(c,[x,l-.31*h,x-r*.78,l-.07*h,x-.52*r,l-.09*h,x-r,l,x-r*.4,l-.05*h,x+r*.25,l-.06*h,x-r*.17,l-.15*h,x+.18*r,l-.14*h],light);
  }
}

function beacon(c,x,y) {
  c.save(); c.translate(x,y);
  path(c,[0,-94,-175,-131,-175,-90],'#ffe48340');
  path(c,[0,-94,150,-119,150,-97],'#ffefbb21');
  path(c,[-17,0,-10,-79,10,-79,17,0],'#f7e9cc',NAVY,3);
  path(c,[-12,-53,11,-68,13,-47,-14,-32],'#ff5843');
  path(c,[-16,-10,14,-29,16,-8,1,0,-16,0],'#ff5843');
  path(c,[2,-79,10,-79,17,0,7,0],'#35295355');
  box(c,-4,-20,8,20,3,'#14243e'); box(c,-4,-66,5,10,2,NAVY);
  box(c,-17,-82,34,6,2,NAVY); box(c,-9,-103,18,20,2,'#ffcc51',NAVY,3);
  line(c,[0,-117,0,-103],NAVY,2); disk(c,0,-118,2.5,'#ffa451');
  path(c,[-15,-103,0,-115,15,-103],'#992e40',NAVY,2);
  line(c,[-15,-81,-15,-88,15,-88,15,-81],NAVY,2);
  aura(c,0,-94,43,'#ffde5ebd'); disk(c,0,-94,6,'#fffad1');
  c.restore();
}

function cabin(c,x,y,s) {
  c.save(); c.translate(x,y); c.scale(s,s);
  box(c,-20,-21,39,21,1,'#ae4241'); box(c,10,-36,5,20,1,'#102440');
  path(c,[-23,-20,-12,-37,14,-37,23,-20],'#1a3458');
  path(c,[-22,-20,-12,-37,-2,-20,-2,0,-22,0],'#572b43');
  path(c,[-25,-21,-13,-39,15,-39,25,-21,1,-21,-12,-35,-21,-21],'#daf3ff');
  for(const dx of [-15,2,11]) { box(c,dx,-15,5,8,1,'#ffe97b'); aura(c,dx,-11,11,'#ff9d2570'); }
  c.restore();
}

export function paintHarbour() {
  return layer(320,800,c=>{
    const rand=random(492);
    northernLights(c,rand);
    summit(c,13,186,220,138,'#407ebb','#9ecae7');
    summit(c,169,213,218,130,'#4378ab','#b3deef');
    summit(c,291,169,214,168,'#174477','#86bedc');
    summit(c,234,225,163,104,'#245480','#afdaef');
    summit(c,58,236,201,107,'#203d6b','#a9dbf5');
    box(c,314,317,6,180,0,'#0a2950');
    box(c,0,310,320,270,0,grad(c,310,193,'#4ac4d6','#15548a','#102442'));
    for(let i=0;i<46;i++) fir(c,rand()*324,315,13,9+rand()*42,'#1d4161');
    path(c,[0,303,34,294,116,305,158,328,0,329],'#10304d');
    beacon(c,84,302);
    path(c,[0,308,37,299,63,293,101,298,125,311,160,316,174,329,0,346],'#0e2a48');
    path(c,[0,308,37,299,63,293,101,298,125,311,160,316,174,329,133,317,85,312,50,323,12,319,0,325],'#b5e6f5');
    path(c,[161,327,222,304,254,309,310,297,324,340,240,336],'#183555');
    cabin(c,203,318,.73); cabin(c,242,314,.87); cabin(c,279,323,1.13);
    path(c,[165,326,208,317,243,318,264,313,310,323,310,333,257,323,239,329,210,323],'#baeffe');
    for(let i=0;i<174;i++) {
      const x=rand()*310, y=337+rand()*136;
      line(c,[x,y,x+rand()*34,y],i%4===0?'#9dfaf776':'#0d335c52',.6+rand());
    }
    for(let i=0;i<34;i++) {
      const y=rand()*90, x=84+(rand()-.5)*(12+y*.54);
      line(c,[x-5,y+336,x+5+rand()*7,y+336],i%3?'#ffffb949':'#f9d48bbc',1+rand());
    }
    path(c,[0,361,45,389,97,438,208,443,277,395,320,381,320,566,0,587],'#184475');
    path(c,[0,386,81,430,198,441,323,399,325,528,0,543],'#84bddd');
    for(let i=0;i<13;i++) {
      const x=rand()<.5?rand()*69:235+rand()*85;
      fir(c,x,445+rand()*53,27+rand()*20,53+rand()*117,'#11335b','#669dc7');
    }
    fir(c,18,478,111,207,'#091e3a','#477da3'); fir(c,296,477,107,182,'#081f36','#427ea3');
    path(c,[0,473,64,452,143,465,275,446,322,451,322,536,0,530],'#d1eff6');
    path(c,[0,481,71,461,227,483,323,460,324,560,0,550],'#4389ae');
    box(c,0,501,320,299,0,grad(c,501,299,'#0d3450','#102943','#0b1c33'));
    for(let i=0;i<180;i++) {
      const x=rand()*320,y=rand()*479;
      disk(c,x,y,rand()**3*1.85+.22,'#ffffff9b');
    }
    for(let i=0;i<24;i++) {
      const x=rand()*320,y=rand()*496;
      if(i%7===0) star(c,x,y,4+rand()*3,'#ebffffdf');
    }
  },1.5);
}

// The booth operator is drawn in local coordinates, with a moving beak.
export function commentator(c,x,y,talk,blink) {
  c.save(); c.translate(x,y); c.rotate(-.09);
  const outline='#08192b', white='#f3fdff', gold='#ffae24';
  oval(c,2,26,51,61,outline);
  oval(c,2,40,40,43,white);
  oval(c,-46,31,13,35,outline,null,0,.7);
  oval(c,50,35,14,38,outline,null,0,-.43);
  path(c,[16,40,35,62,51,55,43,30,22,22],'#ad2231',outline,3);
  box(c,-47,18,95,23,11,'#ff4142',outline,4);
  for(const dx of [-25,-11,20]) line(c,[dx,23,dx+1,36],'#ff7772',3);
  disk(c,0,-18,55,outline);
  c.beginPath(); c.moveTo(-3,-39);
  c.bezierCurveTo(-49,-69,-69,27,-6,24);
  c.bezierCurveTo(45,29,59,-55,18,-48);
  c.quadraticCurveTo(5,-48,-3,-39); c.fillStyle=white; c.fill();
  for(const a of [-23,14]) {
    if(blink) line(c,[a-6,-17,a+5,-17],outline,3.5);
    else { oval(c,a,-20,5.4,8.1,outline); disk(c,a-1,-24,1.8,white); }
    oval(c,a+(a<0?-7:7),-6,8,4.3,'#ff897d');
  }
  oval(c,-6,talk?-1:-4,12,talk?10:6,'#f2731e',outline,2);
  path(c,[-22,-7,-7,-16,8,-8,-7,-3],gold,outline,2);
  c.beginPath(); c.arc(0,-21,55,Math.PI+.09,6.14); c.lineWidth=11;c.strokeStyle=outline;c.stroke();
  c.strokeStyle='#ffb625'; c.lineWidth=6;c.stroke();
  for(const side of [-1,1]) {
    box(c,side*51-11,-35,22,42,11,gold,outline,4);
    box(c,side*54-5,-28,10,25,5,'#ffda61');
  }
  line(c,[48,2,40,14,20,14],outline,4); box(c,8,8,19,12,6,NAVY,outline,2);
  c.restore();
}
