import { colors, teams, disk, box, oval, line, path, label, heavy, grad, MILK, NAVY, MINT, SKY } from './paint.js';
import { score, distance } from './ends.js';
import { calls, planShot } from './match.js';
import { paintHarbour, commentator } from './harbour.js';
import { matchBoard, crest } from './scoreboard.js';

let coast;
const MIN=-5.6, RANGE=11.6;
export const weightAt = x => (x-26)/254*RANGE+MIN;

function meter(c,x,y,w,f,fill,thumb=false) {
  box(c,x,y,w,11,5,'#041724','#40617c');
  if(f>0) box(c,x,y,w*f,11,5,fill);
  if(thumb) {disk(c,x+w*f,y+5,10,'#eefeff','#102b41',2.5);disk(c,x+w*f,y+5,4,'#1c6479');}
}

export function key(c,x,y,word,w=32) {
  box(c,x-w/2,y-12,w,25,5,'#172c43','#6e8ca4',1.5);
  label(c,word,x,y,14,'#e2f6ff','center',700,w-5);
}

export function controlButton(c,ui,id,x,y,w,h,title,type='soft',size=18) {
  const on=ui.hover===id || ui.focus===id;
  const fill=type==='go'?MINT:type==='red'?'#ff5447':type==='selected'?'#215c73':type==='glass'?'#071830dd':'#193950';
  const base=type==='go'?'#187562':type==='red'?'#942840':'#03172b';
  box(c,x,y+4,w,h,9,base);
  box(c,x,y,w,h,9,on && type==='go'?'#a1ffe6':fill,on?MILK:type==='selected'?MINT:type==='go'?null:'#426883',on?2.7:1.3);
  if(on && type!=='go') box(c,x+2,y+2,w-4,h-4,8,'#ffffff16');
  label(c,title,x+w/2,y+h/2-1,size,type==='go'?'#08373d':MILK,'center',800,w-12);
  ui.zones.push({id,x,y,w,h});
}

function aimPanel(c,m,ui) {
  const s=m.shot;
  const shotName=s.weight>2?'Takeout':s.weight<-1.965?'Guard':s.weight>1?'Back ring':'Draw';
  label(c,'Weight',18,463,19);
  label(c,shotName+'  '+(s.weight>0?'+':'')+s.weight.toFixed(2)+' m',287,463,18,MINT,'right',850,179);
  meter(c,26,497,254,(s.weight-MIN)/RANGE,grad(c,496,13,'#88fbe0','#48cfae'),true);
  ui.zones.push({id:'weight',x:14,y:482,w:279,h:40});
  for(const [x,t,cmd] of [[45,'Guard','guard'],[148,'Tee','draw'],[262,'Hit','hit']]) {
    label(c,t,x,531,15,ui.hover===cmd?MINT:'#b5d3e6','center');
    ui.zones.push({id:cmd,x:x-37,y:518,w:74,h:28});
  }
  label(c,'Curl',18,571,19);
  label(c,!s.turn?'Straight':(s.turn>0?'Right ':'Left ')+Math.round(Math.abs(s.turn)*100)+'%',288,571,17,SKY,'right');
  for(let i=0;i<3;i++) {
    const on=Math.sign(s.turn)===i-1;
    controlButton(c,ui,['left','straight','right'][i],17+93*i,598,85,40,['↶  Left','Straight','Right  ↷'][i],on?'selected':'soft',16);
  }
  controlButton(c,ui,'throw',17,665,273,60,'Throw    SPACE','go',22);
  label(c,'Click ice to aim  ·  ↑ ↓ weight',154,755,15,'#c4daea','center');
  label(c,'Hold Space after release to sweep',154,779,14,SKY,'center');
}

function movementPanel(c,m,ui) {
  const f=ui.replay?m.last:m.flight;
  const v=ui.frame?.stones.find(s=>s.id===f?.id)??f?.active;
  const replay=!!ui.replay;
  const traveling=m.phase==='glide' && !replay;
  const busy=m.phase==='thinking';
  const ai=busy||m.computer;
  const b=ui.frame?.brush??m.brush;
  const speed=busy||!v||!(ui.frame?.stones??m.stones).includes(v)?0:Math.hypot(v.vx,v.vy);
  const isSweeping=(ui.frame?.s??m.sweep)>.1;
  const disabled=!traveling || ai || b<=0 || f?.hits.length || !m.stones.includes(v);
  label(c,replay?'Replay':busy?'Calling shot':'Speed',18,467,19);
  label(c,speed.toFixed(2)+' m/s',288,466,22,SKY,'right',800);
  label(c,'Weight',18,508,17,'#beddec');
  label(c,busy?'…':f.shot.weight>=2?'Takeout':f.shot.weight<-1.97?'Guard':'Draw',288,508,17,MILK,'right');
  label(c,'Curl',18,543,17,'#beddec');
  const turn=f?.shot.turn || 0;
  label(c,busy?'…':turn===0?'Straight':(turn>0?'Right ':'Left ')+Math.round(Math.abs(turn)*100)+'%',288,543,17,MILK,'right');
  line(c,[16,567,290,567],'#466782');
  label(c,'Sweep energy',18,596,18);
  label(c,Math.round(b*100)+'%',288,596,19,MINT,'right');meter(c,21,621,264,b,MINT);
  const title=replay?'Back to game':busy?'Owls planning…':!traveling?'Continue':ai?'Owls throwing':disabled?'Coasting':isSweeping?'Sweeping!':'Hold to sweep';
  controlButton(c,ui,replay?'resume':!traveling?'advance':'sweep',17,665,273,60,title,replay||!disabled?'go':'soft',22);
  label(c,replay?'← → seek    ·    Space pause':ai||traveling&&disabled?'Hold F to fast-forward':traveling?'Hold Space or left mouse':'Space to continue',154,760,15,'#c4deef','center');
}

function resultPanel(c,m,ui) {
  const drill=m.phase==='drill';
  const winner=m.totals[0]>m.totals[1]?0:1;
  const result=score(m.stones);
  const win=m.finished;
  const main=drill?m.notice:win?teams[winner]+' win!':result.team===null?'Blank end':teams[result.team]+' +'+result.points;
  const info=drill?(m.stones.length?(distance(m.stones[0])*100).toFixed(1)+' cm from centre':'No stone left in play'):win&&m.mode==='puzzle'?(m.solved?'Challenge complete':'Challenge missed'):win?'Final score   '+m.totals.join(' – '):m.end>=m.limit?'Tied. Play an extra end.':teams[result.team===null?m.hammer:1-result.team]+' have next hammer';
  heavy(c,main,153,480,33,MILK,'center',275,-.075);
  label(c,info,153,527,17,SKY,'center',750,272);
  if(win && m.mode==='puzzle') {
    controlButton(c,ui,'retry',17,583,129,47,'Retry');
    controlButton(c,ui,'nextPuzzle',156,583,134,47,'Next call');
  } else controlButton(c,ui,'replay',17,583,273,47,'Replay last shot');
  controlButton(c,ui,win?'menu':'advance',17,665,273,60,drill?'Throw again':win?'Play a match':m.end>=m.limit?'Extra end':'Next end','go',22);
  label(c,'Space to continue',154,761,15,'#b6d8e7','center');
}

function call(m,ui) {
  if(ui.replay) {
    const f=m.last, without=f.forecast.stones.find(s=>s.id===f.id);
    const actual=f.after.find(s=>s.id===f.id);
    if(f.hits.length) return ['Instant replay',f.hits.length+' contact'+(f.hits.length===1?'':'s')+'  ·  '+f.out.length+' out','Click ice to pause.'];
    if(without && actual && !f.forecast.hit && f.trail.some(p=>p.s>.1)) {
      const extra=Math.round(100*(actual.y-without.y));
      return ['Sweep effect',(extra>0?'+':'')+extra+' cm of carry','Dashes show no sweep.'];
    }
    return ['Instant replay',ui.replay.paused?'Paused. Use the arrows':'Watch the line and weight.',ui.replay.paused?'to step through the shot.':'Click the ice to pause.'];
  }
  if(m.phase==='thinking') return ['Reading the ice','The Owls are planning','their next shot.'];
  if(m.phase==='end' || m.phase==='drill' || m.phase==='settled') {
    const g=score(m.stones);
    return [m.notice||'End complete',g.points?teams[g.team]+' count '+g.points+'.':'No team counts.',m.phase==='end'?'Closest stones marked.':'R replays the shot.'];
  }
  if(m.phase==='glide') {
    if(m.flight.hits.length) return [m.flight.hits.length>1?'Double hit!':'Contact!','Arrows trace each roll.','A cross means out.'];
    if(m.computer) return ['Owls on ice','Press and hold F','to speed up play.'];
    if(m.brush<=0) return ['Brooms up!','Out of sweep energy.','Let the rock settle.'];
    if(m.sweep>.1) return ['Sweep!','More carry, less curl.','Release to let it bend.'];
    return ['Mind the line','Hold Space to sweep.','Save some for the finish.'];
  }
  if(m.mode==='puzzle' && m.end===3 && m.index===calls[m.puzzle].index) return [
    ['Last rock','Splitting ice','The steal'][m.puzzle],
    ['Sweep at the hog line.','Split the pair for','Hide behind a guard.'][m.puzzle],
    ['Score two to win.','a double takeout.','Deny the last shot.'][m.puzzle]];
  if(m.mode==='practice') return ['Draw drill','Stop on the button.','Click ice to set the line.'];
  if(planShot(m).ruling.foul) return ['Guard foul','This shot would remove','a protected guard.'];
  const g=score(m.stones);
  if(m.index<3) return ['Guard zone','Opposing guards are','protected for 3 throws.'];
  return [g.team===null?'House open':teams[g.team]+' count '+g.points,'Click a stone to hit.','Empty ice calls a draw.'];
}

export function booth(c,m,ui,time) {
  if(!coast) coast=paintHarbour();
  c.drawImage(coast,984,0,320,800);
  matchBoard(c,m,ui.replay?m.last:null);
  if(ui.replay) movementPanel(c,m,ui);
  else if(m.phase==='aim') aimPanel(c,m,ui);
  else if(m.phase==='end' || m.phase==='drill') resultPanel(c,m,ui);
  else movementPanel(c,m,ui);
  box(c,1000,17,92,33,7,'#09243bd9','#559aaf');
  disk(c,1017,34,5,'#ff414c');label(c,'ON AIR',1030,34,14,MILK);
  controlButton(c,ui,'sound',1174,16,90,33,ui.muted?'Muted':'Sound','glass',15);
  c.save();c.beginPath();c.rect(984,0,300,516);c.clip();
  commentator(c,1134,454,Math.sin(time*12)>.3 && m.phase==='glide',!ui.reduced&&time%4.7<.13);
  c.restore();
  box(c,984,514,296,6,0,'#e09e62');
  box(c,984,520,296,7,0,'#744334');
  const [title,l1,l2]=call(m,ui);
  heavy(c,title,1132,558,28,MILK,'center',263,-.075);
  label(c,l1,1132,598,18,'#d8efff','center',600,266);
  label(c,l2,1132,624,18,'#d8efff','center',600,266);
  controlButton(c,ui,'help',1001,666,125,45,'How to play','soft',16);
  const replay=m.last && m.phase!=='glide';
  controlButton(c,ui,replay?'replay':'options',1137,666,126,45,replay?'Replay':'Options','soft',16);
  controlButton(c,ui,'menu',1001,728,262,48,'Matches    M','soft',18);
}
