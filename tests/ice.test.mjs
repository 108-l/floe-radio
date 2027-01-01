import test from 'node:test';
import assert from 'node:assert/strict';
import { R, HOUSE, HOG, DT, WALL, rest, launch, predict, aimThrough, copyIce, step } from '../game/ice.js';
import { score, nextHammer, whoseTurn, finishThrow, closeEnd, beginNextEnd } from '../game/ends.js';
import { chooseShot } from '../game/skip.js';

const shot = (aim = 0, weight = 0, turn = 0) => ({ aim, weight, turn });
const near = (actual, expected, error = 1e-5) => assert.ok(Math.abs(actual - expected) < error,
  'expected ' + expected + ' ± ' + error + ', got ' + actual);

test('straight weights stop within a millimetre, independent of frame rendering', () => {
  for (let w = -5.5; w <= 1.76; w += 0.05) {
    const sim = predict([], shot(0, w));
    near(sim.stones[0].y, w, 0.001);
    assert.ok(sim.path.at(-1).tick * DT < 6);
  }
});

test('curl mirrors across the centreline and sweeping carries and straightens', () => {
  const [left, right, swept] = [[-1,0],[1,0],[1,1]].map(([turn, sweep]) =>
    predict([],shot(0,0,turn),sweep).stones[0]);
  near(left.x, -right.x);
  assert.ok(right.x > 0.6 && right.x < 0.8);
  assert.ok(swept.y - right.y > 1 && swept.x < right.x * 0.5);
});

test('solving the line hits the button with both handles', () => {
  for (const turn of [-1,-0.5,0,0.5,1]) {
    const x = aimThrough(0,0,0,turn);
    assert.ok(Number.isFinite(x));
    const s = predict([],shot(x,0,turn)).stones[0];
    assert.ok(Math.hypot(s.x,s.y) < 0.015);
  }
});

test('a hit on a tandem pair transfers momentum through both stones', () => {
  const rocks = [rest(1,1,0,-0.2), rest(2,1,0,0.15)];
  const sim = predict(rocks,shot(0,5));
  assert.equal(sim.hit, 1);
  assert.ok(!sim.stones.some(s => s.id === 2));
  assert.ok(sim.stones.some(s => s.id === sim.id));
  assert.equal(rocks[0].y, -0.2);
});

test('dead-centre split is mirror symmetric and independent of list order',()=>{
  for (const dx of [.17,.2,.21,.22,.23,.24,.25,.26]) {
    const pair=[rest(1,1,-dx,-.48),rest(2,1,dx,-.48)];
    const board=[...pair,launch(3,0,shot(0,5.65))];
    const reverse=copyIce(board).reverse();
    for(let tick=0;tick<900;tick++) {
      const move=step(board,3), reversed=step(reverse,3);
      assert.equal(move.moving,reversed.moving);
      assert.equal(board.length,reverse.length);
      for(const rock of board) {
        const mirrored=reverse.find(s=>s.id===rock.id);
        near(rock.x,mirrored.x,1e-7); near(rock.y,mirrored.y,1e-7);
      }
      near(pair[0].x,-pair[1].x,1e-7); near(pair[0].y,pair[1].y,1e-7);
      if(!move.moving)break;
    }
  }
});

test('fully across the back, touching a wall, short of hog, contact exception', () => {
  const rocks = [rest(1,1,WALL-R,0), rest(2,0,0,HOUSE+R+0.001), rest(3,1,1,HOUSE+R-0.001)];
  assert.equal(step(rocks,1).out.length,2);
  assert.equal(rocks[0].id,3);
  const tooShort = [rest(1,0,0,HOG+0.1)];
  assert.equal(finishThrow([],tooShort,1,3).stones.length,0);
  assert.equal(finishThrow([],tooShort,1,3,true).stones.length,1);
});

test('three-stone guard zone only protects opposing guards', () => {
  const board = [rest(1,0,0,-2.6)];
  assert.deepEqual(finishThrow(board,[],2,1,true,1).stones,board);
  assert.equal(finishThrow(board,[],3,2,true,0).foul,null);
  assert.equal(finishThrow(board,[],4,3,true,1).foul,null);
  assert.equal(finishThrow([rest(1,0,0,-0.5)],[],2,1,true,1).foul,null);
});

test('points count up to the opponent, exact ties blank and biters count', () => {
  assert.equal(score([rest(1,0,HOUSE+R,0)]).points,1);
  assert.equal(score([rest(1,0,HOUSE+R+0.00001,0)]).points,0);
  const rings = [rest(1,1,0,1.4),rest(2,0,1,0),rest(3,1,0,-1)];
  assert.equal(score(rings).team,null);
  rings.push(rest(4,1,0,0.32),rest(5,1,0,-0.64));
  assert.deepEqual(score(rings),{team:1,points:2,ids:[4,5]});
});

test('blank end, steal, hammer and extra end', () => {
  const match = { stones:[], totals:[0,0], lines:[], hammer:1, end:1, limit:1 };
  assert.equal(whoseTurn(1,7),1);
  assert.equal(whoseTurn(1,0),0);
  assert.equal(nextHammer(1,1),0);
  closeEnd(match);
  assert.ok(!match.finished);
  beginNextEnd(match);
  assert.equal(match.hammer,1);
  assert.equal(match.end,2);
  match.stones = [rest(1,0,0,0)];
  closeEnd(match);
  assert.deepEqual(match.totals,[1,0]);
  assert.ok(match.finished);
});

test('pro skip can make a winning last-stone takeout and repeats it', () => {
  const stones = [rest(1,0,0,0)];
  const selected = chooseShot(stones,1,7,'pro',101);
  assert.deepEqual(selected, chooseShot(stones,1,7,'pro',101));
  assert.equal(score(predict(stones,selected,0,1).stones).team,1);
});

test('preview equals live integrator in a crowded house, contact never adds energy', () => {
  const opening = [rest(1,0,0,-0.8),rest(2,1,0.3,-0.15),rest(3,0,0.03,0.28)];
  const energy = rocks => rocks.reduce((e,s) => e + s.vx*s.vx+s.vy*s.vy,0);
  for (let i = 0; i < 180; i++) {
    const ice = copyIce(opening), opt = shot(Math.sin(i*7),i%7-1,Math.cos(i/13));
    const sweep = i%11 / 10;
    const expected = predict(ice,opt,sweep,1);
    ice.push(launch(4,1,opt));
    for (let t=0; t<1200; t++) {
      const before = energy(ice);
      const { moving } = step(ice,4,sweep);
      assert.ok(energy(ice) <= before + 1e-8);
      if (!moving) break;
      assert.ok(t<1199);
    }
    assert.deepEqual(ice, expected.stones);
  }
});
