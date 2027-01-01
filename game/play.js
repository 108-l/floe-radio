import { newMatch, planShot, release, integrate, advance, adjust, setTarget } from './match.js';
import { DT, clamp } from './ice.js';
import { score } from './ends.js';
import { drawSheet, followStone, CX, LEFT, WIDTH, SCALE, TEE, X, Y } from './sheet.js';
import { drawPrediction, miniEnd, stonesInPlay, comparison, hitTrails } from './granite.js';
import { tactics, chartTarget } from './tactics.js';
import { brushTrack, sweepCrew } from './sweeping.js';
import { booth, weightAt } from './booth.js';
import { overlay } from './menus.js';
import { label, heavy, disk, box, line, NAVY, MILK, MINT, colors, teams } from './paint.js';
import { RinkSound } from './sound.js';

const rink=document.getElementById('rink'), ctx=rink.getContext('2d',{alpha:false});
const spoken=document.getElementById('live');
const sound=new RinkSound();
const ui={zones:[],hover:null,focus:null,modal:null,drag:null,replay:null,frame:null,
  reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,guided:true,muted:false};
let game=newMatch(), time=0, buffer=0, previous=performance.now(), seed=1;
let keyBrush=false, mouseBrush=false, fast=false, camera=TEE, lastSpeech='';

function releaseControls() {
  keyBrush=mouseBrush=fast=false;
  ui.drag=null;
  sound.movement();
}

function start(mode,puzzle=0,level='club') {
  releaseControls();
  ui.chart=false;
  ui.replay=ui.frame=ui.focus=ui.modal=null;
  game=newMatch(mode,puzzle,level,++seed,mode==='solo'||mode==='duo'?ui.hammer:null);
  buffer=0;camera=TEE;
}

function walk(dt) {
  if(ui.modal || document.hidden) return;
  if(ui.replay) {
    const r=ui.replay, n=game.last.frames.length;
    if(!r.paused) {
      r.i+=dt*60*(fast?3:1);
      if(r.i>=n-1) {r.i=n-1;r.paused=true;}
    }
    return;
  }
  const speed=fast?5:game.computer?1.65:1;
  if(game.phase==='glide') {
    buffer+=dt*speed;
    while(buffer>=DT && game.phase==='glide') {
      const event=integrate(game,keyBrush || mouseBrush);
      if(event.hits.length) sound.strike(clamp(event.hits[0].speed*.56,.2,1.9));
      buffer-=DT;
    }
    if(game.phase==='settled') {releaseControls(); buffer=0;}
    else {
      const active=game.flight.active;
      sound.movement(Math.hypot(active.vx,active.vy),game.sweep);
    }
  } else if(game.phase==='thinking'||game.phase==='settled') {
    game.delay-=dt*speed;
    if(game.delay<=0) {
      if(game.phase==='thinking') release(game); else advance(game);
    }
  }
}

function renderIce(c,m) {
  const replay=ui.replay;
  const flight=replay?m.last:m.flight;
  const frame=ui.frame=replay?flight.frames[Math.floor(replay.i)]:null;
  const rocks=frame?.stones??m.stones;
  const moving=!!replay || m.phase==='glide';
  const active=moving?rocks.find(s=>s.id===flight.id):null;
  const shotTime=flight?(frame?.tick??flight.ticks)*DT:0;
  const b=frame?.s??m.sweep;
  if(ui.reduced || !moving) camera=TEE;
  else camera=followStone(active,shotTime,replay?null:camera);
  c.save();c.beginPath();c.rect(LEFT-16,0,WIDTH+32,800);c.clip();
  drawSheet(c,camera);
  c.beginPath();c.rect(LEFT,0,WIDTH,800);c.clip();
  if((flight && !['aim','thinking'].includes(m.phase)) || replay) {
    c.save(); if(!moving)c.globalAlpha=.55;
    brushTrack(c,frame?flight.trail.slice(0,frame.n):flight.trail,camera,flight.team);
    c.restore();
  }
  const count=score(rocks);
  if(replay)comparison(c,flight,camera);
  if(flight && (moving || m.phase==='settled' || flight.hits.length>1)) {
    hitTrails(c,flight,camera,frame?.tick??flight.ticks);
  }
  const done=!replay && ['end','drill','settled'].includes(m.phase);
  if(m.phase==='aim'&&!replay) drawPrediction(c,planShot(m),m.team,time,ui.guided);
  if(m.phase==='aim'&&!replay) {
    const hidden=rocks.filter(s=>Y(s.y)>778).length;
    const plan=planShot(m);
    const distant=plan.exit.y < -3.25 && !plan.hit;
    const out=!plan.stones.some(s=>s.id===plan.id);
    const tip=plan.ruling.foul?'Guard foul':hidden?hidden+' far guard'+(hidden>1?'s':''):distant?'Far guard':out?'Shooter exits':plan.hit?'Contact #'+plan.hit:'Skip’s board';
    box(c,LEFT+14,738,162,45,9,'#09223af2',ui.hover==='chart'||ui.focus==='chart'?MINT:'#98bdcf',2);
    label(c,tip,LEFT+29,760,16,MILK,'left',750,105);
    box(c,LEFT+139,748,25,25,5,'#33546d');label(c,'B',LEFT+151,760,15,MINT,'center');
    ui.zones.push({id:'chart',x:LEFT+14,y:732,w:162,h:51});
    if(hidden||distant) miniEnd(c,LEFT+85,618,rocks,null,plan);
  }
  stonesInPlay(c,rocks,camera,active?.id,done?count.ids:[],done && m.phase!=='settled');
  if(active) sweepCrew(c,active,camera,shotTime,b,rocks);
  if(moving) {
    for(const h of flight.hits) {
      const age=shotTime-h.tick*DT;
      if(age>=0&&age<.42) {
        c.save();c.globalAlpha=1-age/.42;
        disk(c,X(h.x),Y(h.y,camera),18+age*160,null,'#ffffff',4);
        disk(c,X(h.x),Y(h.y,camera),10+age*140,null,NAVY,1.5);c.restore();
      }
    }
    if(camera<120 && !ui.reduced) miniEnd(c,LEFT+90,85,rocks,active?.id,flight.forecast);
    if(ui.reduced && active && Y(active.y)>770) {
      box(c,CX-172,736,344,42,8,'#112742de');
      line(c,[CX-152,757,CX+152,757],'#b3eafa',3);
      disk(c,CX-152+304*clamp((active.y+12.4)/9,0,1),757,10,colors[active.team],MILK,2);
    }
  }
  if(done && m.phase!=='settled') {
    const winner=m.totals[0]>m.totals[1]?0:1;
    const msg=m.phase==='drill'?m.notice:m.finished?teams[winner]+' win  '+m.totals.join(' – '):count.team===null?'Blank end':teams[count.team]+' score '+count.points;
    box(c,CX-192,665,384,91,14,'#102841f5','#e9fcff',2);
    heavy(c,msg,CX,696,30,MILK,'center',364,-.08);
    label(c,m.finished?'Match complete':m.phase==='drill'?'Practice':'End '+m.end+' complete',CX,731,16,MINT,'center');
  }
  if(replay) {
    box(c,CX-212,704,424,75,12,'#071b35e9');
    label(c,replay.paused?'REPLAY   /   Paused':'REPLAY   /   Last shot',CX,730,17,MINT,'center');
    const fraction=replay.i/(flight.frames.length-1 || 1);
    line(c,[CX-186,755,CX+186,755],'#6a8199',4); line(c,[CX-186,755,CX-186+372*fraction,755],MINT,4);
    disk(c,CX-186+372*fraction,755,8,MILK);
    ui.zones.push({id:'scrub',x:CX-202,y:740,w:404,h:34});
  }
  c.restore();
}

function draw() {
  ui.zones=[];
  ctx.lineJoin='round';ctx.lineCap='round';
  renderIce(ctx,game);
  booth(ctx,game,ui,time);
  if(ui.chart)tactics(ctx,game,ui,planShot(game));
  if(ui.modal) overlay(ctx,ui);
  const status=[ui.modal||(ui.chart?'chart':ui.replay?'replay':game.phase),teams[game.team],game.end,game.index,...game.totals,game.notice].join(' ');
  if(lastSpeech!==status) {
    spoken.textContent=status; lastSpeech=status;
  }
}

function tick(now) {
  const dt=clamp((now-previous)/1000,0,.16);previous=now;
  if(!ui.modal && !ui.reduced) time+=dt;
  walk(dt);draw();
  requestAnimationFrame(tick);
}

function command(id) {
  sound.unlock();
  ui.focus=null;
  if(['menu','help','options'].includes(id)) {
    releaseControls();ui.modal=id;return;
  }
  if(id==='close'||id==='closeHelp'||id==='closeOptions') {ui.modal=null;return;}
  if(id==='sound') {ui.muted=!ui.muted;sound.enabled=!ui.muted;sound.unlock();sound.movement();sound.strike(.35);return;}
  if(id==='guide') {ui.guided=!ui.guided;return;}
  if(id==='hammer') {ui.hammer=ui.hammer==null?0:ui.hammer===0?1:null;return;}
  if(id==='reduced') {ui.reduced=!ui.reduced;return;}
  if(id==='pro') {start('solo',0,'pro');return;}
  if(['duo','solo','practice'].includes(id)) {start(id);return;}
  if(id?.startsWith('call')) {start('puzzle',Number(id.slice(-1)));return;}
  if(id==='retry'||id==='nextPuzzle') {start('puzzle',(game.puzzle+(id==='retry'?0:1))%3);return;}
  if(id==='resume') {ui.replay=ui.frame=null;camera=TEE;return;}
  if(id==='chart'&&game.phase==='aim'&&!ui.replay) {ui.chart=!ui.chart;return;}
  if(id==='replay' && game.last && game.phase!=='glide') {
    releaseControls();ui.chart=false;ui.replay={i:0,paused:false};return;
  }
  if(ui.replay) {
    if(id==='primary') {
      if(ui.replay.i>=game.last.frames.length-1) ui.replay.i=0;
      ui.replay.paused=!ui.replay.paused;
    }
    return;
  }
  if(id==='primary'||id==='throw'||id==='advance') {
    if(ui.chart) {ui.chart=false;return;}
    if(game.phase==='aim') { sound.strike(.45);release(game); }
    else if(game.phase==='end' && game.finished) ui.modal='menu';
    else advance(game);
    return;
  }
  if(['left','straight','right'].includes(id)) adjust(game,'turn',{left:-1,straight:0,right:1}[id]);
  if(['guard','draw','hit'].includes(id)) adjust(game,'weight',{guard:-2.6,draw:0,hit:4.85}[id]);
}

function pointer(e) {
  const bounds=rink.getBoundingClientRect();
  const vertical=matchMedia('(max-aspect-ratio: 4/5)').matches;
  const u=(e.clientX-bounds.left)/bounds.width,v=(e.clientY-bounds.top)/bounds.height;
  const x=1280*(vertical?v:u),y=800*(vertical?1-u:v);
  const hit=ui.zones.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
  return {x,y,id:hit?.id??(!ui.modal&&!ui.chart&&x>=LEFT&&x<LEFT+WIDTH?'ice':null)};
}

function drag(x,y) {
  if(ui.drag==='weight') adjust(game,'weight',weightAt(x));
  if(ui.drag==='ice') setTarget(game,(x-CX)/SCALE,(TEE-y)/SCALE);
  if(ui.drag==='lane') {
    const p=chartTarget(x,y);setTarget(game,p.x,p.y);
  }
  if(ui.drag==='scrub' && ui.replay) {
    ui.replay.paused=true;
    ui.replay.i=clamp((x-CX+186)/372,0,1)*(game.last.frames.length-1);
  }
}

rink.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();rink.focus();rink.setPointerCapture(e.pointerId);sound.unlock();
  const {x,y,id}=pointer(e);
  if(id==='ice'&&ui.replay) command('primary');
  else if(id==='weight'||id==='scrub'||id==='lane'||(id==='ice'&&game.phase==='aim')) {ui.drag=id;drag(x,y);}
  else if(id==='sweep'||(id==='ice'&&game.phase==='glide')) mouseBrush=true;
  else if(id) command(id);
  draw();
});
rink.addEventListener('pointermove',e=>{
  const {x,y,id}=pointer(e);
  ui.hover=id;
  rink.style.cursor=id==='ice'&&game.phase==='aim'?'crosshair':id?'pointer':'default';
  if(ui.drag) drag(x,y);
});
for(const evt of ['pointerup','pointercancel','lostpointercapture']) rink.addEventListener(evt,()=>{mouseBrush=false;ui.drag=null;});
rink.addEventListener('wheel',e=>{
  if(ui.modal||ui.replay)return;
  e.preventDefault();adjust(game,'weight',game.shot.weight-Math.sign(e.deltaY)*.08);
},{passive:false});

window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.code;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Tab','Space','Enter'].includes(k)) e.preventDefault();
  if(k==='Escape') {
    if(ui.modal)command('close');else if(ui.chart)command('chart');else if(ui.replay)command('resume');else command('menu');
    return;
  }
  if(k==='Tab') {
    const ids=[...new Set(ui.zones.map(z=>z.id).filter(id=>!['weight','scrub','sweep'].includes(id)))];
    const prev=ids.indexOf(ui.focus);ui.focus=ids[(prev+(e.shiftKey?-1:1)+ids.length)%ids.length];return;
  }
  if(k==='Enter'&&ui.focus) {command(ui.focus);return;}
  if(ui.modal) return;
  if(k==='KeyB'&&!e.repeat){command('chart');return;}
  if(k==='KeyF') {fast=true;return;}
  if(k==='Space'||k==='Enter') {
    if(e.repeat)return;
    if(game.phase==='glide'&&!ui.replay) keyBrush=true; else command('primary');
    return;
  }
  if(k==='KeyH'||k==='KeyM'||k==='KeyR'||k==='KeyS') {
    if(!e.repeat) command({KeyH:'help',KeyM:'menu',KeyR:'replay',KeyS:'sound'}[k]);return;
  }
  if(ui.replay) {
    if(k==='ArrowLeft'||k==='ArrowRight') {
      ui.replay.paused=true;
      ui.replay.i=clamp(ui.replay.i+(k==='ArrowRight'?1:-1)*(e.shiftKey?1:10),0,game.last.frames.length-1);
    }
    return;
  }
  if(game.phase!=='aim')return;
  const v=game.shot, fine=e.shiftKey;
  if(k==='ArrowLeft'||k==='ArrowRight') adjust(game,'aim',v.aim+(k==='ArrowRight'?1:-1)*(fine?.009:.05));
  if(k==='ArrowUp'||k==='ArrowDown') adjust(game,'weight',v.weight+(k==='ArrowUp'?1:-1)*(fine?.012:.08));
  if(k==='KeyQ'||k==='KeyE')adjust(game,'turn',v.turn+(k==='KeyE'?.25:-.25));
  if(k==='KeyX')adjust(game,'turn',0);
  if(['KeyG','KeyD','KeyT'].includes(k))command({KeyG:'guard',KeyD:'draw',KeyT:'hit'}[k]);
});
window.addEventListener('keyup',e=>{
  if(e.code==='Space'||e.code==='Enter')keyBrush=false;
  if(e.code==='KeyF')fast=false;
});
window.addEventListener('blur',releaseControls);
document.addEventListener('visibilitychange',()=>{releaseControls();previous=performance.now();});
draw();requestAnimationFrame(tick);
