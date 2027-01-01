// Small drawing vocabulary shared by the print, the ice and the booth.
export const NAVY = '#102840', MILK = '#f5fbff', SKY = '#86d9f1', MINT = '#63f5cf';
export const colors = ['#ff514b', '#ffcf3e'];
export const teams = ['Foxes', 'Owls'];
export const TAU = Math.PI * 2;

export function paint(c, fill, stroke, line = 1) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = line; c.stroke(); }
}
export function box(c, x,y,w,h, r, fill, stroke, line) {
  c.beginPath(); c.roundRect(x,y,w,h,r); paint(c,fill,stroke,line);
}
export function oval(c,x,y,rx,ry,fill,stroke,line,angle=0) {
  c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,TAU); paint(c,fill,stroke,line);
}
export function disk(c,x,y,r,fill,stroke,line) { oval(c,x,y,r,r,fill,stroke,line); }
export function path(c,pts,fill,stroke,line=1,loop=true) {
  c.beginPath(); c.moveTo(pts[0],pts[1]);
  for (let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1]);
  if (loop) c.closePath(); paint(c,fill,stroke,line);
}
export function line(c,pts,color,w=1) { path(c,pts,null,color,w,false); }
export function grad(c,y,h,...colors) {
  const g = c.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
  return g;
}
export function aura(c,x,y,r,color) {
  const g = c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color); g.addColorStop(1,'#ffffff00');
  disk(c,x,y,r,g);
}
export function label(c, words, x, y, size, color=MILK, align='left', weight=700, max=600) {
  c.save(); c.fillStyle=color; c.textAlign=align; c.textBaseline='middle';
  c.font=weight+' '+size+'px "Segoe UI", Arial, sans-serif';
  c.fillText(words,x,y,max); c.restore();
}
export function heavy(c,words,x,y,size,color=MILK,align='left',max=550,slant=0) {
  c.save(); c.translate(x,y); c.transform(1,0,slant,1,0,0);
  c.fillStyle=color; c.textAlign=align; c.textBaseline='middle';
  c.font='900 '+size+'px "Arial Black", "Segoe UI", Arial, sans-serif';
  c.fillText(words,0,0,max); c.restore();
}
export function random(seed) {
  return () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296);
}
export function layer(width,height,draw,scale=1) {
  const art=document.createElement('canvas');
  art.width=width*scale; art.height=height*scale;
  const ctx=art.getContext('2d'); ctx.scale(scale,scale);
  ctx.lineCap='round'; ctx.lineJoin='round'; draw(ctx);
  return art;
}
export function star(c,x,y,r,fill) {
  path(c,[x,y-r,x+r*.19,y-r*.21,x+.78*r,y,x+r*.19,y+r*.21,x,y+r,x-r*.19,y+r*.21,x-.78*r,y,x-r*.19,y-r*.21],fill);
}
