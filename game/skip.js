import { HOUSE, predict, aimThrough, clamp } from './ice.js';
import { score, finishThrow, distance, guard } from './ends.js';

// Plan with precisely the same rocks and friction as a human delivery.
function valueOf(stones, us, last) {
  const result = score(stones);
  const sign = result.team === us ? 1 : -1;
  let value = sign * result.points * (last ? 150 : 8);
  for (const s of stones) {
    const side = s.team === us ? 1 : -1;
    const d = distance(s);
    value += side * Math.max(0, 2 - d) * 1.45;
    if (d > HOUSE) continue;
    // A rock behind cover is more expensive to dislodge next turn.
    if (stones.some(g => g.y < s.y - 0.35 && Math.abs(g.x - s.x) < 0.23)) {
      value += side * 1.6;
    }
  }
  return value;
}

export function chooseShot(stones, team, throwIndex, level = 'club', seed = 1) {
  const pro = level === 'pro', last = throwIndex === 7;
  let state = seed >>> 0;
  const sample = () => ((state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296);
  const candidates = [];
  function target(x, y, weight, turn) {
    candidates.push({ weight, turn, aim: aimThrough(x, y, weight, turn) });
  }
  const hand = sample() < 0.5 ? 1 : -1;
  if (throwIndex === 0 && sample() < 0.67) {
    target(0.15 * hand, -2.56, -2.56, -hand);
  } else {
    for (const turn of [hand, -hand, 0]) {
      for (const x of [0, -0.43, 0.43, -0.87, 0.87]) target(x, -0.16, -0.16, turn);
      if (pro || last) {
        target(0, 0, 0, turn);
        target(0, -0.66, -0.66, turn);
      }
      for (const s of stones) {
        if (s.team !== team && !(throwIndex < 3 && guard(s))) {
          for (const delta of pro ? [0, -0.068, 0.068] : [0]) {
            target(s.x + delta, s.y - 0.285, 4.9, turn);
          }
        }
        if (guard(s)) target(s.x * 1.12, -0.45, -0.45, turn);
        if (!last && s.team === team && distance(s) < 1) {
          target(s.x * 0.86, -2.45, -2.45, turn);
        }
      }
    }
  }
  let best = null, merit = -Infinity;
  for (const shot of candidates) {
    const sim = predict(stones, shot, 0, team, false);
    const result = finishThrow(stones, sim.stones, sim.id, throwIndex, !!sim.hit, team);
    if (result.foul) continue;
    const value = valueOf(result.stones, team, last) + sample() * (pro ? 0.9 : 3.4);
    if (value > merit) { merit = value; best = shot; }
  }
  if (!best) best = { aim: 0, turn: 0, weight: -1.1 };
  // A reproducible hand error, applied before release, never in flight.
  const wobble = pro ? 0.026 : 0.137;
  best.aim = clamp(best.aim + (2 * sample() - 1) * wobble, -3.25, 3.25);
  best.weight += (2 * sample() - 1) * wobble * 1.5;
  return best;
}
