import { box, line, label, heavy, disk, MILK, NAVY, MINT, SKY, colors, teams } from './paint.js';
import { HOUSE, HOG, HACK, WALL, clamp } from './ice.js';
import { score, guard } from './ends.js';
import { X, Y } from './sheet.js';
import { granite } from './granite.js';
import { controlButton } from './booth.js';

const K=39, MID=227, UP=169;
const px=x=>MID+K*x, py=y=>UP-K*y;
export const chartTarget=(x,y)=>({x:clamp((x-MID)/K,-2.15,2.15),y:clamp((UP-y)/K,-5.6,1.9)});

function trace(c,route,ink,width,dashes=[]) {
  if(route.length<4) return;
  c.save(); c.setLineDash(dashes);line(c,route,ink,width);c.restore();
}

function projectedRoll(c,track,team,out) {
  if(track.length<2)return;
  // Terminate on the visible boundary, following the segment's actual slope.
  const route=[];
  for(const p of track) {
    const x=X(p.x),y=Y(p.y,380);
    if(out && route.length && (x<385 || x>905 || y<118 || y>642)) {
      const a=route.at(-2),b=route.at(-1),u=x-a,v=y-b;
      const t=Math.min(1,u>0?(905-a)/u:u<0?(385-a)/u:1,v>0?(642-b)/v:v<0?(118-b)/v:1);
      route.push(a+t*u,b+t*v);break;
    }
    route.push(x,y);
  }
  const stroke=team?'#ffc62d':'#fa493e';
  trace(c,route,NAVY,9); trace(c,route,stroke,5);
  trace(c,route,'#fffffd',1.8,[4,8]);
  for(const t of [0.21,0.5]) {
    const point=Math.max(1,Math.floor((track.length-1)*t));
    const a=track[point-1],b=track[point];
    if(Math.hypot(b.x-track[0].x,b.y-track[0].y)<.32) continue;
    c.save(); c.translate(X(b.x),Y(b.y,380));c.rotate(Math.atan2(a.y-b.y,b.x-a.x));
    line(c,[-6,-9,5,0,-6,9],NAVY,7);line(c,[-6,-9,5,0,-6,9],stroke,4.2);c.restore();
  }
  if(out) {
    const x=route.at(-2),y=route.at(-1);
    disk(c,x,y,15,NAVY,stroke,3);
    for(const d of [-1,1])line(c,[x-6,y-6*d,x+6,y+6*d],MILK,3.6);
  }
}

export function tactics(c,m,ui,plan) {
  ui.zones=[];
  box(c,0,0,1280,800,0,'#06172cee');
  box(c,54,26,1172,747,20,'#0b2339','#4d7a99',2);
  heavy(c,'Skip’s board',96,70,32,MILK,'left',272,-.11);
  box(c,128,86,198,605,7,'#a9c4d6');
  box(c,px(-WALL),88,K*WALL*2,598,3,'#e7f5fb');
  for(const [r,color] of [[HOUSE,'#155ca1'],[1.22,MILK],[.61,'#f23e42'],[.145,MILK]]) disk(c,MID,UP,r*K,color);
  line(c,[MID,88,MID,685],'#274967',.9);
  line(c,[px(-WALL),UP,px(WALL),UP],'#274967',.9);
  line(c,[px(-WALL),py(HOG),px(WALL),py(HOG)],'#cc3743',4);
  line(c,[MID-11,py(HACK)+8,MID+11,py(HACK)+8],NAVY,5);
  for(const [name,y] of [['Tee',0],['Hog',HOG],['Hack',HACK]]) label(c,name,117,py(y),15,SKY,'right');
  const first=plan.path.filter(s=>s.tick<=(plan.impact?.tick??Infinity));
  const second=plan.path.filter(s=>s.tick>=(plan.impact?.tick??Infinity));
  trace(c,first.flatMap(s=>[px(s.x),py(s.y)]),NAVY,2.3,[6,5]);
  trace(c,second.flatMap(s=>[px(s.x),py(s.y)]),'#207395',2,[3,3]);
  for(const s of m.stones) granite(c,px(s.x),py(s.y),6,s.team,s.angle);
  const finish=plan.stones.find(s=>s.id===plan.id);
  if(finish) disk(c,px(finish.x),py(finish.y),6.2,colors[m.team],NAVY,1.7);
  ui.zones.push({id:'lane',x:133,y:90,w:188,h:342});
  label(c,'Click the lane to aim',221,726,17,MINT,'center');
  const kept=plan.ruling.stones;
  const exits=m.stones.filter(s=>!kept.some(r=>r.id===s.id)).length;
  const description=plan.ruling.foul?'Guard violation':exits>=2?'Double takeout':exits?'Hit & roll':plan.hit?'Raise & roll':finish&&guard(finish)?'Guard line':'Draw line';
  heavy(c,description,645,68,32,MILK,'center',429,-.08);
  c.save(); c.beginPath(); c.roundRect(368,101,558,558,14);c.clip();
  box(c,368,101,558,558,0,'#ddf2fb');
  for(const [r,col] of [[249,'#1669b6'],[166,MILK],[83,'#ed3e42'],[20,MILK]]) disk(c,645,380,r,col);
  for(let i=0;i<60;i++) {
    const a=i*Math.PI/30,dx=Math.cos(a),dy=Math.sin(a),r=i%5?239:233;
    line(c,[645+dx*r,380+dy*r,645+dx*245,380+dy*245],'#aedfff',i%5?1.5:3);
  }
  line(c,[368,380,926,380],'#122a4777',1.5);line(c,[645,96,645,660],'#122a4777',1.5);
  trace(c,first.filter(p=>p.y>-2.3).flatMap(p=>[X(p.x),Y(p.y,380)]),NAVY,4,[6,9]);
  trace(c,second.flatMap(s=>[X(s.x),Y(s.y,380)]),NAVY,3,[4,6]);
  for(const s of m.stones) {
    const end=kept.find(p=>p.id===s.id);
    if(!end || Math.hypot(s.x-end.x,s.y-end.y)>.02) {
      granite(c,X(s.x),Y(s.y,380),20,s.team,s.angle,.42);
      projectedRoll(c,plan.tracks.get(s.id),s.team,!end);
    }
  }
  const tally=score(kept);
  for(const rock of kept) {
    const x=X(rock.x),y=Y(rock.y,380);
    if(x<383||x>907||y<116||y>644)continue;
    granite(c,x,y,20,rock.team,rock.angle);
    if(tally.ids.includes(rock.id)) disk(c,x,y,26,null,NAVY,2.5);
    if(rock.id===plan.id) disk(c,x,y,30,null,MILK,3);
  }
  c.restore();
  label(c,plan.ruling.foul||'Projected finish without sweeping',645,692,19,plan.ruling.foul?'#ffac6c':SKY,'center');
  label(c,plan.ruling.foul?'The shooter is removed and the ice is restored.':'Arrows follow the roll. A cross marks an exit.',645,724,16,MILK,'center');
  const col=957;
  heavy(c,'Shot call',col,132,28,MINT,'left',210,-.06);
  for(const [i,[title,val]] of [
    ['Weight',(m.shot.weight>=0?'+':'')+m.shot.weight.toFixed(2)+' m'],
    ['Handle',m.shot.turn===0?'Straight':(m.shot.turn<0?'Left ':'Right ')+Math.abs(m.shot.turn)*100+'%'],
    ['First contact',plan.hit?'Rock '+plan.hit:'None'],
    ['Counting',tally.points?teams[tally.team]+' +'+tally.points:'Blank'],
    ['Guards',String(kept.filter(guard).length)]
  ].entries()) {
    label(c,title,col,194+i*76,16,SKY); label(c,val,col,222+i*76,22,MILK);
    line(c,[col,246+i*76,1184,246+i*76],'#3a566d');
  }
  label(c,'Arrows to fine-tune',col,600,17,MILK);
  label(c,'Q / E to change curl',col,629,17,SKY);
  controlButton(c,ui,'chart',955,679,230,55,'Back to ice    B','go',18);
}
