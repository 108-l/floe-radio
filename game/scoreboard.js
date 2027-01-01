import { box, disk, line, path, oval, heavy, label, colors, teams, grad, NAVY, MILK, SKY, MINT } from './paint.js';
import { granite } from './granite.js';
import { score } from './ends.js';

export function crest(c,x,y,team,k=1) {
  c.save();c.translate(x,y);c.scale(k,k);
  const ink='#0a1d37';
  if(!team) {
    path(c,[-23,-23,-6,-15,6,-15,23,-23,19,0,23,6,0,24,-23,6,-19,0],'#ff463e',ink,3);
    for(const d of [-1,1]) {
      path(c,[d*18,-16,d*10,-11,d*17,-6],ink);
      path(c,[d*21,4,d*11,3,0,10,0,21,d*20,6],'#fff6dc');
      path(c,[d*15,-4,d*5,0,d*4,5,d*10,3],ink);
    }
    path(c,[-5,10,5,10,0,16],ink);
  } else {
    path(c,[-21,-20,-6,-13,6,-13,21,-20,19,-6,23,0,19,13,0,23,-19,13,-23,0,-19,-6],'#ffbd24',ink,3);
    for(const d of [-1,1]) {
      disk(c,d*10,1,10,'#fff8d1',ink,1.9); disk(c,d*9,1,5,ink);disk(c,d*10,0,1.5,MILK);
      line(c,[d*19,-11,0,-5],ink,3);
    }
    path(c,[-5,8,0,15,5,8,0,5],ink);
  }
  c.restore();
}

function station(c) {
  c.save();c.translate(43,46);c.rotate(-.28);
  line(c,[-12,-13,-11,-18,9,-18,13,-10],MINT,5);
  box(c,-22,-10,44,23,10,MILK);
  box(c,-23,0,46,5,1,'#163e5d');
  for(const sign of [-1,1]) {
    for(const r of [30,36]) {
      c.beginPath();c.arc(0,0,r,sign>0?-.32:Math.PI-.32,sign>0?.32:Math.PI+.32);
      c.strokeStyle=MINT;c.lineWidth=2.5;c.stroke();
    }
  }
  c.restore();
  heavy(c,'FLOE RADIO',87,35,33,MILK,'left',198,-.135);
  label(c,'C U R L I N G   C L U B',88,63,14,MINT,'left',800,197);
}

function hammer(c,x,y) {
  c.save(); c.translate(x,y);c.rotate(.61);
  box(c,-2,-4,4,16,1,MILK);
  box(c,-9,-8,18,7,1.6,MILK);
  c.restore();
}

export function matchBoard(c,m,review=null) {
  box(c,0,0,307,800,0,grad(c,0,800,'#0d3046','#122b43','#0a1b32'));
  station(c);
  box(c,0,89,307,55,0,'#0a1c31');
  line(c,[0,89,307,89],'#4882a2');
  const drill=m.mode==='practice', extra=m.end>m.limit;
  heavy(c,drill?'Practice':extra?'Extra end':'End '+m.end,17,116,29,MILK,'left',151);
  if(!drill && !extra) label(c,'/ '+m.limit,112,119,19,'#9cbcd5');
  label(c,drill?'Draw drill':m.mode==='puzzle'?'Challenge '+(m.puzzle+1):m.mode==='duo'?'Local 2P':m.level==='pro'?'Pro skip':'Club skip',289,117,16,MINT,'right',700,131);
  const start=Math.max(0,m.end-3);
  for(let j=0;j<3;j++) label(c,String(start+j+1),164+j*30,164,15,j+1+start===m.end?MINT:'#94afc7','center',800);
  label(c,'TEAM',19,164,13,'#93bad2');label(c,'TOT',270,164,14,'#d0edfe','center');
  for(let team=0;team<2;team++) {
    const y=206+team*57;
    box(c,12,y-25,282,51,7,'#08192e','#2c5068',1.5);
    box(c,12,y-23,5,47,2,colors[team]);
    crest(c,43,y,team,.78);
    heavy(c,teams[team],71,y,21,team?'#ffce38':'#ff645c','left',68);
    for(let i=0;i<3;i++) {
      const n=m.lines[i+start]?.[team];
      if(m.end===i+start+1) box(c,151+i*30,y-18,26,36,4,'#274058');
      label(c,n??'–',164+i*30,y,20,n==null?'#7b9eb7':MILK,'center',800);
    }
    box(c,247,y-21,43,42,5,team?'#ffcd36':'#ee3841');
    heavy(c,String(m.totals[team]),269,y,30,team?'#172941':MILK,'center',39);
  }
  if(!drill) {
    hammer(c,29,314);
    label(c,'Hammer',50,314,18,MILK);
    label(c,teams[m.hammer],288,314,19,m.hammer?colors[1]:'#ff7970','right',850);
  } else {
    label(c,'Scoring draws',18,314,17);label(c,m.best+' / '+m.attempts,289,314,18,MINT,'right');
  }
  line(c,[16,338,290,338],'#466782');
  const side=review?.team??m.team;
  const complete=m.phase==='end';
  const n=complete?4:Math.floor(Math.max(0,m.index-(review&&m.phase!=='settled'?1:0))/2)+1;
  const title=drill?'Draw to button':complete?'End complete':teams[side]+' to throw';
  label(c,review?teams[side]+' replay':m.phase==='glide'||m.phase==='settled'?teams[side]+' on ice':title,18,361,18,MILK,'left',800,185);
  label(c,drill?'#'+(m.attempts+1):'Rock '+n+'/4',288,362,16,SKY,'right');
  for(let i=0;i<4;i++) {
    const used=i<n-1 || (i===n-1 && (complete || m.phase==='settled'));
    const x=43+i*48;
    if(i===n-1 && !complete) disk(c,x,399,20,null,MINT,2);
    granite(c,x,399,14.7,side,-.35,used?.23:1);
  }
  if(!drill && m.index===7 && !complete && !review) {
    box(c,217,384,73,30,5,'#a14631'); label(c,'LAST',253,399,15,'#fff2ce','center',900);
  } else if(!drill) {
    const live=score(m.stones);
    label(c,live.team===null?'Blank':teams[live.team]+' +'+live.points,288,400,15,live.team===null?'#86acc3':live.team?colors[1]:'#ff7970','right',700,79);
  }
  line(c,[16,433,290,433],'#466782');
}
