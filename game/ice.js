// Metres on a short sheet. The button is (0, 0), positive y goes up the ice.
export const R = 0.145, HOUSE = 1.83, WALL = 2.375, HOG = -6.40, HACK = -12.4;
export const DT = 1 / 120;
const DRAG = 1.05, BOUNCE = 0.934, STOP = 0.016;
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function launch(id, team, { aim, weight, turn }) {
  // Weight is calibrated to an unobstructed stop along the centre axis.
  const line = Math.atan2(aim, -HACK);
  const length = (weight - HACK) / Math.cos(line);
  const initial = Math.sqrt(2 * DRAG * length);
  return { id, team, x: 0, y: HACK, angle: 0, spin: turn, initial,
    vx: initial * Math.sin(line), vy: initial * Math.cos(line) };
}

export function rest(id, team, x, y, angle = 0) {
  return { id, team, x, y, angle, spin: 0, initial: 1, vx: 0, vy: 0 };
}

function glide(s, brush) {
  const v = Math.hypot(s.vx, s.vy);
  if (v === 0) return;
  const next = Math.max(0, v - DRAG * (1 - 0.091 * brush) * DT);
  const distance = (v + next) * DT / 2;
  // The running band grips as speed drops. Pebble polishing both saves
  // speed and reduces this lateral grip. Heading, not position, bends.
  const grip = Math.max(0, 1 - (v / s.initial) ** 2);
  const yaw = s.spin * (0.0022 + 0.043 * grip * grip) * distance * (1 - 0.70 * brush);
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  const ux = (s.vx * cos + s.vy * sin) / v;
  const uy = (s.vy * cos - s.vx * sin) / v;
  s.x += ux * distance;
  s.y += uy * distance;
  s.angle += s.spin * (0.45 + v * 0.70) * DT;
  s.vx = next > STOP ? ux * next : 0;
  s.vy = next > STOP ? uy * next : 0;
}

function contact(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
  if (d2 >= 4 * R * R) return;
  const d = Math.sqrt(d2), nx = d ? dx / d : 1, ny = d ? dy / d : 0;
  const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (closing<=0 && d>2*R-1e-8) return;
  return { a,b,nx,ny,split:(2*R-d)/2,closing,impulse:0,delta:0 };
}

function resolveContacts(batch, hits) {
  // Project the whole contact set together. A simultaneous split must not
  // favour whichever of the two receivers appears first in the stone list.
  const coupled=batch.length>1;
  for(const h of batch) {
    const {a,b,nx,ny,split}=h;
    a.x-=split*nx; a.y-=split*ny;
    b.x+=split*nx; b.y+=split*ny;
  }
  for(let i=0;i<(coupled?24:1);i++) {
    let maxChange=0;
    for(const h of batch) {
      const {a,b,nx,ny,closing}=h;
      const remaining=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
      const change=(remaining+BOUNCE*Math.max(0,closing))*.5;
      h.delta=Math.max(-h.impulse,change*(coupled?.62:1));
      maxChange=Math.max(Math.abs(h.delta),maxChange);
    }
    if(maxChange<1e-9)break;
    for(const h of batch) {
      const {a,b,nx,ny,delta}=h;
      a.vx-=delta*nx; a.vy-=delta*ny;
      b.vx+=delta*nx; b.vy+=delta*ny;
      h.impulse+=delta;
    }
  }
  for(const {a,b,closing,impulse} of batch) {
    if(impulse<.035)continue;
    a.spin*=.30; b.spin*=.30;
    hits.push({a:a.id,b:b.id,speed:Math.max(0,closing),x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  }
}

export function step(stones, activeId, sweep = 0) {
  const hits = [], out = [];
  for (const s of stones) glide(s, s.id === activeId ? clamp(sweep, 0, 1) : 0);
  // Iterate contacts so a packed double hit can transmit in a single tick.
  for (let pass = 0; pass < 6; pass++) {
    const batch=[];
    for (let i = 0; i < stones.length; i++) {
      for (let j = i + 1; j < stones.length; j++) {
        const h=contact(stones[i],stones[j]);
        if(h)batch.push(h);
      }
    }
    if(!batch.length)break;
    resolveContacts(batch,hits);
  }
  let moving = false;
  for (let i = stones.length - 1; i >= 0; i--) {
    const s = stones[i];
    if (Math.abs(s.x) + R >= WALL || s.y - R > HOUSE || s.y < HACK - R) {
      out.push(...stones.splice(i, 1));
    } else if (s.vx || s.vy) moving = true;
  }
  return { hits, out, moving };
}

export const copyIce = stones => stones.map(stone => ({ ...stone }));

export function predict(stones, shot, sweep = 0, team = 0, trace = true) {
  const board = copyIce(stones);
  const id = 1 + Math.max(0, ...board.map(s => s.id));
  const active = launch(id, team, shot);
  board.push(active);
  const path = [], tracks = new Map();
  if (trace) for (const s of stones) tracks.set(s.id,[{x:s.x,y:s.y}]);
  let hit = null, impact = null;
  for (let tick = 0; tick < 2000; tick++) {
    const move = step(board, id, sweep);
    if (trace && (tick%3===0 || !move.moving || move.out.length)) {
      for (const s of [...board,...move.out]) {
        if (s.id===id) continue;
        const track=tracks.get(s.id), prev=track.at(-1);
        if (prev.x!==s.x || prev.y!==s.y) track.push({x:s.x,y:s.y});
      }
    }
    if (trace && (tick % 4 === 0 || !move.moving) && board.includes(active)) {
      path.push({ x: active.x, y: active.y, tick });
    }
    if (hit === null && move.hits.length) {
      const h = move.hits[0];
      hit = h.a === id ? h.b : h.a;
      impact = { ...h, tick };
    }
    if (!move.moving) break;
  }
  return { id, path, tracks, stones: board, hit, impact, exit: {x:active.x,y:active.y} };
}

// Invert the same simulation for a click on open ice. For a hit use the
// crossing of the requested depth, rather than the final resting point.
export function aimThrough(x, y, weight, turn) {
  const depth = Math.max(1, y - HACK);
  let aim = (x - turn * 0.60) * (-HACK / depth);
  for (let i = 0; i < 3; i++) {
    const rock = launch(0, 0, { aim, weight, turn });
    let px, py;
    do {
      px = rock.x; py = rock.y;
      glide(rock, 0);
    } while (rock.y < y && rock.vy > 0);
    const fraction = rock.y > y ? (y - py) / (rock.y - py || 1) : 1;
    aim += (x - px - fraction * (rock.x - px)) * (-HACK / depth);
  }
  return clamp(aim, -3.25, 3.25);
}
