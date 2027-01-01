import { R, HOUSE, HOG, copyIce } from './ice.js';

export const distance = s => Math.hypot(s.x, s.y);
export const biting = s => distance(s) <= HOUSE + R + 1e-10;
export const whoseTurn = (hammer, index) => (index % 2 ? hammer : 1 - hammer);
export const nextHammer = (hammer, winner) => winner === null ? hammer : 1 - winner;
export const guard = s => s.y < 0 && s.y - R >= HOG && !biting(s);

export function score(stones) {
  const ranked = stones.filter(biting).sort((a, b) => distance(a) - distance(b));
  const team = ranked[0]?.team ?? null;
  const enemy = ranked.find(s => s.team !== team);
  const cutoff = enemy ? distance(enemy) - 1e-7 : Infinity;
  const ids = ranked.filter(s => distance(s) < cutoff).map(s => s.id);
  return { team: ids.length ? team : null, points: ids.length, ids };
}

export function finishThrow(before, stones, id, throwIndex, touched = false, deliveryTeam) {
  const shooter = stones.find(s => s.id === id);
  const team = shooter?.team ?? deliveryTeam;
  // Short-format house rule, three deliveries of free-guard protection.
  if (throwIndex < 3 && before.some(g => g.team !== team && guard(g) &&
    !stones.some(s => s.id === g.id && s.y + R > HOG))) {
    return { stones: copyIce(before), foul: 'Protected guard removed' };
  }
  const short = shooter && shooter.y - R < HOG && !touched;
  const kept = stones.filter(s => s.id === id ? !short : s.y + R > HOG);
  return { stones: kept, foul: short ? 'Short of the hog line' : null };
}

export function closeEnd(match) {
  const count = score(match.stones);
  if (count.team !== null) match.totals[count.team] += count.points;
  match.lines.push([0, 1].map(team => count.team === team ? count.points : 0));
  match.finished = match.end >= match.limit && match.totals[0] !== match.totals[1];
  match.result = count;
  return count;
}

export function beginNextEnd(match) {
  match.hammer = nextHammer(match.hammer, match.result.team);
  match.end++;
  match.index = 0;
  match.stones = [];
  match.result = null;
}
