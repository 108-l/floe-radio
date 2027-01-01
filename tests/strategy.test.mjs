import test from 'node:test';
import assert from 'node:assert/strict';
import { newMatch, setTarget, adjust, release, integrate, advance, planShot } from '../game/match.js';
import { score, whoseTurn } from '../game/ends.js';
import { R, WALL, HOG, HOUSE, rest } from '../game/ice.js';
import { chooseShot } from '../game/skip.js';

test('choosing the hammer changes the first player only in normal matches',()=>{
  const home=newMatch('solo',0,'club',1,0);
  assert.equal(home.hammer,0);
  assert.equal(home.team,1);
  assert.equal(home.phase,'thinking');
  assert.equal(newMatch('duo',0,'club',1,1).team,0);
  assert.equal(newMatch('puzzle',0,'club',1,1).hammer,0);
});

function delivery(m,from=1000,until=1000) {
  release(m);
  while(m.phase==='glide') {
    assert.ok(m.flight.ticks<1500);
    integrate(m,m.flight.ticks>=from && m.flight.ticks<=until);
  }
  assert.equal(m.phase,'settled');
  const result=m.last;
  assert.ok(result.frames.every(x=>x.brush>=0 && x.brush<=1));
  advance(m);
  return result;
}

test('a well-timed sweep converts the blank-or-tie line into a win',()=>{
  const dry=newMatch(); delivery(dry);
  assert.deepEqual(dry.totals,[2,2]);
  assert.equal(dry.solved,false);
  const game=newMatch();
  const f=delivery(game,180,437);
  assert.deepEqual(game.totals,[3,2]);
  assert.equal(game.solved,true);
  assert.equal(f.hits.length,0);
  assert.ok(f.active.y>dry.last.active.y+.35);
  assert.ok(f.frames.at(-1).s===0);
});

test('challenge two requires a real double, not just a scoring shot',()=>{
  const m=newMatch('puzzle',1);
  adjust(m,'aim',.02);
  const plan=planShot(m);
  const f=delivery(m);
  assert.ok(f.hits.length>=2);
  assert.ok([1,3].every(id=>f.out.some(r=>r.id===id)));
  for(const id of [1,3]) {
    const rock=f.out.find(s=>s.id===id);
    assert.deepEqual(plan.tracks.get(id).at(-1),{x:rock.x,y:rock.y});
  }
  assert.equal(m.solved,true);
  assert.equal(m.finished,true);
});

test('challenge three can steal against the deterministic hammer',()=>{
  const m=newMatch('puzzle',2);
  adjust(m,'turn',-1);
  setTarget(m,-.15,-.5);
  delivery(m);
  assert.equal(m.phase,'thinking');
  delivery(m);
  assert.ok(m.solved && m.finished);
});

test('practice cycles without AI and retains the last real throw for review',()=>{
  const m=newMatch('practice');
  setTarget(m,0,0);
  const f=delivery(m);
  assert.equal(m.best,1);
  assert.equal(m.phase,'drill');
  advance(m);
  assert.equal(m.stones.length,0);
  assert.equal(m.last,f);
  assert.ok(!m.computer);
});

test('click aiming recomputes when user changes weight and handle',()=>{
  const m=newMatch('duo');
  setTarget(m,-.27,-.07);
  const initial=planShot(m);
  adjust(m,'turn',-1);
  assert.notEqual(planShot(m),initial);
  adjust(m,'weight',-10);
  assert.equal(m.shot.weight,-5.6);
  adjust(m,'aim',7);
  assert.equal(m.shot.aim,3.25);
});

test('a replay frame is immutable when the live ice changes',()=>{
  const m=newMatch('duo');
  const first=delivery(m);
  const saved=structuredClone(first.frames.at(-1));
  setTarget(m,0,0);delivery(m);
  assert.deepEqual(first.frames.at(-1),saved);
  assert.equal(first.frames[0].stones.length,1);
});

test('illegal early takeout is called on the board and restored after the shot',()=>{
  const m=newMatch('duo');
  m.index=1; m.team=0;
  m.stones=[rest(1,1,0,-3)];
  setTarget(m,0,-3);
  const ruling=planShot(m).ruling;
  assert.equal(ruling.foul,'Protected guard removed');
  delivery(m);
  assert.equal(m.notice,ruling.foul);
  assert.deepEqual(m.stones,ruling.stones);
});

test('short matches alternate 8 shots, assign hammer, resolve extra ends and reset',()=>{
  const count=Number(process.env.FLOE_MATCHES || 2);
  let shots=0,ends=0,blanks=0,extras=0,steals=0,contact=0,removed=0,guards=0,maxTime=0;
  const wins=[0,0],hashes=new Set();
  for(let round=0;round<count;round++) {
    const m=newMatch('solo',0,round%2?'pro':'club',1+round);
    while(!m.finished) {
      const hammer=m.hammer;
      for(let index=0;index<8;index++) {
        assert.equal(m.index,index);
        assert.equal(m.team,whoseTurn(hammer,index));
        assert.equal(m.computer,m.team===1);
        if(!m.computer) {
          const t=performance.now();
          m.shot=chooseShot(m.stones,0,index,'club',8021+index*47+round*7+m.end*221);
          maxTime=Math.max(maxTime,performance.now()-t);
        }
        const result=delivery(m);
        shots++; contact+=+(result.hits.length>0);
        removed+=result.out.length;
        guards+=+(result.shot.weight<-1.98);
        for(const s of m.stones) {
          assert.ok(Number.isFinite(s.x+s.y));
          assert.ok(Math.abs(s.x)+R<WALL && s.y<=HOUSE+R && s.y+R>HOG);
          assert.equal(Math.hypot(s.vx,s.vy),0);
          for(const t of m.stones) if(s!==t)assert.ok(Math.hypot(s.x-t.x,s.y-t.y)>2*R-.001);
        }
      }
      assert.equal(m.phase,'end');
      const g=score(m.stones); ends++;blanks+=+(g.team===null);
      if(g.team!==null && g.team!==hammer) steals++;
      extras+=+(m.end>3);
      if(!m.finished) {
        advance(m);
        assert.equal(m.hammer,g.team===null?hammer:1-g.team);
        assert.equal(m.stones.length,0);
        assert.ok(m.end<16);
      }
    }
    assert.notEqual(m.totals[0],m.totals[1]);
    const sum=m.lines.reduce((s,ab)=>[s[0]+ab[0],s[1]+ab[1]],[0,0]);
    assert.deepEqual(m.totals,sum);
    wins[Number(sum[1]>sum[0])]++;
    hashes.add(JSON.stringify(m.lines));
  }
  console.log(JSON.stringify({matches:count,shots,ends,extras,blanks,steals,contact,removed,guards,wins,
    distinctLines:hashes.size,slowestClubCallMs:Math.ceil(maxTime)}));
});
