import { launch, rest, step, copyIce, DT, predict, aimThrough, clamp } from './ice.js';
import { score, whoseTurn, finishThrow, closeEnd, beginNextEnd } from './ends.js';
import { chooseShot } from './skip.js';

// Short-format curling. Each puzzle starts from a legal, playable late end.
export const calls = [
  { name:'Last rock', objective:'Curl past the guard. Score two to win.',
    totals:[1,2], lines:[[1,0],[0,2]], index:7, hammer:0,
    rocks:[[1,-1.03,.51],[0,.72,.38],[1,1.24,-.55],[0,-.80,-.92],
      [1,-.29,-1.92],[0,1.12,1.12],[1,.41,-.88]],
    shot:{aim:.55,weight:-1.03,turn:-1} },
  { name:'Splitting ice', objective:'Split the pair for a double takeout.',
    totals:[2,2],lines:[[0,2],[2,0]],index:7,hammer:0,
    rocks:[[1,-.22,-.48],[0,-1.11,.74],[1,.22,-.48],[0,.79,-.73],[1,-.80,-2.10]],
    shot:{aim:-.11,weight:5.65,turn:0} },
  { name:'The steal', objective:'Hide a draw. The Owls have the hammer.',
    totals:[1,1],lines:[[0,1],[1,0]],index:6,hammer:1,
    rocks:[[0,.04,-2.21],[1,.69,-.26],[0,1.48,-.65],[1,-1.18,.54],[0,-.51,-1.51],[1,1.16,-1.95]],
    shot:{aim:-.53,weight:.22,turn:1} }
];

export function newMatch(mode='puzzle',puzzle=0,level='club',seed=1,openingHammer=null) {
  const setup=mode==='puzzle'?calls[puzzle]:null;
  const match={mode,puzzle,level,seed:setup?1:seed,limit:mode==='practice'?1:3,end:setup?3:1,
    totals:setup?[...setup.totals]:[0,0],lines:setup?setup.lines.slice():[],
    stones:setup?setup.rocks.map(([team,x,y],i)=>rest(i+1,team,x,y,i*1.7+.4)):[],
    hammer:setup?.hammer??openingHammer??(mode==='solo'?1:0),index:setup?.index??0,
    finished:false,result:null,last:null,notice:'',best:0,attempts:0,solved:null};
  ready(match,setup?.shot);
  return match;
}

export function ready(m,preset) {
  m.team=m.mode==='practice'?0:whoseTurn(m.hammer,m.index);
  m.computer=m.mode!=='duo' && m.mode!=='practice' && m.team===1;
  m.phase=m.computer?'thinking':'aim';
  m.delay=m.computer?1.10:0;
  m.shot=preset?{...preset}:{aim:0,weight:0,turn:0};
  m.plan=null;
  m.brush=1;
  m.sweep=0;
  m.flight=null;
  m.timer=0;
}

export function setTarget(m,x,y) {
  if(m.phase!=='aim') return;
  const s=m.shot;
  // Click an opponent's stone to call a hit. Empty ice calls a draw.
  const hit=m.stones.find(rock=>Math.hypot(rock.x-x,rock.y-y)<.18);
  if(hit) {
    s.weight=4.85;
    s.aim=aimThrough(hit.x,hit.y-.284,s.weight,s.turn);
  } else {
    s.weight=clamp(y,-5.6,1.91);
    s.aim=aimThrough(x,s.weight,s.weight,s.turn);
  }
  m.plan=null;
}

export function adjust(m,key,value) {
  if(m.phase!=='aim') return;
  const [lo,hi]=key==='turn'?[-1,1]:key==='aim'?[-3.25,3.25]:[-5.6,6];
  m.shot[key]=clamp(Math.round(value*1000)/1000,lo,hi);
  m.plan=null;
}

export function planShot(m) {
  if (!m.plan) {
    const p=predict(m.stones,m.shot,0,m.team);
    p.ruling=finishThrow(m.stones,p.stones,p.id,m.index,p.hit!==null,m.team);
    m.plan=p;
  }
  return m.plan;
}

export function release(m) {
  if(m.phase!=='aim' && m.phase!=='thinking') return;
  if(m.computer) {
    m.shot=chooseShot(m.stones,m.team,m.index,m.level,m.seed*317+m.index+97*m.end);
    m.plan=null;
  }
  const id=planShot(m).id;
  const before=copyIce(m.stones);
  const active=launch(id,m.team,m.shot);
  m.stones.push(active);
  m.phase='glide';m.notice='';
  m.flight={id,team:m.team,active,before,shot:{...m.shot},forecast:m.plan,trail:[],frames:[],ticks:0,hits:[],out:[]};
}

export function integrate(m,brushing) {
  const f=m.flight;
  if(m.phase!=='glide') return;
  const canBrush=m.stones.includes(f.active) && !f.hits.length && !m.computer;
  const want=canBrush && brushing && m.brush>0;
  m.sweep=clamp(m.sweep+(want?6:-9)*DT,0,canBrush?1:0);
  m.brush=Math.max(0,m.brush-m.sweep*DT/2.35);
  const event=step(m.stones,f.id,m.sweep);
  for(const h of event.hits) f.hits.push({...h,tick:f.ticks});
  f.out.push(...event.out);
  if(m.stones.includes(f.active) && f.ticks%3===0 && (f.active.vx || f.active.vy)) {
    f.trail.push({x:f.active.x,y:f.active.y,s:m.sweep});
  }
  if(f.ticks%2===0 || !event.moving) {
    f.frames.push({stones:copyIce(m.stones),tick:f.ticks,n:f.trail.length,s:m.sweep,brush:m.brush});
  }
  f.ticks++;
  if(!event.moving) {
    const finish=finishThrow(f.before,m.stones,f.id,m.index,!!f.hits.length,m.team);
    m.stones=finish.stones;
    const removed=f.out.filter(s=>s.team!==m.team).length;
    m.notice=finish.foul || (removed>1?'Double takeout':removed?'Takeout':f.hits.length?'Contact':
      !m.stones.includes(f.active)?'Out of play':Math.hypot(f.active.x,f.active.y)<.15?'On the button':'At rest');
    f.after=copyIce(m.stones);
    m.last=f;
    m.phase='settled';m.delay=1.32;
  }
  return event;
}

export function advance(m) {
  if(m.phase==='settled') {
    if(m.mode==='practice') {
      m.attempts++;
      m.best+=score(m.stones).points;
      m.phase='drill';
    } else if(++m.index===8) {
      const count=closeEnd(m); m.phase='end';
      if(m.mode==='puzzle' && m.end===3) {
        const double=[1,3].every(id=>m.last.out.some(s=>s.id===id));
        m.solved=count.team===0 && (m.puzzle===0?count.points>=2:m.puzzle===1?double:true);
      }
    } else ready(m);
  } else if(m.phase==='end' && !m.finished) {
    beginNextEnd(m);ready(m);
  } else if(m.phase==='drill') {
    m.stones=[]; ready(m,m.last.shot);
  }
}
